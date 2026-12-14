import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowDownToLine, ArrowUpRight, MapPin, Terminal } from "lucide-react";
import { content } from "@/content";
import { ContactForm } from "@/components/studio/ContactForm";
import { Office } from "@/components/studio/Office";
import { ProjectArtwork, projectVisuals } from "@/components/studio/ProjectArtwork";
import { ProjectTile } from "@/components/studio/ProjectTile";
import { Reveal } from "@/components/studio/Reveal";
import { SkillShelf } from "@/components/studio/SkillShelf";

const { profile, projects, experience, skills } = content;
const resumePath = new URL(profile.resumeUrl).pathname;
const featured = ["React", "Next.js", "TypeScript", "React Native", "Node.js", "Python", "SQL", "Playwright", "Design Systems"];
const featuredSkills = featured.flatMap((name) => skills.filter((entry) => entry.name === name));

function rolePeriod(start: string, end: string | null) {
  const startYear = start.slice(0, 4);
  const endYear = end?.slice(0, 4) ?? "Present";
  return startYear === endYear ? startYear : `${startYear}–${endYear}`;
}

export default function Home() {
  const contactAccessKey = process.env.NEXT_PUBLIC_WEB_3_FORM_ACCESS_KEY;
  return (
    <div className="portfolio studio-site" id="top">
      <Office />
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="masthead">
        <div className="portfolio-width masthead-inner">
          <a className="masthead-brand" href="#top" aria-label="Kehinde Orilogbon home">
            <span className="brand-mark" aria-hidden="true">K<span>.</span></span>
            <span className="brand-name">Kehinde Orilogbon</span>
          </a>
          <nav aria-label="Main navigation">
            <a href="#work">Work</a><a href="#experience">Experience</a><a href="#contact">Contact</a>
          </nav>
          <a className="masthead-resume" href={resumePath} target="_blank" rel="noreferrer">
            Résumé <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </header>

      <main id="main">
        <section className="hero studio-chapter" id="home" aria-labelledby="portfolio-title">
          <div className="portfolio-width">
            <div className="hero-copy studio-panel">
              <div className="hero-location"><MapPin size={16} aria-hidden="true" /> {profile.location}</div>
              <h1 id="portfolio-title">Kehinde <br />Orilogbon<span>.</span></h1>
              <p className="hero-role">{profile.role}</p>
              <p className="hero-intro">{profile.summary}</p>
              <div className="hero-actions">
                <a className="portfolio-button primary" href="#work">View selected work <ArrowDown size={16} aria-hidden="true" /></a>
                <a className="portfolio-button outline" href={resumePath} download>Résumé <ArrowDownToLine size={16} aria-hidden="true" /></a>
              </div>
            </div>
          </div>
          <a className="explore-link" href="#work"><ArrowDown size={15} aria-hidden="true" /> Scroll to explore the office</a>
        </section>

        <section className="studio-chapter chapter-right work-section" id="work" aria-labelledby="work-title">
          <div className="portfolio-width chapter-inner">
            <div className="studio-panel work-panel">
              <span id="projects" />
              <Reveal className="section-heading">
                <h2 id="work-title">Selected work<span>.</span></h2>
                <p>AI talent platforms, financial modeling, and the web and mobile products I helped ship.</p>
              </Reveal>
              <div className="project-grid">
                {projects.map((project) => {
                  const info = projectVisuals[project.slug];
                  return (
                    <Reveal as="article" className={`project-tile project-${project.slug}`} key={project.slug}>
                      <ProjectTile slug={project.slug} name={project.name} category={info.category} impact={info.impact}>
                        <ProjectArtwork slug={project.slug} />
                      </ProjectTile>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="studio-chapter chapter-left experience-section" id="experience" aria-labelledby="experience-title">
          <div className="portfolio-width chapter-inner" id="about">
            <div className="studio-panel timeline">
              <Reveal className="experience-intro">
                <div>
                  <h2 id="experience-title">Experience<span>.</span></h2>
                  <p>From leading frontend teams in Lagos to building AI-powered products across web, mobile, and backend systems.</p>
                </div>
                <Image src="/portfolio/kehinde.webp" width={112} height={112} alt="Kehinde Orilogbon" sizes="112px" />
              </Reveal>
              {experience.map((role) => (
                <Reveal as="article" className="timeline-role" key={role.id}>
                  <p className="role-date">{rolePeriod(role.start, role.end)} · {role.location}</p>
                  <h3>{role.company}</h3>
                  <p className="role-title">{role.title}</p>
                  <ul>{role.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
                </Reveal>
              ))}
              <p className="timeline-education">B.Sc. Psychology, University of Lagos</p>
            </div>
          </div>
        </section>

        <section className="studio-chapter chapter-right toolkit-section" id="skills" aria-labelledby="skills-title">
          <div className="portfolio-width chapter-inner">
            <Reveal className="studio-panel toolkit-panel">
              <h2 id="skills-title">The toolkit<span>.</span></h2>
              <p>Choose a technology to see its matching book on the shelf.</p>
              <SkillShelf skills={featuredSkills} />
            </Reveal>
          </div>
        </section>

        <section className="studio-chapter chapter-left contact-section" id="contact" aria-labelledby="contact-title">
          <div className="portfolio-width chapter-inner">
            <div className="studio-panel">
              <Reveal className="contact-content">
                <h2 id="contact-title">Let’s build<br />something<span>.</span></h2>
                <div>
                  <p>I’d love to hear what your team is working on.</p>
                  <a className="portfolio-button primary" href={`mailto:${profile.email}`}>Email me <ArrowUpRight size={17} aria-hidden="true" /></a>
                </div>
              </Reveal>
              {contactAccessKey && <ContactForm accessKey={contactAccessKey} />}
              <footer className="portfolio-footer">
                <a href="#top" className="footer-name">Back to the office <span>↑</span></a>
                <div>
                  {profile.links.map((link) => <a key={link.label} href={link.url} target="_blank" rel="noreferrer">{link.label} <ArrowUpRight size={13} aria-hidden="true" /></a>)}
                  <Link href="/api-docs"><Terminal size={14} aria-hidden="true" /> Portfolio API</Link>
                </div>
              </footer>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
