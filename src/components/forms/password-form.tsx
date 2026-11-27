"use client";

import * as React from "react";
import { useActionState } from "react";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/ui/submit-button";
import { FieldError, FormAlert } from "@/components/form-parts";
import { changePasswordAction } from "@/server/actions/account";
import { idleState } from "@/lib/action-state";

export function PasswordForm() {
  const [state, formAction] = useActionState(changePasswordAction, idleState);

  React.useEffect(() => {
    if (state.status === "success" && state.message) toast.success(state.message);
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      <FormAlert state={state} />

      <div>
        <Label htmlFor="currentPassword">Current password</Label>
        <Input
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
          className="mt-1.5"
          invalid={Boolean(state.fieldErrors?.currentPassword)}
        />
        <FieldError message={state.fieldErrors?.currentPassword} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="newPassword">New password</Label>
          <Input
            id="newPassword"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            className="mt-1.5"
            invalid={Boolean(state.fieldErrors?.newPassword)}
          />
          <FieldError message={state.fieldErrors?.newPassword} />
        </div>
        <div>
          <Label htmlFor="confirmPassword">Confirm new password</Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            className="mt-1.5"
            invalid={Boolean(state.fieldErrors?.confirmPassword)}
          />
          <FieldError message={state.fieldErrors?.confirmPassword} />
        </div>
      </div>

      <SubmitButton variant="outline" pendingLabel="Updating…">
        <KeyRound className="size-4" /> Update password
      </SubmitButton>
    </form>
  );
}
