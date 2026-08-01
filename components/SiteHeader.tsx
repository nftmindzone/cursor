import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand-mark" aria-label="ReelLog home">
          ReelLog
        </Link>
        <nav className="site-nav" aria-label="Primary">
          <Link href="/">Search</Link>
          <Link href="/library">Library</Link>
        </nav>
      </div>
    </header>
  );
}
