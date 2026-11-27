"use client";

import { useActionState } from "react";
import { Download, FileUp, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/form-parts";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { importListingsAction } from "@/server/actions/import";
import { idleState } from "@/lib/action-state";

export function ImportListings() {
  const [state, formAction, pending] = useActionState(importListingsAction, idleState);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <FileUp className="size-3.5" /> Import CSV
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Bulk-import listings</DialogTitle>
          <DialogDescription>
            Upload a CSV with up to 100 listings. Imported listings are created as{" "}
            <strong>pending review</strong> and use a placeholder photo until you edit them.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          <FormAlert state={state} />

          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-canvas px-4 py-8 text-center transition hover:border-brand/40 hover:bg-brand-50/40">
            <Upload className="size-6 text-brand" />
            <span className="text-[13px] font-semibold text-ink">Choose a .csv file</span>
            <span className="text-[11px] text-slate-400">title, rent, propertyType, town, estate, bedrooms, bathrooms, description, amenities, water, electricity, parking, contactName, contactPhone</span>
            <input type="file" name="file" accept=".csv,text/csv" className="hidden" required />
          </label>

          <a
            href="/api/listings/template"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand hover:underline"
          >
            <Download className="size-3.5" /> Download CSV template (with example row)
          </a>

          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" /> : <FileUp className="size-4" />}
            Import listings
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
