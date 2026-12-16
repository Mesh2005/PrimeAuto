"use client";
import { setMotion, useReducedMotion } from "@/lib/motion";

/** Footer switch for visitors who want more, or less, movement than their system setting gives. */
export function MotionToggle() {
  const reduced = useReducedMotion();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!reduced}
      onClick={() => setMotion(reduced ? "full" : "reduced")}
      className="group inline-flex min-h-11 items-center gap-3"
    >
      Animations
      <span className="flex h-6 w-11 items-center rounded-full border border-current p-0.5">
        <span className="size-4 rounded-full bg-current opacity-60 transition-transform group-aria-checked:translate-x-5 group-aria-checked:opacity-100" />
      </span>
    </button>
  );
}
