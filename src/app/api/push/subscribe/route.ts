import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const subscribeSchema = z.object({
  endpoint: z.string().url(),
  p256dh: z.string().min(10),
  auth: z.string().min(10),
});

/** POST /api/push/subscribe — register this browser's push subscription. */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ message: "Please log in." }, { status: 401 });

  const parsed = subscribeSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Invalid subscription." }, { status: 400 });

  // Replace any previous subscription from the same endpoint (browsers rotate keys).
  await prisma.pushSubscription.deleteMany({ where: { endpoint: parsed.data.endpoint } });

  await prisma.pushSubscription.create({
    data: { userId: user.id, ...parsed.data },
  });

  return NextResponse.json({ ok: true });
}

/** POST /api/push/unsubscribe — remove this subscription (or accept DELETE). */
export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ message: "Please log in." }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { endpoint?: string } | null;
  const endpoint = body?.endpoint;
  if (!endpoint) return NextResponse.json({ message: "Missing endpoint." }, { status: 400 });

  await prisma.pushSubscription.deleteMany({ where: { endpoint, userId: user.id } });
  return NextResponse.json({ ok: true });
}
