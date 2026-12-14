import Link from "next/link";

import { portfolioContent } from "@/content/portfolio";
import { Arrow, Monogram, SocialIcon } from "../marks";
import styles from "./contact-section.module.css";

export function Contact() {
  const { person } = portfolioContent;
  return (
    <footer id="contact" className={styles.footer}>
      <div className={styles.banner}>
        <div className={`section-shell ${styles.inner}`}>
          <h2>
            <a href={person.linkedin}>
              Get in touch.
              <svg aria-hidden="true" viewBox="0 0 200 200" fill="none">
                <defs>
                  <pattern id="arrow-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                    <rect width="9" height="9" fill="currentColor" />
                  </pattern>
                </defs>
                <path fill="url(#arrow-grid)" d="M60 0H200V140H150V85L35 200L0 165L115 50H60Z" />
              </svg>
            </a>
          </h2>
          <div className={styles.row}>
            <a className={styles.connect} href={person.linkedin}>
              <SocialIcon name="LinkedIn" /> Connect on LinkedIn
            </a>
            <div className={styles.links}>
              <Link href="/resume">Résumé <Arrow size={16} /></Link>
              <a href={person.github}>GitHub <Arrow size={16} /></a>
              <a href={person.linkedin}>LinkedIn <Arrow size={16} /></a>
            </div>
          </div>
        </div>
      </div>
      <div className={`section-shell ${styles.end}`}>
        <Monogram />
        <p>{person.name}</p>
        <p className={styles.place}>{person.location}</p>
        <a href="#home">Back to top <Arrow angle={-90} /></a>
      </div>
    </footer>
  );
}
