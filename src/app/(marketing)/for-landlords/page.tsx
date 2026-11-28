import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarClock,
  Check,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SUBSCRIPTION_PLANS } from "@/lib/constants";
import { formatKes } from "@/lib/utils";

export const metadata: Metadata = {
  title: "For landlords — RentLink Kenya",
  description:
    "List your property free, receive direct tenant inquiries and get featured in 30 days. No agents, no commission — you keep the first month's rent.",
};

const STEPS = [
  {
    icon: Building2,
    title: "List in 3 minutes",
    body: "Add photos, rent and location. Every listing is reviewed before it goes live — no spam, no fake ads competing with yours.",
  },
  {
    icon: Users,
    title: "Get direct inquiries",
    body: "Tenants message you directly and request viewings. You receive an email, an in-app alert and a browser notification the moment someone inquires.",
  },
  {
    icon: CalendarClock,
    title: "View, choose, rent",
    body: "Accept a viewing slot, meet the tenant, confirm documents and sign the agreement. You keep the full rent — RentLink never takes a commission.",
  },
] as const;

const BENEFITS = [
  { icon: ShieldCheck, title: "No agents, no commission", body: "You keep every shilling of the first month's rent. No viewing fees, no agency mark-up." },
  { icon: Sparkles, title: "Featured in 30 days", body: "List today, get inquiries this month. Most new landlords try a featured placement after their first wave of inquiries." },
  { icon: BadgeCheck, title: "Verified badge builds trust", body: "Upload your ID or title deed — approved landlords get a badge and WhatsApp contact, which tenants actively look for." },
  { icon: Users, title: "Tenants come to you", body: "Town pages and Google search bring tenants who are ready to move, not tyre-kickers." },
] as const;

const FAQS = [
  { q: "How much does it cost?", a: "Listing is free. Featured placement is KSh 1,500 per listing for 30 days, payable by M-Pesa in the app. The verified badge is KSh 2,500 per year. No hidden charges, nothing auto-renewing without your approval." },
  { q: "Why would tenants trust a new platform?", a: "Every listing is moderated before going live, landlords can be identity-verified, reviews are tied to real conversations, and tenants get the same anti-fraud guidance we give landlords. Trust is the product." },
  { q: "I already have agents — why add this?", a: "Keep your agents. RentLink is an additional channel at zero cost, where tenants reach you directly. Two channels beat one, and the direct channel keeps 100% of the rent." },
  { q: "How fast will I get inquiries?", a: "Houses with real photos, borehole water/parking/security details and an active availability status typically start getting inquiries within the first week. Featured listings get the most." },
] as const;

