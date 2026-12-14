import { GithubSummarySchema, type GithubSummary } from "@/content/schema";

const LOGIN = "kenshinman";
const API = "https://api.github.com";

type GhUser = { login: string; name: string | null; public_repos: number; followers: number; html_url: string };
type GhRepo = {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
};

function headers(): HeadersInit {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-site",
  };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

async function gh<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { headers: headers(), next: { revalidate: 3600 }, signal: AbortSignal.timeout(3500) });
  if (!res.ok) throw new Error(`GitHub ${path} -> ${res.status}`);
  return res.json() as Promise<T>;
}

export function summarize(user: GhUser, repos: GhRepo[], fetchedAt: string): GithubSummary {
  const own = repos.filter((r) => !r.fork && !r.archived);
  const counts = new Map<string, number>();
  for (const r of own) if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);

  return GithubSummarySchema.parse({
    login: user.login,
    name: user.name,
    publicRepos: user.public_repos,
    followers: user.followers,
    profileUrl: user.html_url,
    languages: [...counts]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
    recentRepos: own
      .sort((a, b) => b.pushed_at.localeCompare(a.pushed_at))
      .slice(0, 6)
      .map((r) => ({
        name: r.name,
        description: r.description,
        url: r.html_url,
        language: r.language,
        stars: r.stargazers_count,
        updatedAt: r.pushed_at,
      })),
    source: "live",
    fetchedAt,
  });
}

/** Cached for an hour. Throws on upstream failure so errors are never cached. */
export async function fetchGithubSummary(): Promise<GithubSummary> {
  const [user, repos] = await Promise.all([
    gh<GhUser>(`/users/${LOGIN}`),
    gh<GhRepo[]>(`/users/${LOGIN}/repos?per_page=100&sort=pushed`),
  ]);
  return summarize(user, repos, new Date().toISOString());
}

/** Snapshot used when GitHub is unreachable or rate-limited. */
export const githubFallback: GithubSummary = {
  login: LOGIN,
  name: "Kehinde Orilogbon",
  publicRepos: 98,
  followers: 15,
  profileUrl: `https://github.com/${LOGIN}`,
  languages: [
    { name: "TypeScript", count: 9 },
    { name: "JavaScript", count: 5 },
    { name: "HTML", count: 1 },
  ],
  recentRepos: [
    {
      name: "react-native-podcast-app",
      description: "Podcast app created with react native",
      url: `https://github.com/${LOGIN}/react-native-podcast-app`,
      language: "TypeScript",
      stars: 4,
      updatedAt: "2026-01-01T00:00:00Z",
    },
    {
      name: "eventr",
      description: "FullStack Event hosting platform built with Next 14 and MongoDB",
      url: `https://github.com/${LOGIN}/eventr`,
      language: "TypeScript",
      stars: 0,
      updatedAt: "2026-01-01T00:00:00Z",
    },
  ],
  source: "fallback",
  fetchedAt: "2026-12-11T00:00:00Z",
};
