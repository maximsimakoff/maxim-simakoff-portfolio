"use client";

import { useState } from "react";
import Link from "next/link";
import { portfolioContent } from "@/content/portfolio";
import { Arrow, SocialIcon } from "../marks";
import { ModelExplorer } from "./model-explorer";
import { ProjectGallery } from "./project-gallery";
import styles from "./hero.module.css";

export function PortfolioShowcase() {
  const [selected, setSelected] = useState<number | null>(null);
  const { person } = portfolioContent;

  return (
    <>
      <section id="home" className={styles.hero} aria-labelledby="name">
        <div className={styles.layout}>
          <div aria-hidden="true" className={styles.registration}><i /><i /><i /><i /></div>
          <div className={styles.intro}>
            <p className={styles.role}>{person.role}</p>
            <h1 id="name" aria-label={person.name}>
              {person.name.split(" ").map((word) => <span key={word}><span>{word}</span></span>)}
            </h1>
            <p className={styles.bio}>{portfolioContent.hero.description}</p>
            <div className={styles.actions}>
              <a href="#projects">Explore work <Arrow size={20} /></a>
              <Link href="/resume" prefetch={false}>View résumé</Link>
            </div>
          </div>
          <ModelExplorer paused={selected !== null} onOpen={setSelected} />
          <div className={styles.location}>
            <div className={styles.socials}>
              {[["GitHub", person.github], ["LinkedIn", person.linkedin]].map(([label, href]) => (
                <a key={label} href={href} aria-label={label} title={label}>
                  <SocialIcon name={label} />
                </a>
              ))}
            </div>
            {person.location}
          </div>
        </div>
      </section>
      <ProjectGallery selected={selected} onSelect={setSelected} />
    </>
  );
}
