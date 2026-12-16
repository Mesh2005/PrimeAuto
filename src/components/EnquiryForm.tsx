"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BRANDS, INTERESTS, SITE } from "@/lib/site";
import { BrandLogo } from "./BrandLogo";
import { WhatsAppIcon } from "./WhatsAppIcon";

type Errors = Partial<Record<"name" | "phone" | "email" | "message", string>>;
const BRAND_OPTIONS = [...BRANDS, { slug: "other", name: "Another brand" }];

function validate(d: FormData): Errors {
  const v = (k: string) => String(d.get(k) ?? "").trim();
  const e: Errors = {};
  if (!v("name")) e.name = "Enter your name.";
  if (v("phone").replace(/\D/g, "").length < 9) e.phone = "Enter a phone number with at least 9 digits.";
  if (v("email") && !/^\S+@\S+\.\S+$/.test(v("email"))) e.email = "Enter an email like name@example.com.";
  if (!v("message")) e.message = "Tell us what you are looking for.";
  return e;
}

function compose(d: FormData) {
  const v = (k: string) => String(d.get(k) ?? "").trim();
  const brand = BRAND_OPTIONS.find((b) => b.slug === v("brand"))?.name;
  const interest = INTERESTS.find((i) => i.slug === v("interest"))?.label;
  const rows: [string, string | undefined][] = [
    ["Brand", brand], ["Interested in", interest], ["Ship to", v("destination")], ["Model", v("model")], ["Budget", v("budget")],
    ["Name", v("name")], ["Phone", v("phone")], ["Email", v("email")],
  ];
  const lines = rows.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`);
  return {
    subject: `Website enquiry${brand ? `: ${brand}` : ""}`,
    text: ["Hello Prime Auto, I have an enquiry.", "", ...lines, "", v("message")].join("\n"),
  };
}

/** Where the page wants the live message preview to appear. */
export const PREVIEW_SLOT = "enquiry-preview";

export function EnquiryForm() {
  const params = useSearchParams();
  const brandParam = params.get("brand") ?? "";
  const interestParam = params.get("interest") ?? "";
  const [brand, setBrand] = useState(BRAND_OPTIONS.some((b) => b.slug === brandParam) ? brandParam : "");
  // Arriving from a brand link: show that brand on its own, with the full grid one tap away.
  const [picking, setPicking] = useState(brand === "");
  const chosen = BRAND_OPTIONS.find((b) => b.slug === brand);
  const [errors, setErrors] = useState<Errors>({});
  const [opened, setOpened] = useState<{ via: "WhatsApp" | "email"; href: string } | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const refocus = useRef(false); // keep keyboard focus when the grid replaces the button
  const interestDefault = INTERESTS.some((i) => i.slug === interestParam) ? interestParam : "new";
  const [interest, setInterest] = useState<string>(interestDefault);

  const [preview, setPreview] = useState("");
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const refreshPreview = () => form.current && setPreview(compose(new FormData(form.current)).text.trim());
  useEffect(() => setSlot(document.getElementById(PREVIEW_SLOT)), []);
  useEffect(() => { refreshPreview(); }, [brand, interest]);

  function send(via: "WhatsApp" | "email") {
    if (!form.current) return;
    const data = new FormData(form.current);
    const found = validate(data);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      setOpened(null);
      (form.current.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    const { subject, text } = compose(data);
    const href =
      via === "WhatsApp"
        ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`
        : `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    if (via === "WhatsApp") window.open(href, "_blank", "noopener,noreferrer");
    else window.location.href = href;
    setOpened({ via, href });
  }

  const describe = (k: keyof Errors) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-error` : undefined });
  const error = (k: keyof Errors) =>
    errors[k] ? <p id={`${k}-error`} className="mt-1.5 text-sm font-medium text-[#b42318]">{errors[k]}</p> : null;

  return (
    <form
      ref={form}
      noValidate
      onSubmit={(e) => { e.preventDefault(); send("WhatsApp"); }}
      onChange={() => { setOpened(null); refreshPreview(); }}
      className="rounded-2xl border border-line bg-white p-5 sm:p-8"
    >
      {slot && createPortal(
        <figure aria-hidden className="mt-8">
          <figcaption className="text-muted">Your message so far</figcaption>
          <div className="relative mt-3 max-h-[42svh] max-w-sm overflow-hidden whitespace-pre-line break-words rounded-2xl rounded-tl-sm bg-white p-4 shadow-sm shadow-navy/10">{preview}</div>
        </figure>,
        slot
      )}
      {!picking && chosen ? (
        <div className="flex items-center gap-4 rounded-xl border border-mid bg-ice p-4">
          <input type="hidden" name="brand" value={chosen.slug} />
          {chosen.slug !== "other" && (
            <span className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg bg-white p-2">
              <BrandLogo slug={chosen.slug} className="max-h-full max-w-full object-contain" />
            </span>
          )}
          <p className="min-w-0 flex-1 leading-tight">
            <span className="text-sm text-muted">Brand</span>
            <strong className="block text-lg text-navy">{chosen.name}</strong>
          </p>
          <button type="button" onClick={() => { refocus.current = true; setPicking(true); }} className="min-h-11 px-2 font-semibold text-mid underline underline-offset-4 hover:text-navy">
            Change<span className="sr-only"> brand</span>
          </button>
        </div>
      ) : (
      <fieldset>
        <legend className="font-semibold">Brand</legend>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {BRAND_OPTIONS.map((b) => (
            <label
              key={b.slug}
              className="relative flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-line p-2 text-center text-sm font-medium transition-colors hover:border-mid has-checked:border-mid has-checked:bg-ice has-checked:shadow-[inset_0_0_0_1px_var(--color-mid)] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-cyan"
            >
              <input type="radio" autoFocus={refocus.current && brand === b.slug} name="brand" value={b.slug} checked={brand === b.slug} onChange={() => setBrand(b.slug)} className="sr-only" />
              {b.slug !== "other" && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/brands/${b.slug}.svg`} alt="" className="h-9 w-20 object-contain" />
              )}
              {b.name}
              {brand === b.slug && (
                <svg viewBox="0 0 20 20" className="absolute right-1.5 top-1.5 size-5 text-mid" aria-hidden>
                  <circle cx="10" cy="10" r="9" fill="currentColor" />
                  <path d="M6 10.4l2.7 2.6L14 7.4" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </label>
          ))}
        </div>
      </fieldset>
      )}

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="interest" className="mb-1.5 block font-semibold">What do you need?</label>
          <select id="interest" name="interest" value={interest} onChange={(e) => setInterest(e.target.value)} className="field">
            {INTERESTS.map((i) => <option key={i.slug} value={i.slug}>{i.label}</option>)}
          </select>
        </div>
        {interest === "export" && (
          <div className="sm:col-span-2">
            <label htmlFor="destination" className="mb-1.5 block font-semibold">Ship to <span className="font-normal text-muted">(country or region, optional)</span></label>
            <input id="destination" name="destination" maxLength={80} defaultValue={params.get("to")?.slice(0, 80) ?? ""} className="field" />
          </div>
        )}
        <div>
          <label htmlFor="model" className="mb-1.5 block font-semibold">Model <span className="font-normal text-muted">(optional)</span></label>
          <input id="model" name="model" className="field" />
        </div>
        <div>
          <label htmlFor="budget" className="mb-1.5 block font-semibold">Budget <span className="font-normal text-muted">(optional)</span></label>
          <input id="budget" name="budget" className="field" />
        </div>
        <div>
          <label htmlFor="name" className="mb-1.5 block font-semibold">Your name</label>
          <input id="name" name="name" autoComplete="name" required className="field" {...describe("name")} />
          {error("name")}
        </div>
        <div>
          <label htmlFor="phone" className="mb-1.5 block font-semibold">Phone</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" required className="field" {...describe("phone")} />
          {error("phone")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="email" className="mb-1.5 block font-semibold">Email <span className="font-normal text-muted">(optional)</span></label>
          <input id="email" name="email" type="email" autoComplete="email" className="field" {...describe("email")} />
          {error("email")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="message" className="mb-1.5 block font-semibold">Message</label>
          <textarea id="message" name="message" rows={5} required className="field resize-y" {...describe("message")} />
          {error("message")}
        </div>
      </div>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <button type="submit" className="btn bg-navy text-white hover:bg-blue"><WhatsAppIcon className="size-5" />Send on WhatsApp</button>
        <button type="button" onClick={() => send("email")} className="btn border border-navy text-navy hover:bg-ice">Send by email</button>
      </div>
      <div role="status" className="mt-4 text-muted">
        {opened ? (
          <p className="rounded-lg bg-ice p-4 text-ink">
            Your enquiry is ready in {opened.via}. Press send there to finish. If nothing opened,{" "}
            <a href={opened.href} target={opened.via === "WhatsApp" ? "_blank" : undefined} rel="noopener noreferrer" className="font-semibold text-mid underline underline-offset-4">open {opened.via} here</a>.
          </p>
        ) : (
          <p>Your details are filled into a message for you to check and send.</p>
        )}
      </div>
    </form>
  );
}
