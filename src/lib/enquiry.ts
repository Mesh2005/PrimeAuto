import { GENERATOR_BRANDS } from "./generators";
import { BRANDS, INTERESTS, MACHINERY_BRANDS } from "./site";

/** Shared by the enquiry form and the server route, so both check and word an enquiry the same way. */
export type EnquiryErrors = Partial<Record<"name" | "phone" | "email" | "message", string>>;
export type EnquiryFields = Record<(typeof FIELDS)[number], string>;

export const BRAND_OPTIONS = [...BRANDS, ...MACHINERY_BRANDS, ...GENERATOR_BRANDS, { slug: "other", name: "Another brand" }];

/** Every field the form sends, with the longest value the server accepts. */
const LIMITS = { brand: 80, interest: 40, destination: 80, model: 80, budget: 80, name: 120, phone: 40, email: 160, message: 4000 } as const;
export const FIELDS = Object.keys(LIMITS) as (keyof typeof LIMITS)[];

/** Reads the form's fields as trimmed strings, cut to their limits. */
export function readFields(get: (k: string) => unknown): EnquiryFields {
  return Object.fromEntries(FIELDS.map((k) => [k, String(get(k) ?? "").trim().slice(0, LIMITS[k])])) as EnquiryFields;
}

export function validate(f: EnquiryFields): EnquiryErrors {
  const e: EnquiryErrors = {};
  if (!f.name) e.name = "Enter your name.";
  if (f.phone.replace(/\D/g, "").length < 9) e.phone = "Enter a phone number with at least 9 digits.";
  if (!f.email) e.email = "Enter your email so we can reply.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Enter an email like name@example.com.";
  if (!f.message) e.message = "Tell us what you are looking for.";
  return e;
}

export function compose(f: EnquiryFields) {
  const brand = BRAND_OPTIONS.find((b) => b.slug === f.brand)?.name;
  const interest = INTERESTS.find((i) => i.slug === f.interest)?.label;
  const rows: [string, string | undefined][] = [
    ["Brand", brand], ["Interested in", interest], ["Ship to", f.destination], ["Model", f.model], ["Budget", f.budget],
    ["Name", f.name], ["Phone", f.phone], ["Email", f.email],
  ];
  const lines = rows.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`);
  return {
    subject: `Website enquiry${brand ? `: ${brand}` : ""}`,
    text: ["Hello PrimeLines Auto, I have an enquiry.", "", ...lines, "", f.message].join("\n"),
  };
}
