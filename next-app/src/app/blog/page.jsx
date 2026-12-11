import ArticleFilter from '../../components/ArticleFilter.jsx';
import { getAllPosts } from '../../lib/posts.mjs';

export const metadata = {
  title: 'ブログ記事一覧',
};

export default function BlogPage() {
  const posts = getAllPosts().map(({ slug, title, pubDate, category, description }) => ({
    slug,
    title,
    pubDate,
    category,
    description,
  }));

  return (
    <>
      <h1>ブログ記事一覧</h1>
      <p>カテゴリ絞り込みとキーワード検索ができる一覧ページです。</p>
      <ArticleFilter posts={posts} />
    </>
  );
}
