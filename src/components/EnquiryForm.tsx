"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GENERATOR_BRANDS } from "@/lib/generators";
import { BRANDS, INTERESTS, MACHINERY_BRANDS, SITE, UNIQUE_BRAND_GROUPS } from "@/lib/site";
import { BrandLogo } from "./BrandLogo";
import { WhatsAppIcon } from "./WhatsAppIcon";

type Errors = Partial<Record<"name" | "phone" | "email" | "message", string>>;
const BRAND_OPTIONS = [...BRANDS, ...MACHINERY_BRANDS, ...GENERATOR_BRANDS, { slug: "other", name: "Another brand" }];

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
    text: ["Hello PrimeLines Auto, I have an enquiry.", "", ...lines, "", v("message")].join("\n"),
  };
}

/** Where the page wants the live message preview to appear. */
export const PREVIEW_SLOT = "enquiry-preview";

/** Starts a fresh form when a link with different details is followed from this same page. */
export function EnquiryForm() {
  const params = useSearchParams();
  return <Form key={params.toString()} params={params} />;
}

function Form({ params }: { params: URLSearchParams }) {
  const given = (k: string, max: number) => params.get(k)?.slice(0, max) ?? "";
  const brandParam = params.get("brand")?.toLowerCase() ?? "";
  const interestParam = params.get("interest")?.toLowerCase() ?? "";
  const [brand, setBrand] = useState(BRAND_OPTIONS.some((b) => b.slug === brandParam) ? brandParam : "");
  const [errors, setErrors] = useState<Errors>({});
  const [opened, setOpened] = useState<{ via: "WhatsApp" | "email"; href: string } | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const interestDefault = INTERESTS.some((i) => i.slug === interestParam) ? interestParam : "new";
  const [interest, setInterest] = useState<string>(interestDefault);
  const forExport = params.has("to"); // came from an export link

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
      <label htmlFor="brand" className="mb-1.5 block font-semibold">Brand <span className="font-normal text-muted">(optional)</span></label>
      <div className="flex items-center gap-3">
        {brand && brand !== "other" && (
          <span className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg border border-line bg-white p-2">
            {brand.startsWith("generator-") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={GENERATOR_BRANDS.find((g) => g.slug === brand)?.photo} alt="" className="max-h-full max-w-full object-contain" />
            ) : (
              <BrandLogo key={brand} slug={brand} className="max-h-full max-w-full object-contain" />
            )}
          </span>
        )}
        <select id="brand" name="brand" value={brand} onChange={(e) => setBrand(e.target.value)} className="field min-w-0">
          <option value="">Choose a brand</option>
          {UNIQUE_BRAND_GROUPS.map((g) => (
            <optgroup key={g.slug} label={g.title}>
              {g.brands.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
            </optgroup>
          ))}
          <optgroup label="Machinery and trucks">
            {MACHINERY_BRANDS.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
          </optgroup>
          <optgroup label="Generators">
            {GENERATOR_BRANDS.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
          </optgroup>
          <option value="other">Another brand</option>
        </select>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="interest" className="mb-1.5 block font-semibold">What do you need?</label>
          <select id="interest" name="interest" value={interest} onChange={(e) => setInterest(e.target.value)} className="field">
            {INTERESTS.map((i) => <option key={i.slug} value={i.slug}>{i.label}</option>)}
          </select>
        </div>
        {forExport && (
          <div className="sm:col-span-2">
            <label htmlFor="destination" className="mb-1.5 block font-semibold">Ship to <span className="font-normal text-muted">(country or region, optional)</span></label>
            <input id="destination" name="destination" maxLength={80} defaultValue={given("to", 80)} className="field" />
          </div>
        )}
        <div>
          <label htmlFor="model" className="mb-1.5 block font-semibold">Model <span className="font-normal text-muted">(optional)</span></label>
          <input id="model" name="model" defaultValue={given("model", 80)} className="field" />
        </div>
        <div>
          <label htmlFor="budget" className="mb-1.5 block font-semibold">Budget <span className="font-normal text-muted">(optional)</span></label>
          <input id="budget" name="budget" defaultValue={given("budget", 80)} className="field" />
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
          <textarea id="message" name="message" defaultValue={given("note", 600)} rows={5} required className="field resize-y" {...describe("message")} />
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
