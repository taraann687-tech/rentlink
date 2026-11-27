import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { GUIDES } from "@/lib/guides";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Rental guides — RentLink Kenya",
  description:
    "Practical guides for Kenyan tenants and landlords: avoiding rental scams, 2026 rent prices in Ruiru, Juja, Thika and Kiambu, and listing a house online.",
};

export default function GuidesPage() {
  return (
    <div className="bg-canvas">
      <section className="border-b border-line bg-white">
        <div className="container-page py-12 sm:py-16">
          <Badge tone="brand">Guides</Badge>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[40px]">
            Renting in Kenya, explained
          </h1>
          <p className="mt-3 max-w-2xl text-[14px] leading-7 text-slate-600">
            Straight answers for tenants and landlords — no jargon, no sales pitch. Written for
            real Kenyan rentals: KSh prices, local towns, M-Pesa.
          </p>
        </div>
      </section>

      <div className="container-page py-10 sm:py-14">
        <div className="grid gap-4 lg:grid-cols-3">
          {GUIDES.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="group flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lift"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand">
                <BookOpen className="size-5" />
              </span>
              <h2 className="mt-4 font-display text-[16px] font-bold leading-snug text-ink group-hover:text-brand">
                {guide.title}
              </h2>
              <p className="mt-2 line-clamp-3 text-[12.5px] leading-6 text-slate-500">
                {guide.description}
              </p>
              <div className="mt-auto flex items-center justify-between pt-4 text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Clock className="size-3" /> {guide.readingMinutes} min read
                </span>
                <span className="flex items-center gap-1 font-semibold text-brand">
                  Read <ArrowRight className="size-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-gold-200 bg-gold-50 p-5">
          <p className="text-[13px] font-semibold text-gold-800">Safety first, always</p>
          <p className="mt-1 max-w-3xl text-[12px] leading-6 text-gold-700">
            Always arrange a property viewing and verify the landlord before making any payment.
            No genuine landlord asks for a deposit before you have seen the house and met them.
            Last reviewed:{" "}
            {formatDate(GUIDES[0].updated)}.
          </p>
        </div>
      </div>
    </div>
  );
}
