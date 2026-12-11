import { getAllPosts } from '../lib/posts.mjs';

export const metadata = {
  title: 'コーポレートサイト検証トップ',
};

export default function HomePage() {
  const posts = getAllPosts().slice(0, 5);
  return (
    <>
      <h1>業務システム・Web制作の検証サンプル</h1>
      <p>静的ページと一部インタラクティブ機能を含む一般的なコーポレートサイトの構成例です。</p>
      <h2>新着記事</h2>
      <ul className="post-list">
        {posts.map((post) => (
          <li key={post.slug} className="post-card">
            <span className="badge">{post.category}</span>
            <span className="date">{post.pubDate}</span>
            <h3>
              <a href={`/posts/${post.slug}`}>{post.title}</a>
            </h3>
            <p>{post.description}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
