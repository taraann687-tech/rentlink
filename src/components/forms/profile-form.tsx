"use client";

import * as React from "react";
import { useActionState } from "react";
import { Building2, Phone, Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { SubmitButton } from "@/components/ui/submit-button";
import { FieldError, FormAlert } from "@/components/form-parts";
import { updateProfileAction } from "@/server/actions/account";
import { idleState } from "@/lib/action-state";
import { TOWNS } from "@/lib/constants";

export function ProfileForm({
  role,
  defaults,
}: {
  role: "TENANT" | "LANDLORD" | "ADMIN";
  defaults: {
    name: string;
    phone: string;
    bio: string;
    businessName: string;
    whatsapp: string;
    preferredTowns: string[];
  };
}) {
  const [state, formAction] = useActionState(updateProfileAction, idleState);

  React.useEffect(() => {
    if (state.status === "success" && state.message) toast.success(state.message);
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      <FormAlert state={state} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">Full name</Label>
          <div className="relative mt-1.5">
            <UserRound className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="name"
              name="name"
              defaultValue={defaults.name}
              className="pl-10"
              required
              invalid={Boolean(state.fieldErrors?.name)}
            />
          </div>
          <FieldError message={state.fieldErrors?.name} />
        </div>
        <div>
          <Label htmlFor="phone">Phone number</Label>
          <div className="relative mt-1.5">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="phone"
              name="phone"
              type="tel"
              defaultValue={defaults.phone}
              placeholder="0712 345 678"
              className="pl-10"
              invalid={Boolean(state.fieldErrors?.phone)}
            />
          </div>
          <FieldError message={state.fieldErrors?.phone} />
        </div>
      </div>

      {role === "LANDLORD" ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="businessName">Business / trading name (optional)</Label>
              <div className="relative mt-1.5">
                <Building2 className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="businessName"
                  name="businessName"
                  defaultValue={defaults.businessName}
                  placeholder="e.g. Mwangi Homes"
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="whatsapp">WhatsApp number (optional)</Label>
              <Input
                id="whatsapp"
                name="whatsapp"
                type="tel"
                defaultValue={defaults.whatsapp}
                placeholder="Same as phone if blank"
                className="mt-1.5"
                invalid={Boolean(state.fieldErrors?.whatsapp)}
              />
              <FieldError message={state.fieldErrors?.whatsapp} />
            </div>
          </div>

          <div>
            <Label htmlFor="bio">About you</Label>
            <Textarea
              id="bio"
              name="bio"
              rows={4}
              defaultValue={defaults.bio}
              className="mt-1.5"
              placeholder="Tell tenants how you manage your properties and when you usually respond."
            />
          </div>
        </>
      ) : (
        <>
          <div>
            <Label htmlFor="bio">About you (optional)</Label>
            <Textarea
              id="bio"
              name="bio"
              rows={4}
              defaultValue={defaults.bio}
              className="mt-1.5"
              placeholder="Tell landlords a little about yourself — who is moving in, your work, and your ideal move-in date."
            />
          </div>

          <div>
            <span className="field-label">Preferred locations</span>
            <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-line bg-canvas/60 p-3 sm:grid-cols-3">
              {TOWNS.map((town) => (
                <Checkbox
                  key={town.name}
                  name="preferredTowns"
                  value={town.name}
                  label={town.name}
                  defaultChecked={defaults.preferredTowns.includes(town.name)}
                />
              ))}
            </div>
            <p className="mt-1.5 text-[11.5px] text-slate-400">
              We use these to recommend listings. They are not shown publicly.
            </p>
          </div>
        </>
      )}

      <SubmitButton pendingLabel="Saving…">
        <Save className="size-4" /> Save changes
      </SubmitButton>
    </form>
  );
}
