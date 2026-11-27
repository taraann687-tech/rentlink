"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormAlert, FieldError } from "@/components/form-parts";
import { SubmitButton } from "@/components/ui/submit-button";
import { resetPasswordAction } from "@/server/actions/password-reset";
import { idleState } from "@/lib/action-state";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction] = useActionState(resetPasswordAction, idleState);

  if (state.status === "success") {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] leading-6 text-emerald-800">
          ✓ {state.message}
        </div>
        <Link
          href="/login"
          className="inline-flex w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-[14px] font-semibold text-white transition hover:bg-brand-700"
        >
          Log in now
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <FormAlert state={state} />
      <input type="hidden" name="token" value={token} />
      <div>
        <Label htmlFor="new-password">New password</Label>
        <div className="relative mt-1.5">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            id="new-password"
            name="password"
            type="password"
            className="pl-10"
            placeholder="At least 8 characters"
            required
            minLength={8}
            autoComplete="new-password"
            invalid={Boolean(state.fieldErrors?.password)}
          />
        </div>
        <FieldError message={state.fieldErrors?.password} />
        <p className="mt-1.5 text-[11.5px] text-slate-400">
          Use at least 8 characters with a letter and a number.
        </p>
      </div>
      <div>
        <Label htmlFor="confirm-password">Confirm new password</Label>
        <Input
          id="confirm-password"
          name="confirmPassword"
          type="password"
          className="mt-1.5"
          required
          autoComplete="new-password"
          invalid={Boolean(state.fieldErrors?.confirmPassword)}
        />
        <FieldError message={state.fieldErrors?.confirmPassword} />
      </div>
      <SubmitButton className="w-full" size="lg" pendingLabel="Updating…">
        Set new password
      </SubmitButton>
    </form>
  );
}
