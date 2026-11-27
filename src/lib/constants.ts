export const PROPERTY_TYPES = [
  { value: "BEDSITTER", label: "Bedsitter" },
  { value: "STUDIO", label: "Studio" },
  { value: "ONE_BEDROOM", label: "1 Bedroom" },
  { value: "TWO_BEDROOM", label: "2 Bedrooms" },
  { value: "THREE_BEDROOM", label: "3 Bedrooms" },
  { value: "FOUR_BEDROOM", label: "4 Bedrooms" },
  { value: "FAMILY_HOUSE", label: "Family House" },
  { value: "COMMERCIAL", label: "Commercial Space" },
] as const;

export type PropertyType = (typeof PROPERTY_TYPES)[number]["value"];

export const PROPERTY_TYPE_VALUES = PROPERTY_TYPES.map((t) => t.value);

export function propertyTypeLabel(value: string): string {
  return PROPERTY_TYPES.find((t) => t.value === value)?.label ?? value;
}

export const AVAILABILITY_STATUSES = [
  { value: "AVAILABLE", label: "Available", tone: "green" },
  { value: "VIEWING_SCHEDULED", label: "Viewing scheduled", tone: "amber" },
  { value: "RESERVED", label: "Reserved", tone: "amber" },
  { value: "RENTED", label: "Rented", tone: "slate" },
  { value: "UNAVAILABLE", label: "Unavailable", tone: "slate" },
] as const;

export function availabilityLabel(value: string): string {
  return AVAILABILITY_STATUSES.find((s) => s.value === value)?.label ?? value;
}

export const LISTING_STATUSES = [
  { value: "PENDING", label: "Pending review", tone: "amber" },
  { value: "APPROVED", label: "Approved", tone: "green" },
  { value: "REJECTED", label: "Rejected", tone: "red" },
] as const;

export function listingStatusLabel(value: string): string {
  return LISTING_STATUSES.find((s) => s.value === value)?.label ?? value;
}

export const VIEWING_STATUSES = [
  { value: "PENDING", label: "Pending", tone: "amber" },
  { value: "ACCEPTED", label: "Accepted", tone: "green" },
  { value: "REJECTED", label: "Rejected", tone: "red" },
  { value: "COMPLETED", label: "Completed", tone: "slate" },
  { value: "CANCELLED", label: "Cancelled", tone: "slate" },
] as const;

export function viewingStatusLabel(value: string): string {
  return VIEWING_STATUSES.find((s) => s.value === value)?.label ?? value;
}

export const REPORT_STATUSES = [
  { value: "OPEN", label: "Open", tone: "amber" },
  { value: "REVIEWING", label: "Reviewing", tone: "blue" },
  { value: "RESOLVED", label: "Resolved", tone: "green" },
  { value: "DISMISSED", label: "Dismissed", tone: "slate" },
] as const;

export function reportStatusLabel(value: string): string {
  return REPORT_STATUSES.find((s) => s.value === value)?.label ?? value;
}

export const REPORT_REASONS = [
  "Property is not available",
  "Suspected scam or fraud",
  "Wrong or misleading information",
  "Duplicate listing",
  "Rent price is inaccurate",
  "Offensive content",
  "Other",
] as const;

export const AMENITIES = [
  "Borehole water",
  "Piped water",
  "Hot shower",
  "Prepaid electricity",
  "Solar backup",
  "Fibre internet",
  "Parking",
  "Secure compound",
  "CCTV",
  "Electric fence",
  "Borehole",
  "Balcony",
  "Kitchen cabinets",
  "Built-in wardrobes",
  "Tiled floors",
  "Furnished",
  "Servant quarters",
  "Garden",
  "Swimming pool",
  "Gym",
  "Lift",
  "Wheelchair accessible",
] as const;

export const WATER_OPTIONS = ["Available", "Scheduled", "Not available"] as const;
export const PARKING_OPTIONS = ["Available", "Not available", "Street parking"] as const;

/** Seed locations with approximate map centres, used for map search + filters. */
export const TOWNS = [
  { name: "Ruiru", lat: -1.1466, lng: 36.9645, popular: true },
  { name: "Juja", lat: -1.1018, lng: 37.0144, popular: true },
  { name: "Thika", lat: -1.0333, lng: 37.0693, popular: true },
  { name: "Kiambu", lat: -1.1714, lng: 36.8356, popular: true },
  { name: "Nairobi", lat: -1.2921, lng: 36.8219, popular: true },
  { name: "Kahawa Sukari", lat: -1.1844, lng: 36.9286, popular: true },
  { name: "Kasarani", lat: -1.2244, lng: 36.8968, popular: true },
  { name: "Roysambu", lat: -1.2195, lng: 36.8862, popular: true },
  { name: "Syokimau", lat: -1.3639, lng: 36.9439, popular: true },
  { name: "Kitengela", lat: -1.4783, lng: 36.9546, popular: true },
] as const;

export const TOWN_NAMES = TOWNS.map((t) => t.name);

export function townCentre(town: string) {
  const match = TOWNS.find((t) => t.name.toLowerCase() === town.toLowerCase());
  return match ? { lat: match.lat, lng: match.lng } : { lat: -1.2864, lng: 36.8172 };
}

export const VIEWING_TIME_SLOTS = [
  "8:00 AM – 10:00 AM",
  "10:00 AM – 12:00 PM",
  "12:00 PM – 2:00 PM",
  "2:00 PM – 4:00 PM",
  "4:00 PM – 6:00 PM",
] as const;

export const SORT_OPTIONS = [
  { value: "relevant", label: "Most relevant" },
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Lowest rent" },
  { value: "price_desc", label: "Highest rent" },
] as const;

export const REPORT_THRESHOLD_FOR_FLAG = 3;

export const SUBSCRIPTION_PLANS = [
  {
    id: "FEATURED_LISTING",
    name: "Featured listing",
    price: 1500,
    interval: "per listing / 30 days",
    description: "Pin a property to the top of search results and the homepage.",
  },
  {
    id: "PREMIUM_LANDLORD",
    name: "Premium landlord",
    price: 3500,
    interval: "per month",
    description: "Unlimited listings, priority support and performance insights.",
  },
  {
    id: "VERIFIED_BADGE",
    name: "Verified badge",
    price: 2500,
    interval: "per year",
    description: "Fast-tracked identity verification and a trust badge on every listing.",
  },
] as const;
