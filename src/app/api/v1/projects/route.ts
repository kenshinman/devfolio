import { content } from "@/content";
import { ok, preflight, withApi } from "@/lib/api/http";

export const GET = withApi(() => ok(content.projects, { count: content.projects.length }));
export const OPTIONS = preflight;
