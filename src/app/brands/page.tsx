import type { Metadata } from "next";
import { BrandCategories } from "@/components/BrandGrid";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Brands",
  description: "Japanese, South Korean, European, British, Italian and Chinese vehicle brands, plus Japanese trucks. Choose one to send Prime Auto International an enquiry.",
  alternates: { canonical: "/brands" },
};

export default function Brands() {
  return (
    <>
      <PageIntro title="Trusted marques">
        Cars and trucks from Japan, South Korea, Europe, Britain, Italy and China. Choose a brand to start your enquiry.
      </PageIntro>
      <div className="bg-mist">
        <BrandCategories />
      </div>
    </>
  );
}
