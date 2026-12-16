"use client";
import { useEffect, useRef } from "react";
import { Canvas, type CanvasProps } from "@react-three/fiber";

const RETRY_MS = 60;
const MAX_TRIES = 50;

/**
 * Canvas stays blank until it has measured its container, and its measuring hook drops
 * that first measurement when it arrives before React's effects have run. A resize event
 * makes it measure again, so send one until the canvas has been given its real size.
 *
 * Position tracking on scroll is off: nothing here needs it, and it re-renders the scene.
 */
export function SettledCanvas(props: CanvasProps) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let tries = 0;
    const timer = window.setInterval(() => {
      const sized = box.current?.querySelector("canvas")?.style.width;
      if (sized || ++tries > MAX_TRIES) window.clearInterval(timer);
      else window.dispatchEvent(new Event("resize"));
    }, RETRY_MS);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div ref={box} className="h-full w-full">
      <Canvas resize={{ scroll: false }} {...props} />
    </div>
  );
}
