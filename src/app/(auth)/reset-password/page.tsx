import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, homeForRole } from "@/lib/auth";
import { verifyResetToken } from "@/lib/reset-token";
import { ResetPasswordForm } from "@/components/forms/reset-password-form";

export const metadata: Metadata = {
  title: "Choose a new password",
  description: "Set a new password for your RentLink Kenya account.",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect(homeForRole(user.role));

  const params = await searchParams;
  const token = params.token ?? "";
  const valid = Boolean(token) && verifyResetToken(token) !== null;

  return (
    <div className="animate-fade-up">
      <h1 className="font-display text-[26px] font-extrabold tracking-tight text-ink sm:text-[30px]">
        Choose a new password
      </h1>
      <p className="mt-1.5 text-sm text-slate-500">
        {valid
          ? "Pick a strong password you haven't used before."
          : "This reset link is invalid or has expired."}
      </p>

      <div className="mt-7 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        {valid ? (
          <ResetPasswordForm token={token} />
        ) : (
          <div className="space-y-4">
            <p className="rounded-xl bg-canvas px-4 py-3 text-[13px] leading-6 text-slate-600">
              Reset links expire after one hour. Request a fresh one and it will arrive by email.
            </p>
            <Link
              href="/forgot-password"
              className="inline-flex w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-[14px] font-semibold text-white transition hover:bg-brand-700"
            >
              Request a new link
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
