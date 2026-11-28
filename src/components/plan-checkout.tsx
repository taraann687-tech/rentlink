"use client";

import { useActionState } from "react";
import { CreditCard, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { FormAlert } from "@/components/form-parts";
import { SubmitButton } from "@/components/ui/submit-button";
import { checkoutPlanAction } from "@/server/actions/billing";
import { idleState } from "@/lib/action-state";
import { formatKes } from "@/lib/utils";

type PlanOption = { id: string; name: string; price: number };

export function PlanCheckout({
  plan,
  properties,
  paymentReady,
}: {
  plan: PlanOption;
  properties: Array<{ id: string; title: string }>;
  paymentReady: boolean;
}) {
  const [state, formAction] = useActionState(checkoutPlanAction, idleState);

  if (!paymentReady) {
    const subject = encodeURIComponent(`RentLink plan enquiry: ${plan.name}`);
    return (
      <Button asChild className="mt-5 w-full" variant="outline">
        <a href={`mailto:landlords@rentlink.co.ke?subject=${subject}`}>
          <CreditCard className="size-4" /> Request early access
        </a>
      </Button>
    );
  }

  return (
    <form action={formAction} className="mt-5 space-y-3">
      <input type="hidden" name="plan" value={plan.id} />
      <FormAlert state={state} />
      {plan.id === "FEATURED_LISTING" && (
        <div>
          <label htmlFor={`feature-${plan.id}`} className="text-[11px] font-semibold text-slate-500">
            Listing to feature
          </label>
          <Select
            id={`feature-${plan.id}`}
            name="propertyId"
            className="mt-1"
            required
            defaultValue=""
            placeholder="Choose a listing"
            options={properties.map((p) => ({ value: p.id, label: p.title.slice(0, 50) }))}
          />
        </div>
      )}
      <SubmitButton className="w-full" pendingLabel="Starting payment…">
        <Smartphone className="size-4" /> Pay {formatKes(plan.price)}
      </SubmitButton>
      <p className="text-center text-[10.5px] leading-4 text-slate-400">
        Complete the payment on your phone — your plan activates as soon as it's confirmed.
      </p>
    </form>
  );
}
