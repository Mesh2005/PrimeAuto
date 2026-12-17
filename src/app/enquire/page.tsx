import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Enquire",
  description: "Send Primeline Auto International an enquiry about a vehicle, motor spares or machinery.",
  alternates: { canonical: "/enquire" },
};

export default function Enquire() {
  return (
    <div className="bg-ice">
      <div className="wrap grid gap-8 py-10 lg:grid-cols-[1fr_1.9fr] lg:gap-14 lg:py-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h1 className="text-[clamp(2.2rem,4.2vw,3.5rem)] text-navy">Send an enquiry</h1>
          <p className="mt-4 max-w-md text-lg text-muted">Tell us the brand and what you have in mind. Our team will take it from there.</p>
          <div id="enquiry-preview" className="max-lg:hidden" />
          <p className="mt-8 text-muted max-lg:hidden">Rather talk it through?</p>
          <a href={SITE.phones[0].href} className="inline-flex min-h-11 items-center text-2xl font-bold text-navy underline-offset-4 hover:underline max-lg:hidden">{SITE.phones[0].label}</a>
        </div>
        <Suspense fallback={<div className="min-h-[60rem] rounded-2xl border border-line bg-white" />}>
          <EnquiryForm />
        </Suspense>
      </div>
    </div>
  );
}
