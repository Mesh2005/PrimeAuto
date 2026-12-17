import Link from "next/link";
import { CategoryCards } from "@/components/BrandGrid";
import { GlobeSection } from "@/components/GlobeSection";
import { HeroStory } from "@/components/HeroStory";
import { SERVICES, SITE } from "@/lib/site";

const FACTS = [
  { value: "35+ years", label: "of experience in import and export" },
  { value: "1,200+ vehicles", label: "sold across Sri Lanka" },
  { value: "Spares & machinery", label: "supplied on request" },
];

export default function Home() {
  return (
    <>
      <HeroStory />
      <section aria-label="Company highlights" className="border-b border-line">
        <dl className="rise wrap grid divide-line max-md:divide-y md:grid-cols-3 md:divide-x">
          {FACTS.map((f) => (
            <div key={f.value} className="flex flex-col-reverse justify-end py-7 md:px-8 md:py-10 md:first:pl-0">
              <dt className="text-muted">{f.label}</dt>
              <dd className="text-2xl display text-navy lg:text-3xl">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="wrap py-16 lg:py-24">
        <h2 className="rise text-[clamp(2rem,4vw,3.25rem)] text-navy">Which brand are you after?</h2>
        <p className="rise mb-8 mt-4 max-w-3xl text-lg text-muted">Choose a category to see every brand we supply in it.</p>
        <CategoryCards />
      </section>

      <section className="bg-navy text-white">
        <div className="wrap grid gap-10 py-16 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:py-24">
          <h2 className="rise text-[clamp(2rem,4vw,3.25rem)] lg:sticky lg:top-32 lg:self-start">More than cars</h2>
          <ul className="border-t border-white/20">
            {SERVICES.map((s) => (
              <li key={s.title} className="rise border-b border-white/20">
                <Link href={s.interest === "machinery" ? "/machinery" : `/services#${s.interest}`} className="group grid grid-cols-[1fr_auto] items-center gap-6 py-7 transition-colors hover:text-cyan">
                  <span>
                    <span className="block text-2xl display lg:text-3xl">{s.title}</span>
                    <span className="mt-2 block max-w-lg text-white/80">{s.lead}</span>
                  </span>
                  <svg viewBox="0 0 20 20" className="size-8 transition-transform duration-300 group-hover:translate-x-2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M3 10h14M11.5 4.5L17 10l-5.5 5.5" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <GlobeSection />

      <section className="wrap grid gap-8 py-16 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:py-28">
        <h2 className="rise text-[clamp(2.25rem,5.5vw,4.5rem)] text-navy">Tell us what you want to drive</h2>
        <div className="rise">
          <p className="max-w-md text-lg text-muted">Send the brand, model and budget, or call us and talk it through.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/enquire" className="btn bg-navy text-white hover:bg-blue">Start an enquiry</Link>
            <a href={SITE.phones[0].href} className="btn border border-navy text-navy hover:bg-ice">{SITE.phones[0].label}</a>
          </div>
        </div>
      </section>
    </>
  );
}
