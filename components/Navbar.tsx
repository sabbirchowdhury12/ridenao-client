"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { dashboardPath } from "@/lib/api";

const primaryLinks = [
  { label: "Browse cars", href: "/cars" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "About us", href: "/#about" },
];

function BrandLogo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg
        viewBox="-11 0 59 48"
        aria-hidden="true"
        fill="none"
        className="h-9 w-11 shrink-0 transition-transform group-hover:scale-105"
      >
        <g
          transform="translate(-3.8 -4.1)"
          stroke="var(--primary)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <g strokeWidth="2">
            <path d="M-9 45.5h66" opacity="0.18" />
            <path className="logo-road-dash" d="M-9 45.5h66" opacity="0.5" />
          </g>
          <g className="logo-drive">
            <path d="M8 33.5c0-3.2 1.7-5.9 4.4-7.1l6.9-3 5.2-6.2c1.3-1.5 3.1-2.4 5-2.4h5.2c2 0 3.9.8 5.1 2.3l3.9 4.7 1.2.7c1.6 1 2.5 2.7 2.5 4.5V33.5c0 1.4-1.1 2.5-2.5 2.5H10.5C9.1 36 8 34.9 8 33.5Z" />
            <path d="M22.6 24.4 25.2 19.2h11.9l3.1 5.2M30.6 19.2 29.4 24.4" />
            <g className="logo-wheel">
              <circle cx="17.5" cy="36" r="5.4" />
              <g strokeWidth="1.7">
                <path d="M17.5 31.4v9.2M13.5 33.7l8 4.2m-8 .4 8-4.2" />
              </g>
              <circle cx="17.5" cy="36" r="1.3" strokeWidth="1.7" />
            </g>
            <g className="logo-wheel">
              <circle cx="37.5" cy="36" r="5.4" />
              <g strokeWidth="1.7">
                <path d="M37.5 31.4v9.2m-4-6.9 8 4.2m-8-.4 8-4.2" />
              </g>
              <circle cx="37.5" cy="36" r="1.3" strokeWidth="1.7" />
            </g>
          </g>
        </g>
      </svg>
      <span className="text-[26px] leading-none font-normal tracking-[-0.02em] uppercase text-foreground">
        RIDE<span className="text-primary">NAO</span>
      </span>
    </span>
  );
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          onClick={closeMenu}
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          aria-label="RideNao home"
        >
          <BrandLogo />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          {primaryLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {!isLoading && user ? (
            <>
              <Link href={dashboardPath(user.role)} className="rounded-lg px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-background hover:text-primary">
                My dashboard
              </Link>
              <button type="button" onClick={() => { logout(); router.push("/"); }} className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover">
                Log out
              </button>
            </>
          ) : !isLoading ? (
            <>
              <Link href="/login" className="rounded-lg px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-background hover:text-primary">Log in</Link>
              <Link href="/register" className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover">Get started</Link>
            </>
          ) : null}
        </div>

        <button
          type="button"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="grid size-10 place-items-center rounded-lg text-foreground transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:hidden"
        >
          {isMenuOpen ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {isMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-border bg-surface px-4 pb-5 pt-3 md:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {primaryLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 text-sm font-medium text-foreground transition-colors hover:bg-background hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
            {!isLoading && user ? (
              <div className="mt-2 flex gap-3 border-t border-border pt-4">
                <Link href={dashboardPath(user.role)} onClick={closeMenu} className="flex-1 rounded-lg border border-border px-4 py-2.5 text-center text-sm font-semibold text-foreground transition-colors hover:bg-background">My dashboard</Link>
                <button type="button" onClick={() => { closeMenu(); logout(); router.push("/"); }} className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover">Log out</button>
              </div>
            ) : !isLoading ? (
              <div className="mt-2 flex gap-3 border-t border-border pt-4">
              <Link
                href="/login"
                onClick={closeMenu}
                className="flex-1 rounded-lg border border-border px-4 py-2.5 text-center text-sm font-semibold text-foreground transition-colors hover:bg-background"
              >
                Log in
              </Link>
              <Link
                href="/register"
                onClick={closeMenu}
                className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                Get started
              </Link>
              </div>
            ) : null}
          </div>
        </nav>
      )}
    </header>
  );
}
