import { z } from "zod";
import {
  ExperienceSchema,
  GithubSummarySchema,
  LinkSchema,
  ProfileSchema,
  ProjectSchema,
  RepoSchema,
  SkillCategorySchema,
  SkillSchema,
} from "@/content/schema";

export type EndpointDoc = {
  method: "GET";
  path: string;
  summary: string;
  description: string;
  schema: string; // component name of data payload
  isArray: boolean;
  params?: { name: string; in: "path" | "query"; required: boolean; description: string; example: string; enum?: readonly string[] }[];
};

export const endpoints: EndpointDoc[] = [
  {
    method: "GET",
    path: "/api/v1/profile",
    summary: "Profile",
    description: "Who I am, where I am and how to reach me.",
    schema: "Profile",
    isArray: false,
  },
  {
    method: "GET",
    path: "/api/v1/projects",
    summary: "List projects",
    description: "Selected case studies, newest first.",
    schema: "Project",
    isArray: true,
  },
  {
    method: "GET",
    path: "/api/v1/projects/{slug}",
    summary: "Get project",
    description: "A single case study by slug. Returns 404 for unknown slugs.",
    schema: "Project",
    isArray: false,
    params: [
      { name: "slug", in: "path", required: true, description: "Project slug", example: "flipgive" },
    ],
  },
  {
    method: "GET",
    path: "/api/v1/experience",
    summary: "Experience",
    description: "Roles in reverse chronological order. `end: null` means current.",
    schema: "Experience",
    isArray: true,
  },
  {
    method: "GET",
    path: "/api/v1/skills",
    summary: "Skills",
    description: "Skills with a 1–5 level. Filter with `?category=`.",
    schema: "Skill",
    isArray: true,
    params: [
      {
        name: "category",
        in: "query",
        required: false,
        description: "Only return this category",
        example: "frameworks",
        enum: SkillCategorySchema.options,
      },
    ],
  },
  {
    method: "GET",
    path: "/api/v1/github",
    summary: "GitHub activity",
    description:
      "Live summary from the GitHub API, cached for an hour. If GitHub is unavailable the response carries `source: \"fallback\"` and a snapshot.",
    schema: "GithubSummary",
    isArray: false,
  },
];

const components = { Link: LinkSchema, Profile: ProfileSchema, Project: ProjectSchema, Experience: ExperienceSchema, Skill: SkillSchema, Repo: RepoSchema, GithubSummary: GithubSummarySchema };

function componentSchemas() {
  const registry = z.registry<{ id: string }>();
  for (const [id, schema] of Object.entries(components)) registry.add(schema, { id });
  const { schemas } = z.toJSONSchema(registry, {
    target: "openapi-3.0",
    uri: (id) => `#/components/schemas/${id}`,
  });
  return schemas;
}

export function buildOpenApi(baseUrl: string) {
  const paths: Record<string, unknown> = {};
  for (const e of endpoints) {
    const ref = { $ref: `#/components/schemas/${e.schema}` };
    paths[e.path] = {
      get: {
        summary: e.summary,
        description: e.description,
        parameters: (e.params ?? []).map((p) => ({
          name: p.name,
          in: p.in,
          required: p.required,
          description: p.description,
          example: p.example,
          schema: p.enum ? { type: "string", enum: p.enum } : { type: "string" },
        })),
        responses: {
          "200": {
            description: "OK",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["data", "meta"],
                  properties: {
                    data: e.isArray ? { type: "array", items: ref } : ref,
                    meta: { type: "object" },
                  },
                },
              },
            },
          },
          "404": { $ref: "#/components/responses/Error" },
          "429": { $ref: "#/components/responses/Error" },
        },
      },
    };
  }

  return {
    openapi: "3.1.0",
    info: {
      title: "Kehinde Orilogbon — Portfolio API",
      version: "1.0.0",
      description: "The same typed API that powers this portfolio. Read-only, CORS-enabled, 60 requests/minute per IP.",
    },
    servers: [{ url: baseUrl }],
    paths,
    components: {
      schemas: componentSchemas(),
      responses: {
        Error: {
          description: "Error envelope",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  error: {
                    type: "object",
                    properties: { code: { type: "string" }, message: { type: "string" } },
                  },
                },
              },
            },
          },
        },
      },
    },
  };
}
