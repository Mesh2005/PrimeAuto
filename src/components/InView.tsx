"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Marks its content `data-seen` while on screen, so illustrations only move when visible. */
export function InView({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      el.dataset.seen = String(e.isIntersecting);
      if (e.isIntersecting) el.dataset.entered = "true";
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
