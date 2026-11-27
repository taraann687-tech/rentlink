import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const kind = process.argv[2] ?? "approved";

const where =
  kind === "pending"
    ? { listingStatus: "PENDING" }
    : kind === "rejected"
      ? { listingStatus: "REJECTED" }
      : { listingStatus: "APPROVED" };

const property = await prisma.property.findFirst({
  where,
  select: { id: true, slug: true, title: true },
  orderBy: { createdAt: "asc" },
});

console.log(property?.id ?? "");
await prisma.$disconnect();
