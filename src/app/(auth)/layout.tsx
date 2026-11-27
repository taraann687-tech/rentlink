import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-brand-900 lg:block">
        <Image
          src="/samples/interior-2.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900/95 via-brand-900/85 to-brand-800/70" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-12">
          <Logo variant="light" />

          <div className="max-w-md">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-gold">
              <Sparkles className="size-3.5" /> Direct. Transparent. Local.
            </span>
            <h2 className="mt-5 font-display text-[34px] font-extrabold leading-[1.15] text-white xl:text-[40px]">
              Your next home is closer than you think.
            </h2>
            <p className="mt-4 text-[14.5px] leading-7 text-white/65">
              RentLink Kenya connects tenants straight to landlords across Nairobi, Kiambu,
              Thika and beyond — with genuine availability and no agent commission.
            </p>

            <div className="mt-8 space-y-3">
              {[
                "Verified landlords and reviewed listings",
                "Message, WhatsApp and schedule viewings in one place",
                "Your exact location stays private by default",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-[13px] text-white/80">
                  <BadgeCheck className="size-4 shrink-0 text-gold" /> {item}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
            <p className="text-[13px] leading-6 text-white/75">
              “I listed my two bedsitters in Ruiru on a Sunday and had three viewing requests by
              Tuesday. No agent, no commission.”
            </p>
            <div className="mt-3 flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-full bg-gold text-[11px] font-bold text-[#3A260B]">
                JM
              </span>
              <div>
                <p className="text-[12px] font-semibold text-white">James M.</p>
                <p className="text-[10.5px] text-white/50">Landlord · Ruiru</p>
              </div>
              <ShieldCheck className="ml-auto size-4 text-gold" />
            </div>
          </div>
        </div>
      </aside>

      {/* Form panel */}
      <div className="flex min-h-screen flex-col bg-canvas">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link
            href="/"
            className="ml-auto text-[13px] font-medium text-slate-500 transition hover:text-brand"
          >
            ← Back to homepage
          </Link>
        </div>
        <div className="flex flex-1 items-start justify-center px-5 pb-12 pt-2 sm:items-center sm:px-8">
          <div className="w-full max-w-[440px]">{children}</div>
        </div>
      </div>
    </div>
  );
}
