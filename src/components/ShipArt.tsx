"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/motion";
import { SceneBoundary, useOnScreen } from "./Scene3D";

const ShipScene = dynamic(() => import("./three/ShipScene"), { ssr: false });

/** True once the panel after this one has slid over it. It is still "on screen" then, only hidden. */
function useCovered(ref: React.RefObject<HTMLElement | null>) {
  const [covered, setCovered] = useState(false);
  useEffect(() => {
    const next = ref.current?.closest("section")?.nextElementSibling;
    if (!next) return;
    const io = new IntersectionObserver(([e]) => setCovered(e.isIntersecting), { rootMargin: "100000px 0px -80% 0px" });
    io.observe(next);
    return () => io.disconnect();
  }, [ref]);
  return covered;
}

/** Our container ship at sea: a still picture that comes to life once the 3D scene has loaded. */
export function ShipArt() {
  const box = useRef<HTMLDivElement>(null);
  const near = useOnScreen(box, "400px");
  const onScreen = useOnScreen(box);
  const covered = useCovered(box);
  const reduced = useReducedMotion();
  const [wanted, setWanted] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    if (near && !covered && !reduced) setWanted(true);
  }, [near, covered, reduced]);

  return (
    <div ref={box} role="img" aria-label="A PrimeLines Auto container ship at sea, loaded with containers" className="relative aspect-[18/13] max-h-[min(72svh,40rem)] w-full overflow-hidden rounded-3xl bg-[#9fc0da]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/ship.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />
      {wanted && !reduced && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "" : "opacity-0"}`}>
          <SceneBoundary>
            <ShipScene active={onScreen && !covered} onReady={onReady} />
          </SceneBoundary>
        </div>
      )}
    </div>
  );
}
