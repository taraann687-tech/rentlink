import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, homeForRole } from "@/lib/auth";
import { safeRedirectPath } from "@/lib/utils";
import { LoginForm } from "@/components/forms/login-form";
import { GoogleButton } from "@/components/google-button";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your RentLink Kenya account to manage listings, inquiries and viewings.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const next = params.next ? safeRedirectPath(params.next, homeForRole(user?.role ?? "TENANT")) : undefined;

  if (user) redirect(next ?? homeForRole(user.role));

  return (
    <div>
      <h1 className="font-display text-[26px] font-extrabold tracking-tight text-ink sm:text-[30px]">
        Welcome back
      </h1>
      <p className="mt-1.5 text-sm text-slate-500">
        Log in to manage your properties, inquiries and viewings.
      </p>

      <div className="mt-7 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <LoginForm next={next} />
        <GoogleButton />
        {params.error && (
          <p className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-[12px] leading-5 text-red-700">
            {params.error === "suspended"
              ? "This account is suspended. Contact support@rentlink.co.ke."
              : "Google sign-in didn't complete. Please try again or use your email and password."}
          </p>
        )}
      </div>

      <p className="mt-5 text-center text-[12.5px] text-slate-500">
        Forgot your password?{" "}
        <Link href="/forgot-password" className="font-semibold text-brand hover:underline">
          Reset it here
        </Link>
      </p>

      <p className="mt-3 text-center text-[12.5px] text-slate-500">
        New to RentLink?{" "}
        <Link href="/register" className="font-semibold text-brand hover:underline">
          Create a free account
        </Link>
      </p>
    </div>
  );
}
