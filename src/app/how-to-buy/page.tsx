import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { ScrollStage } from "@/components/ScrollStage";
import type { Pose } from "@/components/three/StoryScene";
import { STEPS } from "@/lib/site";

export const metadata: Metadata = {
  title: "How to Buy",
  description: "Three steps from enquiry to keys: tell us what you need, we shortlist and verify, then confirm and complete.",
  alternates: { canonical: "/how-to-buy" },
};

// The car starts as a drawing, is checked halfway, and ends finished with its lamps on.
const POSES: Pose[] = [
  { az: 34, el: 14, dist: 8.2, y: 0.66, xray: 1, explode: 0, lamps: 0, machine: 0 },
  { az: 8, el: 6, dist: 8.4, y: 0.66, xray: 0.5, explode: 0, lamps: 0, machine: 0 },
  { az: 54, el: 7, dist: 7.8, y: 0.62, xray: 0, explode: 0, lamps: 1, machine: 0 },
];

export default function HowToBuy() {
  return (
    <>
      <PageIntro title="From enquiry to keys">
        A clear path built for importers, dealers, and private buyers who want vehicles they can trust.
      </PageIntro>
      <ScrollStage poses={POSES}>
        {STEPS.map((s, i) => (
          <section key={s.title}>
            <p className="text-xl font-semibold text-mid">Step {i + 1} of {STEPS.length}</p>
            <h2 className="mt-2 text-[clamp(2rem,3.6vw,3rem)] text-navy">{s.title}</h2>
            <p className="mt-4 max-w-lg text-lg text-muted">{s.body}</p>
            {i === 0 && <Link href="/brands" className="btn mt-7 border border-navy text-navy hover:bg-ice">Choose a brand</Link>}
            {i === STEPS.length - 1 && <Link href="/enquire" className="btn mt-7 bg-navy text-white hover:bg-blue">Start an enquiry</Link>}
          </section>
        ))}
      </ScrollStage>
    </>
  );
}
