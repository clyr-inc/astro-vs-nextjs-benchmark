# Astro 7.5 vs Next.js 16.5 (Turbopack) Static Site & Blog Benchmark

Reproducible offline benchmark comparing **Astro 7.5.0** and **Next.js 16.5.1 (App Router + Turbopack, `output: 'export'`)** with **React 19.3.1** on **Node.js v22.24.0**.

Both apps share identical CSS (`shared/styles.css`), an identical React interactive filter component (`shared/ArticleFilter.jsx`), and identical generated Japanese Markdown posts (100 / 500 / 1,000 articles).

## Directory Layout

- `astro-app/` — Astro static site (`/` top page, `/blog` with React Island `client:load`, `/posts/[slug]` static article pages)
- `next-app/` — Next.js App Router static export (`/` top page, `/blog` with `'use client'` filter, `/posts/[slug]` static article pages)
- `generate-posts.mjs` — Generates N identical Markdown posts into both apps
- `measure.mjs` — Runs 3 cold builds per scale (100 / 500 / 1,000 posts) and calculates HTML, JS, CSS raw & gzip sizes

## Reproduce Safely with Docker (`--ignore-scripts` + `--network=none`)

1. Install dependencies inside isolated containers (`--ignore-scripts`):

```bash
docker run --rm --cap-drop=ALL --security-opt=no-new-privileges \
  -v "$(pwd):/work" -w /work/astro-app \
  node:22-slim npm install --ignore-scripts

docker run --rm --cap-drop=ALL --security-opt=no-new-privileges \
  -v "$(pwd):/work" -w /work/next-app \
  node:22-slim npm install --ignore-scripts
```

2. Run the full benchmark offline (`--network=none`):

```bash
docker run --rm --network=none --cap-drop=ALL --security-opt=no-new-privileges \
  -v "$(pwd):/work" -w /work \
  node:22-slim node /work/measure.mjs
```

Results are written to `benchmark-results.json`.
