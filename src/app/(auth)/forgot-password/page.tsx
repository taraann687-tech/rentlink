import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser, homeForRole } from "@/lib/auth";
import { isSmsConfigured } from "@/server/sms";
import { ForgotPasswordForm } from "@/components/forms/forgot-password-form";

export const metadata: Metadata = {
  title: "Reset your password",
  description: "Request a password reset link for your RentLink Kenya account.",
};

export default async function ForgotPasswordPage() {
  const user = await getCurrentUser();

  // Logged-in visitors are not redirected (that made the page "vanish").
  // Show them where to change the password instead.
  if (user) {
    return (
      <div>
        <h1 className="font-display text-[26px] font-extrabold tracking-tight text-ink sm:text-[30px]">
          You&apos;re already signed in
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Change your password from your account settings — no email link needed.
        </p>
        <div className="mt-7 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
          <Link
            href="/account"
            className="inline-flex w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-[14px] font-semibold text-white transition hover:bg-brand-700"
          >
            Go to account settings
          </Link>
          <Link
            href={homeForRole(user.role)}
            className="mt-3 inline-flex w-full items-center justify-center text-[13px] font-medium text-slate-500 hover:text-brand"
          >
            Back to my dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-[26px] font-extrabold tracking-tight text-ink sm:text-[30px]">
        Reset your password
      </h1>
      <p className="mt-1.5 text-sm text-slate-500">
        Enter the email on your account and we&apos;ll send you a link to set a new password.
      </p>

      <div className="mt-7 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <ForgotPasswordForm smsEnabled={isSmsConfigured()} />
      </div>
    </div>
  );
}
