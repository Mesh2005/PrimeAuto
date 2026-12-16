import { ViewTransition } from "react";

/** Shares its identity across pages, so a clicked logo travels from the grid into the enquiry form. */
export function BrandLogo({ slug, className }: { slug: string; className?: string }) {
  return (
    <ViewTransition name={`brand-${slug}`} share="brand-move" default="none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/brands/${slug}.svg`} alt="" className={className} />
    </ViewTransition>
  );
}
