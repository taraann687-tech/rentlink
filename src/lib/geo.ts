import "server-only";

/**
 * Privacy helper for map coordinates.
 *
 * Landlords may store exact coordinates, but unless they explicitly opt in to
 * sharing them we publish a deterministically offset point within ~350m. The
 * offset is stable per property so the marker does not jump between renders.
 */
export function publicCoords(input: {
  id: string;
  latitude: number | null;
  longitude: number | null;
  showExactLocation: boolean;
}): { lat: number; lng: number } | null {
  if (input.latitude == null || input.longitude == null) return null;
  if (input.showExactLocation) return { lat: input.latitude, lng: input.longitude };

  const seed = input.id
    .split("")
    .reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) % 1_000_003, 7);

  // ~0.003 degrees is roughly 330m.
  const latOffset = ((seed % 200) - 100) / 100 * 0.003;
  const lngOffset = (((seed >> 3) % 200) - 100) / 100 * 0.003;

  return {
    lat: Number((input.latitude + latOffset).toFixed(5)),
    lng: Number((input.longitude + lngOffset).toFixed(5)),
  };
}
