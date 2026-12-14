import { content } from "@/content";
import { ApiError, ok, preflight, withApi } from "@/lib/api/http";

export const GET = withApi(async (_req: Request, ctx: RouteContext<"/api/v1/projects/[slug]">) => {
  const { slug } = await ctx.params;
  const project = content.projects.find((p) => p.slug === slug);
  if (!project) throw new ApiError(404, "not_found", `No project with slug "${slug}".`);
  return ok(project);
});
export const OPTIONS = preflight;
