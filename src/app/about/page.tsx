import type { Metadata } from "next";
import Image from "next/image";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "About",
  description: "Meet PrimeLines Auto, vehicle importers and exporters in Kurunegala with 15+ years of experience.",
  alternates: { canonical: "/about" },
};

const STORY = [
  { title: "Vision", body: "To be a globally trusted automotive partner, recognized for transparently sourcing reliable vehicles, and maintaining lasting client relationships across international trade, imports, exports, and after-sales care." },
  { title: "Mission", body: "To deliver brand-new and pre-owned vehicles, genuine motor spares, and machinery worldwide with clear documentation, honest condition reporting, and responsive support from first enquiry to final delivery." },
  { title: "Experience", body: "With 15+ years of experience in international import and export, PrimeLines Auto has helped private buyers, dealerships, and commercial operators across global markets source vehicles and equipment with practical guidance and dependable logistics." },
  { title: "Achievements", body: "3,600+ vehicles sold to clients across markets, specialized spares and machinery supplied on request, and an expanding export footprint spanning the Middle East, Europe, Australia, the Americas, Africa and Asia." },
];

/** The leadership team, most senior first. A missing photo shows the person's initials. */
const TEAM: { name: string; role: string; photo?: string; bio: string }[] = [
  { name: "Mohamed Rifkhan", role: "Chairman", photo: "/rifkhan.jpg", bio: "Rifkhan leads PrimeLines Auto’s operations with a focus on operational excellence, supplier partnerships, and dependable service standards for clients worldwide." },
  { name: "Rushdi Razeem", role: "Deputy Chairman", photo: "/director.jpg", bio: "A strategic leader with a hands-on focus on sourcing and compliance, Rushdi drives PrimeLines Auto’s long-term vision and global growth across overseas markets." },
  { name: "Musharrif Adheel", role: "General Manager", photo: "/musharrif-adheel.jpg", bio: "Musharrif oversees PrimeLines Auto’s day-to-day operations, logistics, and team execution, ensuring operational excellence and dependable service standards worldwide." },
];

const initials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2);

export default function About() {
  return (
    <>
      <PageIntro title="About PrimeLines Auto">
        Importers and exporters in all kinds of brand new and used motor vehicles. Specialized in motor spares and machinery.
      </PageIntro>

      <section aria-label="Our company" className="wrap py-14 lg:py-20">
        <dl className="grid gap-x-16 md:grid-cols-2">
          {STORY.map((s) => (
            <div key={s.title} className="border-t border-line py-8">
              <dt className="text-2xl display text-navy">{s.title}</dt>
              <dd className="mt-3 max-w-xl text-muted">{s.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-ice">
        <div className="wrap py-14 lg:py-20">
          <h2 className="text-center text-[clamp(2rem,4vw,3.25rem)] text-navy">Leadership</h2>
          <p className="mx-auto mt-4 max-w-xl text-center text-lg text-muted">A leadership team that stays close to sourcing, compliance, and customer outcomes every day.</p>
          <ul className="mx-auto mt-10 flex max-w-5xl flex-wrap justify-center gap-5">
            {TEAM.map((d) => (
              <li key={d.name} className="flex w-full flex-col overflow-hidden rounded-2xl bg-white sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]">
                <div className="relative h-64 bg-navy">
                  {d.photo ? (
                    <Image src={d.photo} alt={`${d.name}, ${d.role}`} fill sizes="(min-width: 1024px) 21rem, (min-width: 640px) 50vw, 100vw" className="object-cover object-top" />
                  ) : (
                    <div role="img" aria-label={`${d.name}, ${d.role}. Photo to follow.`} className="flex h-full items-center justify-center bg-[radial-gradient(80%_80%_at_70%_20%,#0d4f97_0%,#062a5c_70%)]">
                      <span className="text-6xl display text-white/90">{initials(d.name)}</span>
                    </div>
                  )}
                </div>
                <div className="p-5 text-center">
                  <h3 className="text-xl text-navy">{d.name}</h3>
                  <p className="mt-0.5 text-sm font-semibold text-mid">{d.role}</p>
                  <p className="mt-3 text-sm text-muted">{d.bio}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
