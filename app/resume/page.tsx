import type { Metadata } from "next";
import Link from "next/link";

import { Arrow, Monogram } from "@/components/marks";
import { portfolioContent } from "@/content/portfolio";
import { getSharingMetadata } from "@/lib/sharing-metadata";
import { PrintButton } from "./print-button";
import styles from "./resume.module.css";

const { person, resume, experience, education, projects, skills, languages } = portfolioContent;
const title = `Résumé | ${person.name}`;
const { description } = resume;
const url = portfolioContent.meta.url + "resume/";

export const metadata: Metadata = {
  title: "Résumé",
  description,
  ...getSharingMetadata("/resume/", title, description)
};

export default function ResumePage() {
  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          url,
          name: title,
          about: { "@id": portfolioContent.meta.url + "#person" },
          isPartOf: { "@id": portfolioContent.meta.url + "#website" }
        }).replace(/</g, "\\u003c") }}
      />
      <a className={styles.skip} href="#main-content">Skip to résumé</a>
      <header className={styles.toolbar}>
        <Link href="/" className={styles.back} aria-label={`${person.name}, home`}>
          <Monogram />
          {person.name}
        </Link>
        <nav aria-label="Résumé">
          <a href="#experience">Experience</a>
          <a href="#projects">Projects</a>
          <a href="#stack">Skills</a>
          <a href="#contact">Get in touch</a>
        </nav>
        <PrintButton />
      </header>

      <main id="main-content" className={styles.document}>
        <header className={styles.identity}>
          <div>
            <p className={styles.title}>Résumé</p>
            <h1>{person.name}</h1>
            <p className={styles.intro}>{resume.intro}</p>
          </div>
          <address id="contact">
            <p>{person.location}</p>
            <a href={person.linkedin}>LinkedIn <Arrow size={15} /></a>
            <a href={person.github}>GitHub <Arrow size={15} /></a>
          </address>
        </header>

        <section id="experience" aria-labelledby="roles-title">
          <h2 id="roles-title">Experience</h2>
          <div>
            {experience.map((job) => (
              <article key={`${job.company}-${job.period}`}>
                <div className={styles.line}>
                  <span>{job.company}{job.type && ` · ${job.type}`}</span>
                  <span>{job.period}</span>
                </div>
                <h3>{job.role}</h3>
                <p>{job.summary}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="education" aria-labelledby="education-title">
          <h2 id="education-title">Education</h2>
          <div>
            <h3>{education.school}</h3>
            <p>{education.degree} in {education.major}</p>
            <p>Expected {education.graduation} · {education.gpa} GPA</p>
          </div>
        </section>

        <section id="projects" className={styles.projects} aria-labelledby="projects-title">
          <h2 id="projects-title">Selected projects</h2>
          <div>
            {projects.map((project) => (
              <article key={project.name}>
                <h3>
                  {project.link ? (
                    <a href={project.link.href}>{project.name} <Arrow /></a>
                  ) : project.name}
                </h3>
                <p>{project.summary}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="stack" aria-labelledby="skills-title">
          <h2 id="skills-title">Technical skills</h2>
          <dl>
            {skills.map((skill) => (
              <div key={skill.label}>
                <dt>{skill.label}</dt>
                <dd>{skill.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="languages-title">
          <h2 id="languages-title">Languages</h2>
          <dl>
            {languages.map((language) => (
              <div key={language.label}>
                <dt>{language.label}</dt>
                <dd>{language.level}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </div>
  );
}
