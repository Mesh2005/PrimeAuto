"use client";
import { scrollToY } from "./SmoothScroll";

export function BackToTop() {
  return (
    <button type="button" onClick={() => scrollToY(0)} className="group inline-flex min-h-11 items-center gap-3 font-semibold text-white md:ml-auto">
      Back to top
      <span className="flex size-10 items-center justify-center rounded-full border border-white/40 transition-colors group-hover:border-cyan group-hover:bg-cyan group-hover:text-deep">
        <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M10 16V4M5 9l5-5 5 5" />
        </svg>
      </span>
    </button>
  );
}
