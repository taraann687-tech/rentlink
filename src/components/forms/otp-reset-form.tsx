"use client";

import { useActionState } from "react";
import Link from "next/link";
import { KeyRound, Lock, Smartphone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormAlert, FieldError } from "@/components/form-parts";
import { SubmitButton } from "@/components/ui/submit-button";
import { verifyOtpResetAction } from "@/server/actions/password-reset";
import { idleState } from "@/lib/action-state";

export function OtpResetForm({ defaultPhone }: { defaultPhone: string }) {
  const [state, formAction] = useActionState(verifyOtpResetAction, idleState);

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
      <div>
        <Label htmlFor="otp-phone">Phone number</Label>
        <div className="relative mt-1.5">
          <Smartphone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            id="otp-phone"
            name="phone"
            className="pl-10"
            defaultValue={defaultPhone}
            placeholder="0712 345 678"
            inputMode="tel"
            required
            invalid={Boolean(state.fieldErrors?.phone)}
          />
        </div>
        <FieldError message={state.fieldErrors?.phone} />
      </div>
      <div>
        <Label htmlFor="otp-code">6-digit code</Label>
        <div className="relative mt-1.5">
          <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            id="otp-code"
            name="code"
            className="pl-10 tracking-[0.35em]"
            placeholder="123456"
            inputMode="numeric"
            maxLength={6}
            required
            autoComplete="one-time-code"
            invalid={Boolean(state.fieldErrors?.code)}
          />
        </div>
        <FieldError message={state.fieldErrors?.code} />
      </div>
      <div>
        <Label htmlFor="otp-password">New password</Label>
        <div className="relative mt-1.5">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            id="otp-password"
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
      </div>
      <div>
        <Label htmlFor="otp-confirm">Confirm new password</Label>
        <Input
          id="otp-confirm"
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
      <Link
        href="/forgot-password"
        className="flex items-center justify-center gap-1.5 text-[12.5px] font-medium text-slate-500 hover:text-brand"
      >
        Didn&apos;t get a code? Request again
      </Link>
    </form>
  );
}
