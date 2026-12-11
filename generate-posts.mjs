import fs from 'node:fs';
import path from 'node:path';

const count = Number(process.argv[2] || 100);
const outDirs = [
  path.resolve('/work/astro-app/src/content/posts'),
  path.resolve('/work/next-app/content/posts'),
];

const categories = ['システム開発', 'Web制作', 'インフラ改善', '業務効率化'];

for (const dir of outDirs) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

for (let i = 1; i <= count; i++) {
  const num = String(i).padStart(4, '0');
  const category = categories[(i - 1) % categories.length];
  const day = String(((i - 1) % 28) + 1).padStart(2, '0');
  const month = String(((i - 1) % 12) + 1).padStart(2, '0');
  const pubDate = `2026-${month}-${day}`;
  const slug = `verification-article-${num}`;
  const md = `---
title: "検証記事サンプル ${num}：${category}における実務設計のポイント"
pubDate: "${pubDate}"
category: "${category}"
description: "記事番号 ${num} の検証用サンプル原稿です。実際の企業ブログと同程度の見出し・表・本文量を持たせています。"
---

社内の業務システムやコーポレートサイトを運用していると、ページ数の増加や機能追加に伴って少しずつ表示や更新作業が重くなることがあります。

このサンプル記事（第${num}回）では、${category}の現場でよく起きる確認ポイントを3つに整理しました。

## 運用で詰まりやすい箇所の確認

公開後のメンテナンスを続けるうえでは、最初に確認手順を決めておくことが大切です。

| 確認項目 | 見るべき指標 | 目安 |
|---|---|---|
| 初回表示 | 読み込まれるJS容量 | 最小限に抑える |
| 更新作業 | 全ページビルド時間 | 数十秒以内 |
| 記事管理 | 原稿ファイルの形式 | Markdown統一 |

## 実務での切り分け基準

1. 動きの少ない案内ページは静的なHTMLとして書き出す
2. 検索や絞り込みなど、操作が必要な部品だけブラウザ側の仕組みを使う
3. 記事数が増えてもビルド時間が極端に伸びない構成を選ぶ

上記の基準を揃えておくことで、少人数のチームでも無理なくサイトの品質を保てます。
`;
  for (const dir of outDirs) {
    fs.writeFileSync(path.join(dir, `${slug}.md`), md, 'utf8');
  }
}

console.log(`Generated ${count} markdown posts in astro-app and next-app.`);
