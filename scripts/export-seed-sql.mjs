// Export the seeded SQLite dev database as PostgreSQL INSERT statements
// (plus role grants), so the demo data can be loaded into Supabase via its
// SQL editor — no direct DB connectivity required.
import { PrismaClient } from "@prisma/client";
import { writeFileSync } from "fs";

const prisma = new PrismaClient();
const out = [];

out.push(`-- RentLink Kenya — grants + demo seed for Supabase (generated ${new Date().toISOString()})`);
out.push(`
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
`);

const esc = (v) => (v === null || v === undefined ? "NULL" : `'${String(v).replace(/'/g, "''")}'`);
const ins = (table, row) => {
  const keys = Object.keys(row);
  const values = keys.map((k) => esc(row[k]));
  out.push(`INSERT INTO "${table}" ("${keys.join('","')}") VALUES (${values.join(",")});`);
};
const bool = (v) => (v ? "true" : "false");
const date = (d) => (d ? d.toISOString() : null);
const fmt = (row) => Object.fromEntries(
  Object.entries(row).map(([k, v]) => {
    if (v === null || v === undefined) return [k, null];
    if (typeof v === "boolean") return [k, bool(v)];
    if (v instanceof Date) return [k, date(v)];
    if (typeof v === "bigint") return [k, Number(v)];
    return [k, v];
  }),
);

// Dependency order matters for foreign keys.
const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });
out.push(`\n-- Users (${users.length})`);
for (const u of users) out.push(`INSERT INTO "User" VALUES (${[esc(u.id), esc(u.email), esc(u.passwordHash), esc(u.name), esc(u.phone), esc(u.role), esc(u.status), esc(u.avatarUrl), esc(date(u.createdAt)), esc(date(u.updatedAt))].join(",")});`);

const profiles = await prisma.profile.findMany();
if (profiles.length) {
  out.push(`\n-- Tenant profiles (${profiles.length})`);
  for (const p of profiles) out.push(`INSERT INTO "Profile" VALUES (${[esc(p.id), esc(p.userId), esc(p.bio), esc(p.preferredTowns), esc(p.minBudget), esc(p.maxBudget), esc(date(p.moveInDate)), esc(date(p.createdAt)), esc(date(p.updatedAt))].join(",")});`);
}

const landlordProfiles = await prisma.landlordProfile.findMany();
if (landlordProfiles.length) {
  out.push(`\n-- Landlord profiles (${landlordProfiles.length})`);
  for (const p of landlordProfiles) out.push(`INSERT INTO "LandlordProfile" VALUES (${[esc(p.id), esc(p.userId), esc(p.businessName), esc(p.bio), esc(p.whatsapp), bool(p.verified), esc(date(p.verifiedAt)), esc(p.idDocumentUrl), esc(p.yearsExperience), esc(p.responseTime), esc(date(p.createdAt)), esc(date(p.updatedAt))].join(",")});`);
}

const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
out.push(`\n-- Categories (${categories.length})`);
for (const c of categories) out.push(`INSERT INTO "Category" VALUES (${[esc(c.id), esc(c.slug), esc(c.name), esc(c.description), bool(c.active), esc(c.sortOrder), esc(date(c.createdAt)), esc(date(c.updatedAt))].join(",")});`);

const properties = await prisma.property.findMany({ orderBy: { createdAt: "asc" } });
out.push(`\n-- Properties (${properties.length})`);
for (const p of properties) out.push(`INSERT INTO "Property" VALUES (${[esc(p.id), esc(p.landlordId), esc(p.title), esc(p.slug), esc(p.description), esc(p.rent), esc(p.depositMonths), esc(p.propertyType), esc(p.bedrooms), esc(p.bathrooms), esc(p.town), esc(p.estate), esc(p.address), esc(p.latitude), esc(p.longitude), bool(p.showExactLocation), esc(p.water), esc(p.electricity), esc(p.parking), esc(p.security), esc(p.contactName), esc(p.contactPhone), esc(p.status), esc(p.listingStatus), esc(p.rejectionReason), bool(p.featured), esc(date(p.featuredUntil)), esc(date(p.availableFrom)), esc(p.views), esc(date(p.createdAt)), esc(date(p.updatedAt)), esc(date(p.deletedAt))].join(",")});`);

const images = await prisma.propertyImage.findMany();
out.push(`\n-- Property images (${images.length})`);
for (const i of images) out.push(`INSERT INTO "PropertyImage" VALUES (${[esc(i.id), esc(i.propertyId), esc(i.url), esc(i.alt), esc(i.sortOrder), esc(date(i.createdAt))].join(",")});`);

const amenities = await prisma.propertyAmenity.findMany();
out.push(`\n-- Property amenities (${amenities.length})`);
for (const a of amenities) out.push(`INSERT INTO "PropertyAmenity" VALUES (${[esc(a.id), esc(a.propertyId), esc(a.name)].join(",")});`);

const favorites = await prisma.favorite.findMany();
if (favorites.length) {
  out.push(`\n-- Favorites (${favorites.length})`);
  for (const f of favorites) out.push(`INSERT INTO "Favorite" VALUES (${[esc(f.id), esc(f.userId), esc(f.propertyId), esc(date(f.createdAt))].join(",")});`);
}

