"use client";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { surroundings } from "./prepare";

/** Lights the scene with, and reflects, whatever is inside. With `background` it can be seen as well. */
export function Surroundings({ size, background = false, children }: { size: number; background?: boolean; children: ReactNode }) {
  const { gl, scene } = useThree();
  const [studio] = useState(() => new THREE.Scene());
  useEffect(() => {
    let cancelled = false;
    surroundings(gl, studio, size, () => cancelled).then((made) => {
      if (!made || cancelled) return;
      scene.environment = made.environment;
      if (background) scene.background = made.background;
    });
    return () => {
      cancelled = true;
      scene.environment = null;
      if (background) scene.background = null;
    };
  }, [gl, scene, studio, size, background]);
  return createPortal(children, studio);
}
