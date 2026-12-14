import { content } from "@/content";
import { ok, preflight, withApi } from "@/lib/api/http";

export const GET = withApi(() => ok(content.experience, { count: content.experience.length }));
export const OPTIONS = preflight;
