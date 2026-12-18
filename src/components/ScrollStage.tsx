"use client";
import dynamic from "next/dynamic";
import { Children, useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/motion";
import { SceneBoundary, useNearOnce, useOnScreen } from "./Scene3D";
import type { Pose } from "./three/StoryScene";

const StoryScene = dynamic(() => import("./three/StoryScene"), { ssr: false });

/** A 3D stage that stays in view while its sections scroll past. Section n shows pose n. */
export function ScrollStage({ poses, children }: { poses: Pose[]; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const items = useRef<HTMLDivElement>(null);
  const chapter = useRef(0);
  const active = useOnScreen(root);
  const near = useNearOnce(root);
  const reduced = useReducedMotion();

  useEffect(() => {
    const update = () => {
      if (!items.current) return;
      const wide = window.innerWidth >= 1024;
      const line = window.innerHeight * (wide ? 0.54 : 0.7);
      const centres = Array.from(items.current.children, (el) => {
        const r = el.getBoundingClientRect();
        return r.top + r.height / 2;
      });
      let c = 0;
      for (let i = 0; i < centres.length - 1; i++) {
        c = i + Math.min(1, Math.max(0, (line - centres[i]) / (centres[i + 1] - centres[i])));
        if (line < centres[i + 1]) break;
      }
      chapter.current = c;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div ref={root} className="lg:wrap lg:grid lg:grid-cols-[1fr_1.15fr] lg:gap-14">
      <div className="studio sticky top-18 z-10 h-[34svh] overflow-hidden lg:top-24 lg:order-2 lg:my-6 lg:h-[calc(100svh-7.5rem)] lg:rounded-2xl">
        {near && (
          <SceneBoundary>
            <StoryScene poses={poses} chapter={chapter} active={active} reduced={reduced} />
          </SceneBoundary>
        )}
      </div>
      <div ref={items} className="lg:pb-[18svh]">
        {Children.map(children, (child) => (
          <div className="max-lg:wrap flex flex-col justify-center py-8 max-lg:border-b max-lg:border-line lg:min-h-[40svh]">{child}</div>
        ))}
      </div>
    </div>
  );
}
