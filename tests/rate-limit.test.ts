import { describe, expect, it } from "vitest";
import { createRateLimiter } from "@/lib/api/rate-limit";

describe("createRateLimiter", () => {
  it("allows up to the limit then blocks within a window", () => {
    const t = 0;
    const check = createRateLimiter({ limit: 2, windowMs: 1000, now: () => t });
    expect(check("a").allowed).toBe(true);
    expect(check("a")).toMatchObject({ allowed: true, remaining: 0 });
    expect(check("a").allowed).toBe(false);
    expect(check("b").allowed).toBe(true); // keys are independent
  });

  it("resets after the window", () => {
    let t = 0;
    const check = createRateLimiter({ limit: 1, windowMs: 1000, now: () => t });
    check("a");
    expect(check("a").allowed).toBe(false);
    t = 1000;
    expect(check("a").allowed).toBe(true);
  });

  it("evicts expired keys when full", () => {
    let t = 0;
    const check = createRateLimiter({ limit: 1, windowMs: 10, now: () => t, maxKeys: 2 });
    check("a");
    check("b");
    t = 20;
    expect(check("c").allowed).toBe(true);
  });
});
