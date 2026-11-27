"use client";

import * as React from "react";
import Link from "next/link";
import { useActionState } from "react";
import { CalendarClock, Flag, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FieldError, FormAlert } from "@/components/form-parts";
import { SubmitButton } from "@/components/ui/submit-button";
import { startConversationAction } from "@/server/actions/messages";
import { createViewingAction } from "@/server/actions/viewings";
import { reportPropertyAction } from "@/server/actions/reports";
import { idleState } from "@/lib/action-state";
import { REPORT_REASONS, VIEWING_TIME_SLOTS } from "@/lib/constants";

export function InquiryDialog({
  propertyId,
  propertyTitle,
  landlordName,
  isAuthenticated,
  trigger,
}: {
  propertyId: string;
  propertyTitle: string;
  landlordName: string;
  isAuthenticated: boolean;
  trigger?: React.ReactNode;
}) {
  const [state, formAction] = useActionState(startConversationAction, idleState);

  if (!isAuthenticated) {
    return (
      <Button asChild size="lg" className="w-full">
        <Link href={`/login?next=/properties/${propertyId}`}>
          <MessageSquare className="size-4" /> Log in to message
        </Link>
      </Button>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="lg" className="w-full">
            <MessageSquare className="size-4" /> Send inquiry
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Message the landlord</DialogTitle>
          <DialogDescription>
            Your message goes to {landlordName.split(" ")[0]} about “{propertyTitle}”. Keep it
            polite and specific — mention your preferred move-in date.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="propertyId" value={propertyId} />
          <FormAlert state={state} />
          <div>
            <Label htmlFor="inquiry-body">Your message</Label>
            <Textarea
              id="inquiry-body"
              name="body"
              rows={5}
              required
              className="mt-1.5"
              placeholder={`Hello ${landlordName.split(" ")[0]}, I am interested in this property. Is it still available? I would like to arrange a viewing this week.`}
              invalid={Boolean(state.fieldErrors?.body)}
            />
            <FieldError message={state.fieldErrors?.body} />
          </div>
          <div className="rounded-xl bg-canvas p-3 text-[11.5px] leading-5 text-slate-500">
            Never send money before viewing the property and confirming the landlord owns it.
          </div>
          <SubmitButton className="w-full" pendingLabel="Sending…">
            <Send className="size-4" /> Send message
          </SubmitButton>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ViewingDialog({
  propertyId,
  propertyTitle,
  isAuthenticated,
  trigger,
}: {
  propertyId: string;
  propertyTitle: string;
  isAuthenticated: boolean;
  trigger?: React.ReactNode;
}) {
  const [state, formAction] = useActionState(createViewingAction, idleState);
  const today = new Date().toISOString().slice(0, 10);

  if (!isAuthenticated) {
    return (
      <Button asChild variant="outline" size="lg" className="w-full">
        <Link href={`/login?next=/properties/${propertyId}`}>
          <CalendarClock className="size-4" /> Log in to book a viewing
        </Link>
      </Button>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="lg" className="w-full">
            <CalendarClock className="size-4" /> Schedule viewing
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request a viewing</DialogTitle>
          <DialogDescription>
            Pick a date and time that works for you. The landlord will accept or suggest another
            slot.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="propertyId" value={propertyId} />
          <FormAlert state={state} />

          <div>
            <Label htmlFor="viewing-date">Preferred date</Label>
            <Input
              id="viewing-date"
              name="requestedDate"
              type="date"
              min={today}
              required
              className="mt-1.5"
              invalid={Boolean(state.fieldErrors?.requestedDate)}
            />
            <FieldError message={state.fieldErrors?.requestedDate} />
          </div>

          <div>
            <Label htmlFor="viewing-time">Time slot</Label>
            <Select
              id="viewing-time"
              name="timeSlot"
              required
              className="mt-1.5"
              defaultValue={VIEWING_TIME_SLOTS[1]}
              options={VIEWING_TIME_SLOTS.map((slot) => ({ value: slot, label: slot }))}
            />
            <FieldError message={state.fieldErrors?.timeSlot} />
          </div>

          <div>
            <Label htmlFor="viewing-message">Anything the landlord should know? (optional)</Label>
            <Textarea
              id="viewing-message"
              name="message"
              rows={3}
              className="mt-1.5"
              placeholder={`I would like to view “${propertyTitle}”. I can be there on time.`}
            />
          </div>

          <div className="rounded-xl bg-canvas p-3 text-[11.5px] leading-5 text-slate-500">
            Viewings are free. Never pay a viewing fee to anyone.
          </div>

          <SubmitButton className="w-full" pendingLabel="Requesting…">
            <CalendarClock className="size-4" /> Request viewing
          </SubmitButton>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ReportDialog({
  propertyId,
  isAuthenticated,
  trigger,
}: {
  propertyId: string;
  isAuthenticated: boolean;
  trigger?: React.ReactNode;
}) {
  const [state, formAction] = useActionState(reportPropertyAction, idleState);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (state.status === "success") {
      toast.success(state.message ?? "Report submitted");
      const timer = setTimeout(() => setOpen(false), 2200);
      return () => clearTimeout(timer);
    }
  }, [state]);

  if (!isAuthenticated) {
    return (
      <Button asChild variant="ghost" size="sm" className="text-slate-500">
        <Link href={`/login?next=/properties/${propertyId}`}>
          <Flag className="size-3.5" /> Report listing
        </Link>
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="ghost" size="sm" className="text-slate-500">
            <Flag className="size-3.5" /> Report listing
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report this listing</DialogTitle>
          <DialogDescription>
            Tell us what looks wrong. Reports are confidential and reviewed by our moderation
            team.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="propertyId" value={propertyId} />
          <FormAlert state={state} />

          <div>
            <Label htmlFor="report-reason">Reason</Label>
            <Select
              id="report-reason"
              name="reason"
              required
              className="mt-1.5"
              placeholder="Select a reason"
              defaultValue=""
              options={REPORT_REASONS.map((reason) => ({ value: reason, label: reason }))}
            />
            <FieldError message={state.fieldErrors?.reason} />
          </div>

          <div>
            <Label htmlFor="report-details">More details (optional)</Label>
            <Textarea
              id="report-details"
              name="details"
              rows={4}
              className="mt-1.5"
              placeholder="What did you notice? Include anything that would help us investigate."
            />
          </div>

          <SubmitButton className="w-full" variant="destructive" pendingLabel="Submitting…">
            Submit report
          </SubmitButton>
        </form>
      </DialogContent>
    </Dialog>
  );
}
