"use client";

import dynamic from "next/dynamic";
import { MapSkeleton } from "@/components/map/map-skeleton";
import type { MapPin } from "@/lib/queries";

const MapInner = dynamic(() => import("@/components/map/map-inner"), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

export function PropertyMap({
  pins,
  height = "560px",
  autoFit = true,
}: {
  pins: MapPin[];
  height?: string;
  autoFit?: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
      <MapInner pins={pins} height={height} autoFit={autoFit} />
    </div>
  );
}
