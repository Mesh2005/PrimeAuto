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

export type Brand = { slug: string; name: string };

const brand = (slug: string, name: string): Brand => ({ slug, name });
const toyota = brand("toyota", "Toyota");
const nissan = brand("nissan", "Nissan");
const mazda = brand("mazda", "Mazda");
const fiat = brand("fiat", "Fiat");
const ferrari = brand("ferrari", "Ferrari");
const astonMartin = brand("aston-martin", "Aston Martin");

/** Brands by category, in page order. A brand may sit in more than one. */
export const BRAND_GROUPS: { slug: string; title: string; model?: string; brands: Brand[] }[] = [
  {
    slug: "japanese",
    title: "Japanese",
    brands: [toyota, brand("honda", "Honda"), nissan, mazda, brand("subaru", "Subaru"), brand("mitsubishi", "Mitsubishi"), brand("suzuki", "Suzuki"), brand("lexus", "Lexus")],
  },
  {
    slug: "japanese-trucks",
    title: "Japanese trucks",
    model: "Truck", // filled into the enquiry, so a Toyota truck is not mistaken for a car
    brands: [brand("isuzu", "Isuzu"), brand("hino", "Hino"), brand("fuso", "Mitsubishi Fuso"), brand("ud", "UD Trucks"), toyota, nissan, mazda, brand("daihatsu", "Daihatsu")],
  },
  {
    slug: "korean",
    title: "South Korean",
    brands: [
      brand("hyundai", "Hyundai"), brand("kia", "Kia"), brand("genesis", "Genesis"), brand("kgm", "KG Mobility"),
      brand("renault-korea", "Renault Korea"), brand("hyundai-rotem", "Hyundai Rotem"), brand("tata-daewoo", "Tata Daewoo"), brand("daewoo", "Daewoo"),
    ],
  },
  {
    slug: "european",
    title: "European",
    brands: [
      brand("volkswagen", "Volkswagen"), brand("mercedes", "Mercedes-Benz"), brand("bmw", "BMW"), brand("audi", "Audi"), brand("peugeot", "Peugeot"), brand("renault", "Renault"),
      fiat, brand("volvo", "Volvo"), brand("skoda", "Škoda"), ferrari, astonMartin,
    ],
  },
  {
    slug: "british",
    title: "British",
    brands: [
      brand("land-rover", "Land Rover"), brand("jaguar", "Jaguar"), astonMartin, brand("bentley", "Bentley"),
      brand("rolls-royce", "Rolls-Royce"), brand("mini", "MINI"), brand("mclaren", "McLaren"), brand("vauxhall", "Vauxhall"),
    ],
  },
  {
    slug: "italian",
    title: "Italian",
    brands: [
      ferrari, brand("lamborghini", "Lamborghini"), fiat, brand("alfa-romeo", "Alfa Romeo"),
      brand("maserati", "Maserati"), brand("lancia", "Lancia"), brand("pagani", "Pagani"), brand("iveco", "Iveco"),
    ],
  },
  {
    slug: "chinese",
    title: "Chinese",
    brands: [
      brand("byd", "BYD"), brand("geely", "Geely"), brand("chery", "Chery"), brand("gwm", "Great Wall (GWM)"),
      brand("haval", "Haval"), brand("nio", "NIO"), brand("xpeng", "XPeng"), brand("li-auto", "Li Auto"),
      brand("zeekr", "Zeekr"), brand("mg", "MG"), brand("saic", "SAIC Motor"), brand("changan", "Changan"),
      brand("gac", "GAC"), brand("hongqi", "Hongqi (FAW)"), brand("dongfeng", "Dongfeng"), brand("baic", "BAIC"),
    ],
  },
];

/** The same categories with each brand listed only once, where it first appears. */
export const UNIQUE_BRAND_GROUPS = BRAND_GROUPS.map((group, i) => ({
  ...group,
  brands: group.brands.filter((b) => !BRAND_GROUPS.slice(0, i).some((earlier) => earlier.brands.includes(b))),
}));

export const BRANDS = UNIQUE_BRAND_GROUPS.flatMap((g) => g.brands);

/** The three cars on the home page, with brands we sell in each body style. Same order as the 3D scene. */
export const BODY_STYLES = [
  { title: "Sports car", car: "Lamborghini Aventador SVJ", slugs: ["lamborghini", "ferrari", "mclaren"] },
  { title: "SUV", car: "Toyota Land Cruiser", slugs: ["toyota", "mitsubishi", "land-rover"] },
  { title: "Hatchback", car: "Suzuki Swift", slugs: ["suzuki", "honda", "volkswagen"] },
].map(({ slugs, ...style }) => ({ ...style, brands: slugs.map((slug) => BRANDS.find((b) => b.slug === slug)!) }));

/** The only colours the 3D cars come in. */
export const CAR_PAINTS = { red: "#b0101a", white: "#e6eaee", black: "#08090c" };

/** The 3D cars and ship are CC BY 4.0 models, which asks for the maker, a link, the licence and a note of changes. */
export const MODEL_CREDITS = [
  { name: "Lamborghini Aventador SVJ", maker: "SDC PERFORMANCE", href: "https://sketchfab.com/3d-models/lamborghini-aventador-svj-sdc-free-784e4656aca649cca55d6b18740a19b2" },
  { name: "Toyota Land Cruiser", maker: "David_Holiday", href: "https://sketchfab.com/3d-models/toyota-land-cruiser-j200-2017-374e85a6e18743429f6d9c0e7bbffb3c" },
  { name: "Suzuki Swift", maker: "Casacade Models", href: "https://sketchfab.com/3d-models/suzuki-swift-218c3c0c6afd4d0eb343bd50d8868fd0" },
  { name: "Container Ship", maker: "RM02", href: "https://sketchfab.com/3d-models/container-ship-aaa41cca946b4a08bc08cf692b7757be" },
];

const SVG_LOGOS = new Set(["toyota", "mercedes", "bmw", "audi", "honda", "mitsubishi", "volkswagen", "volvo", "hyundai", "kia", "nissan"]);
export const brandLogo = (slug: string) => `/brands/${slug}.${SVG_LOGOS.has(slug) ? "svg" : "webp"}`;

export const brandHref = (slug: string, model?: string) => `/enquire?${new URLSearchParams({ brand: slug, ...(model && { model }) })}`;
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
