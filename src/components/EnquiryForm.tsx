"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BRAND_OPTIONS, compose, readFields, validate, type EnquiryErrors } from "@/lib/enquiry";
import { GENERATOR_BRANDS } from "@/lib/generators";
import { INTERESTS, MACHINERY_BRANDS, SITE, UNIQUE_BRAND_GROUPS } from "@/lib/site";
import { BrandLogo } from "./BrandLogo";
import { WhatsAppIcon } from "./WhatsAppIcon";

type Errors = EnquiryErrors;
const fieldsOf = (d: FormData) => readFields((k) => d.get(k));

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
  const [opened, setOpened] = useState<{ via: "WhatsApp"; href: string } | null>(null);
  /** Where an emailed enquiry is: on its way, delivered to our inbox, or failed (with a way to send it yourself). */
  const [mail, setMail] = useState<{ state: "sending" | "sent" } | { state: "failed"; href: string } | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const interestDefault = INTERESTS.some((i) => i.slug === interestParam) ? interestParam : "new";
  const [interest, setInterest] = useState<string>(interestDefault);
  const forExport = params.has("to"); // came from an export link

  const [preview, setPreview] = useState("");
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const refreshPreview = () => form.current && setPreview(compose(fieldsOf(new FormData(form.current))).text.trim());
  useEffect(() => setSlot(document.getElementById(PREVIEW_SLOT)), []);
  useEffect(() => { refreshPreview(); }, [brand, interest]);

  /** Checks the form; returns its fields when it can be sent, or focuses the first problem. */
  function ready() {
    if (!form.current) return null;
    const fields = fieldsOf(new FormData(form.current));
    const found = validate(fields);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (!first) return fields;
    setOpened(null);
    setMail(null);
    (form.current.elements.namedItem(first) as HTMLElement | null)?.focus();
    return null;
  }

  function sendWhatsApp() {
    const fields = ready();
    if (!fields) return;
    const href = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(compose(fields).text)}`;
    window.open(href, "_blank", "noopener,noreferrer");
    setMail(null);
    setOpened({ via: "WhatsApp", href });
  }

  /** Emails the enquiry straight to our inbox. If that fails, offers the visitor's own email app instead. */
  async function sendEmail() {
    const fields = ready();
    if (!fields || mail?.state === "sending") return;
    setOpened(null);
    setMail({ state: "sending" });
    const website = (form.current?.elements.namedItem("website") as HTMLInputElement | null)?.value ?? "";
    try {
      const res = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...fields, website }) });
      if (!res.ok) throw new Error(String(res.status));
      setMail({ state: "sent" });
    } catch {
      const { subject, text } = compose(fields);
      setMail({ state: "failed", href: `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}` });
    }
  }

  const describe = (k: keyof Errors) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-error` : undefined });
  const error = (k: keyof Errors) =>
    errors[k] ? <p id={`${k}-error`} className="mt-1.5 text-sm font-medium text-[#b42318]">{errors[k]}</p> : null;

  return (
    <form
      ref={form}
      noValidate
      onSubmit={(e) => { e.preventDefault(); sendWhatsApp(); }}
      onChange={() => { setOpened(null); if (mail?.state !== "sending") setMail(null); refreshPreview(); }}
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
        <button type="button" onClick={sendEmail} aria-disabled={mail?.state === "sending"} className="btn border border-navy text-navy hover:bg-ice aria-disabled:opacity-60">
          {mail?.state === "sending" ? "Sending…" : "Send by email"}
        </button>
      </div>
      {/* Hidden from people; bots that fill in every field give themselves away here. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div role="status" className="mt-4 text-muted">
        {mail?.state === "sent" ? (
          <p className="rounded-lg bg-ice p-4 text-ink">Thank you. Your enquiry has been sent to {SITE.email} and our team will get back to you soon.</p>
        ) : mail?.state === "failed" ? (
          <p className="rounded-lg bg-ice p-4 text-ink">
            We couldn’t send your enquiry just now.{" "}
            <a href={mail.href} className="font-semibold text-mid underline underline-offset-4">Send it from your email app</a> or use WhatsApp instead.
          </p>
        ) : mail?.state === "sending" ? (
          <p>Sending your enquiry…</p>
        ) : opened ? (
          <p className="rounded-lg bg-ice p-4 text-ink">
            Your enquiry is ready in {opened.via}. Press send there to finish. If nothing opened,{" "}
            <a href={opened.href} target={opened.via === "WhatsApp" ? "_blank" : undefined} rel="noopener noreferrer" className="font-semibold text-mid underline underline-offset-4">open {opened.via} here</a>.
          </p>
        ) : (
          <p>Send by email goes straight to our team. WhatsApp opens a message for you to check and send.</p>
        )}
      </div>
    </form>
  );
}
