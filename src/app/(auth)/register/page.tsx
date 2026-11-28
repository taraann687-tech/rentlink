import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, homeForRole } from "@/lib/auth";
import { RegisterForm } from "@/components/forms/register-form";
import { GoogleButton } from "@/components/google-button";

export const metadata: Metadata = {
  title: "Create your account",
  description:
    "Create a free RentLink Kenya account as a tenant looking for a home or a landlord listing a property.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; ref?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect(homeForRole(user.role));

  const params = await searchParams;
  const initialRole = params.role?.toUpperCase() === "LANDLORD" ? "LANDLORD" : "TENANT";
  const defaultRef = params.ref?.slice(0, 20) ?? "";

  return (
    <div>
      <h1 className="font-display text-[26px] font-extrabold tracking-tight text-ink sm:text-[30px]">
        Create your free account
      </h1>
      <p className="mt-1.5 text-sm text-slate-500">
        {initialRole === "LANDLORD"
          ? "List your property and start receiving genuine tenant inquiries."
          : "Save homes, message landlords and request viewings in minutes."}
      </p>

      <div className="mt-7 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <RegisterForm initialRole={initialRole} defaultRef={defaultRef} />
        <GoogleButton label="Sign up with Google" />
      </div>
    </div>
  );
}
