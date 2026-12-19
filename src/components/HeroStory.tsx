"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { preload } from "react-dom";
import { setMotion, useReducedMotion } from "@/lib/motion";
import { BODY_STYLES, brandHref, CAR_PAINTS } from "@/lib/site";
import { BrandLogo } from "./BrandLogo";
import { SceneBoundary, useOnScreen } from "./Scene3D";
import { scrollToY } from "./SmoothScroll";
import type { HeroInput } from "./three/HeroScene";

const HeroScene = dynamic(() => import("./three/HeroScene"), { ssr: false });

/** Each colour belongs to one car: `car` is its place in BODY_STYLES (0 sedan, 1 SUV, 2 hatchback). */
const PAINTS = [
  { name: "Red", hex: CAR_PAINTS.red, car: 1 },
  { name: "White", hex: CAR_PAINTS.white, car: 0 },
  { name: "Black", hex: CAR_PAINTS.black, car: 2 },
];
/** Body colour of each car, in BODY_STYLES order: white sedan, red SUV, black hatchback. */
const CAR_COLOURS = BODY_STYLES.map((_, k) => PAINTS.find((p) => p.car === k)!.hex);

const CHAPTERS = [
  {
    title: "A worry-free buying experience",
    body: "From vehicle inspection and documentation to import arrangements, our team takes care of every step.",
    link: { href: "/#how-to-buy", label: "See how to buy" },
  },
  {
    title: "From parts, down to the springs",
    body: "From routine maintenance parts to harder-to-find components, we source motor spares with clear pricing and delivery coordination.",
    link: { href: "/services", label: "See our services" },
  },
  {
    title: "Paperwork done, keys in hand",
    body: "Sign the deal and we handle the paperwork until delivery. All you have to do is drive away with confidence.",
    link: { href: "/enquire", label: "Start an enquiry" },
  },
];

const NAV_LABELS = ["Welcome", "Checks", "Parts", "Handover"];

// One screen of scrolling per chapter: no extra run-out between them.
const SECTION = "flex h-[calc(100svh-4.5rem)] flex-col";
// On phones the bottom padding keeps the text clear of the floating chat and WhatsApp buttons.
const PANEL = "wrap flex h-[calc(100svh-4.5rem)] flex-col justify-end pt-10 pb-20 sm:pb-8 lg:justify-center lg:pt-16 lg:pb-24";

const CAR_FILES = ["bmw-7-series", "toyota-land-cruiser-300", "mini-cooper-s"];

