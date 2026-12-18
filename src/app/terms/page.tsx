import type { Metadata } from "next";
import Link from "next/link";
import { LegalBody, LegalSection } from "@/components/Legal";
import { PageIntro } from "@/components/PageIntro";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "The terms for using the PrimeLines Auto website and for enquiries, quotes and orders for vehicles, spares and machinery.",
  alternates: { canonical: "/terms" },
};

export default function Terms() {
  return (
    <>
      <PageIntro title="Terms and Conditions">The terms for using our website and for enquiries, quotes and orders.</PageIntro>
      <LegalBody>
        <LegalSection title="About these terms">
          <p>
            This website is run by {SITE.dubai.company} (“{SITE.name}”, “we”, “us”), license number {SITE.dubai.license}. By using the website
            or sending us an enquiry, you agree to these terms. If you do not agree, please do not use the website.
          </p>
        </LegalSection>

        <LegalSection title="Information on the website">
          <p>
            The website gives general information about the vehicles, spares, machinery and services we can source. Photos and illustrations
            show typical models and may not be the exact item. Availability, specifications and prices change often, so nothing on the website
            is an offer to sell. Everything is confirmed only in a written quote.
          </p>
        </LegalSection>

        <LegalSection title="Enquiries and quotes">
          <ul>
            <li>Sending an enquiry does not place an order and does not commit you or us to anything.</li>
            <li>A quote is valid for the period stated on it. Auction results, exchange rates, shipping and duty costs can change it after that.</li>
            <li>An order is confirmed only when we both agree to it in writing, for example by a signed agreement or an accepted invoice.</li>
          </ul>
        </LegalSection>

        <LegalSection title="Orders and payment">
          <p>
            Prices, deposits, payment stages and cancellation terms are set out in the written agreement or invoice for each order. Please pay
            only to the bank details we give you in writing, and check them with us by phone if they ever change.
          </p>
        </LegalSection>

        <LegalSection title="Import, export and shipping">
          <ul>
            <li>
              Unless we agree otherwise in writing, you are responsible for import duties, taxes, registration and meeting the rules of the
              destination country.
            </li>
            <li>
              Shipping and delivery dates are estimates. Shipping lines, ports, customs, weather and other events outside our control can cause
              delays, and we are not responsible for them.
            </li>
            <li>We help with export and import paperwork, but the final decision on clearance rests with the authorities.</li>
          </ul>
        </LegalSection>

        <LegalSection title="Vehicle condition">
          <p>
            Used vehicles are sold in the condition described in their inspection or auction reports. We check condition, mileage and documents
            before we recommend a vehicle, but we do not give a warranty unless it is stated in writing for that vehicle.
          </p>
        </LegalSection>

        <LegalSection title="Spare parts and machinery">
          <p>
            To make sure a part fits, please give us the part number, item code or the vehicle’s chassis number. Returns and exchanges follow the
            terms agreed for each order.
          </p>
        </LegalSection>

        <LegalSection title="Brand names and logos">
          <p>
            Vehicle and equipment brand names and logos on this website belong to their owners. We show them only to identify the makes we can
            source. {SITE.name} is an independent business and is not an authorised dealer of, or connected with, these brands unless we say so.
          </p>
        </LegalSection>

        <LegalSection title="Using the website">
          <p>
            Please do not misuse the website, for example by sending false or automated enquiries, trying to break its security, or copying its
            content for commercial use without our permission.
          </p>
        </LegalSection>

        <LegalSection title="Our liability">
          <p>
            We take care to keep the website accurate, but we cannot promise it is always complete, up to date or available. As far as the law
            allows, we are not liable for any loss caused by relying on the website. Nothing in these terms limits liability that cannot be
            limited by law.
          </p>
        </LegalSection>

        <LegalSection title="Other websites">
          <p>
            Links to other websites, such as WhatsApp and Google Maps, are for your convenience. We are not responsible for their content or how
            they handle your information.
          </p>
        </LegalSection>

        <LegalSection title="Your privacy">
          <p>
            Our <Link href="/privacy">Privacy Policy</Link> explains how we handle the information you share with us.
          </p>
        </LegalSection>

        <LegalSection title="Changes and governing law">
          <p>
            We may update these terms from time to time. The date at the top shows the latest version. These terms are governed by the laws of
            the Emirate of Dubai and the federal laws of the United Arab Emirates, and the courts of Dubai will deal with any dispute.
          </p>
        </LegalSection>
      </LegalBody>
    </>
  );
}
