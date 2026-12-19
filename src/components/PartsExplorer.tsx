"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState, type PointerEvent } from "react";
import { useReducedMotion } from "@/lib/motion";
import { SceneBoundary, useNearOnce, useOnScreen } from "./Scene3D";
import type { PartsInput, ScenePart } from "./three/PartsScene";

const PartsScene = dynamic(() => import("./three/PartsScene"), { ssr: false });

const [FRONT, REAR] = [1.726, -1.524]; // axle positions along the car

/** Each part: what it does, where its marker sits, and the camera angle that shows it best. */
const PARTS: (ScenePart & { name: string; body: string })[] = [
  { name: "Engine", body: "Turns fuel into the power that drives the car.", system: "engine", spot: [1.48, 0.8, 0], shot: { focus: [1.48, 0.6, 0], az: 55, el: 30, dist: 4.6 } },
  { name: "Transmission", body: "Gearbox and shafts that carry the engine’s power to the wheels.", system: "transmission", spot: [0.85, 0.4, 0], shot: { focus: [0.4, 0.34, 0], az: 22, el: 26, dist: 5 } },
  { name: "Radiator", body: "Keeps the engine cool by passing coolant through the air.", system: "radiator", spot: [2.42, 0.62, 0.3], shot: { focus: [2.4, 0.5, 0], az: 72, el: 18, dist: 4.2 } },
  { name: "Battery", body: "Starts the engine and powers the lights and electrics.", system: "battery", spot: [-2.1, 0.6, 0.36], shot: { focus: [-2.1, 0.45, 0.36], az: -55, el: 30, dist: 4 } },
  { name: "Steering", body: "Rack, track rods and column that turn the front wheels.", system: "steering", spot: [FRONT + 0.2, 0.32, -0.45], shot: { focus: [FRONT, 0.4, 0], az: 58, el: 34, dist: 3.9 } },
  { name: "Fuel tank", body: "Holds the petrol or diesel, with its filler pipe.", system: "fuelTank", spot: [-0.95, 0.56, 0], shot: { focus: [-0.95, 0.4, 0.1], az: 12, el: 58, dist: 4.4 } },
  { name: "Brakes", body: "Discs and callipers that slow and stop the car.", system: "brakes", spot: [FRONT, 0.47, 0.73], shot: { focus: [FRONT, 0.36, 0.7], az: 16, el: 10, dist: 3.1 } },
  { name: "Suspension", body: "Springs, dampers and arms that soak up the road.", system: "suspension", spot: [FRONT, 0.66, 0.6], shot: { focus: [FRONT, 0.45, 0.55], az: 34, el: 16, dist: 3.4 } },
  { name: "Axles", body: "Differentials and shafts that turn the wheels.", system: "axles", spot: [REAR, 0.36, 0], shot: { focus: [REAR, 0.35, 0], az: -36, el: 22, dist: 4.4 } },
  { name: "Exhaust", body: "Pipes and silencers that carry gases away quietly.", system: "exhaust", spot: [-2.1, 0.3, 0.5], shot: { focus: [-1.1, 0.27, 0.3], az: -32, el: 10, dist: 5.4 } },
  { name: "Wheels and tyres", body: "Grip the road and carry the car’s weight.", system: "wheels", spot: [REAR, 0.36, 0.86], shot: { focus: [0.1, 0.4, 0.4], az: 8, el: 10, dist: 7 } },
  { name: "Chassis", body: "Rails and cross members the whole car is built on.", system: "frame", spot: [0.1, 0.2, 0.6], shot: { focus: [0, 0.3, 0], az: 26, el: 40, dist: 7.4 } },
];
const HALF = PARTS.length / 2;

const enquiryFor = (name: string) => `/enquire?${new URLSearchParams({ interest: "spares", note: `I am looking for ${name.toLowerCase()} parts for my vehicle.` })}`;

function PartButton({ i, pick, onPick }: { i: number; pick: number | null; onPick: (i: number) => void }) {
  const p = PARTS[i];
  return (
    <li>
      <button
        type="button"
        aria-pressed={pick === i}
        onClick={() => onPick(i)}
        className="group flex w-full items-start gap-3 rounded-xl border border-line bg-white p-3 text-left transition-colors hover:border-mid aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-white lg:p-4"
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ice text-sm font-semibold text-navy group-aria-pressed:bg-cyan group-aria-pressed:text-deep">{i + 1}</span>
        <span>
          <span className="block font-semibold leading-tight text-navy group-aria-pressed:text-white">{p.name}</span>
          <span className="mt-1 block text-sm leading-snug text-muted group-aria-pressed:text-white/80 max-lg:hidden">{p.body}</span>
        </span>
      </button>
    </li>
  );
}

