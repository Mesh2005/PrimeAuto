import type { Metadata, Viewport } from "next";
import { Archivo, Saira } from "next/font/google";
import { Chat } from "@/components/Chat";
import { Header } from "@/components/Header";
import { NavProgress } from "@/components/NavProgress";
import { Footer } from "@/components/Footer";
import { SmoothScroll } from "@/components/SmoothScroll";
import { MOTION_SCRIPT } from "@/lib/motion-script";
import { SITE } from "@/lib/site";
import "./globals.css";

const saira = Saira({ subsets: ["latin"], style: "italic", axes: ["wdth"], variable: "--font-saira", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} | Your Trusted Automotive Partner`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: { siteName: SITE.name, type: "website", locale: "en_LK", images: ["/og-image.jpg"] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#062a5c" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "AutoDealer",
  name: SITE.name,
  url: SITE.url,
  logo: `${SITE.url}/logo-mark.png`,
  image: `${SITE.url}/og-image.jpg`,
  description: SITE.description,
  email: SITE.email,
  telephone: SITE.phones.map((p) => p.href.slice(4)),
  address: { "@type": "PostalAddress", streetAddress: "Colombo Road", addressLocality: "Kurunegala", addressCountry: "LK" },
  geo: { "@type": "GeoCoordinates", latitude: SITE.office.lat, longitude: SITE.office.lng },
  areaServed: ["Sri Lanka", "Middle East", "Europe", "Americas"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${saira.variable}`} suppressHydrationWarning>
      <body className="flex min-h-svh flex-col">
        <script dangerouslySetInnerHTML={{ __html: MOTION_SCRIPT }} />
        <a href="#main" className="btn sr-only z-50 bg-navy text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <NavProgress />
        <SmoothScroll />
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        <Chat />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