export default function ForLandlordsPage() {
  return (
    <div className="bg-canvas">
      {/* Hero */}
      <section className="border-b border-line bg-white">
        <div className="container-page py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <Badge tone="brand">For landlords · free to list</Badge>
            <h1 className="mt-4 font-display text-[34px] font-extrabold leading-tight tracking-tight text-ink sm:text-[48px]">
              Fill your house faster.
              <br />
              <span className="text-brand">Featured in 30 days.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-7 text-slate-600 sm:text-base">
              List your property in minutes and receive genuine tenant inquiries directly —
              no agents, no commission, no middleman mark-up. You keep the full rent.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
              <Button asChild size="lg" className="h-[52px] px-7">
                <Link href="/register?role=LANDLORD">
                  List your property free <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-[52px] px-7">
                <a href="https://wa.me/254700000000?text=Hi%2C%20I%20want%20to%20list%20my%20property%20on%20RentLink" target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="size-4 text-emerald-600" /> WhatsApp us
                </a>
              </Button>
            </div>
            <p className="mt-3 text-[11.5px] text-slate-400">
              Average listing review time: under 24 hours · Approvals within the hour for complete listings
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="container-page py-12 sm:py-16">
        <p className="eyebrow text-center">How it works</p>
        <h2 className="mt-1 text-center font-display text-2xl font-bold text-ink sm:text-[30px]">
          From empty to inquiries in three steps
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <Card key={step.title} className="p-5 sm:p-6">
              <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand">
                <step.icon className="size-5" />
              </span>
              <p className="mt-4 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                Step {index + 1}
              </p>
              <h3 className="mt-0.5 font-display text-[16px] font-bold text-ink">{step.title}</h3>
              <p className="mt-1.5 text-[12.5px] leading-6 text-slate-600">{step.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="border-y border-line bg-white">
        <div className="container-page py-12 sm:py-16">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((benefit) => (
              <div key={benefit.title} className="rounded-2xl border border-line p-5">
                <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand">
                  <benefit.icon className="size-5" />
                </span>
                <h3 className="mt-3 font-display text-[15px] font-bold text-ink">{benefit.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-6 text-slate-600">{benefit.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="container-page py-12 sm:py-16" id="pricing">
        <p className="eyebrow text-center">Pricing</p>
        <h2 className="mt-1 text-center font-display text-2xl font-bold text-ink sm:text-[30px]">
          Free to list. Optional boosts when you want more.
        </h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {SUBSCRIPTION_PLANS.map((plan, index) => (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-2xl border bg-white p-5 shadow-card ${
                index === 1 ? "border-brand ring-1 ring-brand/15" : "border-line"
              }`}
            >
              {index === 1 && (
                <span className="absolute -top-2.5 left-4 rounded-full bg-brand px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                  Most popular
                </span>
              )}
              <h3 className="font-display text-base font-bold text-ink">{plan.name}</h3>
              <p className="mt-1 text-[12px] leading-5 text-slate-500">{plan.description}</p>
              <p className="mt-4 font-display text-2xl font-extrabold text-ink">
                {formatKes(plan.price)}
                <span className="ml-1 text-[11px] font-medium text-slate-400">{plan.interval}</span>
              </p>
              <ul className="mt-4 flex-1 space-y-2">
                {[
                  plan.id === "FEATURED_LISTING" && "Pinned to the top of search & the homepage",
                  plan.id === "PREMIUM_LANDLORD" && "Unlimited listings + priority support",
                  plan.id === "VERIFIED_BADGE" && "Identity verification + badge on every listing",
                  "Direct tenant inquiries, no commission",
                  "Paid by M-Pesa, activated immediately",
                ]
                  .filter(Boolean)
                  .map((feature) => (
                    <li key={feature as string} className="flex gap-2 text-[12px] leading-5 text-slate-600">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-brand" /> {feature}
                    </li>
                  ))}
              </ul>
              <Button asChild className="mt-5 w-full" variant={index === 1 ? "default" : "outline"}>
                <Link href="/register?role=LANDLORD">
                  Start free — featured is optional
                </Link>
              </Button>
            </div>
          ))}
        </div>
        <p className="mt-5 text-center text-[11.5px] text-slate-400">
          The “featured in 30 days” promise: complete listings with 3+ photos that follow our
          checklist typically receive their first inquiry within 30 days. Listings that don't
          meet the checklist get feedback on exactly what to improve.
        </p>
      </section>

      {/* FAQ + CTA */}
      <section className="container-page pb-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">Questions landlords ask</h2>
            <div className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
              {FAQS.map((faq) => (
                <details key={faq.q} className="group px-4 py-3.5 sm:px-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[13.5px] font-semibold text-ink">
                    {faq.q}
                    <span className="text-lg leading-none text-slate-400 transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 text-[12.5px] leading-6 text-slate-600">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-3xl bg-ink p-6 sm:p-8">
            <h2 className="font-display text-2xl font-extrabold text-white">Ready to fill your house?</h2>
            <p className="mt-2 max-w-md text-[13.5px] leading-6 text-white/70">
              List today — it's free, it takes three minutes, and our team reviews every listing
              personally so it looks its best.
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <Button asChild size="lg" className="bg-gold text-[#3A260B] hover:bg-gold-400">
                <Link href="/register?role=LANDLORD">List your property</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/25 bg-transparent text-white hover:bg-white/10">
                <a href="tel:+254700000000"><Phone className="size-4" /> +254 700 000 000</a>
              </Button>
            </div>
            <p className="mt-4 text-[11px] text-white/50">
              Need help listing? WhatsApp us — we can list it for you.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
