// Seed Supabase from the local SQLite dev database over the REST API
// (PostgREST). Preserves all IDs so relationships survive. Idempotent —
// safe to re-run thanks to `Prefer: resolution=merge-duplicates`.
import { PrismaClient } from "@prisma/client";

const SUPABASE_URL = process.env.SUPABASE_URL ?? "https://zodwtbnqwveubusnwbpq.supabase.co";
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!KEY) {
  console.error("Set SUPABASE_SERVICE_ROLE_KEY (or sb_secret key).");
  process.exit(1);
}

const prisma = new PrismaClient();

async function insert(table, rows) {
  if (rows.length === 0) return 0;
  // PostgREST bulk insert; merge-duplicates keeps reruns safe.
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify(rows),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`INSERT ${table} failed (${res.status}): ${text.slice(0, 300)}`);
  }
  return rows.length;
}

const fmt = (row) =>
  Object.fromEntries(
    Object.entries(row).map(([k, v]) => {
      if (v === null || v === undefined) return [k, null];
      if (typeof v === "boolean" || typeof v === "number") return [k, v];
      if (v instanceof Date) return [k, v.toISOString()];
      if (typeof v === "bigint") return [k, Number(v)];
      return [k, String(v)];
    }),
  );

const stats = {};

// Dependency order matters for foreign keys.
const users = (await prisma.user.findMany({ orderBy: { createdAt: "asc" } })).map(fmt);
stats.Users = await insert("User", users);

const profiles = (await prisma.profile.findMany()).map(fmt);
stats.Profile = await insert("Profile", profiles);

const landlordProfiles = (await prisma.landlordProfile.findMany()).map(fmt);
stats.LandlordProfile = await insert("LandlordProfile", landlordProfiles);

const categories = (await prisma.category.findMany({ orderBy: { sortOrder: "asc" } })).map(fmt);
stats.Category = await insert("Category", categories);

const properties = (await prisma.property.findMany({ orderBy: { createdAt: "asc" } })).map(fmt);
stats.Property = await insert("Property", properties);

const images = (await prisma.propertyImage.findMany()).map(fmt);
stats.PropertyImage = await insert("PropertyImage", images);

const amenities = (await prisma.propertyAmenity.findMany()).map(fmt);
stats.PropertyAmenity = await insert("PropertyAmenity", amenities);

const favorites = (await prisma.favorite.findMany()).map(fmt);
stats.Favorite = await insert("Favorite", favorites);

const conversations = (await prisma.conversation.findMany()).map(fmt);
stats.Conversation = await insert("Conversation", conversations);

const messages = (await prisma.message.findMany({ orderBy: { createdAt: "asc" } })).map(fmt);
stats.Message = await insert("Message", messages);

const viewings = (await prisma.viewing.findMany()).map(fmt);
stats.Viewing = await insert("Viewing", viewings);

const reports = (await prisma.report.findMany()).map(fmt);
stats.Report = await insert("Report", reports);

const verifications = (await prisma.verificationRequest.findMany()).map(fmt);
stats.VerificationRequest = await insert("VerificationRequest", verifications);

const notifications = (await prisma.notification.findMany()).map(fmt);
stats.Notification = await insert("Notification", notifications);

const audits = (await prisma.auditLog.findMany()).map(fmt);
stats.AuditLog = await insert("AuditLog", audits);

const subscriptions = (await prisma.subscription.findMany()).map(fmt);
stats.Subscription = await insert("Subscription", subscriptions);

const contacts = (await prisma.contactMessage.findMany()).map(fmt);
stats.ContactMessage = await insert("ContactMessage", contacts);

const savedSearches = (await prisma.savedSearch.findMany()).map(fmt);
stats.SavedSearch = await insert("SavedSearch", savedSearches);

const viewDaily = (await prisma.propertyViewDaily.findMany()).map(fmt);
stats.PropertyViewDaily = await insert("PropertyViewDaily", viewDaily);

console.log(JSON.stringify(stats, null, 2));
await prisma.$disconnect();
