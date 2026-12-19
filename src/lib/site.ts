/** All company facts and page copy that repeat across the site live here. */
export const SITE = {
  name: "PrimeLines Auto",
  url: "https://primeautointernational.com",
  description:
    "Importers and exporters in all kinds of brand new and used motor vehicles. Specialists in motor spares and machineries, with 15+ years of experience.",
  /** The UAE company and its registered address. */
  dubai: {
    company: "PrimeLines Auto - FZCO",
    license: "95880",
    /** What Google Maps searches for to place the pin. */
    map: "IFZA Business Park, Dubai Digital Park, Dubai Silicon Oasis, Dubai",
    address: "Unit 95880-001, Building A1, IFZA Business Park, Dubai\u00A0Digital\u00A0Park, Dubai\u00A0Silicon\u00A0Oasis, Dubai,\u00A0United\u00A0Arab\u00A0Emirates",
  },
  /** The main address: enquiries go here. */
  email: "info@primelinesauto.com",
  /** Every address shown to visitors, main one first. */
  emails: ["info@primelinesauto.com"],
  whatsapp: "971553576598",
  phones: [{ label: "+971 55 357 6598", href: "tel:+971553576598" }],
  office: { lat: 25.1185, lng: 55.3855 }, // IFZA Business Park, Dubai Silicon Oasis: where the globe's routes start
} as const;

