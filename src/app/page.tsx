import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowDownToLine, ArrowUpRight, MapPin, Terminal } from "lucide-react";
import { content } from "@/content";
import { ContactForm } from "@/components/studio/ContactForm";
import { Office } from "@/components/studio/Office";
import { Reveal } from "@/components/studio/Reveal";

const { profile, projects, experience } = content;
function rolePeriod(start: string, end: string | null) {
  const startYear = start.slice(0, 4);
  const endYear = end?.slice(0, 4) ?? "Present";
  return startYear === endYear ? startYear : `${startYear}–${endYear}`;
}
const featuredSkills = ["React", "Next.js", "TypeScript", "React Native", "GraphQL", "Design Systems"];
const projectDescriptions = {
  flipgive: { category: "Fintech · Web & mobile", impact: "Millions of page views", imageAlt: "FlipGive team fundraising website", color: "#c6d9fc" },
  autochek: { category: "Marketplace · Web", impact: "Frontend lead", imageAlt: "Autochek Africa car marketplace", color: "#cbdcc9" },
  podopolo: { category: "Social audio · Mobile", impact: "React Native & Storybook", imageAlt: "Podopolo podcast discovery screen", color: "#efc8df" },
  bundul: { category: "Product development · Mobile", impact: "Shipped to both app stores", imageAlt: "Bundul mobile app screen", color: "#f9d398" },
};

export default function Home() {
  const contactAccessKey = process.env.NEXT_PUBLIC_WEB_3_FORM_ACCESS_KEY;
  return (
    <div className="portfolio" id="top">
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="masthead">
        <div className="portfolio-width masthead-inner">
          <a className="masthead-brand" href="#top" aria-label="Kehinde Orilogbon home">
            <span className="brand-mark" aria-hidden="true">K<span>.</span></span>
            <span className="brand-name">Kehinde Orilogbon</span>
          </a>
          <nav aria-label="Main navigation">
            <a href="#work">Work</a>
            <a href="#experience">Experience</a>
            <a href="#contact">Contact</a>
          </nav>
          <a className="masthead-resume" href="/kehinde_fe_resume.pdf" target="_blank" rel="noreferrer">
            Résumé <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </header>

      <main id="main">
        <section className="hero portfolio-width" id="home" aria-labelledby="portfolio-title">
          <div className="hero-copy">
            <div className="hero-location"><MapPin size={15} aria-hidden="true" /> Toronto, Canada</div>
            <h1 id="portfolio-title">Kehinde <br />Orilogbon<span>.</span></h1>
            <p className="hero-role">Senior Software Engineer</p>
            <p className="hero-intro">I build fast, accessible web and mobile products. 10+ years shipping with React, TypeScript, and Next.js.</p>
            <div className="hero-actions">
              <a className="portfolio-button primary" href="#work">View selected work <ArrowDown size={16} aria-hidden="true" /></a>
              <a className="portfolio-button outline" href="/kehinde_fe_resume.pdf" download>Résumé <ArrowDownToLine size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <Office />
        </section>

        <div className="stack-strip" id="skills">
          <div className="portfolio-width">
            <span className="stack-title">Core toolkit</span>
            <ul aria-label="Core toolkit">
              {featuredSkills.map((skill) => <li key={skill}>{skill}</li>)}
            </ul>
          </div>
        </div>

        <section className="work-section portfolio-width" id="work" aria-labelledby="work-title">
          <span id="projects" />
          <Reveal className="section-heading">
            <h2 id="work-title">Selected work<span>.</span></h2>
            <p>Four products I helped bring to market, from rebuilding a fundraising storefront to shipping mobile apps.</p>
          </Reveal>
          <div className="project-grid">
            {projects.map((project) => {
              const info = projectDescriptions[project.slug as keyof typeof projectDescriptions];
              return (
                <Reveal as="article" className={`project-tile project-${project.slug}`} key={project.slug}>
                  <Link href={`/projects/${project.slug}`} className="project-link" aria-label={`Read the ${project.name} case study`}>
                    <div className="project-art" style={{ backgroundColor: info.color }}>
                      <Image src={`/portfolio/${project.slug}.webp`} width={800} height={520} alt={info.imageAlt} sizes="(max-width: 700px) 90vw, 50vw" />
                    </div>
                    <div className="project-body">
                      <div>
                        <p className="project-category">{info.category}</p>
                        <h3>{project.name}</h3>
                      </div>
                      <span className="project-arrow"><ArrowUpRight size={22} aria-hidden="true" /></span>
                    </div>
                    <p className="project-impact">{info.impact}</p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </section>

        <section className="experience-section" id="experience" aria-labelledby="experience-title">
          <div className="portfolio-width experience-grid" id="about">
            <Reveal className="experience-intro">
              <h2 id="experience-title">Experience<span>.</span></h2>
              <p>Across startups, consultancies, and product teams, I’ve worked on the features customers see and the systems engineers build with.</p>
              <Image src="/portfolio/kehinde.webp" width={460} height={460} alt="Kehinde Orilogbon" sizes="(max-width: 700px) 230px, 330px" />
            </Reveal>
            <div className="timeline">
              {experience.map((role) => (
                <Reveal as="article" className="timeline-role" key={role.id}>
                  <p className="role-date">{rolePeriod(role.start, role.end)} · {role.location}</p>
                  <h3>{role.company}</h3>
                  <p className="role-title">{role.title}</p>
                  <ul>{role.highlights.map((achievement) => <li key={achievement}>{achievement}</li>)}</ul>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="contact-section" id="contact" aria-labelledby="contact-title">
          <div className="portfolio-width">
            <Reveal className="contact-content">
              <h2 id="contact-title">Let’s build<br />something<span>.</span></h2>
              <div>
                <p>I’d love to hear what your team is working on.</p>
                <a className="portfolio-button primary" href={`mailto:${profile.email}`}>Email me <ArrowUpRight size={17} aria-hidden="true" /></a>
              </div>
            </Reveal>
            {contactAccessKey && <ContactForm accessKey={contactAccessKey} />}
            <footer className="portfolio-footer">
              <a href="#top" className="footer-name">Kehinde Orilogbon <span>↑</span></a>
              <div>
                {profile.links.map((link) => <a key={link.label} href={link.url} target="_blank" rel="noreferrer">{link.label} <ArrowUpRight size={13} aria-hidden="true" /></a>)}
                <Link href="/api-docs"><Terminal size={14} aria-hidden="true" /> Portfolio API</Link>
              </div>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}
