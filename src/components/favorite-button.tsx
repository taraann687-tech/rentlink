"use client";

import * as React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { toggleFavoriteAction } from "@/server/actions/favorites";

export function FavoriteButton({
  propertyId,
  initialFavorited,
  isAuthenticated,
  variant = "floating",
  className,
}: {
  propertyId: string;
  initialFavorited: boolean;
  isAuthenticated: boolean;
  variant?: "floating" | "inline";
  className?: string;
}) {
  const [favorited, setFavorited] = React.useState(initialFavorited);
  const [pending, startTransition] = React.useTransition();

  if (!isAuthenticated) {
    if (variant === "inline") {
      return (
        <Link
          href={`/login?next=/properties/${propertyId}`}
          className={cn(
            "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink transition hover:border-brand/40 hover:bg-brand-50",
            className,
          )}
        >
          <Heart className="size-4" /> Save
        </Link>
      );
    }
    return (
      <Link
        href={`/login?next=/properties/${propertyId}`}
        aria-label="Log in to save this property"
        className={cn(
          "absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-white/95 text-slate-600 shadow-sm backdrop-blur transition hover:scale-105 hover:text-red-500",
          className,
        )}
      >
        <Heart className="size-4" />
      </Link>
    );
  }

  function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    startTransition(async () => {
      const result = await toggleFavoriteAction(propertyId);
      if (result.ok) {
        setFavorited(result.favorited);
        toast.success(result.favorited ? "Saved to your favourites" : "Removed from favourites");
      } else {
        toast.error(result.message ?? "Could not update favourites");
      }
    });
  }

  if (variant === "inline") {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        aria-pressed={favorited}
        className={cn(
          "inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition",
          favorited
            ? "border-red-200 bg-red-50 text-red-600"
            : "border-line bg-white text-ink hover:border-brand/40 hover:bg-brand-50",
          pending && "opacity-60",
          className,
        )}
      >
        <Heart className={cn("size-4", favorited && "fill-current")} />
        {favorited ? "Saved" : "Save"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-label={favorited ? "Remove from favourites" : "Save to favourites"}
      aria-pressed={favorited}
      className={cn(
        "absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-white/95 shadow-sm backdrop-blur transition hover:scale-105",
        favorited ? "text-red-500" : "text-slate-500 hover:text-red-500",
        pending && "opacity-60",
        className,
      )}
    >
      <Heart className={cn("size-4", favorited && "fill-current")} />
    </button>
  );
}
