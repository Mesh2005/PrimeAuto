/** All company facts and page copy that repeat across the site live here. */
export const SITE = {
  name: "Prime Auto International",
  legalName: "Prime Auto International (Pvt) Ltd.",
  url: "https://primeautointernational.com",
  description:
    "Importers and exporters in all kinds of brand new and used motor vehicles. Specialists in motor spares and machineries, with 35+ years of experience.",
  address: "Colombo Road, Kurunegala, Sri Lanka",
  companyNumber: "PV00244365",
  email: "Primeautointpvtltd@gmail.com",
  whatsapp: "94768931709",
  phones: [
    { label: "076 893 1709", href: "tel:+94768931709" },
    { label: "075 909 4211", href: "tel:+94759094211" },
    { label: "076 171 8046", href: "tel:+94761718046" },
  ],
  office: { lat: 7.484452, lng: 80.363614 },
} as const;

export const NAV = [
  { label: "Brands", href: "/brands" },
  { label: "Services", href: "/services" },
  { label: "How to Buy", href: "/how-to-buy" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Enquire", href: "/enquire" },
] as const;

export const BRANDS = [
  { slug: "toyota", name: "Toyota" },
  { slug: "mercedes", name: "Mercedes-Benz" },
  { slug: "bmw", name: "BMW" },
  { slug: "audi", name: "Audi" },
  { slug: "honda", name: "Honda" },
  { slug: "mitsubishi", name: "Mitsubishi" },
  { slug: "volkswagen", name: "Volkswagen" },
  { slug: "volvo", name: "Volvo" },
  { slug: "hyundai", name: "Hyundai" },
  { slug: "kia", name: "Kia" },
  { slug: "nissan", name: "Nissan" },
] as const;

export const brandHref = (slug: string) => `/enquire?brand=${slug}`;
export const interestHref = (slug: string) => `/enquire?interest=${slug}`;

export const exportHref = (destination: string) => `/enquire?${new URLSearchParams({ interest: "export", to: destination })}`;

export const INTERESTS = [
  { slug: "new", label: "Brand new vehicle" },
  { slug: "used", label: "Registered vehicle" },
  { slug: "spares", label: "Motor spares" },
  { slug: "machinery", label: "Machinery" },
  { slug: "export", label: "Export to my country" },
  { slug: "other", label: "Something else" },
] as const;

export const SERVICES = [
  {
    interest: "new",
    title: "Vehicle import",
    lead: "Brand-new and auction-sourced imports with paperwork support from selection to arrival.",
    body: "Tell us the model, budget, and timeline. We shortlist options, verify condition and documents, and coordinate import logistics so you receive a vehicle you can trust.",
    include: ["Make and model", "Budget", "When you need it"],
  },
  {
    interest: "used",
    title: "Used vehicles",
    lead: "Carefully selected registered stock with honest condition notes and ready paperwork.",
    body: "Browse registered options suited to private and commercial use. Every unit is checked for condition and documentation before we recommend it, so there are fewer surprises at handover.",
    include: ["Make and model", "Budget", "Private or commercial use"],
  },
  {
    interest: "spares",
    title: "Motor spares",
    lead: "Genuine and quality-assured parts for popular marques, sourced to keep you moving.",
    body: "From routine maintenance parts to harder-to-find components, we help source motor spares with clear pricing and delivery coordination for workshops and vehicle owners.",
    include: ["Vehicle make, model and year", "Part name or number", "Quantity"],
  },
  {
    interest: "machinery",
    title: "Machinery",
    lead: "Commercial and specialty machinery supply on request for business and site work.",
    body: "Need equipment beyond passenger vehicles? We source and supply machinery with the same care we apply to automotive imports: matching requirements, verifying condition, and supporting delivery.",
    include: ["Type of machine", "The job it is for", "Delivery location"],
  },
] as const;

export const STEPS = [
  {
    title: "Tell us what you need",
    body: "Share the model, budget, and whether you want brand new or a registered vehicle. We also source spares and machinery on request.",
  },
  {
    title: "We shortlist & verify",
    body: "Our team checks condition, documents, and import readiness, so you only review options that fit.",
  },
  {
    title: "Confirm & complete",
    body: "Agree the deal, we handle paperwork and delivery coordination, and you drive away with confidence.",
  },
] as const;
