import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

/**
 * GET /api/account/export — "Download my data" (Kenya DPA / GDPR portability).
 * Returns a JSON file with everything we hold about the signed-in user.
 */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Please log in." }, { status: 401 });
  }

  const record = await prisma.user.findUnique({
    where: { id: user.id },
    include: {
      profile: true,
      landlordProfile: true,
      properties: {
        include: {
          images: { orderBy: { sortOrder: "asc" } },
          amenities: true,
        },
      },
      favorites: { include: { property: { select: { id: true, title: true, slug: true } } } },
      conversationsAsTenant: {
        include: {
          property: { select: { id: true, title: true } },
          messages: { orderBy: { createdAt: "asc" } },
        },
      },
      conversationsAsLandlord: {
        include: {
          property: { select: { id: true, title: true } },
          messages: { orderBy: { createdAt: "asc" } },
        },
      },
      messages: { orderBy: { createdAt: "asc" } },
      viewingsAsTenant: true,
      viewingsAsLandlord: true,
      reviewsGiven: true,
      reviewsReceived: true,
      reportsFiled: true,
      notifications: true,
      savedSearches: true,
      subscriptions: true,
      verificationRequests: true,
    },
  });

  if (!record) {
    return NextResponse.json({ message: "Account not found." }, { status: 404 });
  }

  // Never export the password hash (or OTP codes).
  const { passwordHash: _passwordHash, verificationRequests, ...account } = record;

  const payload = {
    exportFormat: "rentlink-account-export/v1",
    exportedAt: new Date().toISOString(),
    account: {
      ...account,
      passwordHash: undefined,
      verificationRequests: verificationRequests.map(({ documentUrl, ...rest }) => ({
        ...rest,
        documentUrl: documentUrl ? "(stored privately — contact support to retrieve)" : null,
      })),
    },
    notes: [
      "Passwords are stored as one-way hashes and are never included.",
      "Verification documents are stored in a private bucket and are not included for security.",
      "Message bodies include those you sent and received.",
    ],
  };

  const filename = `rentlink-data-${user.id.slice(0, 8)}-${new Date().toISOString().slice(0, 10)}.json`;

  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