const conversations = await prisma.conversation.findMany();
out.push(`\n-- Conversations (${conversations.length})`);
for (const c of conversations) out.push(`INSERT INTO "Conversation" VALUES (${[esc(c.id), esc(c.propertyId), esc(c.tenantId), esc(c.landlordId), esc(date(c.lastMessageAt)), esc(date(c.createdAt))].join(",")});`);

const messages = await prisma.message.findMany({ orderBy: { createdAt: "asc" } });
out.push(`\n-- Messages (${messages.length})`);
for (const m of messages) out.push(`INSERT INTO "Message" VALUES (${[esc(m.id), esc(m.conversationId), esc(m.senderId), esc(m.body), esc(date(m.readAt)), esc(date(m.createdAt))].join(",")});`);

const viewings = await prisma.viewing.findMany();
out.push(`\n-- Viewings (${viewings.length})`);
for (const v of viewings) out.push(`INSERT INTO "Viewing" VALUES (${[esc(v.id), esc(v.propertyId), esc(v.tenantId), esc(v.landlordId), esc(date(v.requestedDate)), esc(v.timeSlot), esc(v.message), esc(v.status), esc(v.responseNote), esc(date(v.respondedAt)), esc(date(v.createdAt)), esc(date(v.updatedAt))].join(",")});`);

const reports = await prisma.report.findMany();
out.push(`\n-- Reports (${reports.length})`);
for (const r of reports) out.push(`INSERT INTO "Report" VALUES (${[esc(r.id), esc(r.propertyId), esc(r.reporterId), esc(r.reason), esc(r.details), esc(r.status), esc(r.resolutionNote), esc(r.resolvedById), esc(date(r.createdAt)), esc(date(r.updatedAt))].join(",")});`);

const verifications = await prisma.verificationRequest.findMany();
if (verifications.length) {
  out.push(`\n-- Verification requests (${verifications.length})`);
  for (const v of verifications) out.push(`INSERT INTO "VerificationRequest" VALUES (${[esc(v.id), esc(v.landlordId), esc(v.documentUrl), esc(v.note), esc(v.status), esc(v.reviewNote), esc(date(v.reviewedAt)), esc(date(v.createdAt))].join(",")});`);
}

const notifications = await prisma.notification.findMany();
if (notifications.length) {
  out.push(`\n-- Notifications (${notifications.length})`);
  for (const n of notifications) out.push(`INSERT INTO "Notification" VALUES (${[esc(n.id), esc(n.userId), esc(n.type), esc(n.title), esc(n.body), esc(n.link), esc(date(n.readAt)), esc(date(n.createdAt))].join(",")});`);
}

const audits = await prisma.auditLog.findMany();
if (audits.length) {
  out.push(`\n-- Audit logs (${audits.length})`);
  for (const a of audits) out.push(`INSERT INTO "AuditLog" VALUES (${[esc(a.id), esc(a.actorId), esc(a.action), esc(a.targetType), esc(a.targetId), esc(a.meta), esc(date(a.createdAt))].join(",")});`);
}

const subscriptions = await prisma.subscription.findMany();
if (subscriptions.length) {
  out.push(`\n-- Subscriptions (${subscriptions.length})`);
  for (const s of subscriptions) out.push(`INSERT INTO "Subscription" VALUES (${[esc(s.id), esc(s.userId), esc(s.plan), esc(s.status), esc(s.amount), esc(s.currency), esc(s.provider), esc(s.reference), esc(date(s.startsAt)), esc(date(s.endsAt)), esc(date(s.createdAt)), esc(s.checkoutRequestId)].join(",")});`);
}

const contacts = await prisma.contactMessage.findMany();
if (contacts.length) {
  out.push(`\n-- Contact messages (${contacts.length})`);
  for (const c of contacts) out.push(`INSERT INTO "ContactMessage" VALUES (${[esc(c.id), esc(c.name), esc(c.email), esc(c.phone), esc(c.topic), esc(c.body), esc(c.status), esc(c.replyTo), esc(c.ip), esc(date(c.createdAt)), esc(date(c.updatedAt))].join(",")});`);
}

const savedSearches = await prisma.savedSearch.findMany();
if (savedSearches.length) {
  out.push(`\n-- Saved searches (${savedSearches.length})`);
  for (const s of savedSearches) out.push(`INSERT INTO "SavedSearch" VALUES (${[esc(s.id), esc(s.userId), esc(s.name), esc(s.filters), esc(date(s.lastNotifiedAt)), esc(date(s.createdAt))].join(",")});`);
}

const viewDaily = await prisma.propertyViewDaily.findMany();
if (viewDaily.length) {
  out.push(`\n-- Daily view tallies (${viewDaily.length})`);
  for (const v of viewDaily) out.push(`INSERT INTO "PropertyViewDaily" VALUES (${[esc(v.id), esc(v.propertyId), esc(v.date), esc(v.count)].join(",")});`);
}

writeFileSync("prisma/supabase-seed.sql", out.join("\n"));
console.log(`supabase-seed.sql written (${out.length} statements, ${users.length} users, ${properties.length} properties)`);
await prisma.$disconnect();
