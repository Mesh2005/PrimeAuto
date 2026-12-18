import type { Metadata } from "next";
import Link from "next/link";
import { InView } from "@/components/InView";
import { PageIntro } from "@/components/PageIntro";
import { PartsExplorer } from "@/components/PartsExplorer";
import { ServiceArt } from "@/components/ServiceArt";
import { interestHref, SERVICES, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Spare Parts",
  description: "Genuine and quality-assured motor spares for popular marques, sourced with clear pricing and delivery coordination by PrimeLines Auto in Kurunegala, Sri Lanka.",
  alternates: { canonical: "/spare-parts" },
};

const spares = SERVICES.find((s) => s.interest === "spares")!;

const CARE = [
  { title: "Matched to your vehicle", body: "Give us the make, model and year, or the part number, and we find the part that fits." },
  { title: "Genuine or quality-assured", body: "We tell you what we have found and what it costs before you commit." },
  { title: "Delivery coordinated", body: "We stay with the order and help coordinate delivery to you or your workshop." },
];

export default function SpareParts() {
  return (
    <>
      <PageIntro title="Spare Parts">{spares.lead}</PageIntro>

      <section className="bg-ice">
        <div className="wrap grid items-center gap-8 py-14 lg:grid-cols-[1fr_1.3fr] lg:gap-14 lg:py-20">
          <div>
            <h2 className="text-[clamp(2rem,4vw,3.25rem)] text-navy">Parts for workshops and owners</h2>
            <p className="mt-4 max-w-xl text-lg text-muted">{spares.body}</p>
            <h3 className="mt-7 text-lg text-navy">Helpful to include</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {spares.include.map((item) => <li key={item} className="rounded-md bg-white px-3 py-1.5 text-navy">{item}</li>)}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={interestHref("spares")} className="btn bg-navy text-white hover:bg-blue">Request a part</Link>
              <a href={SITE.phones[0].href} className="btn border border-navy text-navy hover:bg-white">{SITE.phones[0].label}</a>
            </div>
          </div>
          <InView className="rounded-3xl bg-deep max-lg:-order-1"><ServiceArt service="spares" /></InView>
        </div>
      </section>

      <section className="wrap py-16 lg:py-24">
        <h2 className="mb-10 text-[clamp(2rem,4vw,3.25rem)] text-navy">Find your part</h2>
        <PartsExplorer />
      </section>

      <section className="wrap pb-16 lg:pb-24">
        <h2 className="text-[clamp(2rem,4vw,3.25rem)] text-navy">How we supply it</h2>
        <ul className="mt-8 grid gap-8 md:grid-cols-3 lg:gap-12">
          {CARE.map((c) => (
            <li key={c.title} className="rise border-t-2 border-mid pt-5">
              <h3 className="text-2xl text-navy">{c.title}</h3>
              <p className="mt-2 text-muted">{c.body}</p>
            </li>
          ))}
        </ul>
        <Link href={interestHref("spares")} className="btn mt-10 bg-navy text-white hover:bg-blue">Request a part</Link>
      </section>
    </>
  );
}
