import { ExperienceSection } from "./experience-section";
import { StackMapSection } from "./stack-map-section";
import { portfolioContent } from "@/content/portfolio";
import { Arrow } from "../marks";
import styles from "./background-sections.module.css";

export function BackgroundSections() {
  const { person, about, education } = portfolioContent;
  return (
    <>
      <ExperienceSection />
      <section className="section-shell" id="about" aria-labelledby="about-heading">
        <div className={styles.heading}>
          <h2 className="section-title" id="about-heading">About me<span>.</span></h2>
          <a href={person.github} className={styles.resume}>GitHub <Arrow /></a>
        </div>
        <div className={styles.about}>
          <p>{about}</p>
          <div>
            <h3>Education</h3>
            <p>{education.school}</p>
            <p>{education.major} · Expected {education.graduation}</p>
          </div>
        </div>
        <StackMapSection />
      </section>
    </>
  );
}
