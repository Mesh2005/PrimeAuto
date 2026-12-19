import Link from "next/link";
import type { ReactNode } from "react";
import { EQUIPMENT } from "./machines/construction";
import { MachineDefs, ShineDef } from "./machines/kit";
import type { Machine } from "./machines/types";

/** "an excavator", "a crane". */
const withArticle = (name: string) => `${/^[aeiou]/i.test(name) ? "an" : "a"} ${name.toLowerCase()}`;

/** "Excavators", "Heavy-duty buses": card titles name the whole range. */
const plural = (name: string) => (/(s|x|z|ch|sh)$/i.test(name) ? `${name}es` : `${name}s`);

const enquiryFor = (name: string, interest: string) =>
  `/enquire?${new URLSearchParams({ interest, note: `I am looking for ${withArticle(name)}. Please send me available options.` })}`;

/** The six construction machines on the Machinery page. */
export function EquipmentGrid() {
  return <MachineGrid items={EQUIPMENT} interest="machinery" />;
}

/**
 * Cards of machines or vehicles, each drawn in detail and linking to an enquiry that names it.
 * Each machine works while its card is hovered or focused (see .eq-* in globals.css). `extra` adds a last card.
 */
export function MachineGrid({ items, interest, extra }: { items: Machine[]; interest: string; extra?: ReactNode }) {
  return (
    <>
      <MachineDefs />
      <ShineDef />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ name, use, art: Art }) => (
          <li key={name} className="rise">
            <Link
              href={enquiryFor(name, interest)}
              className="eq group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_rgba(6,42,92,0.35)]"
            >
              <div className="bg-[radial-gradient(90%_80%_at_50%_30%,#ffffff_0%,#eaf3fb_60%,#dceaf6_100%)] px-4 pt-4">
                <svg viewBox="0 0 300 184" className="block w-full" role="img" aria-label={`Illustration of ${withArticle(name)}`}>
                  <Art />
                </svg>
              </div>
              <div className="flex flex-1 items-end justify-between gap-4 border-t border-line p-5">
                <span>
                  <span className="block text-2xl display text-navy">{plural(name)}</span>
                  <span className="mt-1 block text-muted">{use}</span>
                </span>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ice text-navy transition-colors group-hover:bg-navy group-hover:text-white" aria-hidden>
                  <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 10h14M11.5 4.5L17 10l-5.5 5.5" />
                  </svg>
                </span>
              </div>
              <span className="sr-only">Ask about {withArticle(name)}</span>
            </Link>
          </li>
        ))}
        {extra && <li className="rise">{extra}</li>}
      </ul>
    </>
  );
}
