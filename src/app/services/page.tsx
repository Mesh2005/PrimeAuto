import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { InView } from "@/components/InView";
import { PageIntro } from "@/components/PageIntro";
import { ServiceArt } from "@/components/ServiceArt";
import { interestHref, SERVICES } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services",
  description: "Vehicle import, used vehicles, motor spares and machinery from Primeline Auto International in Kurunegala, Sri Lanka.",
  alternates: { canonical: "/services" },
};

export default function Services() {
  return (
    <>
      <PageIntro title="Our services">
        Vehicle import, used stock, motor spares, and machinery, with a clear path from enquiry to delivery.
      </PageIntro>
      {/* On large screens each panel holds still while the next one slides over it. */}
      <div className="bg-navy">
        {SERVICES.map((s, i) => {
          const dark = i % 2 === 1;
          return (
            <Fragment key={s.title}>
              {/* The link target sits outside the panel, because a held panel has no fixed place to scroll to. */}
              <div id={s.interest} className="-scroll-mt-6" />
              <section className={`stack:sticky stack:top-18 flex items-center rounded-t-[2rem] lg:min-h-[calc(100svh-4.5rem)] ${dark ? "bg-deep text-white" : "bg-ice"}`}>
                <div className={`wrap grid items-center gap-8 py-14 lg:gap-14 lg:py-10 ${dark ? "lg:grid-cols-[1.3fr_1fr]" : "lg:grid-cols-[1fr_1.3fr]"}`}>
                  <div className={dark ? "lg:order-2" : ""}>
                    <h2 className={`text-[clamp(2.2rem,4vw,3.75rem)] ${dark ? "" : "text-navy"}`}>{s.title}</h2>
                    <p className="mt-4 max-w-xl text-xl font-medium leading-snug">{s.lead}</p>
                    <p className={`mt-4 max-w-xl ${dark ? "text-white/80" : "text-muted"}`}>{s.body}</p>
                    <h3 className={`mt-7 text-lg ${dark ? "" : "text-navy"}`}>Helpful to include</h3>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {s.include.map((item) => (
                        <li key={item} className={`rounded-md px-3 py-1.5 ${dark ? "bg-white/12" : "bg-white text-navy"}`}>{item}</li>
                      ))}
                    </ul>
                    <Link
                      href={interestHref(s.interest)}
                      aria-label={`Request a quote for ${s.title.toLowerCase()}`}
                      className={`btn mt-7 ${dark ? "bg-cyan text-deep hover:bg-white" : "bg-navy text-white hover:bg-blue"}`}
                    >
                      Request a quote
                    </Link>
                  </div>
                  <InView className="max-lg:-order-1"><ServiceArt service={s.interest} /></InView>
                </div>
              </section>
            </Fragment>
          );
        })}
      </div>
    </>
  );
}
