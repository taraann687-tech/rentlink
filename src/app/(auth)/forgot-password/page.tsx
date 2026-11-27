import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, homeForRole } from "@/lib/auth";
import { ForgotPasswordForm } from "@/components/forms/forgot-password-form";

export const metadata: Metadata = {
  title: "Reset your password",
  description: "Request a password reset link for your RentLink Kenya account.",
};

export default async function ForgotPasswordPage() {
  const user = await getCurrentUser();
  if (user) redirect(homeForRole(user.role));

  return (
    <div className="animate-fade-up">
      <h1 className="font-display text-[26px] font-extrabold tracking-tight text-ink sm:text-[30px]">
        Reset your password
      </h1>
      <p className="mt-1.5 text-sm text-slate-500">
        Enter the email on your account and we&apos;ll send you a link to set a new password.
      </p>

      <div className="mt-7 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
