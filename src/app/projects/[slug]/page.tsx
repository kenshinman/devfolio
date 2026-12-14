import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { content } from "@/content";
import { Office } from "@/components/studio/Office";
import { ProjectArtwork } from "@/components/studio/ProjectArtwork";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return content.projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = content.projects.find((entry) => entry.slug === slug);
  return project ? {
    title: `${project.name} | Kehinde Orilogbon`,
    description: project.summary,
    alternates: { canonical: `/projects/${slug}` },
  } : {};
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = content.projects.find((entry) => entry.slug === slug);
  if (!project) notFound();
  const next = content.projects[(content.projects.indexOf(project) + 1) % content.projects.length];

  return (
    <main className="portfolio studio-site case-study">
      <Office caseSlug={slug} />
      <div className="portfolio-width case-panel studio-panel">
        <Link href="/#work" className="case-back"><ArrowLeft size={17} aria-hidden="true" /> Selected work</Link>
        <div className="case-hero">
          <div>
            <p className="role-date">{project.period} · {project.location}</p>
            <h1>{project.name}<span>.</span></h1>
            <p className="case-tagline">{project.tagline}</p>
            <p className="hero-intro">{project.summary}</p>
            {project.url && <a className="portfolio-button outline" href={project.url} target="_blank" rel="noreferrer">Visit project <ArrowUpRight size={17} aria-hidden="true" /></a>}
          </div>
          <ProjectArtwork slug={slug} caseStudy />
        </div>
        <div className="case-details">
          <div><h2>My role</h2><p>{project.role}</p><ul className="case-stack">{project.stack.map((tool) => <li key={tool}>{tool}</li>)}</ul></div>
          <div><h2>What I delivered</h2><ul className="case-highlights">{project.highlights.map((item) => <li key={item}>{item}</li>)}</ul></div>
        </div>
        <Link href={`/projects/${next.slug}`} className="case-next">Next project <strong>{next.name}</strong><ArrowUpRight size={24} aria-hidden="true" /></Link>
      </div>
    </main>
  );
}
