"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { GENERATOR_COUNTRIES, generatorSlug, photoOf, type Generator } from "@/lib/generators";

/** Generator brands by country, each with a photo of a typical machine. */

const enquiryFor = (g: Generator) =>
  `/enquire?${new URLSearchParams({ brand: generatorSlug(g.brand), interest: "machinery", note: `I am looking for a generator from ${g.brand} (${g.type.toLowerCase()}, ${g.output}).` })}`;

function GeneratorCard({ g }: { g: Generator }) {
  return (
    <Link
      href={enquiryFor(g)}
      className="gen group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_rgba(6,42,92,0.35)]"
    >
      <div className="relative h-44 bg-white">
        <Image
          src={photoOf(g.brand)}
          alt={`${g.brand} ${g.type.toLowerCase()} generator`}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-contain p-3 transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col border-t border-line p-5">
        <span className="text-xl display text-navy">{g.brand}</span>
        <span className="mt-0.5 text-sm font-semibold text-mid">{g.type}</span>
        <dl className="mt-3 flex flex-wrap gap-2 text-sm">
          <div className="rounded-md bg-ice px-2.5 py-1"><dt className="sr-only">Output</dt><dd className="font-semibold text-navy">{g.output}</dd></div>
          <div className="rounded-md bg-ice px-2.5 py-1"><dt className="sr-only">Fuel</dt><dd className="text-navy">{g.fuel}</dd></div>
        </dl>
        <p className="mt-3 text-muted">{g.features}</p>
        <span className="mt-auto flex items-center gap-2 pt-4 text-sm font-semibold text-navy group-hover:text-mid">
          Ask about {g.brand}
          <svg viewBox="0 0 20 20" className="size-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 10h14M11.5 4.5L17 10l-5.5 5.5" />
          </svg>
        </span>
      </div>
    </Link>
  );
}

/** Generator brands, one country at a time. */
export function Generators() {
  const [tab, setTab] = useState(0);
  const group = GENERATOR_COUNTRIES[tab];
  return (
    <>
      <div role="group" aria-label="Country" className="flex flex-wrap gap-2">
        {GENERATOR_COUNTRIES.map((c, i) => (
          <button
            key={c.country}
            type="button"
            aria-pressed={i === tab}
            onClick={() => setTab(i)}
            className="btn min-h-11 border border-navy/20 bg-white py-2 text-navy transition-colors hover:border-navy aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-white"
          >
            {c.country}
            <span className="ml-2 text-sm font-normal opacity-70">{c.brands.length}</span>
          </button>
        ))}
      </div>
      <p className="mt-5 max-w-xl text-muted" aria-live="polite">{group.lead}</p>
      <ul key={group.country} className={`pop-in mt-6 grid gap-5 sm:grid-cols-2 ${group.brands.length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        {group.brands.map((g) => <li key={g.brand}><GeneratorCard g={g} /></li>)}
      </ul>
    </>
  );
}
