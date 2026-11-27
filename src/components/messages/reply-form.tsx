"use client";

import * as React from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Send } from "lucide-react";
import { Textarea } from "@/components/ui/input";
import { replyAction } from "@/server/actions/messages";
import { idleState } from "@/lib/action-state";

function SendButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand text-white transition hover:bg-brand-700 disabled:opacity-60"
      aria-label="Send message"
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
    </button>
  );
}

export function ReplyForm({ conversationId }: { conversationId: string }) {
  const [state, formAction] = useActionState(replyAction, idleState);
  const formRef = React.useRef<HTMLFormElement>(null);

  React.useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="border-t border-line bg-white p-3 sm:p-4">
      <input type="hidden" name="conversationId" value={conversationId} />
      <div className="flex items-end gap-2">
        <Textarea
          name="body"
          required
          rows={1}
          placeholder="Write a message…"
          aria-label="Message"
          className="min-h-[46px] max-h-36 flex-1 resize-none py-3"
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <SendButton />
      </div>
      {state.status === "error" && state.message ? (
        <p className="mt-1.5 text-[11.5px] font-medium text-red-600">{state.message}</p>
      ) : null}
      <p className="mt-1.5 text-[10.5px] text-slate-400">
        Press Enter to send · Shift + Enter for a new line. Never share M-Pesa PINs or pay before
        viewing.
      </p>
    </form>
  );
}
