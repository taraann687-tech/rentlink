import type { Metadata } from "next";
import Link from "next/link";
import { OtpResetForm } from "@/components/forms/otp-reset-form";

export const metadata: Metadata = {
  title: "Reset with SMS code",
  description: "Enter the 6-digit code we texted you to reset your RentLink Kenya password.",
};

export default async function OtpResetPage({
  searchParams,
}: {
  searchParams: Promise<{ phone?: string }>;
}) {
  const params = await searchParams;
  const defaultPhone = (params.phone ?? "").slice(0, 20);

  return (
    <div>
      <h1 className="font-display text-[26px] font-extrabold tracking-tight text-ink sm:text-[30px]">
        Enter your SMS code
      </h1>
      <p className="mt-1.5 text-sm text-slate-500">
        Check your messages for a 6-digit code. It expires after 10 minutes.
      </p>

      <div className="mt-7 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <OtpResetForm defaultPhone={defaultPhone} />
      </div>

      <p className="mt-5 text-center text-[12.5px] text-slate-500">
        Prefer email?{" "}
        <Link href="/forgot-password" className="font-semibold text-brand hover:underline">
          Send a reset link instead
        </Link>
      </p>
    </div>
  );
}
