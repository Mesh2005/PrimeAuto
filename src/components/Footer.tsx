import Link from "next/link";
import { NAV, SITE } from "@/lib/site";
import { MotionToggle } from "./MotionToggle";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function Footer() {
  return (
    <>
      <footer className="bg-deep text-white">
        <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <p className="text-xl display">{SITE.name}</p>
            <p className="mt-2 max-w-sm text-white/75">Brand new and used vehicles, spares and machinery.</p>
            <p className="mt-5 text-white/75">{SITE.address}</p>
            <p className="text-white/75">Company number {SITE.companyNumber}</p>
          </div>
          <nav aria-label="Footer">
            <ul>
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="inline-flex min-h-9 items-center text-white/85 underline-offset-4 hover:text-white hover:underline">{n.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <ul>
            {SITE.phones.map((p) => (
              <li key={p.href}>
                <a href={p.href} className="inline-flex min-h-9 items-center text-white/85 underline-offset-4 hover:text-white hover:underline">{p.label}</a>
              </li>
            ))}
            <li>
              <a href={`mailto:${SITE.email}`} className="inline-flex min-h-9 items-center break-all text-white/85 underline-offset-4 hover:text-white hover:underline">{SITE.email}</a>
            </li>
          </ul>
        </div>
        <div className="border-t border-white/15">
          <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-4 text-sm text-white/70">
            <p>© {new Date().getFullYear()} {SITE.legalName} All rights reserved.</p>
            <div className="pr-20"><MotionToggle /></div>
          </div>
        </div>
      </footer>
      <a
        href={`https://wa.me/${SITE.whatsapp}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp (opens in a new tab)"
        style={{ viewTransitionName: "whatsapp" }}
        className="fixed bottom-4 right-4 z-30 flex size-14 items-center justify-center rounded-full bg-[#128c4a] text-white shadow-lg shadow-deep/30 transition-colors hover:bg-[#0e733d] sm:bottom-6 sm:right-6"
      >
        <WhatsAppIcon className="size-7" />
      </a>
    </>
  );
}
