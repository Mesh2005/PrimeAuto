import Link from "next/link";
import { ScrollStage } from "./ScrollStage";
import type { Pose } from "./three/StoryScene";
import { STEPS } from "@/lib/site";

// One pose per step; each step also has its own effects around the car (see storyEffects.tsx).
const POSES: Pose[] = [
  { az: 34, el: 16, dist: 8.4, y: 0.66, xray: 0.5, explode: 0, lamps: 0 }, // choose: half drawing, paint cycling
  { az: 12, el: 8, dist: 8.4, y: 0.66, xray: 0.5, explode: 0, lamps: 0 }, // verify: scanner sweeps
  { az: -26, el: 12, dist: 8.4, y: 0.7, xray: 0, explode: 0, lamps: 0 }, // confirm: tick and lamp flash
  { az: 24, el: 20, dist: 9, y: 0.7, xray: 0, explode: 0.35, lamps: 0 }, // prep: doors open, papers, crate
  { az: 20, el: 13, dist: 10.4, y: 1.55, xray: 0, explode: 0, lamps: 1 }, // ship: container, route and tracker to the destination
];

/** The five buying steps beside a car that is finished as they scroll past. On the home page, at #how-to-buy. */
export function HowToBuy() {
  return (
    <section id="how-to-buy" aria-labelledby="how-to-buy-title" className="scroll-mt-18 bg-ice py-16 lg:py-24">
      <div className="wrap">
        <h2 id="how-to-buy-title" className="rise text-[clamp(2rem,4vw,3.25rem)] text-navy">From quote to your doorstep</h2>
        <p className="rise mt-4 max-w-2xl text-lg text-muted">A clear path built for importers, dealers, and private buyers who want vehicles they can trust.</p>
      </div>
      <div className="mt-6 lg:mt-2">
        <ScrollStage poses={POSES}>
          {STEPS.map((s, i) => (
            <div key={s.title}>
              <p className="text-xl font-semibold text-mid">Step {i + 1} of {STEPS.length}</p>
              <h3 className="mt-2 text-[clamp(2rem,3.6vw,3rem)] text-navy">{s.title}</h3>
              <p className="mt-4 max-w-lg text-lg text-muted">{s.body}</p>
              {i === 0 && <Link href="/brands" className="btn mt-7 border border-navy text-navy hover:bg-ice">Choose a brand</Link>}
              {i === STEPS.length - 1 && <Link href="/enquire" className="btn mt-7 bg-navy text-white hover:bg-blue">Start an enquiry</Link>}
            </div>
          ))}
        </ScrollStage>
      </div>
    </section>
  );
}
