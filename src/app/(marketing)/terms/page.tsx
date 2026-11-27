import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Terms & conditions — RentLink Kenya",
  description:
    "The rules for using RentLink Kenya — listing conditions, tenant and landlord responsibilities, safety rules and dispute handling.",
};

const SECTIONS = [
  {
    id: "acceptance",
    title: "1. Accepting these terms",
    body: [
      "By creating an account, listing a property or contacting a landlord through RentLink Kenya, you agree to these terms. If you do not agree, please do not use the platform.",
    ],
  },
  {
    id: "definitions",
    title: "2. Who is who",
    bullets: [
      "Tenant — a visitor or registered user searching for, enquiring about or viewing rental property.",
      "Landlord — a registered user who lists rental property they own or are authorised to let.",
      "Administrator — a RentLink team member who moderates listings, verifies landlords and handles reports.",
    ],
  },
  {
    id: "accounts",
    title: "3. Accounts",
    bullets: [
      "You must give accurate information when registering and keep it up to date.",
      "One primary account per person. You are responsible for keeping your password safe and for all activity under your account.",
      "We may suspend an account that repeatedly breaches these terms, impersonates another person, or is used for fraud.",
    ],
  },
  {
    id: "listings",
    title: "4. Listing rules for landlords",
    bullets: [
      "Only list property you own or are explicitly authorised to let. You must be able to prove ownership or authority on request.",
      "Descriptions, photos and rent must be accurate and current. Misleading listings will be rejected or removed.",
      "Set to Rented or Unavailable as soon as a tenancy begins. Keep your listing fresh — stale listings mislead tenants.",
      "Do not charge tenants for searches, viewings or platform contact. Do not demand rent or deposit payments before signing the tenancy agreement.",
      "RentLink does not collect rent on your behalf. Record payment details only in private viewings or messages.",
    ],
  },
  {
    id: "tenants",
    title: "5. Rules for tenants",
    bullets: [
      "Use inquiries, messages and viewing requests for their intended purposes — not for soliciting, spamming or advertising.",
      "Never make any payment before you have personally viewed the property and verified the person is the genuine landlord.",
      "Report listings that look fraudulent, already-rented, or that pressure you for payment — the report button is free and anonymous to the landlord until moderation concludes.",
    ],
  },
  {
    id: "payments",
    title: "6. Payments and fees",
    body: [
      "RentLink is free for tenants. Landlord features may include optional paid extras (featured listings, verification) priced in KES with M-Pesa integration. Any optional paid feature is advertised separately and is never a requirement for basic use of the platform.",
      "RentLink does not collect rent, bond or deposits on behalf of landlords and gives no refund for tenancy disputes. What you agree with a landlord stays between you and the landlord, within Kenyan law.",
    ],
  },
  {
    id: "safety",
    title: "7. Safety and verification",
    body: [
      "The RentLink safety rule: always arrange a property viewing and verify the landlord before making any payment. Verification badges are granted after document review by our administrators but are not a guarantee, warranty or insurance against fraud.",
      "Town roving listings, contact details and photographs must belong to the landlord. Impersonation and fake listings are grounds for immediate removal and account suspension.",
    ],
  },
  {
    id: "moderation",
    title: "8. Moderation",
    bullets: [
      "New listings enter a review queue and are displayed publicly only after approval. Approval criteria include completeness, reasonable contact information, and a plausible description and price.",
      "We may edit or remove any listing that violates these terms or Kenyan law, and suspend accounts that misuse the platform.",
      "You can appeal a removal by contacting us. We record moderation decisions in an audit trail.",
    ],
  },
  {
    id: "liability",
    title: "9. Liability",
    body: [
      "RentLink provides a marketplace and communication tools; we are not a party to the tenancy agreement, and we do not inspect properties, verify documents beyond verification badge checks, or guarantee outcome of negotiations between landlord and tenant.",
      "To the extent permitted by Kenyan law, RentLink is not liable for indirect or consequential loss, including lost rent, alternative accommodation costs or emotional distress arising from tenancy disputes or fraud committed by users.",
    ],
  },
  {
    id: "disputes",
    title: "10. Disputes and governing law",
    body: [
      "Tenancy disputes should be raised with the landlord first, then with the Rent Disputes Tribunal or the Consumer Protection Department where a landlord and tenant cannot agree.",
      "These terms are governed by the laws of Kenya. Contact hello@rentlink.co.ke for any question about them.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div>
      <section className="border-b border-line bg-white">
        <div className="container-page py-12 sm:py-16">
          <Badge tone="brand">Legal</Badge>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[40px]">
            Terms &amp; conditions
          </h1>
          <p className="mt-3 max-w-2xl text-[14px] leading-7 text-slate-600">
            The ground rules for a marketplace built on trust.{" "}
            Last updated: <time dateTime="2026-11-27">27 November 2026</time>.
          </p>
        </div>
      </section>

      <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-[220px_1fr] lg:gap-16">
        <nav aria-label="On this page" className="top-24 hidden self-start lg:sticky lg:block">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-wide text-slate-400">
            On this page
          </p>
          <ul className="space-y-2 border-l border-line pl-4 text-[13px]">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-slate-500 transition hover:text-brand">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="max-w-3xl space-y-10">
          <div className="rounded-2xl border border-gold-200 bg-gold-50 p-5">
            <p className="text-[13px] font-semibold leading-6 text-gold-800">
              The golden rule — always view a property and verify the landlord before paying
              anything. No genuine landlord asks for a deposit before you have seen the house.
            </p>
          </div>

          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="font-display text-xl font-bold text-ink sm:text-[22px]">{s.title}</h2>
              {s.body?.map((paragraph) => (
                <p key={paragraph.slice(0, 24)} className="mt-3 text-[13.5px] leading-7 text-slate-600">
                  {paragraph}
                </p>
              ))}
              {s.bullets && (
                <ul className="mt-3 space-y-2.5">
                  {s.bullets.map((bullet) => (
                    <li key={bullet.slice(0, 24)} className="flex gap-2.5 text-[13.5px] leading-7 text-slate-600">
                      <span aria-hidden className="mt-[13px] size-1.5 shrink-0 rounded-full bg-brand/70" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <div className="rounded-2xl border border-line bg-canvas p-5">
            <p className="text-[13px] leading-6 text-slate-600">
              Read our{" "}
              <Link href="/privacy" className="font-semibold text-brand underline decoration-brand/30 underline-offset-2 hover:decoration-brand">
                privacy policy
              </Link>{" "}
              for how your personal data is handled.
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
