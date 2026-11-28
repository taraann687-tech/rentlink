"use client";

import { useActionState } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FormAlert } from "@/components/form-parts";
import { SubmitButton } from "@/components/ui/submit-button";
import { deleteAccountAction } from "@/server/actions/account-deletion";
import { idleState } from "@/lib/action-state";

export function DeleteAccountDialog({ requiresPassword }: { requiresPassword: boolean }) {
  const [state, formAction] = useActionState(deleteAccountAction, idleState);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="border-red-200 text-red-600 hover:bg-red-50">
          <Trash2 className="size-3.5" /> Delete account
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete your account?</DialogTitle>
          <DialogDescription>
            This permanently removes your account and all data attached to it. This cannot be
            undone.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-xl border border-red-200 bg-red-50 p-3.5">
          <p className="flex items-center gap-1.5 text-[12px] font-semibold text-red-700">
            <AlertTriangle className="size-3.5" /> What will be deleted
          </p>
          <ul className="mt-1.5 list-inside list-disc space-y-0.5 text-[11.5px] leading-5 text-red-700/80">
            <li>Your profile and contact details</li>
            <li>All your listings and uploaded photos</li>
            <li>Messages, inquiries and viewing requests</li>
            <li>Saved properties, reviews and notifications</li>
          </ul>
        </div>

        <form action={formAction} className="space-y-3">
          <FormAlert state={state} />

          {requiresPassword && (
            <div>
              <Label htmlFor="delete-password">Password</Label>
              <Input
                id="delete-password"
                name="password"
                type="password"
                className="mt-1.5"
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>
          )}

          <div>
            <Label htmlFor="delete-confirm">
              Type <span className="font-mono font-bold">DELETE</span> to confirm
            </Label>
            <Input
              id="delete-confirm"
              name="confirm"
              className="mt-1.5 uppercase tracking-widest"
              placeholder="DELETE"
              autoComplete="off"
              required
            />
          </div>

          <div className="flex gap-2">
            <SubmitButton variant="destructive" className="flex-1" pendingLabel="Deleting…">
              <Trash2 className="size-4" /> Delete permanently
            </SubmitButton>
          </div>
          <p className="text-[10.5px] leading-4 text-slate-400">
            Prefer to export first? Use “Download my data” above. Deleted accounts can’t be restored.
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
