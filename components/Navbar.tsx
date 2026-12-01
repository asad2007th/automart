
"use client";

import Link from "next/link";
import { useState } from "react";

// The shared layout provides the site name used in the header.
interface NavbarProps {
  siteName: string;
}

export default function Navbar({ siteName }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { name: "Home", href: "/" },
    { name: "Cars", href: "/cars" },
    { name: "Favourites", href: "/favourites" },
    { name: "Account", href: "/dashboard" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b bg-white shadow-sm">
      <nav className="container-page flex min-h-16 items-center justify-between">
        <Link href="/" className="text-2xl font-black text-red-600">
          {siteName}<span className="text-slate-900">.</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-slate-700 hover:text-red-600"
            >
              {link.name}
            </Link>
          ))}
          <Link href="/sell-car" className="primary-button">
            Sell your car
          </Link>
        </div>

        <button
          className="rounded-lg border px-3 py-2 font-bold md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </nav>

      {/* Keep phone links easy to tap and reduce extra gaps between rows. */}
      {menuOpen && (
        <div className="mobile-menu container-page flex flex-col gap-1 border-t border-slate-200 py-3 md:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="font-semibold text-slate-700"
            >
              {link.name}
            </Link>
          ))}
          <Link
            href="/sell-car"
            onClick={() => setMenuOpen(false)}
            className="primary-button mt-2"
          >
            Sell your car
          </Link>
        </div>
      )}
    </header>
  );
}
