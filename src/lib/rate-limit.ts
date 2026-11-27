import "server-only";

import { headers } from "next/headers";

/**
 * Lightweight fixed-window rate limiter.
 *
 * The default store is in-process memory, which is fine for a single-node
 * deployment or local development. For multi-region/serverless production,
 * swap `store` for Redis/Upstash — the public API stays the same. See README.
 */
type Bucket = { count: number; resetAt: number };

const store = new Map<string, Bucket>();

// Periodically evict expired buckets so the map cannot grow unbounded.
let lastSweep = Date.now();
function sweep(now: number) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, bucket] of store) {
    if (bucket.resetAt <= now) store.delete(key);
  }
}

export async function clientIp(): Promise<string> {
  try {
    const h = await headers();
    return (
      h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      h.get("x-real-ip") ||
      "unknown"
    );
  } catch {
    return "unknown";
  }
}

export type RateLimitResult = {
  success: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  sweep(now);

  const bucket = store.get(key);
  if (!bucket || bucket.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  bucket.count += 1;
  if (bucket.count > limit) {
    return {
      success: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000),
    };
  }
  return { success: true, remaining: limit - bucket.count, retryAfterSeconds: 0 };
}

/** Convenience wrapper that scopes a limit to the caller's IP. */
export async function rateLimitByIp(
  action: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const ip = await clientIp();
  return rateLimit(`${action}:${ip}`, limit, windowMs);
}

export function clearRateLimit(key: string) {
  store.delete(key);
}
