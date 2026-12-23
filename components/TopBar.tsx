"use client";

import { useState } from "react";

export default function TopBar() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <aside
      aria-label="RideNao announcements"
      className="relative overflow-hidden bg-primary text-white"
    >
      <div className="relative flex min-h-10 items-center pr-12 sm:pr-16">
        <div
          className="topbar-marquee flex w-max shrink-0 items-center py-2 text-xs font-medium sm:text-sm"
          aria-label="Browse cars for your next trip. Find a ride that fits your plans. Book your rental with RideNao today."
        >
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1}
              className="flex shrink-0 items-center"
            >
              <span className="px-6">Find a car that fits your plans</span>
              <span aria-hidden="true" className="text-accent">
                ✦
              </span>
              <span className="px-6">Browse rides for your next trip</span>
              <span aria-hidden="true" className="text-accent">
                ✦
              </span>
              <span className="px-6">Your next ride starts with RideNao</span>
              <span aria-hidden="true" className="text-accent">
                ✦
              </span>
              <span className="px-6">Find a car that fits your plans</span>
              <span aria-hidden="true" className="text-accent">
                ✦
              </span>
              <span className="px-6">Browse rides for your next trip</span>
              <span aria-hidden="true" className="text-accent">
                ✦
              </span>
              <span className="px-6">Your next ride starts with RideNao</span>
              <span aria-hidden="true" className="text-accent">
                ✦
              </span>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setIsVisible(false)}
          aria-label="Close announcement"
          className="absolute right-0 top-1/2 z-20 grid size-8 -translate-y-1/2 place-items-center  bg-primary text-white/90 transition-colors hover:bg-primary-hover hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white "
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-4"
            fill="none"
          >
            <path
              d="m6 6 12 12M18 6 6 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </aside>
  );
}
