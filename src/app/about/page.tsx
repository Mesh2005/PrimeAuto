import type { Metadata } from "next";
import Image from "next/image";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "About",
  description: "Meet PrimeLines Auto, vehicle importers and exporters in Kurunegala with 35+ years of experience.",
  alternates: { canonical: "/about" },
};

const STORY = [
  { title: "Vision", body: "To be Sri Lanka’s most trusted automotive partner, known for transparent sourcing, reliable vehicles, and lasting customer relationships across imports, exports, and after-sale care." },
  { title: "Mission", body: "Deliver brand-new and used vehicles, genuine motor spares, and machinery with clear paperwork, honest condition reporting, and responsive support from first enquiry to delivery." },
  { title: "Experience", body: "With 35+ years of experience in import and export, PrimeLines Auto has helped private buyers, dealers, and commercial operators source vehicles and equipment with practical guidance and dependable logistics." },
  { title: "Achievements", body: "1,200+ vehicles sold across Sri Lanka, specialist spares and machinery supply on request, and a growing export footprint across the Middle East, Europe, and the Americas." },
];

/** The leadership team, most senior first. A missing photo shows the person's initials. */
const TEAM: { name: string; role: string; photo?: string; bio: string }[] = [
  { name: "Mohamed Rifkhan", role: "Chairman", photo: "/director-2.jpg", bio: "Rifkhan leads PrimeLines Auto’s operations with a focus on operational excellence, supplier partnerships, and dependable service standards for clients worldwide." },
  { name: "Rushdi Razeem", role: "Deputy Chairman", photo: "/director.jpg", bio: "A strategic leader with a hands-on focus on sourcing and compliance, Rushdi drives PrimeLines Auto’s long-term vision and global growth across overseas markets." },
  { name: "Musharrif Adheel", role: "General Manager", photo: "/musharrif.jpg", bio: "Musharrif oversees PrimeLines Auto’s day-to-day operations, logistics, and team execution, ensuring operational excellence and dependable service standards worldwide." },
];

const initials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2);

export default function About() {
  return (
    <>
      <PageIntro title="About PrimeLines Auto">
        Importers and exporters in all kinds of brand new and used motor vehicles. Specialists in motor spares and machinery.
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
          <h2 className="text-[clamp(2rem,4vw,3.25rem)] text-navy">Leadership</h2>
          <p className="mt-4 max-w-xl text-lg text-muted">A leadership team that stays close to sourcing, compliance, and customer outcomes every day.</p>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((d) => (
              <li key={d.name} className="flex flex-col overflow-hidden rounded-2xl bg-white">
                <div className="relative aspect-[4/5] max-h-[26rem] bg-navy">
                  {d.photo ? (
                    <Image src={d.photo} alt={`${d.name}, ${d.role}`} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover object-top" />
                  ) : (
                    <div role="img" aria-label={`${d.name}, ${d.role}. Photo to follow.`} className="flex h-full items-center justify-center bg-[radial-gradient(80%_80%_at_70%_20%,#0d4f97_0%,#062a5c_70%)]">
                      <span className="text-7xl display text-white/90">{initials(d.name)}</span>
                    </div>
                  )}
                </div>
                <div className="p-6 lg:p-8">
                  <h3 className="text-2xl text-navy">{d.name}</h3>
                  <p className="mt-1 font-semibold text-mid">{d.role}</p>
                  <p className="mt-4 text-muted">{d.bio}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
