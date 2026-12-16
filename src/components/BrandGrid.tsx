import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { BRANDS, brandHref } from "@/lib/site";

/** Every logo opens the enquiry form with that brand already chosen. */
export function BrandGrid() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {BRANDS.map((b) => (
        <li key={b.slug}>
          <Link
            href={brandHref(b.slug)}
            aria-label={`Enquire about ${b.name}`}
            className="group flex h-full flex-col rounded-xl border border-line bg-white transition-colors hover:border-mid"
          >
            <span className="flex h-32 items-center justify-center px-6 sm:h-40">
              <BrandLogo slug={b.slug} className="max-h-14 w-full max-w-36 object-contain transition-transform duration-300 group-hover:scale-110 sm:max-h-16" />
            </span>
            <span className="flex min-h-12 items-center justify-between gap-2 border-t border-line px-4 font-semibold text-navy transition-colors group-hover:border-mid group-hover:bg-mid group-hover:text-white">
              {b.name}
              <svg viewBox="0 0 20 20" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M4 10h12M11 5l5 5-5 5" />
              </svg>
            </span>
          </Link>
        </li>
      ))}
      <li>
        <Link href="/enquire?brand=other" className="flex h-full min-h-32 flex-col justify-end rounded-xl bg-navy p-4 text-white transition-colors hover:bg-blue sm:p-5">
          <span className="text-lg font-bold leading-tight">Another brand?</span>
          <span className="mt-1 text-white/85">Ask us to source it</span>
        </Link>
      </li>
    </ul>
  );
}
