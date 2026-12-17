"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { exportHref } from "@/lib/site";
import { useReducedMotion } from "@/lib/motion";
import { SceneBoundary, useOnScreen } from "./Scene3D";
import type { Route } from "./three/GlobeScene";

const GlobeScene = dynamic(() => import("./three/GlobeScene"), { ssr: false });

const REGIONS = [
  { name: "Africa", focus: { lat: 2, lng: 20 } },
  { name: "Middle East", focus: { lat: 28, lng: 44 } },
  { name: "Europe", focus: { lat: 50, lng: 10 } },
  { name: "South America", focus: { lat: -14, lng: -56 } },
];
// Illustrative points inside each region, not a list of the countries served.
const ROUTES: Route[] = [
  { lat: -1, lng: 37, region: 0 }, { lat: 7, lng: 4, region: 0 }, { lat: 30, lng: 31, region: 0 }, { lat: -26, lng: 28, region: 0 }, { lat: 5, lng: -1, region: 0 },
  { lat: 24, lng: 46, region: 1 }, { lat: 31, lng: 36, region: 1 }, { lat: 33, lng: 44, region: 1 }, { lat: 18, lng: 55, region: 1 },
  { lat: 51, lng: 0, region: 2 }, { lat: 52, lng: 13, region: 2 }, { lat: 41, lng: 12, region: 2 }, { lat: 40, lng: -4, region: 2 },
  { lat: -23, lng: -47, region: 3 }, { lat: -34, lng: -58, region: 3 }, { lat: -33, lng: -71, region: 3 }, { lat: 5, lng: -74, region: 3 },
];

export function GlobeSection() {
  const [region, setRegion] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const origin = useRef<HTMLSpanElement>(null);
  const near = useOnScreen(box, "200px");
  const reduced = useReducedMotion();
  // Build the globe while the visitor is still reading the top of the page, so reaching it causes no hitch.
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setLoaded(true), 6000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section className="overflow-hidden bg-ice">
      <div className="wrap grid items-center gap-8 py-16 lg:grid-cols-[1fr_1.25fr] lg:py-24">
        <div>
          <h2 className="rise text-[clamp(2rem,4vw,3.25rem)] text-navy">We export worldwide</h2>
          <p className="rise mt-4 max-w-md text-lg text-muted">Vehicles, spares, and machinery, shipped from Dubai to buyers in Africa, the Middle East, Europe and South America.</p>
          <div role="group" aria-label="Export regions" className="rise mt-8 max-w-md border-t border-line">
            {REGIONS.map((r, i) => (
              <button
                key={r.name}
                type="button"
                aria-pressed={i === region}
                onClick={() => setRegion(i)}
                className="group flex min-h-16 w-full items-center justify-between border-b border-line text-left text-xl font-semibold text-muted transition-colors hover:text-navy aria-pressed:text-navy"
              >
                {r.name}
                <span className="h-1 w-10 origin-right scale-x-0 rounded bg-mid transition-transform duration-300 group-aria-pressed:scale-x-100" />
              </button>
            ))}
          </div>
          <Link href={exportHref(REGIONS[region].name)} className="btn mt-8 bg-navy text-white hover:bg-blue">Ask about export</Link>
        </div>
        <div ref={box} className="relative -mx-4 aspect-square max-h-[42rem] lg:mx-0 lg:w-full">
          {(loaded || near) && (
            <SceneBoundary>
              <GlobeScene origin={origin} routes={ROUTES} region={region} focus={REGIONS[region].focus} active={near} reduced={reduced} />
            </SceneBoundary>
          )}
          <span ref={origin} className="invisible absolute left-0 top-0 rounded-full bg-navy px-3 py-1 text-sm font-semibold text-white">Dubai</span>
        </div>
      </div>
    </section>
  );
}
