// Quick DB census — usage: npm tsx scripts/db-stats.mjs
import { PrismaClient } from "@prisma/client";
const p = new PrismaClient();
const [users, properties, images, conversations, messages, viewings, reports, categories, subscriptions, notifications, verifications] =
  await Promise.all([
    p.user.count(), p.property.count(), p.propertyImage.count(), p.conversation.count(),
    p.message.count(), p.viewing.count(), p.report.count(), p.category.count(),
    p.subscription.count(), p.notification.count(), p.verificationRequest.count(),
  ]);
const byRole = await p.user.groupBy({ by: ["role"], _count: { role: true } });
const byListing = await p.property.groupBy({ by: ["listingStatus", "status"], _count: { _all: true } });
console.log(JSON.stringify({ users, byRole, properties, byListing, images, conversations, messages, viewings, reports, categories, subscriptions, notifications, verifications }, null, 2));
await p.$disconnect();
