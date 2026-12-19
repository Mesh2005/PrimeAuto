import Link from "next/link";
import { SITE } from "@/lib/site";

/** When the privacy policy and terms last changed. */
export const LEGAL_UPDATED = "18 December 2026";

/** One numbered section of a legal page. Its paragraphs and lists come as children. */
export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-8 first:border-t-0 first:pt-0">
      <h2 className="text-2xl text-navy">{title}</h2>
      <div className="mt-3 space-y-3 text-lg text-ink [&_a]:font-semibold [&_a]:text-navy [&_a]:underline [&_a]:underline-offset-4 [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-1.5">
        {children}
      </div>
    </section>
  );
}

/** The body of a legal page: last-updated date, the sections, and who to contact. */
export function LegalBody({ children }: { children: React.ReactNode }) {
  return (
    <div className="wrap max-w-3xl py-14 lg:py-20">
      <p className="mb-10 text-muted">Last updated {LEGAL_UPDATED}</p>
      {children}
      <LegalSection title="Contact us">
        <p>
          <span translate="no" className="notranslate">{SITE.dubai.company}, {SITE.dubai.address}</span>. License number: <strong>{SITE.dubai.license}</strong>.
        </p>
        <p>
          Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>, call <a href={SITE.phones[0].href}>{SITE.phones[0].label}</a>, or use our{" "}
          <Link href="/contact">contact page</Link>.
        </p>
      </LegalSection>
    </div>
  );
}
