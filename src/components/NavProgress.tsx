"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** True for a plain left click on a link to another page of this site. */
function isPageLink(e: MouseEvent): URL | null {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const a = (e.target as Element | null)?.closest?.("a[href]");
  if (!(a instanceof HTMLAnchorElement) || (a.target && a.target !== "_self") || a.hasAttribute("download")) return null;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return null;
  if (url.pathname === location.pathname && url.search === location.search) return null;
  return url;
}

/**
 * A thin bar along the top that starts the moment a link is clicked and finishes when the new
 * page arrives, so a page that takes a moment never looks like the click did nothing.
 */
export function NavProgress() {
  const path = usePathname();
  const [state, setState] = useState<"idle" | "going" | "done">("idle");

  useEffect(() => {
    const onClick = (e: MouseEvent) => isPageLink(e) && setState("going");
    // Capture phase: Next.js links cancel the click's default action, so listen before they do.
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    setState((s) => (s === "going" ? "done" : s));
  }, [path]);

  useEffect(() => {
    if (state === "idle") return;
    // Finish fading out, or give up if the page never changed (an error page, a cancelled click).
    const timer = window.setTimeout(() => setState("idle"), state === "done" ? 400 : 12000);
    return () => window.clearTimeout(timer);
  }, [state]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
      <div
        className="nav-progress h-full origin-left bg-cyan"
        style={{
          transform: `scaleX(${state === "idle" ? 0 : state === "going" ? 0.85 : 1})`,
          opacity: state === "idle" ? 0 : 1,
          transition:
            state === "going" ? "transform 8s cubic-bezier(0.1, 0.8, 0.2, 1)" : state === "done" ? "transform 0.2s ease-out, opacity 0.3s 0.15s" : "none",
        }}
      />
    </div>
  );
}
