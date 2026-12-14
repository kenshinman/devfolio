import { z } from "zod";
import { experience, profile, projects, skills } from "./data";
import {
  ExperienceSchema,
  ProfileSchema,
  ProjectSchema,
  SkillSchema,
} from "./schema";

// Validate once at module load so a typo in data.ts fails the build, not a visitor.
export const content = {
  profile: ProfileSchema.parse(profile),
  projects: z.array(ProjectSchema).parse(projects),
  experience: z.array(ExperienceSchema).parse(experience),
  skills: z.array(SkillSchema).parse(skills),
};

export * from "./schema";
