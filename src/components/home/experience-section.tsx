import Link from "next/link";
import { portfolioContent } from "@/content/portfolio";
import { Arrow } from "../marks";
import styles from "./background-sections.module.css";

export function ExperienceSection() {
  return (
    <section className="section-shell" id="experience" aria-labelledby="experience-heading">
      <div className={styles.heading}>
        <h2 className="section-title" id="experience-heading">Experience<span>.</span></h2>
        <Link href="/resume#experience" prefetch={false} id="resume" className={styles.resume}>
          Full résumé <Arrow />
        </Link>
      </div>
      {portfolioContent.experience.slice(0, 3).map((job) => (
        <article className={styles.job} key={`${job.company}-${job.period}`}>
          <div>
            <h3>{job.company}</h3>
            <span className={styles.type}>{job.type}</span>
          </div>
          <div className={styles.role}>
            <p>{job.role}</p>
            <p className={styles.period} data-current={job.period.endsWith("Present")}>{job.period}</p>
          </div>
          <p className={styles.work}>{job.summary}</p>
        </article>
      ))}
    </section>
  );
}
