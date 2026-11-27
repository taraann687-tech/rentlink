import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Flag,
  HelpCircle,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ContactForm } from "@/components/forms/contact-form";

export const metadata: Metadata = {
  title: "Contact RentLink Kenya",
  description:
    "Get help with your RentLink account, a listing, a viewing or a safety concern. Email, call or WhatsApp our Nairobi-based support team.",
};

const CHANNELS = [
  {
    icon: Mail,
    title: "General support",
    value: "support@rentlink.co.ke",
    href: "mailto:support@rentlink.co.ke",
    note: "Account, listings, viewings and technical issues.",
  },
  {
    icon: ShieldCheck,
    title: "Trust & safety",
    value: "safety@rentlink.co.ke",
    href: "mailto:safety@rentlink.co.ke",
    note: "Suspicious listings, fraud attempts or harassment.",
  },
  {
    icon: Flag,
    title: "Report a listing",
    value: "Use the report button",
    href: "/properties",
    note: "Signed-in tenants can report any listing in two taps.",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp",
    value: "+254 700 000 000",
    href: "https://wa.me/254700000000",
    note: "Weekdays 9am – 5pm. Never share your M-Pesa PIN.",
  },
] as const;

const FAQS = [
  {
    q: "Does RentLink charge tenants?",
    a: "No. Searching, saving, messaging landlords and requesting viewings are completely free for tenants. We do not take commission from rent or deposits.",
  },
  {
    q: "How do I know a landlord is genuine?",
    a: "Look for the verified badge, which means we reviewed the landlord's identity and ownership documents. Even then, always view the property in person and confirm ownership before paying anything.",
  },
  {
    q: "How long does listing review take?",
    a: "Most new listings are reviewed within one business day. You will receive a notification when your listing is approved or if it needs changes.",
  },
  {
    q: "Can I hide my exact address?",
    a: "Yes. By default the map pin is approximate. You can enable exact location sharing per listing, and you can switch it off at any time.",
  },
  {
    q: "How do I delete my account?",
    a: "Email privacy@rentlink.co.ke from the address on your account. We process deletion requests within 30 days, in line with the Kenya Data Protection Act.",
  },
];

export default function ContactPage() {
  return (
    <div>
      <section className="border-b border-line bg-white">
        <div className="container-page py-12 sm:py-16">
          <Badge tone="brand">We are here to help</Badge>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[40px]">
            Contact RentLink Kenya
          </h1>
          <p className="mt-3 max-w-2xl text-[14.5px] leading-7 text-slate-600">
            Questions about a listing, a viewing or your account? Our team is based in Nairobi and
            replies to most messages within one business day.
          </p>
        </div>
      </section>

      <section className="container-page py-10 sm:py-14">
        <div className="grid gap-3 sm:grid-cols-2">
          {CHANNELS.map((channel) => (
            <a
              key={channel.title}
              href={channel.href}
              target={channel.href.startsWith("http") ? "_blank" : undefined}
              rel={channel.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="group flex gap-4 rounded-2xl border border-line bg-white p-4 shadow-card transition hover:border-brand/30 sm:p-5"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand">
                <channel.icon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {channel.title}
                </p>
                <p className="mt-0.5 truncate text-[14px] font-semibold text-ink group-hover:text-brand">
                  {channel.value}
                </p>
                <p className="mt-1 text-[12px] leading-5 text-slate-500">{channel.note}</p>
              </div>
              <ArrowRight className="mt-1 size-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand" />
            </a>
          ))}
        </div>

        {/* Write-to-us form (full width) */}
        <section className="mt-8">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink">
                <Mail className="size-5 text-brand" /> Send us a message
              </h2>
              <p className="mt-1 max-w-lg text-[12.5px] leading-6 text-slate-500">
                Prefer writing over calls? Fill this in and our Nairobi team will reply within one
                working day.
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <ContactForm />
            </div>
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <section>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink">
              <HelpCircle className="size-5 text-brand" /> Frequently asked questions
            </h2>
            <div className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
              {FAQS.map((faq) => (
                <details key={faq.q} className="group px-4 py-3.5 sm:px-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[13.5px] font-semibold text-ink">
                    {faq.q}
                    <span className="text-lg leading-none text-slate-400 transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 text-[12.5px] leading-6 text-slate-600">{faq.a}</p>
                </details>
              ))}
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <h2 className="font-display text-base font-semibold text-ink">Office</h2>
              <ul className="mt-3 space-y-3 text-[12.5px] text-slate-600">
                <li className="flex gap-2.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-brand" />
                  <span>
                    Westlands Business Park, 3rd Floor
                    <br />
                    Waiyaki Way, Nairobi, Kenya
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <Phone className="mt-0.5 size-4 shrink-0 text-brand" />
                  <a href="tel:+254700000000" className="hover:text-brand">
                    +254 700 000 000
                  </a>
                </li>
                <li className="flex gap-2.5">
                  <Clock className="mt-0.5 size-4 shrink-0 text-brand" />
                  <span>
                    Monday – Friday, 9:00am – 5:00pm
                    <br />
                    Saturday, 9:00am – 1:00pm
                  </span>
                </li>
              </ul>
              <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Westlands+Business+Park+Nairobi"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open in Google Maps
                </a>
              </Button>
            </div>

            <div className="rounded-2xl border border-gold-200 bg-gold-50 p-4">
              <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-gold-800">
                <ShieldCheck className="size-4" /> Report fraud immediately
              </p>
              <p className="mt-1 text-[12px] leading-5 text-gold-700">
                If someone asks you to pay before viewing a property, stop and report it. Send the
                listing link and any phone numbers to{" "}
                <a href="mailto:safety@rentlink.co.ke" className="font-semibold underline">
                  safety@rentlink.co.ke
                </a>
                .
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="text-[12px] font-semibold text-ink">Landlord with a question?</p>
              <p className="mt-1 text-[11.5px] leading-5 text-slate-500">
                Ask about verification, featured listings or bulk uploads.
              </p>
              <Button asChild size="sm" variant="ghost" className="mt-2 px-0 text-brand">
                <a href="mailto:landlords@rentlink.co.ke">
                  landlords@rentlink.co.ke <ArrowRight className="size-3.5" />
                </a>
              </Button>
            </div>
          </aside>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 rounded-2xl border border-line bg-canvas p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-[13.5px] font-semibold text-ink">Looking for a house instead?</p>
            <p className="text-[12px] text-slate-500">
              Browse verified listings in your town and contact landlords directly.
            </p>
          </div>
          <Button asChild>
            <Link href="/properties">
              Browse properties <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
