"use client";

import Link from "next/link";
import { useState } from "react";

const links = [
  { href: "/novel", label: "Novel Terbit" },
  { href: "/tulisan", label: "Tulisan Harian" },
];

export default function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="nav sticky top-0 z-50" data-testid="site-header">
      <div className="container flex items-center justify-between h-20">
        <Link href="/" className="brand flex items-center gap-2.5 text-decoration-none" data-testid="brand-home-link">
          <span className="brand-symbol inline-flex h-7 w-7 items-center justify-center rounded-full border border-ink text-xs font-bold">✳</span>
          <span className="hidden sm:block">
            <strong className="text-lg font-serif leading-none">Aksara</strong><em className="text-lg font-serif italic leading-none text-rust">kasih</em>
          </span>
          <span className="sm:hidden text-xl font-bold tracking-tight">AK</span>
        </Link>

        <div className="hidden md:flex items-center gap-6 md:gap-8">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-xs font-medium uppercase tracking-wider text-muted transition-colors hover:text-rust hover:-translate-y-0.5 active:scale-95"
              data-testid={`nav-${l.href.slice(1)}-link`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            className="md:hidden inline-flex items-center justify-center h-9 w-9 rounded-md border border-line text-ink hover:bg-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
            aria-label="Buka menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            )}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-line bg-paper/95 backdrop-blur-md pb-6 px-4">
          <div className="space-y-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="block px-4 py-3 rounded-lg text-sm font-medium text-ink transition-colors hover:bg-line hover:text-rust"
                onClick={() => setOpen(false)}
                data-testid={`nav-${l.href.slice(1)}-link`}
              >
                {l.label}
              </Link>
            ))}
          </div>
          <p className="mt-4 px-4 text-xs text-muted font-serif italic">Catatan seorang penulis</p>
        </div>
      )}
    </header>
  );
}
