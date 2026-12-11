'use client';

import { useState } from 'react';

export default function ArticleFilter({ posts }) {
  const [category, setCategory] = useState('すべて');
  const [query, setQuery] = useState('');

  const categories = ['すべて', 'システム開発', 'Web制作', 'インフラ改善', '業務効率化'];

  const filtered = posts.filter((post) => {
    const matchCategory = category === 'すべて' || post.category === category;
    const matchQuery =
      !query.trim() ||
      post.title.toLowerCase().includes(query.trim().toLowerCase()) ||
      post.description.toLowerCase().includes(query.trim().toLowerCase());
    return matchCategory && matchQuery;
  });

  return (
    <section>
      <div className="filter-bar">
        <div className="filter-tabs" role="tablist" aria-label="カテゴリ絞り込み">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={category === cat ? 'tab active' : 'tab'}
            >
              {cat}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="記事タイトルで検索..."
          className="search-input"
        />
      </div>
      <p className="count-label">{filtered.length} 件の記事が見つかりました</p>
      <ul className="post-list">
        {filtered.map((post) => (
          <li key={post.slug} className="post-card">
            <span className="badge">{post.category}</span>
            <span className="date">{post.pubDate}</span>
            <h2>
              <a href={`/posts/${post.slug}`}>{post.title}</a>
            </h2>
            <p>{post.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
