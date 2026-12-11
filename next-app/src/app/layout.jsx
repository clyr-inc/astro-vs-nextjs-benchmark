import './globals.css';

export const metadata = {
  title: 'コーポレートサイト検証トップ',
  description: '企業サイト・ブログ構成の比較検証用サンプルサイトです。',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ja">
      <body>
        <header>
          <nav>
            <a href="/">ホーム</a>
            <a href="/blog">ブログ一覧</a>
          </nav>
        </header>
        <main className="container">{children}</main>
        <footer>
          <div className="container">Benchmark Sample Site (Next.js)</div>
        </footer>
      </body>
    </html>
  );
}
