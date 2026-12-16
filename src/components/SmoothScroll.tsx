"use client";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useReducedMotion } from "@/lib/motion";

let lenis: Lenis | null = null;

/** Scrolls the page to a position, gliding there when smooth scrolling is on. */
export function scrollToY(top: number) {
  if (lenis) lenis.scrollTo(top, { duration: 1.4 });
  else window.scrollTo({ top });
}

/**
 * Eases mouse-wheel steps into one continuous glide. Touch screens and trackpads that
 * already scroll smoothly keep their own feel, and it stays off for reduced motion.
 */
export function SmoothScroll() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    // Links stop the glide, and each page starts fresh, so momentum never carries over.
    const instance = new Lenis({ autoRaf: true, respectReducedMotion: false, lerp: 0.11, anchors: true, stopInertiaOnNavigate: true });
    lenis = instance;
    return () => {
      instance.destroy();
      if (lenis === instance) lenis = null;
    };
  }, [pathname, reduced]);
  return null;
}
