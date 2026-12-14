import { describe, expect, it } from "vitest";
import { content } from "@/content";

describe("content", () => {
  it("parses and has unique slugs", () => {
    const slugs = content.projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("experience is reverse chronological", () => {
    const starts = content.experience.map((e) => e.start);
    expect([...starts].sort().reverse()).toEqual(starts);
  });
});
