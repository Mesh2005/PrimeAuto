import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Call, WhatsApp, email or visit PrimeLines Auto on Colombo Road, Kurunegala, Sri Lanka.",
  alternates: { canonical: "/contact" },
};

const { lat, lng } = SITE.office;
const googleEmbed = `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
const link ="font-semibold text-navy underline-offset-4 hover:text-mid hover:underline";

export default function Contact() {
  return (
    <>
      <PageIntro title="Talk to our team">Ask about stock, place a custom import request, or get help with spares and machinery.</PageIntro>
      <div className="wrap grid gap-10 py-14 lg:grid-cols-[1fr_1.3fr] lg:gap-16 lg:py-20">
        <div>
          <dl className="divide-y divide-line border-y border-line">
            <div className="py-5">
              <dt className="text-muted">Phone</dt>
              {SITE.phones.map((p) => (
                <dd key={p.href}><a href={p.href} className={`${link} inline-flex min-h-11 items-center text-2xl`}>{p.label}</a></dd>
              ))}
            </div>
            <div className="py-5">
              <dt className="text-muted">Email</dt>
              {SITE.emails.map((e) => (
                <dd key={e}><a href={`mailto:${e}`} className={`${link} inline-flex min-h-11 items-center break-all text-lg`}>{e}</a></dd>
              ))}
            </div>
            <div className="py-5">
              <dt className="text-muted">Head office</dt>
              <dd className="mt-1 text-lg font-semibold text-navy">{SITE.address}</dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn bg-navy text-white hover:bg-blue"><WhatsAppIcon className="size-5" />Chat on WhatsApp</a>
            <Link href="/enquire" className="btn border border-navy text-navy hover:bg-ice">Send an enquiry</Link>
          </div>
        </div>
        <div>
          <iframe title="Google Maps view of the PrimeLines Auto head office" src={googleEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-96 w-full rounded-2xl border border-line lg:h-[32rem]" />
          <a href={`https://www.google.com/maps?q=${lat},${lng}`} target="_blank" rel="noopener noreferrer" className={`${link} mt-3 inline-flex min-h-11 items-center`}>Open in Google Maps</a>
        </div>
      </div>
    </>
  );
}
