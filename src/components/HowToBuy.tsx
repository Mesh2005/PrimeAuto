import Link from "next/link";
import { ScrollStage } from "./ScrollStage";
import type { Pose } from "./three/StoryScene";
import { STEPS } from "@/lib/site";

// The car starts as a drawing, is checked halfway, and ends finished with its lamps on.
const POSES: Pose[] = [
  { az: 34, el: 14, dist: 8.2, y: 0.66, xray: 1, explode: 0, lamps: 0 },
  { az: 8, el: 6, dist: 8.4, y: 0.66, xray: 0.5, explode: 0, lamps: 0 },
  { az: 54, el: 7, dist: 7.8, y: 0.62, xray: 0, explode: 0, lamps: 1 },
];

/** The three buying steps beside a car that is finished as they scroll past. On the home page, at #how-to-buy. */
export function HowToBuy() {
  return (
    <section id="how-to-buy" aria-labelledby="how-to-buy-title" className="scroll-mt-18 bg-ice py-16 lg:py-24">
      <div className="wrap">
        <h2 id="how-to-buy-title" className="rise text-[clamp(2rem,4vw,3.25rem)] text-navy">From enquiry to keys</h2>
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
