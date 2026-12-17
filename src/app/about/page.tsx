import type { Metadata } from "next";
import Image from "next/image";
import { PageIntro } from "@/components/PageIntro";
import { MODEL_CREDITS } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "Meet Prime Auto International (Pvt) Ltd., vehicle importers and exporters in Kurunegala with 35+ years of experience.",
  alternates: { canonical: "/about" },
};

const STORY = [
  { title: "Vision", body: "To be Sri Lanka’s most trusted automotive partner, known for transparent sourcing, reliable vehicles, and lasting customer relationships across imports, exports, and after-sale care." },
  { title: "Mission", body: "Deliver brand-new and used vehicles, genuine motor spares, and machinery with clear paperwork, honest condition reporting, and responsive support from first enquiry to delivery." },
  { title: "Experience", body: "With 35+ years of experience in import and export, Prime Auto International has helped private buyers, dealers, and commercial operators source vehicles and equipment with practical guidance and dependable logistics." },
  { title: "Achievements", body: "1,200+ vehicles sold across Sri Lanka, specialist spares and machinery supply on request, and a growing export footprint across the Middle East, Europe, and the Americas." },
];

const DIRECTORS = [
  { name: "Rushdi Razeem", role: "Managing Director", photo: "/director.jpg", bio: "Rushdi leads Prime Auto’s strategy across vehicle import, export, and customer care. With a hands-on approach to sourcing and compliance, he focuses on clear communication, quality stock, and building long-term trust with buyers in Sri Lanka and overseas." },
  { name: "Mohamed Rifkhan", role: "Company Director", photo: "/director-2.jpg", bio: "Rifkhan oversees day-to-day operations, supplier coordination, and client service standards, ensuring every enquiry, inspection note, and handover meets the reliability Prime Auto customers expect." },
];

const STORIES = [
  { name: "Sameera Jayasinghe", place: "Colombo", bought: "Toyota Axio, registered import", quote: "Clear communication from shortlist to delivery. The registered vehicle arrived exactly as described, and paperwork was ready the same day." },
  { name: "Rizwan Mohamed", place: "Kandy", bought: "Nissan Navara, commercial pickup", quote: "We needed a commercial pickup urgently. Prime Auto sourced a solid option, shared inspection notes, and handled the handover smoothly." },
  { name: "Nadeesha Fernando", place: "Galle", bought: "Honda Vezel, brand new import", quote: "Honest advice on new vs registered, and they helped with genuine spares after purchase. Easy team to work with." },
];

export default function About() {
  return (
    <>
      <PageIntro title="About Prime Auto">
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
          <p className="mt-4 max-w-xl text-lg text-muted">Guided by directors who stay close to sourcing, compliance, and customer outcomes every day.</p>
          <ul className="mt-10 grid gap-6 lg:grid-cols-2">
            {DIRECTORS.map((d) => (
              <li key={d.name} className="grid overflow-hidden rounded-2xl bg-white sm:grid-cols-[13rem_1fr]">
                <div className="relative aspect-square sm:aspect-auto sm:min-h-80">
                  <Image src={d.photo} alt={`${d.name}, ${d.role}`} fill sizes="(min-width: 640px) 13rem, 100vw" className="object-cover object-top" />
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

      <section className="wrap py-14 lg:py-20">
        <h2 className="text-[clamp(2rem,4vw,3.25rem)] text-navy">Customer stories</h2>
        <ul className="mt-10 grid gap-10 lg:grid-cols-3">
          {STORIES.map((s) => (
            <li key={s.name}>
              <figure className="flex h-full flex-col border-l-3 border-cyan pl-6">
                <blockquote className="text-lg">“{s.quote}”</blockquote>
                <figcaption className="mt-5 text-muted lg:mt-auto lg:pt-5">
                  <span className="block font-semibold text-navy">{s.name}, {s.place}</span>
                  {s.bought}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        {/* Required by the models' licence, so keep it somewhere on the site */}
        <p className="mt-14 text-xs leading-6 text-muted">
          3D models, adapted for this site:{" "}
          {MODEL_CREDITS.map(({ name, maker, href }) => (
            <span key={href}>
              <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-navy">{name}</a> by {maker},{" "}
            </span>
          ))}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-navy">CC BY 4.0</a>.
        </p>
      </section>
    </>
  );
}
