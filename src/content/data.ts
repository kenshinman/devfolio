import type { Experience, Profile, Project, Skill } from "./schema";

export const profile: Profile = {
  name: "Kehinde Orilogbon",
  handle: "kenshinman",
  role: "Senior Software Engineer",
  location: "Toronto, Canada",
  yearsExperience: 10,
  summary:
    "I build scalable, high-performance web and mobile applications with React, TypeScript and Next.js.",
  about: [
    "Over 10 years architecting frontends that ship: from Lagos startups to a Toronto fintech serving millions of page views.",
    "I care about frontend architecture, design systems, accessibility and performance, and I like owning a feature end to end.",
    "A psychology degree shapes how I think about UX: interfaces should match how people actually think.",
  ],
  email: "archkenshin@gmail.com",
  resumeUrl: "https://www.kenshinman.me/kehinde_fe_resume.pdf",
  links: [
    { label: "GitHub", url: "https://github.com/kenshinman" },
    {
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/paul-kehinde-orilogbon",
    },
  ],
  hobbies: ["Drawing", "Console & mobile gaming", "Playing the bass"],
};

export const projects: Project[] = [
  {
    slug: "flipgive",
    name: "FlipGive",
    tagline: "Team fundraising, rebuilt on Next.js",
    period: "2021 – 2025",
    location: "Toronto, Canada",
    role: "Senior Front End Engineer (Web & Mobile)",
    summary:
      "Migrated marketing and shopping experiences from legacy Rails pages to a modern Next.js stack with SSR.",
    highlights: [
      "SSR migration improved SEO across pages serving millions of views",
      "Co-led the shared Tailwind design system with WCAG-compliant components",
      "A/B experiments on checkout and content cards improved retention",
      "Shipped Two-Factor Authentication and performance-optimised pages",
    ],
    stack: ["Next.js", "React Native", "TypeScript", "GraphQL", "Tailwind", "Stripe"],
    accent: "#ff7a45",
  },
  {
    slug: "autochek",
    name: "Autochek Africa",
    tagline: "Car marketplace, built from scratch",
    period: "Jun – Nov 2019",
    location: "Lagos, Nigeria",
    role: "Frontend Lead",
    summary:
      "Led the frontend team that built Autochek Africa from scratch using Next.js and Node.js.",
    highlights: [
      "Dynamic sitemaps across every brand and model put pages in Google's top 2",
      "Built shared component libraries, testing and CI/CD tooling",
      "Reduced bundle sizes and sped up deployments",
    ],
    stack: ["Next.js", "Node.js", "React", "SEO"],
    url: "https://autochek.africa",
    accent: "#2f80ed",
  },
  {
    slug: "podopolo",
    name: "Podopolo",
    tagline: "Next-gen social podcasting",
    period: "2021",
    location: "Remote",
    role: "Consultant Front End Engineer, Modus Create",
    summary:
      "Built a next-gen social podcasting mobile app with React Native for Modus Create.",
    highlights: [
      "Scalable consumer-facing components in React Native",
      "Set up Storybook for React Native to build components in isolation",
    ],
    stack: ["React Native", "TypeScript", "Redux", "SWR"],
    accent: "#9b51e0",
  },
  {
    slug: "bundul",
    name: "Bundul",
    tagline: "Mobile app, idea to store",
    period: "2020 – present",
    location: "Remote",
    role: "Builder",
    summary:
      "Built and deployed Bundul from scratch using React Native, Expo and TypeScript.",
    highlights: ["Built and deployed from scratch with Expo"],
    stack: ["React Native", "Expo", "TypeScript"],
    accent: "#27ae60",
  },
];

export const experience: Experience[] = [
  {
    id: "flipgive",
    company: "FlipGive",
    title: "Senior Front End Engineer (Web & Mobile)",
    location: "Toronto",
    start: "2021-12",
    end: "2025-03",
    highlights: [
      "Led the Rails → Next.js SSR migration",
      "Co-led the design system and component library",
      "Mentored juniors; drove CI/CD and test coverage",
    ],
    stack: ["Next.js", "React Native", "GraphQL", "Apollo", "Stripe", "Plaid"],
  },
  {
    id: "modus-create",
    company: "Modus Create",
    title: "Consultant, Front End Engineer",
    location: "Remote",
    start: "2021-01",
    end: "2021-12",
    highlights: ["Built Podopolo in React Native", "Introduced Storybook for React Native"],
    stack: ["React Native", "TypeScript", "Redux"],
  },
  {
    id: "softcom",
    company: "Softcom & Eyowo",
    title: "Senior Frontend Developer / Team Lead",
    location: "Lagos",
    start: "2017-11",
    end: "2021-01",
    highlights: [
      "Built LEAP, Softcom's first internal ERP, saving $20k",
      "Cut JS bundle size by over 95% with code splitting",
      "Led full-stack team on SoftcomID",
    ],
    stack: ["React", "Redux", "Node.js", "Firebase", "AngularJS"],
  },
  {
    id: "freelance",
    company: "Self-employed",
    title: "Freelance Web Developer",
    location: "Lagos",
    start: "2014-07",
    end: "2017-11",
    highlights: ["Responsive, accessible sites for clients", "Managed data sources and reporting"],
    stack: ["React", "Node.js", "PHP", "WordPress", "MongoDB"],
  },
];

export const skills: Skill[] = [
  { name: "TypeScript", category: "languages", level: 5, color: "#3178c6" },
  { name: "JavaScript", category: "languages", level: 5, color: "#f7df1e" },
  { name: "HTML / CSS", category: "languages", level: 5, color: "#e34f26" },
  { name: "React", category: "frameworks", level: 5, color: "#61dafb" },
  { name: "Next.js", category: "frameworks", level: 5, color: "#e5e5e5" },
  { name: "React Native", category: "frameworks", level: 5, color: "#4fc3f7" },
  { name: "Tailwind", category: "frameworks", level: 5, color: "#38bdf8" },
  { name: "Three.js", category: "frameworks", level: 3, color: "#a3a3a3" },
  { name: "Angular", category: "frameworks", level: 3, color: "#dd0031" },
  { name: "Redux", category: "state", level: 5, color: "#764abc" },
  { name: "React Query", category: "state", level: 5, color: "#ff4154" },
  { name: "Zustand", category: "state", level: 4, color: "#c9a26b" },
  { name: "Node.js", category: "backend", level: 4, color: "#539e43" },
  { name: "GraphQL", category: "backend", level: 4, color: "#e10098" },
  { name: "PostgreSQL", category: "backend", level: 3, color: "#336791" },
  { name: "MongoDB", category: "backend", level: 3, color: "#47a248" },
  { name: "Firebase", category: "backend", level: 4, color: "#ffca28" },
  { name: "Docker", category: "tooling", level: 3, color: "#2496ed" },
  { name: "Storybook", category: "tooling", level: 4, color: "#ff4785" },
  { name: "Jest / RTL", category: "tooling", level: 4, color: "#c21325" },
  { name: "Accessibility", category: "practices", level: 5, color: "#0ea5e9" },
  { name: "Design Systems", category: "practices", level: 5, color: "#f59e0b" },
];
