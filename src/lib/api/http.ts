import { createRateLimiter, type RateLimitResult } from "./rate-limit";

export const API_VERSION = "v1";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export function ok<T>(data: T, meta: Record<string, unknown> = {}, init?: ResponseInit) {
  return Response.json(
    { data, meta: { version: API_VERSION, ...meta } },
    { ...init, headers: { ...CORS_HEADERS, ...init?.headers } },
  );
}

export function fail(status: number, code: string, message: string, headers?: HeadersInit) {
  return Response.json(
    { error: { code, message } },
    { status, headers: { ...CORS_HEADERS, ...headers } },
  );
}

export function preflight() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

const limiter = createRateLimiter({ limit: 60, windowMs: 60_000 });

export function clientKey(request: Request) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "anonymous"
  );
}

function rateHeaders(r: RateLimitResult): Record<string, string> {
  return {
    "X-RateLimit-Limit": String(r.limit),
    "X-RateLimit-Remaining": String(r.remaining),
    "X-RateLimit-Reset": String(Math.ceil(r.resetAt / 1000)),
  };
}

type Handler<C> = (request: Request, ctx: C) => Promise<Response> | Response;

/** Wraps a route handler with rate limiting, error envelopes and rate headers. */
export function withApi<C>(handler: Handler<C>, check = limiter): Handler<C> {
  return async (request, ctx) => {
    const rl = check(clientKey(request));
    const headers = rateHeaders(rl);
    if (!rl.allowed) {
      return fail(429, "rate_limited", "Too many requests. Try again shortly.", {
        ...headers,
        "Retry-After": String(Math.max(1, Math.ceil((rl.resetAt - Date.now()) / 1000))),
      });
    }
    let res: Response;
    try {
      res = await handler(request, ctx);
    } catch (err) {
      if (err instanceof ApiError) {
        res = fail(err.status, err.code, err.message);
      } else {
        console.error(err);
        res = fail(500, "internal_error", "Something went wrong.");
      }
    }
    for (const [k, v] of Object.entries(headers)) res.headers.set(k, v);
    return res;
  };
}
