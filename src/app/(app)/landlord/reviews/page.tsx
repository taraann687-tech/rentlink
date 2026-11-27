import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquare, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatDateTime } from "@/lib/utils";
import { replyToReviewAction } from "@/server/actions/reviews";

export const metadata: Metadata = { title: "Reviews" };

export default async function LandlordReviewsPage() {
  const user = await requireRole("LANDLORD", "ADMIN");

  const reviews = await prisma.review.findMany({
    where: { landlordId: user.id },
    include: { reviewer: { select: { name: true, avatarUrl: true } } },
    orderBy: { createdAt: "desc" },
  });

  const average = reviews.length
    ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10
    : null;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Reputation"
        title="Reviews"
        description="What tenants say after corresponding with you. Replying builds trust — your response shows on your public profile."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href={`/landlords/${user.id}`}>View public profile</Link>
          </Button>
        }
      />

      {average !== null && (
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-white px-5 py-4 shadow-card">
          <span className="flex items-center gap-1 font-display text-2xl font-extrabold text-ink">
            <Star className="size-5 fill-gold-500 text-gold-500" /> {average.toFixed(1)}
          </span>
          <span className="text-[13px] text-slate-500">
            from {reviews.length} review{reviews.length === 1 ? "" : "s"}
          </span>
        </div>
      )}

      {reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews yet"
          description="Tenants can review you after they message you about a listing."
          className="mt-4"
        />
      ) : (
        <ul className="space-y-3">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-2xl border border-line bg-white p-4 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <Star
                      key={value}
                      className={value <= review.rating ? "size-3.5 fill-gold-500 text-gold-500" : "size-3.5 text-slate-200"}
                    />
                  ))}
                  <span className="ml-2 text-[12.5px] font-semibold text-ink">{review.reviewer.name}</span>
                </div>
                <span className="text-[11px] text-slate-400">{formatDateTime(review.createdAt)}</span>
              </div>
              {review.title && <p className="mt-2 text-[13.5px] font-bold text-ink">{review.title}</p>}
              <p className="mt-1 text-[13px] leading-6 text-slate-600">{review.body}</p>

              {review.reply ? (
                <div className="mt-3 rounded-xl border-l-2 border-brand bg-brand-50/60 p-3">
                  <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-brand-700">
                    <MessageSquare className="size-3" /> Your reply · {formatDateTime(review.repliedAt)}
                  </p>
                  <p className="mt-1 text-[12.5px] leading-5 text-slate-700">{review.reply}</p>
                </div>
              ) : (
                <form action={replyToReviewAction} className="mt-3 flex gap-2">
                  <input type="hidden" name="reviewId" value={review.id} />
                  <Input
                    name="reply"
                    placeholder="Reply publicly (e.g. thank them, or clarify what happened)…"
                    className="h-9 flex-1 text-[12.5px]"
                    maxLength={600}
                    required
                  />
                  <Button type="submit" size="sm">
                    Reply
                  </Button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
