import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { ScrollStage } from "@/components/ScrollStage";
import type { Pose } from "@/components/three/StoryScene";
import { interestHref, SERVICES } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services",
  description: "Vehicle import, used vehicles, motor spares and machinery from Prime Auto International in Kurunegala, Sri Lanka.",
  alternates: { canonical: "/services" },
};

// Same order as SERVICES: new car, inspection sweep, parts laid out, excavator.
const POSES: Pose[] = [
  { az: 50, el: 8, dist: 8, y: 0.62, xray: 0, explode: 0, lamps: 1, machine: 0 },
  { az: 12, el: 7, dist: 8.4, y: 0.66, xray: 0.5, explode: 0, lamps: 0, machine: 0 },
  { az: 36, el: 22, dist: 9, y: 0.8, xray: 1, explode: 1, lamps: 0, machine: 0 },
  { az: 32, el: 10, dist: 8.6, y: 1, xray: 0, explode: 0, lamps: 0, machine: 1 },
];

export default function Services() {
  return (
    <>
      <PageIntro title="Our services">
        Vehicle import, used stock, motor spares, and machinery, with a clear path from enquiry to delivery.
      </PageIntro>
      <ScrollStage poses={POSES}>
        {SERVICES.map((s) => (
          <section key={s.title} id={s.interest} className="scroll-mt-[44svh] lg:scroll-mt-48">
            <h2 className="text-[clamp(2rem,3.6vw,3rem)] text-navy">{s.title}</h2>
            <p className="mt-4 max-w-xl text-xl font-medium leading-snug">{s.lead}</p>
            <p className="mt-4 max-w-xl text-muted">{s.body}</p>
            <h3 className="mt-7 text-base text-navy">Helpful to include</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {s.include.map((i) => (
                <li key={i} className="rounded-md bg-ice px-3 py-1.5 text-navy">{i}</li>
              ))}
            </ul>
            <Link href={interestHref(s.interest)} aria-label={`Request a quote for ${s.title.toLowerCase()}`} className="btn mt-7 bg-navy text-white hover:bg-blue">Request a quote</Link>
          </section>
        ))}
      </ScrollStage>
    </>
  );
}
