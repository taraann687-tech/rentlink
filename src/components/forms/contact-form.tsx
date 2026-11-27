"use client";

import { useActionState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FieldError, FormAlert } from "@/components/form-parts";
import { SubmitButton } from "@/components/ui/submit-button";
import { submitContactAction } from "@/server/actions/contact";
import { idleState } from "@/lib/action-state";

const TOPICS = ["General", "Report", "Landlord", "Safety", "Media"] as const;

export function ContactForm() {
  const [state, formAction] = useActionState(submitContactAction, idleState);

  return (
    <form action={formAction} className="space-y-4">
      <FormAlert state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="contact-name">Full name</Label>
          <Input id="contact-name" name="name" required className="mt-1.5" placeholder="Wanjiku Kamau" invalid={Boolean(state.fieldErrors?.name)} />
          <FieldError message={state.fieldErrors?.name} />
        </div>
        <div>
          <Label htmlFor="contact-email">Email</Label>
          <Input id="contact-email" name="email" type="email" required className="mt-1.5" placeholder="you@example.com" invalid={Boolean(state.fieldErrors?.email)} />
          <FieldError message={state.fieldErrors?.email} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="contact-phone">Phone (optional)</Label>
          <Input id="contact-phone" name="phone" className="mt-1.5" placeholder="+254 7XX XXX XXX" />
        </div>
        <div>
          <Label htmlFor="contact-topic">Topic</Label>
          <Select id="contact-topic" name="topic" className="mt-1.5" placeholder="Choose a topic" defaultValue="" options={TOPICS.map((t) => ({ value: t, label: t }))} />
        </div>
      </div>
      <div>
        <Label htmlFor="contact-body">Your message</Label>
        <Textarea
          id="contact-body"
          name="body"
          rows={5}
          required
          className="mt-1.5"
          placeholder="Tell us how we can help — include listing links or reference numbers if relevant."
          invalid={Boolean(state.fieldErrors?.body)}
        />
        <FieldError message={state.fieldErrors?.body} />
      </div>
      <SubmitButton className="w-full sm:w-auto" pendingLabel="Sending…">
        <Send className="size-4" /> Send message
      </SubmitButton>
    </form>
  );
}
