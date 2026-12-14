import { describe, expect, it, vi } from "vitest";


import { GET as profile } from "@/app/api/v1/profile/route";
import { GET as project } from "@/app/api/v1/projects/[slug]/route";
import { GET as skills } from "@/app/api/v1/skills/route";
import { GET as openapi } from "@/app/api/v1/openapi.json/route";
import { withApi } from "@/lib/api/http";
import { createRateLimiter } from "@/lib/api/rate-limit";
import { summarize } from "@/lib/github";

const req = (path: string, ip = Math.random().toString()) =>
  new Request(`http://localhost${path}`, { headers: { "x-forwarded-for": ip } });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ctx = (params: Record<string, string> = {}) => ({ params: Promise.resolve(params) }) as any;

describe("API routes", () => {
  it("returns the envelope with rate headers and CORS", async () => {
    const res = await profile(req("/api/v1/profile"), ctx());
    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    expect(res.headers.get("x-ratelimit-limit")).toBe("60");
    const body = await res.json();
    expect(body.data.name).toBe("Kehinde Orilogbon");
    expect(body.meta.version).toBe("v1");
  });

  it("finds a project by slug and 404s unknown ones", async () => {
    const ok = await project(req("/api/v1/projects/flipgive"), ctx({ slug: "flipgive" }));
    expect((await ok.json()).data.name).toBe("FlipGive");
    const missing = await project(req("/api/v1/projects/nope"), ctx({ slug: "nope" }));
    expect(missing.status).toBe(404);
    expect((await missing.json()).error.code).toBe("not_found");
  });

  it("filters skills and validates the category", async () => {
    const res = await skills(req("/api/v1/skills?category=backend"), ctx());
    const body = await res.json();
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data.every((s: { category: string }) => s.category === "backend")).toBe(true);
    const bad = await skills(req("/api/v1/skills?category=cooking"), ctx());
    expect(bad.status).toBe(400);
  });

  it("serves a valid-looking OpenAPI document", async () => {
    const res = await openapi(req("/api/v1/openapi.json"), ctx());
    const doc = await res.json();
    expect(doc.openapi).toBe("3.1.0");
    expect(Object.keys(doc.paths)).toContain("/api/v1/projects/{slug}");
    expect(doc.components.schemas.Project.properties.slug).toBeDefined();
  });

  it("returns 429 once the limiter trips", async () => {
    const handler = withApi(() => Response.json({}), createRateLimiter({ limit: 1, windowMs: 60_000 }));
    expect((await handler(req("/x", "1.1.1.1"), {})).status).toBe(200);
    const res = await handler(req("/x", "1.1.1.1"), {});
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBeTruthy();
  });

  it("hides internal errors behind a 500 envelope", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const handler = withApi(() => {
      throw new Error("db exploded");
    });
    const res = await handler(req("/x"), {});
    expect(res.status).toBe(500);
    expect(JSON.stringify(await res.json())).not.toContain("db exploded");
  });
});

describe("github summarize", () => {
  it("drops forks and archived repos and ranks languages", () => {
    const repo = (name: string, language: string | null, extra = {}) => ({
      name,
      description: null,
      html_url: `https://github.com/x/${name}`,
      language,
      stargazers_count: 0,
      pushed_at: `2026-0${name.length}-01T00:00:00Z`,
      fork: false,
      archived: false,
      ...extra,
    });
    const s = summarize(
      { login: "x", name: null, public_repos: 4, followers: 1, html_url: "https://github.com/x" },
      [repo("a", "TypeScript"), repo("bb", "TypeScript"), repo("ccc", "Go", { fork: true }), repo("dddd", "JS", { archived: true })],
      "2026-12-11T00:00:00Z",
    );
    expect(s.languages).toEqual([{ name: "TypeScript", count: 2 }]);
    expect(s.recentRepos.map((r) => r.name)).toEqual(["bb", "a"]);
  });
});