export const NAV = [
  { label: "Services", href: "/services" },
  { label: "Car Brands", href: "/brands" },
  { label: "Spare Parts", href: "/spare-parts" },
  { label: "Machinery", href: "/machinery" },
  { label: "Heavy Duty", href: "/heavy-duty" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Enquire", href: "/enquire" },
] as const;

export type Brand = { slug: string; name: string };

const brand = (slug: string, name: string): Brand => ({ slug, name });
const toyota = brand("toyota", "Toyota");
const nissan = brand("nissan", "Nissan");
const mazda = brand("mazda", "Mazda");
const astonMartin = brand("aston-martin", "Aston Martin");

/** Brands by category, in page order. A brand may sit in more than one. */
export const BRAND_GROUPS: { slug: string; title: string; model?: string; brands: Brand[] }[] = [
  {
    slug: "japanese",
    title: "Japanese",
    brands: [toyota, brand("honda", "Honda"), nissan, mazda, brand("subaru", "Subaru"), brand("mitsubishi", "Mitsubishi"), brand("suzuki", "Suzuki"), brand("lexus", "Lexus")],
  },
  {
    slug: "korean",
    title: "Korean",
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
      brand("volvo", "Volvo"), brand("skoda", "Škoda"), brand("ferrari", "Ferrari"), brand("lamborghini", "Lamborghini"), brand("maserati", "Maserati"),
      brand("alfa-romeo", "Alfa Romeo"), brand("fiat", "Fiat"), brand("lancia", "Lancia"), brand("pagani", "Pagani"), brand("iveco", "Iveco"), astonMartin,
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

type Maker = Brand & { makes?: string };
const maker = (slug: string, name: string, makes?: string): Maker => ({ slug, name, makes });

/** Brands on the Machinery page. Logos go in public/brands, as for cars. A slug used above shares that brand's logo. */
export const MACHINERY_GROUPS: { slug: string; title: string; model?: string; brands: Maker[] }[] = [
  {
    slug: "japanese-machinery",
    title: "Japanese machinery",
    brands: [
      maker("komatsu", "Komatsu", "Construction and mining equipment"),
      maker("kubota", "Kubota", "Agricultural and construction machinery"),
      maker("hitachi", "Hitachi", "Construction machinery and excavators"),
      maker("yanmar", "Yanmar", "Engines and compact equipment"),
      maker("mazak", "Mazak", "CNC machine tools and machining"),
      maker("fanuc", "FANUC", "Factory automation and robotics"),
      maker("kobelco", "Kobelco", "Cranes and hydraulic excavators"),
      maker("takeuchi", "Takeuchi", "Compact construction equipment"),
    ],
  },
  {
    slug: "korean-machinery",
    title: "Korean machinery",
    brands: [
      maker("hd-hyundai", "HD Hyundai", "Shipbuilding, heavy industries and excavators"),
      maker("doosan", "Doosan", "Heavy equipment and industrial machinery"),
      maker("develon", "Develon", "Construction equipment and excavators"),
      maker("hyundai-rotem", "Hyundai Rotem", "Rolling stock and plant machinery"),
      maker("daedong", "Daedong", "Agricultural machinery and tractors"),
      maker("ls-mtron", "LS Mtron", "Tractors and injection molding machinery"),
      maker("hyundai-wia", "Hyundai Wia", "CNC machine tools and automotive machinery"),
      maker("tym", "TYM", "Agricultural tractors and machinery"),
    ],
  },
];

/** Truck brands on the Heavy Duty page. */
export const TRUCK_GROUPS: typeof MACHINERY_GROUPS = [
  {
    slug: "japanese-trucks",
    title: "Japanese trucks",
    model: "Truck", // filled into the enquiry, so a Toyota truck is not mistaken for a car
    brands: [brand("isuzu", "Isuzu"), brand("hino", "Hino"), brand("fuso", "Mitsubishi Fuso"), brand("ud", "UD Trucks"), toyota, nissan, mazda, brand("daihatsu", "Daihatsu")],
  },
  {
    slug: "commercial-trucks",
    title: "Commercial trucks",
    model: "Truck",
    brands: [
      maker("mercedes", "Mercedes-Benz", "Daimler Trucks"), maker("volvo", "Volvo Trucks"), maker("man", "MAN Truck & Bus"), maker("paccar", "PACCAR"), maker("ford", "Ford Trucks"),
      maker("isuzu", "Isuzu"), maker("hyundai", "Hyundai"), maker("scania", "Scania"), maker("hino", "Hino"), maker("faw", "FAW", "First Automotive Works"),
    ],
  },
];

/** Machinery and truck brands not already in BRANDS, each once (Isuzu and Hino are in two truck groups), so the enquiry form lists each brand once. */
export const MACHINERY_BRANDS: Brand[] = [...MACHINERY_GROUPS, ...TRUCK_GROUPS]
  .flatMap((g) => g.brands)
  .filter((m, i, all) => !BRANDS.some((b) => b.slug === m.slug) && all.findIndex((x) => x.slug === m.slug) === i);

/** The three cars on the home page, with brands we sell in each body style. Same order as the 3D scene. */
export const BODY_STYLES = [
  { title: "Sedan", car: "BMW 7 Series", slugs: ["bmw", "mercedes", "ferrari"] },
  { title: "SUV", car: "Toyota Land Cruiser", slugs: ["volvo", "toyota", "land-rover"] },
  { title: "Hatchback", car: "MINI Cooper S", slugs: ["mini", "volkswagen", "hyundai"] },
].map(({ slugs, ...style }) => ({ ...style, brands: slugs.map((slug) => BRANDS.find((b) => b.slug === slug)!) }));

/** The only colours the 3D cars come in. */
export const CAR_PAINTS = { red: "#b0101a", white: "#e6eaee", black: "#08090c" };

const SVG_LOGOS = new Set(["nissan"]);
/** Long word logos: brand tiles give them more width, so the name stays readable. */
export const WIDE_LOGOS = new Set(["mercedes", "toyota"]);
export const brandLogo = (slug: string) => `/brands/${slug}.${SVG_LOGOS.has(slug) ? "svg" : "webp"}`;

export const brandHref = (slug: string, { model, interest }: { model?: string; interest?: string } = {}) =>
  `/enquire?${new URLSearchParams({ brand: slug, ...(model && { model }), ...(interest && { interest }) })}`;
export const interestHref = (slug: string) => `/enquire?interest=${slug}`;

export const INTERESTS = [
  { slug: "new", label: "Brand new vehicles" },
  { slug: "used", label: "Used vehicles" },
  { slug: "spares", label: "Motor spares" },
  { slug: "machinery", label: "Machinery" },
  { slug: "heavy", label: "Heavy duty and commercial trucks" },
] as const;

export const SERVICES = [
  {
    interest: "new",
    title: "Vehicle export",
    lead: "Brand-new and auction-sourced exports with paperwork support from selection to arrival.",
    body: "Tell us the model, budget, and timeline. We shortlist options, verify condition and documents, and coordinate export logistics and shipping so you receive a vehicle you can trust, wherever you are.",
    include: ["Make and model", "Budget", "When you need it"],
  },
  {
    interest: "used",
    title: "Brand new and used vehicles",
    lead: "Carefully selected brand new and used stock with honest condition notes and ready paperwork.",
    body: "Browse brand new and used options suited to private and commercial use. Every unit is checked for condition and documentation before we recommend it, so there are fewer surprises at handover.",
    include: ["Make and model", "Budget", "Private or commercial use"],
  },
  {
    interest: "spares",
    title: "Motor spares",
    lead: "Genuine and quality-assured parts for popular marques, sourced to keep you moving.",
    body: "From routine maintenance parts to harder-to-find components, we help source motor spares with clear pricing and delivery coordination for workshops and vehicle owners.",
    include: ["Vehicle make, model and year", "Part name", "Item code", "Quantity"],
  },
  {
    interest: "machinery",
    title: "Machinery",
    lead: "Commercial and specialized machinery supply on request for business and site work.",
    body: "Need equipment beyond passenger vehicles? We source and supply machinery with the same care we apply to automotive imports: matching requirements, verifying condition, and supporting delivery.",
    include: ["Type of machine", "Model and year", "When you need it"],
  },
] as const;

/** How buying works, from quote to delivery. Shown on the home page and used by the assistant. */
export const STEPS = [
  { title: "Choose what you wish", body: "Share the model, budget and specs you wish for." },
  { title: "Shortlist & verification", body: "Our team double checks the condition, documents and import/export readiness, so you only review options that fit your needs." },
  { title: "Confirm your order", body: "Approve the offer and make a down payment to reserve your order." },
  { title: "Prep and documentation", body: "We handle all buying paperwork, inspections, certifications and export customs clearances, ready for a clean delivery to your country of choice, with safe packaging for transit." },
  { title: "Ship & track", body: "Your vehicles depart with full shipment tracking, visible to you until they reach your destination." },
] as const;
