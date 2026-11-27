import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GUIDES, getGuide } from "@/lib/guides";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return { title: "Guide not found" };
  return {
    title: `${guide.title} — RentLink Kenya`,
    description: guide.description,
    openGraph: { title: guide.title, description: guide.description, type: "article" },
  };
}

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const others = GUIDES.filter((g) => g.slug !== guide.slug);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    dateModified: guide.updated,
    author: { "@type": "Organization", name: "RentLink Kenya" },
    publisher: { "@type": "Organization", name: "RentLink Kenya" },
  };

  return (
    <div className="bg-canvas">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="border-b border-line bg-white">
        <div className="container-page py-10 sm:py-14">
          <Link href="/guides" className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-slate-500 hover:text-brand">
            <ArrowLeft className="size-3.5" /> All guides
          </Link>
          <Badge tone="brand" className="mt-4">Rental guide</Badge>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-[38px]">
            {guide.title}
          </h1>
          <p className="mt-3 flex items-center gap-3 text-[12px] text-slate-500">
            <span className="flex items-center gap-1"><Clock className="size-3.5" /> {guide.readingMinutes} min read</span>
            <span>·</span>
            <span>Updated {formatDate(guide.updated)}</span>
          </p>
        </div>
      </div>

      <article className="container-page py-10 sm:py-14">
        <div className="max-w-3xl space-y-9">
          {guide.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-display text-xl font-bold text-ink sm:text-[22px]">{section.heading}</h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph.slice(0, 30)} className="mt-3 text-[14px] leading-7 text-slate-600">
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="mt-3 space-y-2.5">
                  {section.bullets.map((bullet) => (
                    <li key={bullet.slice(0, 30)} className="flex gap-2.5 text-[13.5px] leading-7 text-slate-600">
                      <span aria-hidden className="mt-[13px] size-1.5 shrink-0 rounded-full bg-brand/70" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <div className="rounded-2xl border border-gold-200 bg-gold-50 p-5">
            <p className="flex items-center gap-1.5 text-[13px] font-semibold text-gold-800">
              <ShieldCheck className="size-4" /> The golden rule
            </p>
            <p className="mt-1 text-[12.5px] leading-6 text-gold-700">
              Always view the property and verify the landlord before paying anything. RentLink
              never collects rent or deposits on a landlord&apos;s behalf.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <p className="font-display text-[15px] font-bold text-ink">Ready to start?</p>
            <p className="mt-1 text-[12.5px] text-slate-500">
              Browse moderated listings and contact landlords directly — free for tenants.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild size="sm">
                <Link href="/properties">Find a house <ArrowRight className="size-3.5" /></Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/register?role=LANDLORD">List your property</Link>
              </Button>
            </div>
          </div>

          {/* Related guides */}
          <div className="border-t border-line pt-6">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">More guides</p>
            <ul className="mt-3 space-y-2">
              {others.map((other) => (
                <li key={other.slug}>
                  <Link href={`/guides/${other.slug}`} className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3 transition hover:border-brand/30">
                    <span className="text-[13px] font-semibold text-ink group-hover:text-brand">{other.title}</span>
                    <ArrowRight className="size-3.5 shrink-0 text-slate-300 group-hover:text-brand" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </article>
    </div>
  );
}
