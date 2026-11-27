import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, homeForRole } from "@/lib/auth";
import { safeRedirectPath } from "@/lib/utils";
import { LoginForm } from "@/components/forms/login-form";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your RentLink Kenya account to manage listings, inquiries and viewings.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const next = params.next ? safeRedirectPath(params.next, homeForRole(user?.role ?? "TENANT")) : undefined;

  if (user) redirect(next ?? homeForRole(user.role));

  return (
    <div className="animate-fade-up">
      <h1 className="font-display text-[26px] font-extrabold tracking-tight text-ink sm:text-[30px]">
        Welcome back
      </h1>
      <p className="mt-1.5 text-sm text-slate-500">
        Log in to manage your properties, inquiries and viewings.
      </p>

      <div className="mt-7 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <LoginForm next={next} />
      </div>

      <div className="mt-6 rounded-xl border border-line bg-white/60 p-3.5 text-[12px] leading-5 text-slate-500">
        <span className="font-semibold text-ink">Demo accounts</span> — tenant:{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">tenant@rentlink.co.ke</code>{" "}
        · landlord:{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">landlord@rentlink.co.ke</code>{" "}
        · admin:{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">admin@rentlink.co.ke</code>
        <br />
        Password for all demo accounts:{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">RentLink@2026</code>
      </div>
    </div>
  );
}