export function HeroStory() {
  // Fetch the cars alongside the page rather than after its scripts have run.
  for (const file of CAR_FILES) preload(`/models/${file}.glb`, { as: "fetch", crossOrigin: "anonymous", fetchPriority: "low" });
  const root = useRef<HTMLElement>(null);
  const input = useRef<HeroInput>({ chapter: 0, yaw: 0, pick: null });
  const captions = useRef<(HTMLElement | null)[]>([]);
  const drag = useRef<{ x: number; yaw: number; speed: number } | null>(null);
  const [paint, setPaint] = useState<(typeof PAINTS)[number] | null>(null);
  // Picking a colour keeps its car and sends the other two away; picking it again brings them back.
  const choose = (p: (typeof PAINTS)[number]) => {
    const next = p === paint ? null : p;
    setPaint(next);
    input.current.pick = next ? next.car : null;
  };
  const [current, setCurrent] = useState(0);
  const active = useOnScreen(root);
  const reduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      const el = root.current;
      if (!el) return;
      const section = el.offsetHeight / (CHAPTERS.length + 1);
      const c = Math.min(CHAPTERS.length, Math.max(0, (window.scrollY - el.offsetTop + 72) / section));
      input.current.chapter = c;
      setCurrent(Math.round(c));
      if (c > 0.35 && !drag.current) input.current.yaw = Math.round(input.current.yaw / (Math.PI * 2)) * Math.PI * 2; // scrolling takes the car back to its scripted angle
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const goTo = (i: number) => {
    const el = root.current;
    if (!el) return;
    const top = el.offsetTop - 72 + (el.offsetHeight / (CHAPTERS.length + 1)) * i;
    scrollToY(Math.max(0, top));
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, yaw: input.current.yaw, speed: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.buttons) drag.current = null; // released outside the window
    const d = drag.current;
    if (!d) return;
    const yaw = d.yaw + (e.clientX - d.x) * 0.008;
    d.speed = d.speed * 0.6 + (yaw - input.current.yaw) * 0.4;
    input.current.yaw = yaw;
  };
  const onUp = () => {
    // Let go mid-swing and the car carries on turning a little.
    if (drag.current && !reduced) input.current.yaw += Math.max(-1, Math.min(1, drag.current.speed * 7));
    drag.current = null;
  };

  return (
    <section ref={root} className="relative bg-deep text-white" aria-label="Introduction">
      <div
        className="sticky top-18 h-[calc(100svh-4.5rem)] cursor-grab touch-pan-y select-none overflow-hidden studio active:cursor-grabbing lg:[--studio-x:66%]"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onLostPointerCapture={onUp}
      >
        <SceneBoundary>
          {/* The cars always drive in on load and drive off when a colour is picked, whatever the system motion setting. */}
          <HeroScene input={input} captions={captions} paints={CAR_COLOURS} active={active} reduced={false} />
        </SceneBoundary>
        {BODY_STYLES.map(({ title, car, brands }, i) => (
          <div key={title} ref={(el) => { captions.current[i] = el; }} className="invisible absolute left-0 top-0 flex [@media(max-height:740px)]:max-lg:hidden flex-col items-center gap-1.5 will-change-transform" onPointerDown={(e) => e.stopPropagation()}>
            <p className="whitespace-nowrap text-center text-sm font-semibold leading-5 max-xl:text-xs">
              <span className="max-sm:hidden">{car}</span>
              <span className="block font-normal text-white/80 max-sm:font-semibold max-sm:text-white">{title}</span>
            </p>
            <ul className="flex overflow-hidden rounded-lg bg-white max-xl:hidden">
              {brands.map((b) => (
                <li key={b.slug}>
                  <Link href={brandHref(b.slug, { model: title })} draggable={false} aria-label={`Enquire about a ${b.name} ${title === "SUV" ? title : title.toLowerCase()}`} className="flex h-11 w-14 cursor-pointer items-center justify-center p-2 transition-colors hover:bg-cyan/25">
                    <BrandLogo slug={b.slug} still className="max-h-full max-w-full object-contain" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <nav aria-label="Story" className="absolute bottom-8 left-0 right-0 max-lg:hidden" onPointerDown={(e) => e.stopPropagation()}>
          <ol className="wrap flex gap-3">
            {NAV_LABELS.map((label, i) => (
              <li key={label} className="w-32">
                <button type="button" aria-current={i === current ? "step" : undefined} onClick={() => goTo(i)} className="group flex min-h-11 w-full flex-col justify-end gap-2 text-left text-sm text-white/75 transition-colors hover:text-white aria-[current]:text-white">
                  {label}
                  <span className="h-0.5 w-full bg-white/30"><span className="block h-full origin-left scale-x-0 bg-cyan transition-transform duration-500 group-aria-[current]:scale-x-100" /></span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <div className="pointer-events-none relative -mt-[calc(100svh-4.5rem)] [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        <div className={SECTION}>
          <div className={`${PANEL} intro`}>
            <h1 className="max-w-xl text-[clamp(2rem,min(4.6vw,7.2svh),4rem)] leading-[1.04]">
              <span className="block">Sourcing quality!</span>
              <span className="block">Delivering trust!</span>
            </h1>
            <p className="mt-3 max-w-md text-white/85 sm:text-lg">
              Your trusted import and export partner in all kinds of vehicles, from used to brand new, along with motor spares and machinery.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/brands" className="btn bg-cyan text-deep hover:bg-white">Choose your vehicle</Link>
              <Link href="/enquire" className="btn border border-white/50 text-white hover:bg-white hover:text-navy">Enquire</Link>
            </div>
            <div role="group" aria-label="Car colour" className="mt-6 flex flex-wrap items-center lg:mt-10">
              {PAINTS.map((p) => (
                <button
                  key={p.hex}
                  type="button"
                  aria-label={`${p.name} ${BODY_STYLES[p.car].title}`}
                  aria-pressed={p === paint}
                  onClick={() => choose(p)}
                  className="group flex size-11 items-center justify-center first:-ml-2"
                >
                  <span className="size-7 rounded-full border-2 border-white/60 ring-cyan ring-offset-2 ring-offset-navy transition-shadow group-hover:border-white group-aria-pressed:ring-2" style={{ background: p.hex }} />
                </button>
              ))}
              <span className="ml-3 text-sm text-white/80 max-sm:sr-only">{paint ? `${paint.name} ${BODY_STYLES[paint.car].title}. Pick ${paint.name.toLowerCase()} again to see all three.` : "Pick a colour to choose a car. Drag to turn the cars."}</span>
              {reduced && (
                <button type="button" onClick={() => setMotion("full")} className="ml-3 inline-flex min-h-11 whitespace-nowrap items-center gap-2 font-semibold sm:ml-0 sm:basis-full underline underline-offset-4 hover:text-cyan">
                  <svg viewBox="0 0 12 12" className="size-3" aria-hidden><path d="M2 1 L11 6 L2 11Z" fill="currentColor" /></svg>
                  Play animations
                </button>
              )}
            </div>
          </div>
        </div>
        {CHAPTERS.map((c) => (
          <div key={c.title} className={SECTION}>
            <div className={PANEL}>
              <h2 className="max-w-lg text-[clamp(2rem,4.2vw,3.5rem)]">{c.title}</h2>
              <p className="mt-4 max-w-md text-white/85 sm:text-lg">{c.body}</p>
              <div className="mt-6">
                <Link href={c.link.href} className="btn border border-white/50 text-white hover:bg-white hover:text-navy">{c.link.label}</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
