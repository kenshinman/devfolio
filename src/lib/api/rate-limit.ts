export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number; // epoch ms
};

type Window = { count: number; resetAt: number };

/**
 * Fixed-window, in-memory rate limiter. Good enough for a single serverless
 * instance; swap the Map for Redis/Upstash to share limits across instances.
 */
export function createRateLimiter({
  limit,
  windowMs,
  now = () => Date.now(),
  maxKeys = 10_000,
}: {
  limit: number;
  windowMs: number;
  now?: () => number;
  maxKeys?: number;
}) {
  const windows = new Map<string, Window>();

  return function check(key: string): RateLimitResult {
    const t = now();
    let w = windows.get(key);
    if (!w || t >= w.resetAt) {
      if (windows.size >= maxKeys) {
        for (const [k, v] of windows) if (t >= v.resetAt) windows.delete(k);
        if (windows.size >= maxKeys) windows.clear();
      }
      w = { count: 0, resetAt: t + windowMs };
      windows.set(key, w);
    }
    w.count += 1;
    return {
      allowed: w.count <= limit,
      limit,
      remaining: Math.max(0, limit - w.count),
      resetAt: w.resetAt,
    };
  };
}
