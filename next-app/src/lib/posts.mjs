import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts');

export function getAllPosts() {
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md'));
  return files
    .map((file) => {
      const slug = file.replace(/\.md$/, '');
      const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
      const { data, content } = matter(raw);
      return {
        slug,
        title: data.title,
        pubDate: data.pubDate,
        category: data.category,
        description: data.description,
        content,
      };
    })
    .sort((a, b) => b.pubDate.localeCompare(a.pubDate));
}

export function getPostBySlug(slug) {
  const raw = fs.readFileSync(path.join(POSTS_DIR, `${slug}.md`), 'utf8');
  const { data, content } = matter(raw);
  return {
    slug,
    title: data.title,
    pubDate: data.pubDate,
    category: data.category,
    description: data.description,
    html: marked.parse(content),
  };
}
