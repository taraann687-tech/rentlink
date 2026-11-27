-- RentLink v1.2 — one-shot migration for Supabase SQL Editor
-- Safe to run multiple times. Covers:
--   1. Tenant reviews table (v1.1)
--   2. Review replies (v1.2)
--   3. Referral program (v1.2)

-- 1. Reviews ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS "Review" (
    "id" TEXT NOT NULL,
    "landlordId" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "title" TEXT,
    "body" TEXT NOT NULL,
    "reply" TEXT,
    "repliedAt" TIMESTAMP(3),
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

-- 2. Review replies (columns are created above for new tables; ensure they
--    exist for a Review table created by the earlier v1.1 script)
ALTER TABLE "Review" ADD COLUMN IF NOT EXISTS "reply" TEXT;
ALTER TABLE "Review" ADD COLUMN IF NOT EXISTS "repliedAt" TIMESTAMP(3);

-- 3. Referral program -------------------------------------------------------
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "referralCode" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "referredById" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "User_referralCode_key" ON "User"("referralCode");

ALTER TABLE "User" DROP CONSTRAINT IF EXISTS "User_referredById_fkey";
ALTER TABLE "User" ADD CONSTRAINT "User_referredById_fkey" FOREIGN KEY ("referredById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Backfill a unique referral code for every existing account
UPDATE "User"
SET "referralCode" = 'RL' || UPPER(SUBSTRING(MD5("id" || RANDOM()::text), 1, 7))
WHERE "referralCode" IS NULL;

-- Grants
GRANT ALL ON "Review" TO anon, authenticated, service_role;
