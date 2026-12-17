import { ViewTransition } from "react";
import { brandLogo } from "@/lib/site";

/**
 * Shares its identity across pages, so a clicked logo travels from the grid into the enquiry form.
 * That identity must be unique on a page: pass `still` where the same brand is shown a second time.
 */
export function BrandLogo({ slug, className, still, lazy }: { slug: string; className?: string; still?: boolean; lazy?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  const logo = <img src={brandLogo(slug)} alt="" loading={lazy ? "lazy" : undefined} className={className} />;
  if (still) return logo;
  return (
    <ViewTransition name={`brand-${slug}`} share="brand-move" default="none">
      {logo}
    </ViewTransition>
  );
}
