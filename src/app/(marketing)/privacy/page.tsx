import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Privacy policy — RentLink Kenya",
  description:
    "How RentLink Kenya collects, uses and protects your personal data, in line with the Kenya Data Protection Act, 2019.",
};

const SECTIONS = [
  {
    id: "who-we-are",
    title: "1. Who we are",
    body: [
      "RentLink Kenya is an online marketplace that connects tenants looking for rental houses directly with landlords. This policy explains what personal data we collect, why we collect it, how we protect it and the rights you have over it under the Kenya Data Protection Act, 2019.",
      "For any privacy question or deletion request, contact us at hello@rentlink.co.ke.",
    ],
  },
  {
    id: "data-we-collect",
    title: "2. Data we collect",
    bullets: [
      "Account data — your name, email address, password (stored only as a salted hash), role (tenant or landlord) and, optionally, a profile photo.",
      "Phone numbers — landlords provide a contact and WhatsApp number so tenants can reach them; tenants provide a number only to receive viewing updates. Phone numbers are never published on public pages.",
      "Listing data — property details, rent, location, descriptions and photographs that you choose to upload or publish.",
      "Communication data — messages and viewing requests exchanged between tenants and landlords about specific properties. We store these to power your inbox and to investigate abuse reports.",
      "Moderation data — reports you submit about listings, and the notes our moderators record when reviewing them.",
      "Technical data — session cookies and basic request metadata (IP address, browser type) kept briefly for security and rate limiting. We do not use advertising or cross-site tracking cookies.",
    ],
  },
  {
    id: "lawful-basis",
    title: "3. Why we process your data",
    body: [
      "We process your data to provide the service you asked for: creating your account, showing your listings to tenants or letting you contact landlords, managing viewings and messaging, and keeping the platform safe from fraud. Security monitoring and fraud prevention is a legitimate interest of the platform.",
      "We never sell your personal data, and we do not share it with advertisers.",
    ],
  },
  {
    id: "who-sees-your-data",
    title: "4. Who can see what",
    bullets: [
      "Tenants can see the public parts of a landlord profile (display name or business name, verification badge and response notes).",
      "Landlords can only see a tenant's real contact number after the tenant expresses interest (inquiry, viewing request or message) about that landlord's property.",
      "Messages inside a conversation are visible only to the two participants and, when necessary, to platform administrators reviewing abuse.",
      "Administrators can see account and listing data strictly for moderation, verification and support purposes.",
    ],
  },
  {
    id: "storage-security",
    title: "5. Storage and security",
    body: [
      "Passwords are hashed with bcrypt and never stored in plain text. Sessions use HTTP-only, signed cookies tied to server-side session records that can be revoked.",
      "Sensitive endpoints (login, registration, uploads, reporting) are rate-limited. Uploaded images are validated by file signature, not just by file name, and resized copies are served from a locked-down storage location.",
      "Production deployments run over HTTPS, our database requires credentials to reach, and administrative actions are recorded in an audit log.",
    ],
  },
  {
    id: "cookies",
    title: "6. Cookies we use",
    body: [
      "We use one essential session cookie (rlk_session) to keep you signed in, and security-related cookies for CSRF protection. We do not use analytics or advertising cookies by default.",
      "You can clear the session cookie at any time by signing out; the site simply treats you as a visitor.",
    ],
  },
  {
    id: "retention",
    title: "7. How long we keep data",
    bullets: [
      "Account and profile data — for as long as your account is open.",
      "Session records — automatically deleted 30 days after their last use or when you sign out.",
      "Reports and moderation notes — up to 24 months so we can spot repeat offenders.",
      "Property photos — deleted when you delete the listing; cached copies may persist briefly.",
    ],
  },
  {
    id: "your-rights",
    title: "8. Your rights",
    bullets: [
      "Access — request a copy of the personal data we hold about you.",
      "Correction — edit your profile, listings and contact details at any time from your dashboard.",
      "Deletion — close your account by contacting us; we erase your personal data within 30 days, keeping only what the law requires us to retain.",
      "Objection and complaint — object to a processing activity or lodge a complaint with the Office of the Data Protection Commissioner (Kenya).",
    ],
  },
  {
    id: "changes",
    title: "9. Changes to this policy",
    body: [
      "If we change this policy materially, we will announce it on the site and update the date below. Continued use after an update means you accept the revised policy.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div>
      <section className="border-b border-line bg-white">
        <div className="container-page py-12 sm:py-16">
          <Badge tone="brand">Legal</Badge>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[40px]">
            Privacy policy
          </h1>
          <p className="mt-3 max-w-2xl text-[14px] leading-7 text-slate-600">
            Your data belongs to you. This is what we collect, why, and how to get it back.
            {" "}Last updated:{" "}
            <time dateTime="2026-11-27">27 November 2026</time>.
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
              Questions about your data? Read our{" "}
              <Link href="/terms" className="font-semibold text-brand underline decoration-brand/30 underline-offset-2 hover:decoration-brand">
                terms &amp; conditions
              </Link>{" "}
              or email <span className="font-semibold text-ink">hello@rentlink.co.ke</span> — we reply within two working days.
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
