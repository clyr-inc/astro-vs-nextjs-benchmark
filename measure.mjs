import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';

function dirStats(dir) {
  let files = 0;
  let bytes = 0;
  if (!fs.existsSync(dir)) return { files, bytes };
  const stack = [dir];
  while (stack.length > 0) {
    const cur = stack.pop();
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (entry.isFile()) {
        files += 1;
        bytes += fs.statSync(full).size;
      }
    }
  }
  return { files, bytes };
}

function median(nums) {
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? (s[mid - 1] + s[mid]) / 2 : s[mid];
}

function gzipSize(buf) {
  return zlib.gzipSync(buf, { level: 9 }).length;
}

function collectJsWithImports(rootDir, initialPaths) {
  const visited = new Set();
  const queue = [...initialPaths];
  const jsFiles = [];

  while (queue.length > 0) {
    const rawRel = queue.shift().split('?')[0].replace(/^\//, '');
    if (visited.has(rawRel)) continue;
    const full = path.join(rootDir, rawRel);
    if (!fs.existsSync(full)) continue;
    visited.add(rawRel);

    const buf = fs.readFileSync(full);
    jsFiles.push({ file: rawRel, raw: buf.length, gzip: gzipSize(buf) });

    const code = buf.toString('utf8');
    const dirRel = path.posix.dirname(rawRel);
    for (const m of code.matchAll(/from\s*["'](\.[^"']+)["']/g)) {
      const depRel = path.posix.normalize(path.posix.join(dirRel, m[1]));
      if (!visited.has(depRel)) queue.push(depRel);
    }
  }

  return jsFiles;
}

function analyzeHtmlPage(rootDir, htmlRelPath) {
  const htmlPath = path.join(rootDir, htmlRelPath);
  const htmlBuf = fs.readFileSync(htmlPath);
  const html = htmlBuf.toString('utf8');

  const scriptSrcs = new Set();
  for (const m of html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)) {
    scriptSrcs.add(m[1]);
  }
  for (const m of html.matchAll(/<link\b[^>]*\bas=["']script["'][^>]*\bhref=["']([^"']+)["'][^>]*>/gi)) {
    scriptSrcs.add(m[1]);
  }
  for (const m of html.matchAll(/\b(?:component-url|renderer-url)=["']([^"']+)["']/gi)) {
    scriptSrcs.add(m[1]);
  }

  const cssHrefs = new Set();
  for (const m of html.matchAll(/<link\b[^>]*\brel=["']stylesheet["'][^>]*\bhref=["']([^"']+)["'][^>]*>/gi)) {
    cssHrefs.add(m[1]);
  }

  const jsFiles = collectJsWithImports(rootDir, scriptSrcs);
  const jsRaw = jsFiles.reduce((sum, f) => sum + f.raw, 0);
  const jsGzip = jsFiles.reduce((sum, f) => sum + f.gzip, 0);

  let cssRaw = 0;
  let cssGzip = 0;
  for (const href of cssHrefs) {
    const clean = href.split('?')[0].replace(/^\//, '');
    const full = path.join(rootDir, clean);
    if (fs.existsSync(full)) {
      const buf = fs.readFileSync(full);
      cssRaw += buf.length;
      cssGzip += gzipSize(buf);
    }
  }

  return {
    htmlRaw: htmlBuf.length,
    htmlGzip: gzipSize(htmlBuf),
    jsCount: jsFiles.length,
    jsRaw,
    jsGzip,
    cssCount: cssHrefs.size,
    cssRaw,
    cssGzip,
    totalTransferRaw: htmlBuf.length + jsRaw + cssRaw,
    totalTransferGzip: gzipSize(htmlBuf) + jsGzip + cssGzip,
  };
}

function runColdBuild(appDir, cleanDirs, binPath, args, env) {
  for (const d of cleanDirs) {
    fs.rmSync(path.join(appDir, d), { recursive: true, force: true });
  }
  const t0 = performance.now();
  execFileSync('node', [binPath, ...args], {
    cwd: appDir,
    env: { ...process.env, ...env },
    stdio: 'pipe',
  });
  return Math.round(performance.now() - t0);
}

const results = {
  versions: {
    node: process.version,
    astro: JSON.parse(fs.readFileSync('/work/astro-app/node_modules/astro/package.json', 'utf8')).version,
    next: JSON.parse(fs.readFileSync('/work/next-app/node_modules/next/package.json', 'utf8')).version,
    react: JSON.parse(fs.readFileSync('/work/next-app/node_modules/react/package.json', 'utf8')).version,
  },
  nodeModules: {
    astro: dirStats('/work/astro-app/node_modules'),
    next: dirStats('/work/next-app/node_modules'),
  },
  runs: [],
};

for (const postCount of [100, 500, 1000]) {
  execFileSync('node', ['/work/generate-posts.mjs', String(postCount)], { stdio: 'inherit' });

  const astroTimes = [];
  const nextTimes = [];
  for (let r = 0; r < 3; r++) {
    astroTimes.push(
      runColdBuild(
        '/work/astro-app',
        ['dist', '.astro'],
        './node_modules/.bin/astro',
        ['build'],
        { ASTRO_TELEMETRY_DISABLED: '1', XDG_CONFIG_HOME: '/tmp', HOME: '/tmp' }
      )
    );
    nextTimes.push(
      runColdBuild(
        '/work/next-app',
        ['.next', 'out'],
        './node_modules/.bin/next',
        ['build'],
        { NEXT_TELEMETRY_DISABLED: '1', HOME: '/tmp' }
      )
    );
  }

  const astroOut = dirStats('/work/astro-app/dist');
  const nextOut = dirStats('/work/next-app/out');

  const astroPages = {
    home: analyzeHtmlPage('/work/astro-app/dist', 'index.html'),
    post: analyzeHtmlPage('/work/astro-app/dist', 'posts/verification-article-0001/index.html'),
    blog: analyzeHtmlPage('/work/astro-app/dist', 'blog/index.html'),
  };

  const nextPages = {
    home: analyzeHtmlPage('/work/next-app/out', 'index.html'),
    post: analyzeHtmlPage('/work/next-app/out', 'posts/verification-article-0001.html'),
    blog: analyzeHtmlPage('/work/next-app/out', 'blog.html'),
  };

  results.runs.push({
    postCount,
    astro: {
      buildTimesMs: astroTimes,
      medianMs: median(astroTimes),
      output: astroOut,
      pages: astroPages,
    },
    next: {
      buildTimesMs: nextTimes,
      medianMs: median(nextTimes),
      output: nextOut,
      pages: nextPages,
    },
  });
}

fs.writeFileSync('/work/benchmark-results.json', JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
