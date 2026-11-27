"use client";

import * as React from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import type { MapPin } from "@/lib/queries";
import { formatKes } from "@/lib/utils";
import { propertyTypeLabel } from "@/lib/constants";

const TILE_URL =
  process.env.NEXT_PUBLIC_MAP_TILE_URL ?? "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

function makeIcon(featured: boolean, rent: number) {
  const label = rent >= 1000 ? `${Math.round(rent / 1000)}K` : String(rent);
  return L.divIcon({
    className: "",
    html: `<div class="rl-map-marker${featured ? " is-featured" : ""}"><span>${label}</span></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -30],
  });
}

function FitBounds({ pins }: { pins: MapPin[] }) {
  const map = useMap();
  React.useEffect(() => {
    if (pins.length === 0) return;
    if (pins.length === 1) {
      map.setView([pins[0].lat, pins[0].lng], 14);
      return;
    }
    const bounds = L.latLngBounds(pins.map((pin) => [pin.lat, pin.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }, [map, pins]);
  return null;
}

export default function MapInner({
  pins,
  height,
  autoFit,
}: {
  pins: MapPin[];
  height: string;
  autoFit: boolean;
}) {
  const centre: [number, number] =
    pins.length > 0 ? [pins[0].lat, pins[0].lng] : [-1.2864, 36.8172];

  return (
    <div style={{ height }} className="relative w-full">
      <MapContainer
        center={centre}
        zoom={pins.length > 0 ? 12 : 10}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url={TILE_URL}
        />
        {autoFit && <FitBounds pins={pins} />}
        {pins.map((pin) => (
          <Marker key={pin.id} position={[pin.lat, pin.lng]} icon={makeIcon(pin.featured, pin.rent)}>
            <Popup>
              <div className="w-[190px]">
                {pin.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={pin.image}
                    alt={pin.title}
                    className="mb-2 h-[86px] w-full rounded-md object-cover"
                    loading="lazy"
                  />
                ) : null}
                <p className="text-[13px] font-bold text-[#17243A]">{formatKes(pin.rent)}/mo</p>
                <p className="mt-0.5 line-clamp-2 text-[12px] font-medium text-[#17243A]">
                  {pin.title}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {pin.estate ? `${pin.estate}, ` : ""}
                  {pin.town} · {propertyTypeLabel(pin.propertyType)}
                </p>
                <a
                  href={`/properties/${pin.id}`}
                  className="mt-2 inline-block rounded-md bg-[#145C50] px-2.5 py-1 text-[11px] font-semibold text-white"
                >
                  View property →
                </a>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {pins.length === 0 && (
        <div className="pointer-events-none absolute inset-x-4 bottom-4 z-[400] rounded-xl bg-white/95 px-4 py-3 text-center text-[12.5px] font-medium text-slate-600 shadow-card">
          No properties have a map location for these filters yet.
        </div>
      )}
    </div>
  );
}
