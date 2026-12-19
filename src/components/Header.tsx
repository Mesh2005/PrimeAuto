"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { NAV } from "@/lib/site";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const links = useRef<HTMLElement>(null);
  // True when the menu links don't fit beside the logo and buttons (a narrow window, or a language
  // with longer words): the menu button takes over, as on smaller screens.
  const [crowded, setCrowded] = useState(false);
  const crowdedRef = useRef(false);

  useEffect(() => {
    const nav = links.current;
    if (!nav) return;
    const measure = () => {
      const items = [...nav.children] as HTMLElement[];
      const gap = parseFloat(getComputedStyle(nav).columnGap) || 0;
      const needed = items.reduce((sum, el) => sum + el.getBoundingClientRect().width, 0) + gap * Math.max(0, items.length - 1);
      const tooWide = needed > 0 && needed > nav.clientWidth + 1;
      crowdedRef.current = tooWide;
      setCrowded(tooWide);
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(nav);
    [...nav.children].forEach((el) => sizes.observe(el));
    const words = new MutationObserver(measure); // Google Translate swaps the link text
    words.observe(nav, { subtree: true, childList: true, characterData: true });
    return () => {
      sizes.disconnect();
      words.disconnect();
    };
  }, []);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const wide = window.matchMedia("(min-width: 1280px)");
    const onWide = () => wide.matches && !crowdedRef.current && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <header style={{ viewTransitionName: "site-header" }} className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="flex h-18 items-center justify-between gap-2 sm:gap-6 px-[clamp(1rem,3vw,2.5rem)]">
        {/* On phones the logo scales with the screen, so it always leaves room for the language and menu buttons. */}
        <Link href="/" className="flex shrink-0 items-center gap-2 sm:gap-3" aria-label="PrimeLines Auto, home">
          <Image src="/logo-mark-transparent.png" alt="" width={663} height={280} priority sizes="110px" className="h-[clamp(1.3rem,calc((100vw_-_132px)*0.147),2.5rem)] w-auto sm:h-10" />
          <span translate="no" className="notranslate whitespace-nowrap text-[clamp(0.65rem,calc((100vw_-_132px)*0.07),1.2rem)] leading-none display text-navy sm:text-[1.35rem] xl:text-[1.6rem]">
            PrimeLines <span className="text-mid">Auto</span>
          </span>
        </Link>

        <nav ref={links} aria-label="Main" aria-hidden={crowded || undefined} className={`hidden min-w-0 flex-1 items-center justify-center gap-1 overflow-hidden xl:flex ${crowded ? "invisible" : ""}`}>
          {NAV.filter(({ href }) => href !== "/enquire").map(({ label, href }) => {
            const current = path === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                className="relative flex min-h-11 items-center whitespace-nowrap px-2 font-medium text-ink after:absolute after:inset-x-2 after:bottom-1 2xl:px-3 2xl:after:inset-x-3 after:h-0.5 after:origin-left after:scale-x-0 after:bg-mid after:transition-transform hover:text-mid hover:after:scale-x-100 aria-[current=page]:text-mid"
              >
                {label}
                {current && (
                  <ViewTransition name="nav-current" share="nav-move" default="none">
                    <span className="absolute inset-x-2 bottom-1 h-0.5 bg-mid 2xl:inset-x-3" />
                  </ViewTransition>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center xl:gap-2">
        <Link href="/enquire" aria-current={path === "/enquire" ? "page" : undefined} className="btn hidden min-h-11 bg-navy py-2 text-white hover:bg-blue xl:inline-flex">
          Enquire
        </Link>
        <LanguageSwitcher />
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
          className={`-mr-2 flex size-12 items-center justify-center text-navy ${crowded ? "" : "xl:hidden"}`}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d={open ? "M5 5l14 14M19 5L5 19" : "M3 7h18M3 12h18M3 17h18"} />
          </svg>
        </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Main" className={`fixed inset-x-0 bottom-0 top-18 overflow-y-auto bg-white ${crowded ? "" : "xl:hidden"}`}>
          <ul className="wrap divide-y divide-line py-2">
            {NAV.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={path === href ? "page" : undefined}
                  className="flex min-h-16 items-center text-2xl display text-navy aria-[current=page]:text-mid"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
