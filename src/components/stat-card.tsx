import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = "brand",
  className,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  hint?: string;
  tone?: "brand" | "gold" | "slate" | "red" | "blue";
  className?: string;
}) {
  const tones = {
    brand: "bg-brand-50 text-brand",
    gold: "bg-gold-50 text-gold-600",
    slate: "bg-slate-100 text-slate-500",
    red: "bg-red-50 text-red-600",
    blue: "bg-blue-50 text-blue-600",
  } as const;

  return (
    <div className={cn("rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[12px] font-medium uppercase tracking-wide text-slate-400">
            {label}
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold text-ink">{value}</p>
          {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
        </div>
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", tones[tone])}>
          <Icon className="size-5" />
        </span>
      </div>
    </div>
  );
}
