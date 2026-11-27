/**
 * CSV template for bulk listing imports — GET /api/listings/template
 */
import { NextResponse } from "next/server";
import { toCsv } from "@/lib/csv";

const HEADERS = [
  "title",
  "rent",
  "propertyType",
  "town",
  "estate",
  "bedrooms",
  "bathrooms",
  "description",
  "amenities",
  "water",
  "electricity",
  "parking",
  "contactName",
  "contactPhone",
];

const SAMPLE = [
  "Modern 1-bedroom in Kahawa Sukari, gated",
  "18000",
  "ONE_BEDROOM",
  "Kahawa Sukari",
  "Kahawa Sukari",
  "1",
  "1",
  "A newly painted one-bedroom with a kitchenette, borehole water and 24-hour security. Five minutes from Kahawa Sukari Stage.",
  "Borehole water;Wardrobe;Balcony",
  "Available",
  "Available",
  "Street parking",
  "Grace Wanjiru",
  "+254712345678",
];

export async function GET() {
  const csv = toCsv([HEADERS, SAMPLE]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="rentlink-import-template.csv"',
    },
  });
}
