"use client";

import { useState } from "react";
import { useActionState } from "react";
import { Star, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/input";
import { FieldError, FormAlert } from "@/components/form-parts";
import { SubmitButton } from "@/components/ui/submit-button";
import { addReviewAction } from "@/server/actions/reviews";
import { idleState } from "@/lib/action-state";
import { cn } from "@/lib/utils";

export function ReviewForm({ landlordId, landlordName }: { landlordId: string; landlordName: string }) {
  const [state, formAction] = useActionState(addReviewAction, idleState);
  const [rating, setRating] = useState(5);

  if (state.status === "success") {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-800">
        ✓ {state.message}
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <FormAlert state={state} />
      <input type="hidden" name="landlordId" value={landlordId} />
      <input type="hidden" name="rating" value={rating} />

      <div>
        <Label>Your rating</Label>
        <div className="mt-1.5 flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-label={`${value} star${value === 1 ? "" : "s"}`}
              className={cn(
                "grid size-9 place-items-center rounded-lg transition",
                value <= rating ? "bg-gold-50 text-gold-500" : "bg-canvas text-slate-300 hover:text-slate-400",
              )}
            >
              <Star className={cn("size-5", value <= rating && "fill-gold-500")} />
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label htmlFor="review-title">Headline (optional)</Label>
        <Input id="review-title" name="title" className="mt-1.5" placeholder="e.g. Trustworthy and responsive" maxLength={80} />
      </div>

      <div>
        <Label htmlFor="review-body">Your experience with {landlordName.split(" ")[0]}</Label>
        <Textarea
          id="review-body"
          name="body"
          rows={4}
          required
          className="mt-1.5"
          placeholder="How was communication? Was the property as described? Did they honour the agreed rent?"
          invalid={Boolean(state.fieldErrors?.body)}
        />
        <FieldError message={state.fieldErrors?.body} />
      </div>

      <SubmitButton className="w-full sm:w-auto" pendingLabel="Submitting…">
        <Send className="size-4" /> Publish review
      </SubmitButton>
    </form>
  );
}
