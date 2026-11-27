-- Adds the tenant reviews table (RentLink v1.1)
-- Run in Supabase → SQL Editor → New query → paste → Run

CREATE TABLE IF NOT EXISTS "Review" (
    "id" TEXT NOT NULL,
    "landlordId" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "title" TEXT,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Review_landlordId_reviewerId_key" ON "Review"("landlordId", "reviewerId");
CREATE INDEX IF NOT EXISTS "Review_landlordId_createdAt_idx" ON "Review"("landlordId", "createdAt");
CREATE INDEX IF NOT EXISTS "Review_reviewerId_idx" ON "Review"("reviewerId");

ALTER TABLE "Review" DROP CONSTRAINT IF EXISTS "Review_landlordId_fkey";
ALTER TABLE "Review" ADD CONSTRAINT "Review_landlordId_fkey" FOREIGN KEY ("landlordId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Review" DROP CONSTRAINT IF EXISTS "Review_reviewerId_fkey";
ALTER TABLE "Review" ADD CONSTRAINT "Review_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

GRANT ALL ON "Review" TO anon, authenticated, service_role;
