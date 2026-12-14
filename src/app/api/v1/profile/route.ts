import { content } from "@/content";
import { ok, preflight, withApi } from "@/lib/api/http";

export const GET = withApi(() => ok(content.profile));
export const OPTIONS = preflight;
