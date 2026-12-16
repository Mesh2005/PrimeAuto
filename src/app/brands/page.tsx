import type { Metadata } from "next";
import { BrandGrid } from "@/components/BrandGrid";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Brands",
  description: "Choose from Toyota, Mercedes-Benz, BMW, Audi, Honda and more, and send Prime Auto International an enquiry for that brand.",
  alternates: { canonical: "/brands" },
};

export default function Brands() {
  return (
    <>
      <PageIntro title="Trusted marques">
        Brand-new imports and carefully selected registered stock from the manufacturers our customers ask for most. Choose a brand to start your enquiry.
      </PageIntro>
      <div className="bg-mist">
        <div className="wrap py-12 lg:py-20"><BrandGrid /></div>
      </div>
    </>
  );
}
