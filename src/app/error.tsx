"use client";

import { useEffect } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // In production this could be reported to an error tracker.
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-red-50 text-red-500">
        <TriangleAlert className="size-6" />
      </span>
      <h1 className="mt-5 font-display text-xl font-bold text-ink">Something went wrong</h1>
      <p className="mt-2 max-w-sm text-[13.5px] leading-6 text-slate-500">
        We hit an unexpected error while loading this page. Your data is safe — please try again.
      </p>
      {error.digest && (
        <p className="mt-1.5 text-[11px] text-slate-400">Error reference: {error.digest}</p>
      )}
      <Button onClick={reset} className="mt-6">
        <RefreshCw className="size-4" /> Try again
      </Button>
    </div>
  );
}
