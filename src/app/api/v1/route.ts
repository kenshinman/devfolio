import { endpoints } from "@/lib/api/openapi";
import { ok, preflight, withApi } from "@/lib/api/http";

export const GET = withApi(() =>
  ok({
    name: "Kehinde Orilogbon — Portfolio API",
    docs: "/api-docs",
    openapi: "/api/v1/openapi.json",
    endpoints: endpoints.map(({ method, path, summary }) => ({ method, path, summary })),
  }),
);
export const OPTIONS = preflight;
