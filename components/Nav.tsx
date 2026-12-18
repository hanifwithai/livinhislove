import Link from "next/link";

const links = [
  { href: "/novel", label: "Novel Terbit" },
  { href: "/tulisan", label: "Tulisan Harian" },
  { href: "/admin", label: "Admin" },
];

export default function Nav() {
  return (
    <header className="nav" data-testid="site-header">
      <Link href="/" className="brand" data-testid="brand-home-link">
        <span className="brand-symbol">✳</span>
        <span><strong>Aksara</strong><em>kasih</em></span>
      </Link>
      <nav data-testid="main-navigation">
        {links.map((l) => (
          <Link key={l.href} href={l.href} data-testid={`nav-${l.href.slice(1)}-link`}>
            {l.label}
          </Link>
        ))}
        <span className="nav-note">Catatan seorang penulis</span>
      </nav>
    </header>
  );
}
