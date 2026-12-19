import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { BRAND_GROUPS, MACHINERY_GROUPS, UNIQUE_BRAND_GROUPS, WIDE_LOGOS, brandHref, type Brand } from "@/lib/site";

const GRID = "grid grid-cols-2 gap-3 max-[340px]:grid-cols-1 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4"; // one column on the narrowest phones

/** Opens the enquiry form with that brand already chosen. */
function BrandTile({ brand, model, interest, still }: { brand: Brand & { makes?: string }; model?: string; interest?: string; still?: boolean }) {
  return (
    // Logo and name each take a row of the grid, so they line up across neighbouring tiles.
    <li className="row-span-2 grid grid-rows-subgrid gap-y-0">
      <Link
        href={brandHref(brand.slug, { model, interest })}
        aria-label={`Enquire about ${brand.name}${brand.makes ? `, ${brand.makes}` : model && !interest ? ` ${model.toLowerCase()}s` : ""}`}
        className="group row-span-2 grid grid-rows-subgrid gap-y-0 rounded-xl border border-line bg-white transition-colors hover:border-mid"
      >
        <span className={`flex h-32 items-center justify-center sm:h-40 ${WIDE_LOGOS.has(brand.slug) ? "px-3" : "px-6"}`}>
          <BrandLogo slug={brand.slug} still={still} lazy className={`max-h-16 w-full object-contain transition-transform duration-300 group-hover:scale-110 sm:max-h-20 ${WIDE_LOGOS.has(brand.slug) ? "max-w-52" : "max-w-36"}`} />
        </span>
        <span className="flex min-h-12 items-center justify-between gap-2 rounded-b-[0.7rem] border-t border-line px-4 py-2 font-semibold leading-tight text-navy transition-colors group-hover:border-mid group-hover:bg-mid group-hover:text-white">
          <span>
            {brand.name}
            {brand.makes && <span className="mt-1 block text-sm font-normal leading-snug text-muted transition-colors group-hover:text-white/90">{brand.makes}</span>}
          </span>
          <svg viewBox="0 0 20 20" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 10h12M11 5l5 5-5 5" />
          </svg>
        </span>
      </Link>
    </li>
  );
}

/** The banner under a brand list for a brand we do not show. */
function AnotherBrand({ interest }: { interest?: string }) {
  return (
    <Link href={brandHref("other", { interest })} className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 rounded-xl bg-navy p-6 text-white transition-colors hover:bg-blue sm:p-8">
      <span className="text-2xl display">Another brand?</span>
      <span className="text-lg text-white/85">Ask us to source it</span>
    </Link>
  );
}

/** Brands by category: machinery on the Machinery page, trucks on the Heavy Duty page. */
export function MachineryBrands({ groups = MACHINERY_GROUPS, interest = "machinery" }: { groups?: typeof MACHINERY_GROUPS; interest?: string }) {
  return (
    <div className="grid gap-12 lg:gap-16">
      {groups.map((g, i) => (
        <section key={g.slug} id={g.slug} aria-labelledby={`${g.slug}-title`} className="scroll-mt-6">
          <h3 id={`${g.slug}-title`} className="mb-5 text-[clamp(1.4rem,2.4vw,1.9rem)] text-navy">{g.title}</h3>
          <ul className={`${GRID} ${g.brands.length % 5 ? "" : "xl:grid-cols-5"}`}>
            {g.brands.map((b) => <BrandTile key={b.slug} brand={b} model={g.model} interest={interest} still={groups.slice(0, i).some((e) => e.brands.some((x) => x.slug === b.slug))} />)}
          </ul>
        </section>
      ))}
      <AnotherBrand interest={interest} />
    </div>
  );
}

/** The main categories for the home page. Each opens its section of the Brands page. */
export function CategoryCards() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
      {BRAND_GROUPS.map((g) => (
        <li key={g.slug}>
          <Link href={`/brands#${g.slug}`} className="group flex h-full flex-col rounded-xl border border-line bg-white transition-colors hover:border-mid">
            <span className="grid h-28 grid-cols-3 items-center gap-5 px-6 sm:h-36">
              {g.brands.slice(0, 3).map((b) => <BrandLogo key={b.slug} slug={b.slug} still lazy className="max-h-12 w-full object-contain" />)}
            </span>
            <span className="mt-auto flex min-h-14 items-center justify-between gap-2 rounded-b-[0.7rem] border-t border-line px-5 py-2 text-xl display text-navy transition-colors group-hover:border-mid group-hover:bg-mid group-hover:text-white">
              {g.title}
              <svg viewBox="0 0 20 20" className="size-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M4 10h12M11 5l5 5-5 5" />
              </svg>
            </span>
          </Link>
        </li>
      ))}
      <li className="sm:max-lg:col-span-2 lg:col-span-2">
        <Link href="/brands" className="flex h-full min-h-28 flex-col justify-end rounded-xl bg-navy p-5 text-white transition-colors hover:bg-blue">
          <span className="text-xl display">See all brands</span>
          <span className="mt-1 text-white/85">Cars and trucks, by country</span>
        </Link>
      </li>
    </ul>
  );
}

/** Every brand by category, under a bar of links that stays in view. */
export function BrandCategories() {
  return (
    <>
      <nav aria-label="Brand categories" className="sticky top-18 z-30 border-b border-line bg-white">
        <ul className="wrap flex gap-2 overflow-x-auto py-2.5 [scrollbar-width:none]">
          {BRAND_GROUPS.map((g) => (
            <li key={g.slug} className="shrink-0">
              <a href={`#${g.slug}`} className="flex min-h-11 items-center rounded-full border border-line px-4 font-semibold text-navy transition-colors hover:border-mid hover:bg-ice">{g.title}</a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="wrap grid gap-14 py-10 lg:gap-20 lg:py-16">
        {BRAND_GROUPS.map((g, i) => (
          <section key={g.slug} id={g.slug} aria-labelledby={`${g.slug}-title`} className="scroll-mt-14">
            <h2 id={`${g.slug}-title`} className="mb-5 text-[clamp(1.6rem,3vw,2.4rem)] text-navy sm:mb-7">{g.title}</h2>
            <ul className={GRID}>
              {g.brands.map((b) => <BrandTile key={b.slug} brand={b} model={g.model} still={!UNIQUE_BRAND_GROUPS[i].brands.includes(b)} />)}
            </ul>
          </section>
        ))}
        <AnotherBrand />
      </div>
    </>
  );
}
