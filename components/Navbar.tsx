"use client";

import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import { useState, useSyncExternalStore } from "react";
import { useAuth } from "@/components/AuthProvider";
import { dashboardPath } from "@/lib/api";

const primaryLinks = [
  { label: "Browse cars", href: "/cars" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "About us", href: "/#about" },
];

const noopSubscribe = () => () => {};

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isLoading } = useAuth();
  const isMounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  const showAuth = isMounted && !isLoading;

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 ">
        <Link
          href="/"
          onClick={closeMenu}
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          aria-label="RideNao home"
        >
          <BrandLogo />
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {primaryLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-[15px] font-medium text-foreground transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <div
            aria-hidden={!showAuth}
            className={`flex min-w-[148px] justify-end transition-opacity duration-300 ease-out ${showAuth ? "opacity-100" : "pointer-events-none opacity-0"}`}
          >
            {isMounted && user ? (
              <Link
                href={dashboardPath(user.role)}
                className="rounded-lg px-4 py-2.5 text-base font-medium text-foreground transition-colors hover:bg-background hover:text-primary"
              >
                My dashboard
              </Link>
            ) : (
              <Link
                href="/login"
                className="rounded-lg px-4 py-2.5 text-base font-medium text-foreground transition-colors hover:bg-background hover:text-primary"
              >
                Get started
              </Link>
            )}
          </div>
        </div>

        <button
          type="button"
          aria-label={
            isMenuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="grid size-10 place-items-center rounded-lg text-foreground transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:hidden"
        >
          {isMenuOpen ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
            >
              <path
                d="m6 6 12 12M18 6 6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
            >
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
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
                className="rounded-lg px-3 py-3 text-[15px] font-medium text-foreground transition-colors hover:bg-background hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
            <div
              aria-hidden={!showAuth}
              className={`mt-2 flex gap-3 border-t border-border pt-4 transition-opacity duration-300 ease-out ${showAuth ? "opacity-100" : "pointer-events-none opacity-0"}`}
            >
              {isMounted && user ? (
                <Link
                  href={dashboardPath(user.role)}
                  onClick={closeMenu}
                  className="rounded-lg px-4 py-2.5 text-center text-base font-medium text-foreground transition-colors hover:bg-background hover:text-primary"
                >
                  My dashboard
                </Link>
              ) : (
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className="rounded-lg px-4 py-2.5 text-center text-base font-medium text-foreground transition-colors hover:bg-background hover:text-primary"
                >
                  Get started
                </Link>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
