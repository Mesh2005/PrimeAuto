import type { Metadata } from "next";
import Link from "next/link";
import { LegalBody, LegalSection } from "@/components/Legal";
import { PageIntro } from "@/components/PageIntro";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How PrimeLines Auto collects, uses and protects the details you share through our website, WhatsApp, email and phone.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <>
      <PageIntro title="Privacy Policy">How we collect, use and protect the details you share with us.</PageIntro>
      <LegalBody>
        <LegalSection title="Who we are">
          <p>
            This website is run by {SITE.dubai.company} (“{SITE.name}”, “we”, “us”), license number {SITE.dubai.license}, registered at{" "}
            {SITE.dubai.address}. We are responsible for the personal information described in this policy.
          </p>
        </LegalSection>

        <LegalSection title="What we collect">
          <ul>
            <li>
              <strong>Enquiries.</strong> When you use our enquiry form, we receive your name, phone number, email address and message, and any
              brand, model, budget, interest or destination you choose to add.
            </li>
            <li>
              <strong>Messages and calls.</strong> When you contact us by WhatsApp, email or phone, we receive what you send us and your contact
              details.
            </li>
            <li>
              <strong>Order details.</strong> If you buy from us, we keep the details needed for the sale, shipping and paperwork, such as
              delivery and consignee information and copies of documents.
            </li>
            <li>
              <strong>Technical data.</strong> Like most websites, our hosting provider records basic data such as your IP address, browser type
              and the pages you visit, to run the site and keep it secure. We also use your IP address briefly to stop the enquiry form being
              sent many times in a row.
            </li>
          </ul>
        </LegalSection>

        <LegalSection title="How we use it">
          <ul>
            <li>To reply to your enquiry and send you options, quotes and updates.</li>
            <li>To source, buy, ship and deliver vehicles, spares and machinery for you, and to prepare the paperwork.</li>
            <li>To keep business and legal records.</li>
            <li>To protect the website and our customers from spam and misuse.</li>
          </ul>
          <p>We do not sell your personal information, and we do not send you marketing unless you ask us to.</p>
        </LegalSection>

        <LegalSection title="Who we share it with">
          <p>We share only what is needed, with:</p>
          <ul>
            <li>
              <strong>Service providers</strong> who help us run the website and our business: our website host, our email delivery service, and
              WhatsApp when you choose to message us there.
            </li>
            <li>
              <strong>Partners needed for your order</strong>, such as suppliers, auction houses, inspection companies, shipping lines, freight
              forwarders and customs brokers.
            </li>
            <li>
              <strong>Authorities</strong>, when the law requires it.
            </li>
          </ul>
          <p>
            Some of these providers and partners are outside the country you live in. When we share information with them, we ask them to
            protect it and use it only for the work we give them.
          </p>
        </LegalSection>

        <LegalSection title="Cookies and storage">
          <p>
            We do not use advertising or tracking cookies. If you turn the site’s motion effects on or off, your browser remembers that choice
            on your own device, and if you choose a language, Google Translate stores that choice in a cookie and translates the page text. The map on our contact page is provided by Google Maps, which may set its own cookies under{" "}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
              Google’s privacy policy
            </a>
            .
          </p>
        </LegalSection>

        <LegalSection title="How long we keep it">
          <p>
            We keep enquiries for as long as we need them to help you and to follow up. When you buy from us, we keep order records for as long
            as business, tax and customs laws require. After that, we delete or anonymise them.
          </p>
        </LegalSection>

        <LegalSection title="Your rights">
          <p>
            You can ask us to show you the personal information we hold about you, correct it, delete it, or stop using it for a purpose. Email{" "}
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a> and we will reply within 30 days. We may need to keep some records where the law
            requires it.
          </p>
        </LegalSection>

        <LegalSection title="Keeping it safe">
          <p>
            We use secure connections and limit access to your information to the people who need it. No website or email is completely secure,
            so please do not send card numbers or passwords through our forms.
          </p>
        </LegalSection>

        <LegalSection title="Children">
          <p>Our website and services are meant for adults. We do not knowingly collect information from children.</p>
        </LegalSection>

        <LegalSection title="Changes to this policy">
          <p>
            We may update this policy from time to time. The date at the top shows the latest version. Please also read our{" "}
            <Link href="/terms">Terms and Conditions</Link>.
          </p>
        </LegalSection>
      </LegalBody>
    </>
  );
}
