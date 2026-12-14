import { buildOpenApi } from "@/lib/api/openapi";
import { preflight, withApi } from "@/lib/api/http";

export const GET = withApi((request: Request) => {
  const origin = new URL(request.url).origin;
  return Response.json(buildOpenApi(origin), {
    headers: { "Access-Control-Allow-Origin": "*" },
  });
});
export const OPTIONS = preflight;
