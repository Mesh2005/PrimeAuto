"use client";
import { useEffect, useRef } from "react";
import { Canvas, type CanvasProps } from "@react-three/fiber";
import * as THREE from "three";

const RETRY_MS = 60;
const MAX_TRIES = 50;

/** Asking the graphics card for shader error messages freezes the page, so only development does it. */
function createRenderer(defaults: THREE.WebGLRendererParameters, options?: THREE.WebGLRendererParameters) {
  const renderer = new THREE.WebGLRenderer({ ...defaults, ...options });
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  return renderer;
}

/**
 * Canvas stays blank until it has measured its container, and its measuring hook drops
 * that first measurement when it arrives before React's effects have run. A resize event
 * makes it measure again, so send one until the canvas has been given its real size.
 *
 * Position tracking on scroll is off: nothing here needs it, and it re-renders the scene.
 */
export function SettledCanvas({ gl: options, ...props }: Omit<CanvasProps, "gl"> & { gl?: THREE.WebGLRendererParameters }) {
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
      <Canvas resize={{ scroll: false }} gl={(defaults) => createRenderer(defaults as THREE.WebGLRendererParameters, options)} {...props} />
    </div>
  );
}
