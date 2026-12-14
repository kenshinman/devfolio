import { fetchGithubSummary, githubFallback } from "@/lib/github";
import { ok, preflight, withApi } from "@/lib/api/http";

export const GET = withApi(async () => {
  try {
    return ok(await fetchGithubSummary(), { cache: "1h" });
  } catch (err) {
    console.warn("GitHub unavailable, serving fallback:", err);
    return ok(githubFallback, { cache: "none", degraded: true });
  }
});
export const OPTIONS = preflight;
