import type { Metadata } from "next";
import Link from "next/link";
import { MachineryBrands } from "@/components/BrandGrid";
import { EquipmentGrid } from "@/components/EquipmentGrid";
import { Generators } from "@/components/Generators";
import { InView } from "@/components/InView";
import { PageIntro } from "@/components/PageIntro";
import { ServiceArt } from "@/components/ServiceArt";
import { brandHref, interestHref, SERVICES, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Machinery",
  description: "Japanese and South Korean machinery and commercial trucks, including Komatsu, Kubota, Hitachi and Volvo, supplied on request by PrimeLines Auto in Kurunegala, Sri Lanka.",
  alternates: { canonical: "/machinery" },
};

const machinery = SERVICES.find((s) => s.interest === "machinery")!;

const CARE = [
  { title: "Matched to the job", body: "Tell us the work and the site, and we look for equipment that meets your requirements." },
  { title: "Condition verified", body: "We check the machine’s condition before we recommend it, as we do with vehicles." },
  { title: "Delivery supported", body: "We stay with the order and help coordinate delivery to your location." },
];

export default function Machinery() {
  return (
    <>
      <PageIntro title="Machinery">{machinery.lead}</PageIntro>

      <section className="bg-ice">
        <div className="wrap grid items-center gap-8 py-14 lg:grid-cols-[1fr_1.3fr] lg:gap-14 lg:py-20">
          <div>
            <h2 className="text-[clamp(2rem,4vw,3.25rem)] text-navy">Equipment for business and site work</h2>
            <p className="mt-4 max-w-xl text-lg text-muted">{machinery.body}</p>
            <h3 className="mt-7 text-lg text-navy">Helpful to include</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {machinery.include.map((item) => <li key={item} className="rounded-md bg-white px-3 py-1.5 text-navy">{item}</li>)}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={interestHref("machinery")} className="btn bg-navy text-white hover:bg-blue">Request a quote</Link>
              <a href={SITE.phones[0].href} className="btn border border-navy text-navy hover:bg-white">{SITE.phones[0].label}</a>
            </div>
          </div>
          <InView className="rounded-3xl bg-deep max-lg:-order-1"><ServiceArt service="machinery" /></InView>
        </div>
      </section>

      <section className="wrap pt-16 lg:pt-24">
        <h2 className="text-[clamp(2rem,4vw,3.25rem)] text-navy">Heavy construction equipment</h2>
        <p className="mb-10 mt-3 max-w-xl text-lg text-muted">Earthmoving and civil engineering machinery we source to order. Choose a machine to ask about it.</p>
        <EquipmentGrid />
      </section>

      <section className="wrap pt-16 lg:pt-24">
        <h2 className="text-[clamp(2rem,4vw,3.25rem)] text-navy">Generators</h2>
        <p className="mb-8 mt-3 max-w-xl text-lg text-muted">Japanese, Korean and Chinese generator brands we source, from portable inverters to industrial diesel sets. Choose a brand to ask about it.</p>
        <Generators />
      </section>

      <section className="wrap py-16 lg:py-24">
        <h2 className="text-[clamp(2rem,4vw,3.25rem)] text-navy">Machinery and truck brands</h2>
        <p className="mb-10 mt-3 max-w-xl text-lg text-muted">Choose a brand to start your enquiry. If yours is not here, <Link href={brandHref("other", { interest: "machinery" })} className="font-semibold text-mid underline underline-offset-4">ask us to source it</Link>.</p>
        <MachineryBrands />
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
      </section>
    </>
  );
}
