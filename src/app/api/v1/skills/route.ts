import { content, SkillCategorySchema } from "@/content";
import { ApiError, ok, preflight, withApi } from "@/lib/api/http";

export const GET = withApi((request: Request) => {
  const raw = new URL(request.url).searchParams.get("category");
  let data = content.skills;
  if (raw !== null) {
    const parsed = SkillCategorySchema.safeParse(raw);
    if (!parsed.success) {
      throw new ApiError(
        400,
        "invalid_category",
        `category must be one of: ${SkillCategorySchema.options.join(", ")}`,
      );
    }
    data = data.filter((s) => s.category === parsed.data);
  }
  return ok(data, { count: data.length, categories: SkillCategorySchema.options });
});
export const OPTIONS = preflight;
