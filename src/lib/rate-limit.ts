import "server-only";

import { headers } from "next/headers";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

/**
 * Lightweight rate limiting.
 *
 * Default store: in-process memory — fine for local development and single-node
 * deployments. When the two UPSTASH_* variables are set, IP-scoped limits
 * (login, registration, property creation, …) transparently use Upstash Redis
 * via the official REST client, so limits hold across serverless instances.
 *
 *   UPSTASH_REDIS_REST_URL=https://<name>.upstash.io
 *   UPSTASH_REDIS_REST_TOKEN=<token>
 */

type Bucket = { count: number; resetAt: number };

const memory = new Map<string, Bucket>();

let lastSweep = Date.now();
function sweep(now: number) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, bucket] of memory) {
    if (bucket.resetAt <= now) memory.delete(key);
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

function upstashLimiter() {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) return null;
  const redis = Redis.fromEnv();
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "10 s"), // replaced per-call below
    prefix: "rlk",
  });
}

// Cache the per-instance limiter factory; each call builds one with its own window.
let redis: Redis | null = null;
function redisClient(): Redis | null {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) return null;
  redis ??= Redis.fromEnv();
  return redis;
}

async function rateLimitAsync(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
  const client = redisClient();
  if (client) {
    try {
      const limiter = new Ratelimit({
        redis: client,
        limiter: Ratelimit.slidingWindow(limit, `${Math.max(1, Math.round(windowMs / 1000))} s`),
        prefix: "rlk",
      });
      const { success, limit: remainingLimit, reset } = await limiter.limit(key);
      return {
        success,
        remaining: Math.max(0, remainingLimit - (success ? 1 : 0)),
        retryAfterSeconds: Math.max(0, Math.ceil((reset - Date.now()) / 1000)),
      };
    } catch (error) {
      // Fail-open if the Redis edge is unreachable; never block the product.
      console.error("upstash rate limit failed", error);
    }
  }

  // In-memory fallback.
  const now = Date.now();
  sweep(now);
  const bucket = memory.get(key);
  if (!bucket || bucket.resetAt <= now) {
    memory.set(key, { count: 1, resetAt: now + windowMs });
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

/** Synchronous in-memory limiter, kept for user-scoped throttles (messages, viewings). */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  sweep(now);
  const bucket = memory.get(key);
  if (!bucket || bucket.resetAt <= now) {
    memory.set(key, { count: 1, resetAt: now + windowMs });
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

/** IP-scoped limiter; uses Upstash in production when configured. */
export async function rateLimitByIp(action: string, limit: number, windowMs: number): Promise<RateLimitResult> {
  const ip = await clientIp();
  return rateLimitAsync(`${action}:${ip}`, limit, windowMs);
}

export function clearRateLimit(key: string) {
  memory.delete(key);
}

// Silence unused-variable warning if only the memory limiter path is exercised.
void upstashLimiter;
