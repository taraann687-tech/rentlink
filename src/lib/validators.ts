import { z } from "zod";
import {
  AMENITIES,
  PARKING_OPTIONS,
  PROPERTY_TYPE_VALUES,
  TOWN_NAMES,
  WATER_OPTIONS,
} from "@/lib/constants";

const kenyanPhone = z
  .string()
  .trim()
  .regex(/^(\+?254|0)[17]\d{8}$/, "Enter a valid Kenyan phone number, e.g. 0712 345 678");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be 72 characters or fewer")
  .regex(/[A-Za-z]/, "Password must include a letter")
  .regex(/[0-9]/, "Password must include a number");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(160),
  phone: kenyanPhone,
  password: passwordSchema,
  role: z.enum(["TENANT", "LANDLORD"]),
  ref: z.string().trim().max(20).optional().or(z.literal("")),
  acceptTerms: z
    .boolean()
    .refine((value) => value === true, "You must accept the terms to continue"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
  next: z.string().optional(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: kenyanPhone.optional().or(z.literal("")),
  bio: z.string().trim().max(600).optional().or(z.literal("")),
  preferredTowns: z.array(z.string()).max(10).optional(),
});

export const landlordProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: kenyanPhone,
  businessName: z.string().trim().max(120).optional().or(z.literal("")),
  whatsapp: kenyanPhone.optional().or(z.literal("")),
  bio: z.string().trim().max(1000).optional().or(z.literal("")),
  idDocumentUrl: z.string().trim().max(500).optional().or(z.literal("")),
});

export const propertySchema = z.object({
  title: z.string().trim().min(8, "Give the listing a descriptive title").max(120),
  description: z
    .string()
    .trim()
    .min(40, "Describe the property in at least 40 characters")
    .max(5000),
  rent: z.coerce
    .number()
    .int("Rent must be a whole number")
    .min(1000, "Rent looks too low")
    .max(2_000_000, "Rent looks too high"),
  depositMonths: z.coerce.number().int().min(0).max(12).default(1),
  propertyType: z.enum(PROPERTY_TYPE_VALUES as [string, ...string[]]),
  bedrooms: z.coerce.number().int().min(0).max(20),
  bathrooms: z.coerce.number().int().min(0).max(20),
  town: z.string().trim().min(2, "Select or enter a town").max(80),
  estate: z.string().trim().max(120).optional().or(z.literal("")),
  address: z.string().trim().max(200).optional().or(z.literal("")),
  latitude: z.coerce.number().min(-5).max(5).optional(),
  longitude: z.coerce.number().min(33).max(42).optional(),
  showExactLocation: z.boolean().default(false),
  water: z.enum(WATER_OPTIONS as unknown as [string, ...string[]]).default("Available"),
  electricity: z.string().trim().max(60).default("Available"),
  parking: z.enum(PARKING_OPTIONS as unknown as [string, ...string[]]).default("Not available"),
  security: z.string().trim().max(300).optional().or(z.literal("")),
  contactName: z.string().trim().min(2, "Enter a contact name").max(80),
  contactPhone: kenyanPhone,
  amenities: z
    .array(z.string())
    .max(30)
    .default([])
    .transform((values) => values.filter((v) => v.length <= 60)),
  availableFrom: z.string().optional().or(z.literal("")),
  status: z
    .enum(["AVAILABLE", "VIEWING_SCHEDULED", "RESERVED", "RENTED", "UNAVAILABLE"])
    .default("AVAILABLE"),
});

export type PropertyInput = z.infer<typeof propertySchema>;

export const searchSchema = z.object({
  q: z.string().trim().max(120).optional(),
  town: z.string().trim().max(80).optional(),
  estate: z.string().trim().max(120).optional(),
  type: z.string().trim().max(40).optional(),
  minRent: z.coerce.number().int().min(0).optional(),
  maxRent: z.coerce.number().int().min(0).optional(),
  bedrooms: z.coerce.number().int().min(0).max(20).optional(),
  amenities: z.array(z.string()).optional(),
  verified: z.enum(["1", "true"]).optional(),
  sort: z.enum(["relevant", "newest", "price_asc", "price_desc"]).default("relevant"),
  page: z.coerce.number().int().min(1).max(500).default(1),
  view: z.enum(["grid", "list", "map"]).default("grid"),
});

export const messageSchema = z.object({
  propertyId: z.string().min(1),
  body: z.string().trim().min(1, "Write a message").max(2000),
});

export const replySchema = z.object({
  conversationId: z.string().min(1),
  body: z.string().trim().min(1, "Write a message").max(2000),
});

export const viewingSchema = z.object({
  propertyId: z.string().min(1),
  requestedDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a viewing date")
    .refine((value) => {
      const date = new Date(`${value}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return date.getTime() >= today.getTime();
    }, "The viewing date cannot be in the past"),
  timeSlot: z.string().min(3, "Choose a time slot").max(60),
  message: z.string().trim().max(600).optional().or(z.literal("")),
});

export const reportSchema = z.object({
  propertyId: z.string().min(1),
  reason: z.string().trim().min(3).max(120),
  details: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  subject: z.string().trim().min(3, "Add a subject").max(120),
  message: z.string().trim().min(10, "Add a little more detail").max(2000),
});

export const adminUserActionSchema = z.object({
  userId: z.string().min(1),
  action: z.enum(["suspend", "activate", "verify_landlord", "unverify_landlord", "make_admin"]),
});

export const adminListingActionSchema = z.object({
  propertyId: z.string().min(1),
  action: z.enum(["approve", "reject", "remove", "feature", "unfeature"]),
  reason: z.string().trim().max(300).optional().or(z.literal("")),
});

export const adminReportActionSchema = z.object({
  reportId: z.string().min(1),
  action: z.enum(["reviewing", "resolve", "dismiss"]),
  note: z.string().trim().max(500).optional().or(z.literal("")),
});

/** Parse a server-action FormData value into a string, or undefined. */
export function formString(form: FormData, key: string): string | undefined {
  const value = form.get(key);
  return typeof value === "string" ? value : undefined;
}

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

export const AmenityList = AMENITIES;
export const TownList = TOWN_NAMES;
