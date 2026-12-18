"use client";
import { Component, useEffect, useState, type ReactNode, type RefObject } from "react";

const nextFrame = () => new Promise(requestAnimationFrame);

/** Resolves once the fade between two pages has played. On a first visit there is none to wait for. */
async function pageTransition() {
  await nextFrame();
  await nextFrame();
  const fades = document.getAnimations().filter((a) => a.effect instanceof KeyframeEffect && a.effect.pseudoElement?.startsWith("::view-transition"));
  await Promise.allSettled(fades.map((a) => a.finished));
}

/** Holds a 3D scene back until the page has arrived, so setting it up never makes the page change stutter. */
function AfterTransition({ children }: { children: ReactNode }) {
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    let cancelled = false;
    pageTransition().then(() => !cancelled && setArrived(true));
    return () => {
      cancelled = true;
    };
  }, []);
  return arrived && children;
}

/** If the device cannot run WebGL, the page simply shows its background instead. */
export class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : <AfterTransition>{this.props.children}</AfterTransition>;
  }
}

/** True while the element is near the screen, so hidden scenes stop rendering. */
export function useOnScreen(ref: RefObject<HTMLElement | null>, margin = "0px") {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, margin]);
  return seen;
}

/**
 * Turns true the first time the element comes within `margin` of the screen, and stays true.
 * Used to build a 3D scene only when the visitor is about to reach it, so a page never sets up
 * several scenes at once on load.
 */
export function useNearOnce(ref: RefObject<HTMLElement | null>, margin = "100% 0px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, margin, near]);
  return near;
}
