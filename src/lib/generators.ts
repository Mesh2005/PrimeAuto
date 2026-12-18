/**
 * Generator brands for the Machinery page, grouped by country. Outputs and features are as the
 * company supplied them. Photos are in public/generators, named after the brand (see photoOf).
 */

export type Generator = {
  brand: string;
  type: string;
  output: string;
  /** As the maker lists it, e.g. "Diesel", "Diesel or gas". */
  fuel: string;
  features: string;
};

/** "HD Hyundai Infracore" → "/generators/hd-hyundai-infracore.webp" */
export const photoOf = (brand: string) => `/generators/${brand.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.webp`;

export const GENERATOR_COUNTRIES: { country: string; lead: string; brands: Generator[] }[] = [
  {
    country: "Japan",
    lead: "Industrial, commercial and portable power from Japan’s best-known engine makers.",
    brands: [
      { brand: "Honda", type: "Portable and inverter", output: "1 – 7 kW", fuel: "Petrol", features: "Quiet, reliable and fuel-efficient inverter technology." },
      { brand: "Yamaha", type: "Portable and commercial", output: "1 – 6.3 kVA", fuel: "Petrol", features: "Durable OHV engines, very quiet running and premium inverter power." },
      { brand: "Denyo", type: "Industrial silent diesel", output: "10 – 1,100 kVA", fuel: "Diesel", features: "Ultra-silent heavy-duty generators for construction and rental." },
      { brand: "Airman", type: "Heavy industrial diesel", output: "10 – 800 kVA", fuel: "Diesel", features: "Strong soundproofing, robust build and efficient Japanese diesel engines." },
      { brand: "Yanmar", type: "Diesel power systems", output: "2 – 1,500 kVA", fuel: "Diesel", features: "Air-cooled portable diesels up to large industrial and marine sets." },
      { brand: "Shindaiwa", type: "Commercial and silent", output: "2.5 – 45 kVA", fuel: "Diesel", features: "Ultra-quiet mobile power and multi-purpose generator-welders." },
    ],
  },
  {
    country: "South Korea",
    lead: "Industrial diesel, commercial and portable inverter equipment from South Korea.",
    brands: [
      { brand: "HD Hyundai Infracore", type: "Heavy industrial diesel", output: "50 – 1,200 kVA", fuel: "Diesel", features: "Heavy-duty HD Hyundai engine, continuous backup and digital controls." },
      { brand: "Hyundai Power Products", type: "Silent diesel and portable", output: "1 – 12 kVA", fuel: "Diesel or petrol", features: "Electric or ATS start, low-noise enclosure and wheeled design." },
      { brand: "Daewoo Power Products", type: "Silent diesel and inverter", output: "2 – 15 kVA", fuel: "Diesel or petrol", features: "Four-stroke air-cooled engine, ATS ready and built for trade use." },
      { brand: "Hyosung Heavy Industries", type: "Heavy industrial and utility", output: "50 – 3,000 kVA", fuel: "Diesel", features: "High-voltage utility power and standby for plants and hospitals." },
      { brand: "Bokuk Electric", type: "Industrial silent diesel", output: "20 – 1,500 kVA", fuel: "Diesel", features: "Brushless alternator, custom silent canopies and reliable backup." },
      { brand: "STX Engine", type: "Heavy industrial and marine", output: "200 – 5,000 kVA", fuel: "Diesel", features: "Medium-speed marine and industrial gensets built for hard use." },
      { brand: "Donghwa", type: "Industrial diesel and auxiliary", output: "30 – 800 kVA", fuel: "Diesel", features: "Auxiliary power systems for marine and industrial cogeneration." },
      { brand: "TYM", type: "Portable and compact diesel", output: "5 – 50 kVA", fuel: "Diesel", features: "Compact direct-injection engine for farm and site backup." },
    ],
  },
  {
    country: "China",
    lead: "Industrial diesel, commercial and portable inverter equipment from China.",
    brands: [
      { brand: "Weichai Power", type: "Heavy industrial diesel", output: "20 – 2,500 kVA", fuel: "Diesel", features: "High-torque Weichai engine for reliable standby and prime power." },
      { brand: "Yuchai Power", type: "Commercial and industrial diesel", output: "20 – 1,500 kVA", fuel: "Diesel", features: "Fuel-efficient, low vibration, with an intelligent control system." },
      { brand: "SDEC Power", type: "Industrial and marine diesel", output: "50 – 1,200 kVA", fuel: "Diesel", features: "Shanghai Diesel engine with heavy-duty continuous output." },
      { brand: "Loncin", type: "Portable inverter", output: "1 – 10 kW", fuel: "Petrol", features: "Very quiet, lightweight, with a stable inverter sine wave." },
      { brand: "Rato", type: "Inverter and portable", output: "1 – 9.5 kVA", fuel: "Petrol", features: "Quiet inverter performance with a commercial-grade OHV engine." },
      { brand: "Senci", type: "Open frame and inverter", output: "1 – 10 kW", fuel: "Petrol", features: "Durable alternator for trade use, with AVR voltage regulation." },
      { brand: "Zongshen Power", type: "Portable and utility", output: "1 – 8.5 kW", fuel: "Petrol", features: "Compact, quiet and multi-purpose." },
      { brand: "Cummins DCEC / CCEC", type: "Joint venture industrial diesel", output: "20 – 1,500 kVA", fuel: "Diesel", features: "Global technology standard and heavy-duty prime power." },
    ],
  },
  {
    country: "Italy",
    lead: "Italian industrial diesel, commercial and portable power, known for design and silent canopies.",
    brands: [
      { brand: "Pramac", type: "Commercial and industrial diesel", output: "1 – 3,300 kVA", fuel: "Diesel or petrol", features: "Italian design, Leroy Somer alternator and a smart control system." },
      { brand: "MOSA", type: "Mobile silent and welder", output: "2 – 450 kVA", fuel: "Diesel or petrol", features: "Multi-purpose generator and welder, easy to move around a jobsite." },
      { brand: "Coelmo", type: "Industrial and marine diesel", output: "3 – 4,000 kVA", fuel: "Diesel", features: "High-efficiency marine and industrial gensets with smart controls." },
      { brand: "Visa", type: "Industrial silent diesel", output: "9 – 3,000 kVA", fuel: "Diesel", features: "Italian engineering in a heavy-duty soundproofed enclosure." },
      { brand: "Green Power", type: "Industrial and standby diesel", output: "10 – 2,500 kVA", fuel: "Diesel", features: "Compact soundproof canopy for reliable continuous backup." },
      { brand: "Bruno", type: "Heavy industrial and rental", output: "10 – 3,000 kVA", fuel: "Diesel", features: "Ultra-silent canopies built for extreme environments." },
      { brand: "Genmac", type: "Portable and industrial", output: "2 – 1,000 kVA", fuel: "Diesel or petrol", features: "Robust Italian build for dependable jobsite power." },
      { brand: "CGM", type: "Commercial and industrial diesel", output: "1 – 2,200 kVA", fuel: "Diesel or petrol", features: "Compact engineering for versatile backup and prime power." },
    ],
  },
  {
    country: "Europe",
    lead: "Industrial diesel, commercial and portable power from Europe’s leading manufacturers.",
    brands: [
      { brand: "Atlas Copco", type: "Industrial and mobile diesel", output: "10 – 1,400 kVA", fuel: "Diesel", features: "QAS series, multi-voltage, in a rugged weatherproof canopy." },
      { brand: "Kohler SDMO", type: "Industrial silent diesel", output: "10 – 4,200 kVA", fuel: "Diesel", features: "French engineered, APM controller and a very quiet enclosure." },
      { brand: "Pramac", type: "Commercial and industrial diesel", output: "1 – 3,300 kVA", fuel: "Diesel or petrol", features: "Italian design, Leroy Somer alternator and a smart control system." },
      { brand: "FG Wilson", type: "Commercial and industrial standby", output: "10 – 2,500 kVA", fuel: "Diesel", features: "Perkins engine power, high reliability and UK engineering." },
      { brand: "Himoinsa", type: "Silent diesel and rental", output: "10 – 3,000 kVA", fuel: "Diesel", features: "Sound-attenuated canopy to a heavy-duty rental specification. A Yanmar company." },
      { brand: "Endress", type: "Portable and silent commercial", output: "1 – 2,000 kVA", fuel: "Diesel or petrol", features: "German precision, ESE series and dependable AVR regulation." },
      { brand: "MTU", type: "Heavy industrial and mission-critical", output: "250 – 4,000 kVA", fuel: "Diesel or gas", features: "High-performance MTU engine for data centres and utility backup. A Rolls-Royce solution." },
      { brand: "MOSA", type: "Mobile silent and welder", output: "2 – 450 kVA", fuel: "Diesel or petrol", features: "Multi-purpose generator and welder, easy to move around a jobsite." },
    ],
  },
  {
    country: "United States",
    lead: "Industrial diesel, commercial and standby power from the United States’ leading makers.",
    brands: [
      { brand: "Cummins", type: "Industrial standby and prime", output: "15 – 3,500 kW", fuel: "Diesel or natural gas", features: "PowerCommand controls, high durability and worldwide support." },
      { brand: "Caterpillar", type: "Heavy industrial and mobile", output: "20 – 4,000 kW", fuel: "Diesel or gas", features: "Cat diesel engine, robust structure and remote monitoring." },
      { brand: "Generac", type: "Commercial and standby", output: "10 – 2,000 kW", fuel: "Diesel, gas or bi-fuel", features: "G-Force engine and automatic transfer for grid backup." },
      { brand: "Kohler", type: "Commercial and standby diesel", output: "10 – 4,000 kW", fuel: "Diesel or gas", features: "Decision-Maker controller in an ultra-quiet enclosure." },
      { brand: "Briggs & Stratton", type: "Standby and portable", output: "5 – 200 kW", fuel: "Propane or natural gas", features: "Vanguard commercial engine with Symphony II power management." },
      { brand: "Champion", type: "Portable and inverter", output: "1.2 – 12 kW", fuel: "Petrol or propane", features: "Cold start technology, wheel kit and dual-fuel capability." },
      { brand: "Taylor", type: "Industrial and mobile diesel", output: "10 – 2,000 kW", fuel: "Diesel or natural gas", features: "American-built, custom engineered for standby and prime." },
      { brand: "Winco", type: "Commercial and emergency", output: "2 – 150 kW", fuel: "Petrol, diesel or gas", features: "Honda or Briggs engines with industrial-grade alternators." },
    ],
  },
];

/** "Kohler SDMO" → "generator-kohler-sdmo": the enquiry form's brand value for a generator maker. */
export const generatorSlug = (brand: string) => `generator-${photoOf(brand).slice("/generators/".length, -".webp".length)}`;

/** Every generator maker once, for the enquiry form's brand list. */
export const GENERATOR_BRANDS = [...new Set(GENERATOR_COUNTRIES.flatMap((c) => c.brands.map((g) => g.brand)))]
  .sort((a, b) => a.localeCompare(b))
  .map((brand) => ({ slug: generatorSlug(brand), name: `${brand} generators`, photo: photoOf(brand) }));
