"use client";
import { useSyncExternalStore } from "react";
import { MOTION_KEY } from "./motion-script";

/**
 * Motion follows the visitor's system setting until they choose for themselves on the site.
 * The result lives in <html data-motion>, so CSS and the 3D scenes always agree.
 */
const EVENT = "motionchange";

const isReduced = () => document.documentElement.dataset.motion === "reduced";

export function setMotion(value: "full" | "reduced") {
  document.documentElement.dataset.motion = value;
  try {
    localStorage.setItem(MOTION_KEY, value);
  } catch {
    // Private browsing: the choice lasts until the page is closed.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(update: () => void) {
  window.addEventListener(EVENT, update);
  return () => window.removeEventListener(EVENT, update);
}

export const useReducedMotion = () => useSyncExternalStore(subscribe, isReduced, () => false);
