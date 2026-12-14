import { z } from "zod";

export const LinkSchema = z
  .object({
    label: z.string(),
    url: z.url(),
  })
  .meta({ id: "Link" });

export const ProfileSchema = z
  .object({
    name: z.string(),
    handle: z.string(),
    role: z.string(),
    location: z.string(),
    yearsExperience: z.number().int().positive(),
    summary: z.string(),
    about: z.array(z.string()),
    email: z.email(),
    resumeUrl: z.string(),
    links: z.array(LinkSchema),
    hobbies: z.array(z.string()),
  })
  .meta({ id: "Profile" });

export const ProjectSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    name: z.string(),
    tagline: z.string(),
    period: z.string(),
    location: z.string(),
    role: z.string(),
    summary: z.string(),
    highlights: z.array(z.string()),
    stack: z.array(z.string()),
    url: z.url().optional(),
    accent: z.string().regex(/^#[0-9a-f]{6}$/i),
  })
  .meta({ id: "Project" });

export const ExperienceSchema = z
  .object({
    id: z.string(),
    company: z.string(),
    title: z.string(),
    location: z.string(),
    start: z.string().regex(/^\d{4}-\d{2}$/),
    end: z
      .string()
      .regex(/^\d{4}-\d{2}$/)
      .nullable(),
    highlights: z.array(z.string()),
    stack: z.array(z.string()),
  })
  .meta({ id: "Experience" });

export const SkillCategorySchema = z.enum([
  "languages",
  "frameworks",
  "state",
  "backend",
  "tooling",
  "practices",
]);

export const SkillSchema = z
  .object({
    name: z.string(),
    category: SkillCategorySchema,
    level: z.number().int().min(1).max(5),
    color: z.string().regex(/^#[0-9a-f]{6}$/i),
  })
  .meta({ id: "Skill" });

export const RepoSchema = z
  .object({
    name: z.string(),
    description: z.string().nullable(),
    url: z.url(),
    language: z.string().nullable(),
    stars: z.number().int(),
    updatedAt: z.string(),
  })
  .meta({ id: "Repo" });

export const GithubSummarySchema = z
  .object({
    login: z.string(),
    name: z.string().nullable(),
    publicRepos: z.number().int(),
    followers: z.number().int(),
    profileUrl: z.url(),
    languages: z.array(z.object({ name: z.string(), count: z.number().int() })),
    recentRepos: z.array(RepoSchema),
    source: z.enum(["live", "fallback"]),
    fetchedAt: z.string(),
  })
  .meta({ id: "GithubSummary" });

export type Profile = z.infer<typeof ProfileSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Experience = z.infer<typeof ExperienceSchema>;
export type Skill = z.infer<typeof SkillSchema>;
export type SkillCategory = z.infer<typeof SkillCategorySchema>;
export type Repo = z.infer<typeof RepoSchema>;
export type GithubSummary = z.infer<typeof GithubSummarySchema>;
