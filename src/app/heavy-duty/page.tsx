import type { Metadata } from "next";
import Link from "next/link";
import { MachineryBrands } from "@/components/BrandGrid";
import { MachineGrid } from "@/components/EquipmentGrid";
import { PageIntro } from "@/components/PageIntro";
import { FleetCard, HEAVY_VEHICLES } from "@/components/machines/trucks";
import { interestHref, SITE, TRUCK_GROUPS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Heavy Duty",
  description:
    "Heavy duty and commercial trucks sourced to order by PrimeLines Auto in Kurunegala, Sri Lanka: dump trucks, tractor heads, tippers, concrete mixers, buses, forklifts, carriers, vans and more.",
  alternates: { canonical: "/heavy-duty" },
};

const CARE = [
  { title: "Specified for the work", body: "Tell us the load, the route and the hours, and we look for a vehicle built for it." },
  { title: "Condition verified", body: "We check condition, mileage and documents before we recommend a truck." },
  { title: "Delivery supported", body: "We stay with the order through shipping, clearance and registration." },
];

export default function HeavyDuty() {
  return (
    <>
      <PageIntro title="Heavy Duty">
        Trucks, buses and commercial vehicles for construction, freight and passenger work, sourced to order.
      </PageIntro>

      <section className="wrap py-16 lg:py-24">
        <h2 className="text-[clamp(2rem,4vw,3.25rem)] text-navy">Heavy duty and commercial trucks</h2>
        <p className="mb-10 mt-3 max-w-xl text-lg text-muted">Choose a vehicle to ask about it. If you need something not shown, ask us anyway.</p>
        <MachineGrid items={HEAVY_VEHICLES} interest="heavy" extra={<FleetCard />} />
      </section>

      <section className="wrap pb-16 lg:pb-24">
        <h2 className="text-[clamp(2rem,4vw,3.25rem)] text-navy">Truck brands</h2>
        <p className="mb-10 mt-3 max-w-xl text-lg text-muted">Choose a brand to start your enquiry.</p>
        <MachineryBrands groups={TRUCK_GROUPS} interest="heavy" />
      </section>

      <section className="bg-ice">
        <div className="wrap py-16 lg:py-24">
          <h2 className="text-[clamp(2rem,4vw,3.25rem)] text-navy">How we supply it</h2>
          <ul className="mt-8 grid gap-8 md:grid-cols-3 lg:gap-12">
            {CARE.map((c) => (
              <li key={c.title} className="rise border-t-2 border-mid pt-5">
                <h3 className="text-2xl text-navy">{c.title}</h3>
                <p className="mt-2 text-muted">{c.body}</p>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href={interestHref("heavy")} className="btn bg-navy text-white hover:bg-blue">Request a quote</Link>
            <a href={SITE.phones[0].href} className="btn border border-navy text-navy hover:bg-white">{SITE.phones[0].label}</a>
          </div>
        </div>
      </section>
    </>
  );
}
