"use client";

import * as React from "react";
import Link from "next/link";
import { useActionState } from "react";
import { Building2, Eye, EyeOff, Lock, Mail, Phone, UserRound } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { SubmitButton } from "@/components/ui/submit-button";
import { FieldError, FormAlert } from "@/components/form-parts";
import { registerAction } from "@/server/actions/auth";
import { idleState } from "@/lib/action-state";
import { cn } from "@/lib/utils";

export function RegisterForm({
  initialRole,
  defaultRef,
}: {
  initialRole: "TENANT" | "LANDLORD";
  defaultRef?: string;
}) {
  const [state, formAction] = useActionState(registerAction, idleState);
  const [role, setRole] = React.useState<"TENANT" | "LANDLORD">(initialRole);
  const [showPassword, setShowPassword] = React.useState(false);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormAlert state={state} />

      <input type="hidden" name="role" value={role} />

      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink">I am a…</span>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: "TENANT" as const, label: "Tenant", hint: "Looking for a home", icon: UserRound },
            { value: "LANDLORD" as const, label: "Landlord", hint: "Listing a property", icon: Building2 },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setRole(option.value)}
              aria-pressed={role === option.value}
              className={cn(
                "flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition",
                role === option.value
                  ? "border-brand bg-brand-50/70 ring-1 ring-brand/20"
                  : "border-line bg-white hover:border-brand/30",
              )}
            >
              <option.icon
                className={cn("size-4", role === option.value ? "text-brand" : "text-slate-400")}
              />
              <span className="text-[13px] font-semibold text-ink">{option.label}</span>
              <span className="text-[11px] text-slate-500">{option.hint}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label htmlFor="name">Full name</Label>
        <div className="relative mt-1.5">
          <UserRound className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            id="name"
            name="name"
            autoComplete="name"
            placeholder="e.g. Wanjiku Mwangi"
            className="pl-10"
            required
            invalid={Boolean(state.fieldErrors?.name)}
          />
        </div>
        <FieldError message={state.fieldErrors?.name} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="email">Email address</Label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="pl-10"
              required
              invalid={Boolean(state.fieldErrors?.email)}
            />
          </div>
          <FieldError message={state.fieldErrors?.email} />
        </div>
        <div>
          <Label htmlFor="phone">Phone number</Label>
          <div className="relative mt-1.5">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="0712 345 678"
              className="pl-10"
              required
              invalid={Boolean(state.fieldErrors?.phone)}
            />
          </div>
          <FieldError message={state.fieldErrors?.phone} />
        </div>
      </div>

      <div>
        <Label htmlFor="password">Password</Label>
        <div className="relative mt-1.5">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            className="pl-10 pr-11"
            required
            minLength={8}
            invalid={Boolean(state.fieldErrors?.password)}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition hover:text-ink"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        <FieldError message={state.fieldErrors?.password} />
        <p className="mt-1.5 text-[11.5px] text-slate-400">
          Use at least 8 characters with a letter and a number.
        </p>
      </div>

      <div>
        <Label htmlFor="ref">Referral code (optional)</Label>
        <Input
          id="ref"
          name="ref"
          className="mt-1.5 uppercase"
          placeholder="e.g. RL3F9A2C1"
          maxLength={20}
          defaultValue={defaultRef ?? ""}
        />
        <p className="mt-1.5 text-[11.5px] text-slate-400">
          Were you invited by a friend? Their code links your account to them.
        </p>
      </div>

      <div>
        <Checkbox
          name="acceptTerms"
          label={
            <>
              I agree to the{" "}
              <Link href="/terms" className="font-semibold text-brand hover:underline">
                terms of service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="font-semibold text-brand hover:underline">
                privacy policy
              </Link>
              .
            </>
          }
        />
        <FieldError message={state.fieldErrors?.acceptTerms} />
      </div>

      <SubmitButton className="w-full" size="lg" pendingLabel="Creating account…">
        Create free account
      </SubmitButton>

      <p className="text-center text-[13px] text-slate-500">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
