import type { Metadata } from "next";
import { BrandCategories } from "@/components/BrandGrid";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Car Brands",
  description: "Japanese, Korean, European, British and Chinese vehicle brands. Choose one to send PrimeLines Auto an enquiry.",
  alternates: { canonical: "/brands" },
};

export default function Brands() {
  return (
    <>
      <PageIntro title="Trusted marques">
        Cars and trucks from Japan, Korea, Europe, Britain and China. Choose a brand to start your enquiry.
      </PageIntro>
      <div className="bg-mist">
        <BrandCategories />
      </div>
    </>
  );
}
