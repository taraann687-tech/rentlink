import type { Metadata } from "next";
import { BadgeCheck, Clock, Download, Gift, Mail, ShieldCheck, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { ProfileForm } from "@/components/forms/profile-form";
import { PasswordForm } from "@/components/forms/password-form";
import { DeleteAccountDialog } from "@/components/forms/delete-account-dialog";
import { requireUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { requestVerificationAction } from "@/server/actions/account";

export const metadata: Metadata = { title: "Account settings" };

export default async function AccountPage() {
  const user = await requireUser();

  const record = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    include: {
      profile: true,
      landlordProfile: true,
      verificationRequests: { orderBy: { createdAt: "desc" }, take: 1 },
      _count: { select: { referrals: true } },
    },
  });

  let preferredTowns: string[] = [];
  try {
    preferredTowns = record.profile?.preferredTowns
      ? (JSON.parse(record.profile.preferredTowns) as string[])
      : [];
  } catch {
    preferredTowns = [];
  }

  const pendingVerification = record.verificationRequests[0]?.status === "PENDING";
  const roleLabel =
    record.role === "LANDLORD" ? "Landlord" : record.role === "ADMIN" ? "Administrator" : "Tenant";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Settings"
        title="Account settings"
        description="Keep your contact details current so landlords and tenants can reach you."
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
            <h2 className="font-display text-base font-semibold text-ink">Profile details</h2>
            <p className="mt-0.5 text-[12.5px] text-slate-500">
              This information appears on your public profile and listings.
            </p>
            <div className="mt-4">
              <ProfileForm
                role={record.role as "TENANT" | "LANDLORD" | "ADMIN"}
                defaults={{
                  name: record.name,
                  phone: record.phone ?? "",
                  bio:
                    record.role === "LANDLORD"
                      ? record.landlordProfile?.bio ?? ""
                      : record.profile?.bio ?? "",
                  businessName: record.landlordProfile?.businessName ?? "",
                  whatsapp: record.landlordProfile?.whatsapp ?? "",
                  preferredTowns,
                }}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
            <h2 className="font-display text-base font-semibold text-ink">Password & security</h2>
            <p className="mt-0.5 text-[12.5px] text-slate-500">
              Use a strong, unique password. Changing it signs you out of other devices.
            </p>
            <div className="mt-4">
              <PasswordForm />
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
            <h2 className="font-display text-base font-semibold text-ink">Your data &amp; privacy</h2>
            <p className="mt-0.5 text-[12.5px] leading-6 text-slate-500">
              Download a copy of everything we hold about you, or permanently close your account —
              in line with the Kenya Data Protection Act, 2019.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <a href="/api/account/export" download>
                  <Download className="size-3.5" /> Download my data
                </a>
              </Button>
              <DeleteAccountDialog
                requiresPassword={!record.passwordHash.startsWith("google-oauth:")}
              />
            </div>
            <p className="mt-2.5 text-[11px] text-slate-400">
              Account deletion is permanent and removes your listings, messages and photos.
            </p>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <h2 className="font-display text-sm font-semibold text-ink">Account</h2>
            <dl className="mt-3 space-y-3 text-[12.5px]">
              <div>
                <dt className="text-slate-400">Email</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-ink">
                  <Mail className="size-3.5 text-slate-400" /> {record.email}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Role</dt>
                <dd className="mt-1">
                  <Badge tone={record.role === "ADMIN" ? "dark" : "brand"}>{roleLabel}</Badge>
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Member since</dt>
                <dd className="mt-0.5 font-medium text-ink">{formatDate(record.createdAt)}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <h2 className="flex items-center gap-1.5 font-display text-sm font-semibold text-ink">
              <Gift className="size-4 text-brand" /> Refer a friend
            </h2>
            <p className="mt-1 text-[12px] leading-5 text-slate-500">
              Share your link — when a friend signs up, we&apos;ll notify you and they&apos;re linked to your account.
            </p>
            <div className="mt-3 rounded-xl border border-dashed border-brand/30 bg-brand-50/50 p-3">
              <p className="text-[10.5px] font-semibold uppercase tracking-wide text-brand-700">
                Your referral code
              </p>
              <p className="mt-0.5 font-mono text-[15px] font-bold tracking-wider text-ink">
                {record.referralCode ?? "—"}
              </p>
            </div>
            <p className="mt-2 break-all text-[11px] text-slate-400">
              {`${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/register?ref=${record.referralCode ?? ""}`}
            </p>
            <p className="mt-2 text-[11.5px] text-slate-500">
              <span className="font-semibold text-ink">{record._count.referrals}</span>{" "}
              {record._count.referrals === 1 ? "friend has" : "friends have"} joined with your link.
            </p>
          </section>

          {record.role === "LANDLORD" && (
            <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <h2 className="flex items-center gap-1.5 font-display text-sm font-semibold text-ink">
                <ShieldCheck className="size-4 text-brand" /> Landlord verification
              </h2>

              {record.landlordProfile?.verified ? (
                <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-[12px] leading-5 text-emerald-800">
                  <BadgeCheck className="mb-1 size-4" />
                  Your account is verified. Every listing shows a verified badge and WhatsApp
                  contact is enabled.
                </div>
              ) : pendingVerification ? (
                <div className="mt-3 rounded-xl bg-amber-50 p-3 text-[12px] leading-5 text-amber-800">
                  <Clock className="mb-1 size-4" />
                  Your verification request is under review. We usually respond within two business
                  days.
                </div>
              ) : (
                <form action={requestVerificationAction} className="mt-3 space-y-2.5" encType="multipart/form-data">
                  <p className="text-[12px] leading-5 text-slate-500">
                    Submit your details for manual review. Verified landlords get an identity badge
                    and can offer WhatsApp contact.
                  </p>
                  <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-line bg-canvas px-4 py-5 text-center transition hover:border-brand/40 hover:bg-brand-50/40">
                    <Upload className="size-5 text-brand" />
                    <span className="text-[12px] font-semibold text-ink">Upload ID or title deed photo</span>
                    <span className="text-[10.5px] text-slate-400">JPG, PNG or WebP · max 5MB · stored privately</span>
                    <input
                      type="file"
                      name="document"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className="hidden"
                    />
                  </label>
                  <Textarea
                    name="note"
                    rows={3}
                    placeholder="Tell us about the documents you can provide (ID, title deed, utility bill)."
                    className="min-h-[84px]"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-brand px-3 py-2.5 text-[13px] font-semibold text-white transition hover:bg-brand-700"
                  >
                    Request verification
                  </button>
                  <p className="text-[10.5px] text-slate-400">
                    Documents are stored privately and only visible to our verification team.
                  </p>
                </form>
              )}
            </section>
          )}

          <section className="rounded-2xl border border-line bg-canvas p-4">
            <p className="text-[11.5px] leading-5 text-slate-500">
              Need to delete your account? Contact{" "}
              <a href="mailto:privacy@rentlink.co.ke" className="font-medium text-brand hover:underline">
                privacy@rentlink.co.ke
              </a>{" "}
              and we will process your request under the Kenya Data Protection Act.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
