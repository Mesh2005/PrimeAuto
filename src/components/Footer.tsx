import Link from "next/link";
import { NAV, SITE } from "@/lib/site";
import { BackToTop } from "./BackToTop";
import { WhatsAppIcon } from "./WhatsAppIcon";

const LINK = "inline-flex min-h-9 items-center text-white/85 underline-offset-4 hover:text-white hover:underline";

export function Footer() {
  return (
    <>
      <footer className="bg-deep text-white">
        <div className="wrap grid gap-x-10 gap-y-5 py-7 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1.3fr] lg:py-8">
          <div>
            <p translate="no" className="notranslate text-xl display">{SITE.dubai.company}</p>
            <p translate="no" className="notranslate mt-2 text-white/75">{SITE.dubai.address}</p>
            <p className="text-white/75">License number: <strong className="font-bold text-white">{SITE.dubai.license}</strong></p>
          </div>
          <nav aria-label="Footer" className="sm:max-lg:order-last sm:max-lg:col-span-2">
            <ul className="grid grid-cols-3 gap-x-6 sm:max-lg:flex lg:grid-cols-2">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className={LINK}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          {/* Right padding keeps the numbers and email clear of the chat and WhatsApp buttons */}
          <ul className="flex flex-wrap content-start gap-x-6 pr-20 sm:pr-36">
            {SITE.phones.map((p) => (
              <li key={p.href}>
                <a href={p.href} className={LINK}>{p.label}</a>
              </li>
            ))}
            {SITE.emails.map((e) => (
              <li key={e}>
                <a href={`mailto:${e}`} className={`${LINK} wrap-anywhere`}>
                  {/* When the address has to wrap, it wraps before the @ rather than mid-word */}
                  {e.split("@")[0]}<wbr />@{e.split("@")[1]}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-white/15">
          <div className="wrap py-4 text-sm text-white/70">
            {/* The gap on the right keeps the text clear of the chat and WhatsApp buttons */}
            <div className="flex flex-wrap items-center gap-x-8 gap-y-1 pr-20">
              <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
              <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-white hover:underline">Privacy Policy</Link>
              <Link href="/terms" className="inline-flex min-h-11 items-center hover:text-white hover:underline">Terms and Conditions</Link>
              <p className="text-xs text-white/60 md:ml-6">Powered by <span className="font-semibold text-white/85">Codez Global Pvt Ltd</span></p>
              <BackToTop />
            </div>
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
