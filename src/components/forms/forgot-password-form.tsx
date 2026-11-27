"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormAlert, FieldError } from "@/components/form-parts";
import { SubmitButton } from "@/components/ui/submit-button";
import { requestPasswordResetAction } from "@/server/actions/password-reset";
import { idleState } from "@/lib/action-state";

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(requestPasswordResetAction, idleState);

  if (state.status === "success") {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] leading-6 text-emerald-800">
          ✓ {state.message}
        </div>
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand hover:underline"
        >
          <ArrowLeft className="size-4" /> Back to login
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <FormAlert state={state} />
      <div>
        <Label htmlFor="reset-email">Email address</Label>
        <div className="relative mt-1.5">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            id="reset-email"
            name="email"
            type="email"
            className="pl-10"
            placeholder="you@example.com"
            required
            autoComplete="email"
            invalid={Boolean(state.fieldErrors?.email)}
          />
        </div>
        <FieldError message={state.fieldErrors?.email} />
      </div>
      <SubmitButton className="w-full" size="lg" pendingLabel="Sending link…">
        Send reset link
      </SubmitButton>
      <Link
        href="/login"
        className="flex items-center justify-center gap-1.5 text-[12.5px] font-medium text-slate-500 hover:text-brand"
      >
        <ArrowLeft className="size-3.5" /> Back to login
      </Link>
    </form>
  );
}
