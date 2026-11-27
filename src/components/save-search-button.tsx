"use client";

import { useActionState } from "react";
import { BellRing, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/form-parts";
import { saveSearchAction } from "@/server/actions/saved-searches";
import { idleState } from "@/lib/action-state";

/** “Save search” button rendered on the search page for signed-in tenants. */
export function SaveSearchButton({ filtersJson }: { filtersJson: string }) {
  const [state, formAction, pending] = useActionState(saveSearchAction, idleState);

  if (state.status === "success") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-xl border border-brand/25 bg-brand-50 px-3 py-2 text-[12.5px] font-semibold text-brand-700">
        <Check className="size-3.5" /> Saved — we&apos;ll alert you
      </span>
    );
  }

  return (
    <form action={formAction} className="inline-block">
      <input type="hidden" name="filters" value={filtersJson} />
      <input type="hidden" name="name" value="" />
      <FormAlert state={state} />
      <Button type="submit" variant="outline" size="sm" disabled={pending}>
        {pending ? <Loader2 className="size-3.5 animate-spin" /> : <BellRing className="size-3.5" />}
        Save this search
      </Button>
    </form>
  );
}
