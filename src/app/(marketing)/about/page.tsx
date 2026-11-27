import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarCheck,
  Eye,
  Heart,
  Lock,
  MapPin,
  MessageSquare,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import prisma from "@/lib/prisma";

export const metadata: Metadata = {
  title: "About RentLink Kenya",
  description:
    "RentLink Kenya connects tenants with verified landlords across Ruiru, Juja, Thika, Kiambu, Nairobi and beyond — with transparent listings and zero tenant fees.",
};

const STEPS = [
  {
    icon: Search,
    title: "Search with real filters",
    body: "Filter by town, estate, rent, bedrooms and amenities. Every listing shows when it was last updated so you can trust what you see.",
  },
  {
    icon: MessageSquare,
    title: "Talk to the landlord directly",
    body: "Send a secure in-app inquiry or request a viewing. Your phone number is never posted publicly.",
  },
  {
    icon: CalendarCheck,
    title: "View before you pay",
    body: "Arrange a viewing, meet the owner, confirm ownership documents, then sign your tenancy agreement.",
  },
] as const;

export default async function AboutPage() {
  const [listings, landlords, towns, verified] = await Promise.all([
    prisma.property.count({ where: { deletedAt: null, listingStatus: "APPROVED" } }),
    prisma.user.count({ where: { role: "LANDLORD", status: "ACTIVE" } }),
    prisma.property.groupBy({
      by: ["town"],
      where: { deletedAt: null, listingStatus: "APPROVED" },
      _count: { _all: true },
    }),
    prisma.landlordProfile.count({ where: { verified: true } }),
  ]);

  return (
    <div>
      <section className="border-b border-line bg-white">
        <div className="container-page py-14 sm:py-20">
          <div className="max-w-3xl">
            <Badge tone="brand">Our mission</Badge>
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-[44px]">
              Renting in Kenya should be simple, transparent and safe.
            </h1>
            <p className="mt-4 text-[15px] leading-7 text-slate-600 sm:text-base">
              RentLink Kenya is a direct marketplace for long-term rentals. We connect tenants with
              landlords and property managers in Ruiru, Juja, Thika, Kiambu, Nairobi, Kahawa Sukari,
              Kasarani, Roysambu, Syokimau, Kitengela and beyond — without agents pushing inflated
              fees or listings that disappeared last month.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Button asChild size="lg">
                <Link href="/properties">
                  Browse properties <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/register?role=landlord">List your property</Link>
              </Button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Live listings", value: listings, icon: Building2 },
              { label: "Landlords", value: landlords, icon: Users },
              { label: "Towns covered", value: towns.length, icon: MapPin },
              { label: "Verified landlords", value: verified, icon: BadgeCheck },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-line bg-canvas p-4">
                <stat.icon className="size-4 text-brand" />
                <p className="mt-2 font-display text-2xl font-extrabold text-ink">{stat.value}</p>
                <p className="text-[11.5px] text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
          <div>
            <p className="eyebrow mb-2">How it works</p>
            <h2 className="font-display text-2xl font-bold text-ink sm:text-[30px]">
              Three steps from search to keys
            </h2>
            <p className="mt-3 text-[14px] leading-7 text-slate-600">
              We deliberately keep the process human. RentLink does not collect rent, hold deposits
              or act as an agent for either side. You deal directly with the property owner or their
              manager — and we give you the tools to do it safely.
            </p>

            <div className="mt-6 rounded-2xl border border-gold-200 bg-gold-50 p-4">
              <p className="flex items-center gap-1.5 text-[13px] font-semibold text-gold-800">
                <ShieldCheck className="size-4" /> Our safety rule
              </p>
              <p className="mt-1 text-[12.5px] leading-6 text-gold-700">
                Always arrange a property viewing and verify the landlord before making any payment.
                No genuine landlord needs a deposit before you have seen the house and met them.
              </p>
            </div>
          </div>

          <ol className="space-y-3">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="flex gap-4 rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand">
                  <step.icon className="size-5" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                    Step {index + 1}
                  </p>
                  <h3 className="mt-0.5 text-[14.5px] font-bold text-ink">{step.title}</h3>
                  <p className="mt-1 text-[12.5px] leading-6 text-slate-600">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="container-page py-14 sm:py-16">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Heart,
                title: "Free for tenants. Always.",
                body: "No registration fees, no viewing fees, no commission. Tenants never pay RentLink to search, save or contact a landlord.",
              },
              {
                icon: Lock,
                title: "Privacy by default",
                body: "Exact house coordinates stay private unless the landlord chooses to share them. Your phone number is never published.",
              },
              {
                icon: Eye,
                title: "Moderated listings",
                body: "New listings are reviewed before going live. Anyone can report a suspicious ad and our team investigates.",
              },
            ].map((value) => (
              <div key={value.title} className="rounded-2xl border border-line p-5">
                <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand">
                  <value.icon className="size-5" />
                </span>
                <h3 className="mt-3 font-display text-[15px] font-bold text-ink">{value.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-6 text-slate-600">{value.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14 sm:py-16">
        <div className="rounded-3xl bg-ink px-6 py-10 text-center sm:px-10 sm:py-12">
          <h2 className="mx-auto max-w-2xl font-display text-2xl font-extrabold text-white sm:text-3xl">
            Ready to find your next home?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-[13.5px] leading-6 text-white/70">
            Thousands of listings are added every month. Start with your town and budget — we will
            do the rest.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <Button asChild size="lg" className="bg-gold text-[#3A260B] hover:bg-gold-400">
              <Link href="/properties">Find a house</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/25 bg-transparent text-white hover:bg-white/10"
            >
              <Link href="/register?role=landlord">Become a landlord</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
