import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  variant = "default",
  href = "/",
}: {
  className?: string;
  variant?: "default" | "light";
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="RentLink Kenya home"
    >
      <span
        className={cn(
          "relative grid size-10 place-items-center rounded-xl transition-transform duration-300 group-hover:-rotate-3",
          variant === "light" ? "bg-white/12 ring-1 ring-white/20" : "bg-brand shadow-sm",
        )}
      >
        <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden>
          <path
            d="M4 10.6 12 4l8 6.6V19a1.4 1.4 0 0 1-1.4 1.4h-4.1v-5.1H9.5v5.1H5.4A1.4 1.4 0 0 1 4 19v-8.4Z"
            fill={variant === "light" ? "#F3B84B" : "#FFFFFF"}
          />
          <path
            d="M9.5 15.3v5.1"
            stroke={variant === "light" ? "#103F38" : "#145C50"}
            strokeWidth="1.4"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[19px] font-extrabold tracking-[-0.03em]",
            variant === "light" ? "text-white" : "text-ink",
          )}
        >
          RentLink
          <span className={variant === "light" ? "text-gold" : "text-brand"}>.</span>
        </span>
        <span
          className={cn(
            "mt-1 text-[9px] font-semibold uppercase tracking-[0.32em]",
            variant === "light" ? "text-white/60" : "text-slate-400",
          )}
        >
          Kenya
        </span>
      </span>
    </Link>
  );
}