/** A see-through car: pick a part to fly to it and light it up, or show them all. */
export function PartsExplorer() {
  const root = useRef<HTMLDivElement>(null);
  const active = useOnScreen(root, "200px");
  const near = useNearOnce(root);
  const reduced = useReducedMotion();
  const input = useRef<PartsInput>({ pick: null, yaw: 0, dragging: false });
  const markers = useRef<(HTMLElement | null)[]>([]);
  const drag = useRef<{ x: number; yaw: number; moved: boolean } | null>(null);
  const [pick, setPick] = useState<number | null>(null);

  const stage = useRef<HTMLDivElement>(null);
  const choose = (i: number | null, fromList = false) => {
    const next = i === pick ? null : i;
    setPick(next);
    input.current.pick = next;
    // Back to the scripted angle, so the camera shows the part from its best side.
    if (next !== null) input.current.yaw = Math.round(input.current.yaw / (Math.PI * 2)) * Math.PI * 2;
    // On phones the list sits under the car: bring the car back into view to watch the part light up.
    const box = stage.current?.getBoundingClientRect();
    if (fromList && box && (box.top < 0 || box.bottom > window.innerHeight)) stage.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
  };
  const pickFromList = (i: number) => choose(i, true);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, yaw: input.current.yaw, moved: false };
    input.current.dragging = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    if (Math.abs(e.clientX - d.x) > 4) d.moved = true;
    input.current.yaw = d.yaw - (e.clientX - d.x) * 0.008;
  };
  const onUp = () => {
    drag.current = null;
    input.current.dragging = false;
  };

  const picked = pick === null ? null : PARTS[pick];

  return (
    <div ref={root} className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)_minmax(0,1fr)] lg:gap-5">
      <ul className="grid grid-cols-2 gap-2 max-[340px]:grid-cols-1 max-lg:order-2 sm:grid-cols-3 lg:grid-cols-1 lg:content-center lg:gap-3">
        {PARTS.slice(0, HALF).map((_, i) => <PartButton key={i} i={i} pick={pick} onPick={pickFromList} />)}
      </ul>

      <div ref={stage} className="relative h-[min(68svh,34rem)] overflow-hidden rounded-3xl studio lg:h-auto lg:min-h-[38rem]">
        <div
          className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onLostPointerCapture={onUp}
        >
          {near && (
            <SceneBoundary>
              <PartsScene parts={PARTS} input={input} markers={markers} active={active} reduced={reduced} />
            </SceneBoundary>
          )}
        </div>

        {PARTS.map((p, i) => (
          <button
            key={p.name}
            ref={(el) => { markers.current[i] = el; }}
            type="button"
            tabIndex={-1}
            aria-hidden
            onClick={() => choose(i)}
            className="absolute left-0 top-0 flex items-center gap-1.5 opacity-0 transition-opacity duration-300 will-change-transform"
          >
            <span className={`flex size-7 items-center justify-center rounded-full text-sm font-semibold shadow-lg shadow-deep/40 ring-2 ${pick === i ? "bg-cyan text-deep ring-white" : "bg-white text-navy ring-cyan/60"}`}>{i + 1}</span>
          </button>
        ))}

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
          <p className="rounded-full bg-deep/60 px-3 py-1.5 text-sm text-white/90">{picked ? `${pick! + 1} of ${PARTS.length}` : "Pick a part. Drag to turn the car."}</p>
          <button
            type="button"
            onClick={() => choose(null)}
            aria-pressed={pick === null}
            className="btn pointer-events-auto min-h-10 bg-white px-4 py-1.5 text-sm text-navy hover:bg-cyan aria-pressed:bg-cyan aria-pressed:text-deep"
          >
            Show all
          </button>
        </div>

        {picked && (
          <div key={pick} className="pop-in absolute inset-x-3 bottom-3 rounded-2xl bg-white p-4 shadow-xl shadow-deep/30 sm:inset-x-auto sm:left-4 sm:max-w-sm sm:p-5" aria-live="polite">
            <p className="text-sm font-semibold text-mid">Part {pick! + 1}</p>
            <h3 className="mt-0.5 text-2xl text-navy">{picked.name}</h3>
            <p className="mt-1.5 text-muted">{picked.body}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={enquiryFor(picked.name)} className="btn min-h-10 bg-navy px-4 py-2 text-sm text-white hover:bg-blue">Request this part</Link>
              <button type="button" onClick={() => choose(null)} className="btn min-h-10 border border-navy px-4 py-2 text-sm text-navy hover:bg-ice">Show all</button>
            </div>
          </div>
        )}
      </div>

      <ul className="grid grid-cols-2 gap-2 max-lg:order-3 sm:grid-cols-3 lg:grid-cols-1 lg:content-center lg:gap-3">
        {PARTS.slice(HALF).map((_, i) => <PartButton key={i + HALF} i={i + HALF} pick={pick} onPick={pickFromList} />)}
      </ul>
    </div>
  );
}
