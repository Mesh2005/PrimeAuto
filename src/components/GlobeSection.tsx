"use client";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { useReducedMotion } from "@/lib/motion";
import { SceneBoundary, useNearOnce, useOnScreen } from "./Scene3D";
import type { Route } from "./three/GlobeScene";

const GlobeScene = dynamic(() => import("./three/GlobeScene"), { ssr: false });

const REGIONS = [
  { name: "Africa", focus: { lat: 2, lng: 20 } },
  { name: "Middle East", focus: { lat: 28, lng: 44 } },
  { name: "Asia", focus: { lat: 22, lng: 98 } },
  { name: "Australia", focus: { lat: -27, lng: 134 } },
  { name: "Europe", focus: { lat: 50, lng: 10 } },
  { name: "Americas", focus: { lat: 8, lng: -82 } },
];
// Illustrative points inside each region, not a list of the countries served.
const ROUTES: Route[] = [
  { lat: -1, lng: 37, region: 0 }, { lat: 7, lng: 4, region: 0 }, { lat: 30, lng: 31, region: 0 }, { lat: -26, lng: 28, region: 0 }, { lat: 5, lng: -1, region: 0 },
  { lat: 24, lng: 46, region: 1 }, { lat: 31, lng: 36, region: 1 }, { lat: 33, lng: 44, region: 1 }, { lat: 18, lng: 55, region: 1 }, { lat: 29.4, lng: 48, region: 1 },
  { lat: 6.9, lng: 79.9, region: 2 }, { lat: 19, lng: 73, region: 2 }, { lat: 14, lng: 100, region: 2 }, { lat: 1, lng: 104, region: 2 }, { lat: 31, lng: 121, region: 2 }, { lat: 36, lng: 140, region: 2 },
  { lat: -34, lng: 151, region: 3 }, { lat: -38, lng: 145, region: 3 }, { lat: -27.5, lng: 153, region: 3 }, { lat: -32, lng: 116, region: 3 }, { lat: -35, lng: 138.6, region: 3 },
  { lat: 51, lng: 0, region: 4 }, { lat: 52, lng: 13, region: 4 }, { lat: 41, lng: 12, region: 4 }, { lat: 40, lng: -4, region: 4 },
  { lat: 40.7, lng: -74, region: 5 }, { lat: 34, lng: -118, region: 5 }, { lat: 43.7, lng: -79.4, region: 5 }, { lat: 19.4, lng: -99, region: 5 },
  { lat: -23, lng: -47, region: 5 }, { lat: -34, lng: -58, region: 5 }, { lat: -33, lng: -71, region: 5 }, { lat: 5, lng: -74, region: 5 },
];

export function GlobeSection() {
  const [region, setRegion] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const near = useOnScreen(box, "200px");
  const reduced = useReducedMotion();
  // Built a screen ahead of the visitor, so reaching it causes no hitch and the top of the page loads alone.
  const loaded = useNearOnce(box);

  return (
    <section className="overflow-hidden bg-ice">
      <div className="wrap grid items-center gap-8 py-16 lg:grid-cols-[1fr_1.25fr] lg:py-24">
        <div>
          <h2 className="rise text-[clamp(2rem,4vw,3.25rem)] text-navy">Global markets</h2>
          <p className="rise mt-2 text-xl font-semibold text-mid">From us to you</p>
          <div role="group" aria-label="Export regions" className="rise mt-6 max-w-md border-t border-line">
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
        </div>
        <div ref={box} className="relative -mx-4 aspect-square max-h-[42rem] lg:mx-0 lg:w-full">
          {loaded && (
            <SceneBoundary>
              <GlobeScene routes={ROUTES} region={region} focus={REGIONS[region].focus} active={near} reduced={reduced} />
            </SceneBoundary>
          )}
        </div>
      </div>
    </section>
  );
}
