"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, MessageSquare, Smartphone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormAlert, FieldError } from "@/components/form-parts";
import { SubmitButton } from "@/components/ui/submit-button";
import { requestPasswordResetAction, requestOtpAction } from "@/server/actions/password-reset";
import { idleState } from "@/lib/action-state";
import { cn } from "@/lib/utils";

export function ForgotPasswordForm({ smsEnabled }: { smsEnabled: boolean }) {
  const [mode, setMode] = useState<"email" | "sms">("email");
  const [emailState, emailAction] = useActionState(requestPasswordResetAction, idleState);
  const [smsState, smsAction] = useActionState(requestOtpAction, idleState);

  return (
    <div className="space-y-5">
      {/* Mode switch */}
      <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-canvas p-1">
        <button
          type="button"
          onClick={() => setMode("email")}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[12.5px] font-semibold transition",
            mode === "email" ? "bg-white text-ink shadow-sm" : "text-slate-500 hover:text-ink",
          )}
        >
          <Mail className="size-4" /> Email link
        </button>
        <button
          type="button"
          onClick={() => setMode("sms")}
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[12.5px] font-semibold transition",
            mode === "sms" ? "bg-white text-ink shadow-sm" : "text-slate-500 hover:text-ink",
          )}
        >
          <MessageSquare className="size-4" /> SMS code
        </button>
      </div>

      {mode === "email" ? (
        emailState.status === "success" ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] leading-6 text-emerald-800">
              ✓ {emailState.message}
            </div>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand hover:underline"
            >
              <ArrowLeft className="size-4" /> Back to login
            </Link>
          </div>
        ) : (
          <form action={emailAction} className="space-y-4">
            <FormAlert state={emailState} />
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
                  invalid={Boolean(emailState.fieldErrors?.email)}
                />
              </div>
              <FieldError message={emailState.fieldErrors?.email} />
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
        )
      ) : smsState.status === "success" ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] leading-6 text-emerald-800">
            ✓ {smsState.message}
          </div>
          <Link
            href={`/reset-password/otp`}
            className="inline-flex w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-[14px] font-semibold text-white transition hover:bg-brand-700"
          >
            Enter the 6-digit code
          </Link>
        </div>
      ) : (
        <form action={smsAction} className="space-y-4">
          <FormAlert state={smsState} />
          {!smsEnabled && (
            <p className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-[12px] leading-5 text-amber-800">
              SMS reset isn&apos;t enabled yet — use the email link for now.
            </p>
          )}
          <div>
            <Label htmlFor="reset-phone">Phone number on your account</Label>
            <div className="relative mt-1.5">
              <Smartphone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="reset-phone"
                name="phone"
                className="pl-10"
                placeholder="0712 345 678"
                inputMode="tel"
                autoComplete="tel"
                required
                disabled={!smsEnabled}
                invalid={Boolean(smsState.fieldErrors?.phone)}
              />
            </div>
            <FieldError message={smsState.fieldErrors?.phone} />
            <p className="mt-1.5 text-[11.5px] text-slate-400">
              We&apos;ll text you a 6-digit code valid for 10 minutes.
            </p>
          </div>
          <SubmitButton className="w-full" size="lg" pendingLabel="Sending code…" disabled={!smsEnabled}>
            Send SMS code
          </SubmitButton>
          <Link
            href="/login"
            className="flex items-center justify-center gap-1.5 text-[12.5px] font-medium text-slate-500 hover:text-brand"
          >
            <ArrowLeft className="size-3.5" /> Back to login
          </Link>
        </form>
      )}
    </div>
  );
}
