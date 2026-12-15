"use client";

import { memo, useEffect, useRef } from "react";
import { portfolioContent, type ProjectItem } from "@/content/portfolio";
import { ProjectPreview } from "./project-preview";
import styles from "./project-gallery.module.css";

const projects = portfolioContent.projects;
const collections = [
  { id: "professional", title: "Professional projects" },
  { id: "campus", title: "Hackathon & coursework" }
];

function Orbit() {
  const ticks = Array.from({ length: 96 }, (_, i) => {
    const angle = i * Math.PI / 48;
    const point = (radius: number) =>
      `${(radius * Math.cos(angle)).toFixed(1)} ${(radius * Math.sin(angle)).toFixed(1)}`;
    return `M${point(145)}L${point(i % 12 === 0 ? 130 : 141)}`;
  });

  return (
    <g transform="translate(300 170)">
      <g stroke="#717479" strokeDasharray="3 7">
        <path d="M-270 0H270M0 -156V156" />
        <circle r="142" />
      </g>
      <path d={ticks.join("")} strokeWidth=".7" />
      <g className={styles.orbit}>
        <g transform="rotate(-22)" stroke="var(--accent)" strokeWidth="2">
          <ellipse rx="226" ry="58" />
          <ellipse className={styles.satellites} rx="226" ry="58" pathLength="100" />
        </g>
        <g transform="rotate(23)">
          <circle r="112" fill="var(--background)" />
          {/* Project the latitude and longitude lines of a tilted sphere. */}
          {Array.from({ length: 25 }, (_, i) => {
            const angle = (i - 12) * Math.PI / 25;
            return (
              <ellipse
                key={i}
                cy={(103 * Math.sin(angle)).toFixed(4)}
                rx={(112 * Math.cos(angle)).toFixed(4)}
                ry={(44 * Math.cos(angle)).toFixed(4)}
                strokeWidth=".65"
              />
            );
          })}
          {Array.from({ length: 22 }, (_, i) => {
            const angle = (i + .5) * Math.PI / 22;
            const projection = `matrix(${Math.sin(angle).toFixed(6)} ${(.393 * Math.cos(angle)).toFixed(6)} 0 .92 0 0)`;
            return <circle key={i} r="112" transform={projection} />;
          })}
        </g>
        <g transform="rotate(-22)" stroke="var(--accent)" strokeWidth="2">
          <path d="M226 0A226 58 0 0 1 -226 0" />
          <path className={styles.satellites} pathLength="50" d="M226 0A226 58 0 0 1 -226 0" />
        </g>
      </g>
    </g>
  );
}

// Draw the surface one strip at a time so nearer ridges occlude the grid behind them.
function Terrain() {
  const lines = Array.from({ length: 41 }, (_, row) =>
    Array.from({ length: 41 }, (_, column) => {
      const x = row / 20 - 1;
      const z = column / 20 - 1;
      const peak = (cx: number, cz: number, slope: number) =>
        Math.exp(-slope * ((x - cx) ** 2 + (z - cz) ** 2));
      const height = 151 * peak(-.24, -.4, 5) + 112 * peak(.55, .1, 10) + 90 * peak(-.35, .55, 10);
      return `${Math.round(116 * (x - z))} ${Math.round(45 * (x + z) + 51 - height)}`;
    })
  );
  return (
    <g transform="translate(300 170)">
      <path d="M-232 51V-56L0 -146L232 -56V51M0 -40V-146" stroke="#737475" strokeDasharray="5 7" />
      <path d="M-232 51L0 141L232 51M-232 58L0 148L232 58" stroke="var(--accent)" strokeWidth="1.5" />
      {lines.slice(1).map((line, row) => {
        const previous = lines[row];
        const edges = line.map((point, i) => `M${previous[i]}L${point}`).join("");
        const highlighted = row >= 12 && row < 19;
        return (
          <g
            key={row}
            className={styles.strip}
            style={{ animationDelay: `${row * 16}ms` }}
            color={highlighted ? "var(--accent)" : "var(--ink)"}
            stroke="currentColor"
            strokeWidth=".85"
          >
            <path
              fill={highlighted ? "#401409" : "var(--background)"}
              d={`M${previous.join(" ")}L${[...line].reverse().join(" ")}Z`}
            />
            <path d={edges} opacity=".76" />
          </g>
        );
      })}
    </g>
  );
}

// The straight lines between two rotated circles trace a hyperboloid.
function Hyperboloid() {
  const point = (angle: number, offset: number) =>
    `${(154 * Math.cos(angle)).toFixed(1)} ${(38 * Math.sin(angle) + offset).toFixed(1)}`;
  const rulings = Array.from({ length: 28 }, (_, i) => {
    const angle = i * Math.PI / 14;
    return `M${point(angle + 2.4, 92)}L${point(angle, -92)}L${point(angle - 2.4, 92)}`;
  });
  return (
    <g transform="translate(300 170) rotate(-12)">
      <g className={styles.hyperboloid}>
        <path
          stroke="#95999a"
          strokeDasharray="5 8"
          d="M-250 0H250M0 -155V155M-154 -92V92M154 -92V92"
        />
        <ellipse rx="154" ry="38" cy="-92" />
        <ellipse rx="154" ry="38" cy="92" />
        <path d={rulings.join("")} />
        <g stroke="var(--accent)" strokeWidth="2">
          {Array.from({ length: 11 }, (_, i) => {
            const t = (i - 5) / 5;
            const radius = Math.hypot(56, 60 * t);
            return <ellipse key={i} cy={38 * t} rx={radius} ry={radius / 4} />;
          })}
          <path d="M-218 0H-73M218 0H73" />
          <circle cx="-218" r="5" fill="var(--accent)" />
          <circle cx="218" r="5" fill="var(--accent)" />
        </g>
      </g>
    </g>
  );
}

function Contours({ kind }: Pick<ProjectItem, "kind">) {
  return (
    <g className={styles.contours} strokeWidth="2">
      {Array.from({ length: 48 }, (_, i) => {
        const stroke = i >= 22 && i < 36 ? "var(--accent)" : "var(--ink)";
        if (kind === "polyglot") {
          const angle = i * 7.5;
          return (
            <ellipse
              key={i}
              rx="86"
              ry="29"
              stroke={stroke}
              transform={`translate(300 170) rotate(20) scale(.96 .78) rotate(${angle}) translate(99 0) rotate(${angle + 96})`}
            />
          );
        }
        if (kind === "assembly") {
          return (
            <rect
              key={i}
              stroke={stroke}
              x={185 + i}
              y={55 + i}
              width={230 - i * 2}
              height={230 - i * 2}
              transform={`rotate(${45 - i * 1.5} 300 170)`}
            />
          );
        }
        const path = `M-35 ${185 + i * 2} C${180 - i * 2} ${-202 + i * 10} ${285 + i * 3} ${435 - i * 10} 640 ${109 + i * 3}`;
        return <path key={i} stroke={stroke} d={path} />;
      })}
    </g>
  );
}

const Illustration = memo(function Illustration({ kind }: Pick<ProjectItem, "kind">) {
  const Drawing = {
    hubclaw: Orbit,
    dashboard: Terrain,
    sat: Hyperboloid,
    polyglot: Contours,
    assembly: Contours,
    scheduler: Contours
  }[kind];

  return (
    <div className={styles.plate} aria-hidden="true">
      <svg viewBox="0 0 600 340" fill="none" stroke="var(--ink)">
        <Drawing kind={kind} />
      </svg>
    </div>
  );
});

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M5 19 19 5M5 5h14v14" />
    </svg>
  );
}

function Metadata({ project }: { project: ProjectItem }) {
  return (
    <p className={styles.meta}>
      {project.company}<span> / </span><time>{project.year}</time>
    </p>
  );
}

function Topics({ tags }: Pick<ProjectItem, "tags">) {
  return (
    <ul className={styles.topics} aria-label="Project topics">
      {tags.map((tag) => <li key={tag}>{tag}</li>)}
    </ul>
  );
}

function ProjectDetails({ project, next }: { project: ProjectItem; next: () => void }) {
  return (
    <div className={styles.copy}>
      <h3 id="project-heading" aria-live="polite">{project.name}</h3>
      <ProjectPreview kind={project.kind} />
      <p className={styles.category}>{project.category}</p>
      <p className={styles.lead}>{project.summary}</p>
      {project.details.map((detail) => <p key={detail}>{detail}</p>)}
      <Topics tags={project.tags} />
      <div className={styles.actions}>
        {project.link && (
          <a className={styles.link} href={project.link.href}>
            {project.link.label} <Arrow />
          </a>
        )}
        <button type="button" className={styles.next} onClick={next}>
          Next project <Arrow />
        </button>
      </div>
    </div>
  );
}

type ProjectGalleryProps = {
  selected: number | null;
  onSelect: (project: number | null) => void;
};

export function ProjectGallery({ selected, onSelect }: ProjectGalleryProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const panel = dialog.current;
    if (!panel) return;
    if (selected === null) {
      panel.close();
      return;
    }
    if (!panel.open) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      panel.showModal();
    }
    panel.scrollTo(0, 0);
    closeButton.current?.focus({ preventScroll: true });
  }, [selected]);

  return (
    <section id="projects" className="section-shell" aria-labelledby="projects-heading">
      <h2 className="section-title" id="projects-heading">Selected work<span className={styles.period}>.</span></h2>
      {collections.map(({ id, title }) => (
        <section key={id} className={styles.collection} aria-labelledby={`work-${id}`}>
          <h3 id={`work-${id}`}>{title}</h3>
          <div className={styles.gallery}>
            {projects.map((project, index) => {
              if (project.collection !== id) return null;
              return (
                <article key={project.kind}>
                  <Illustration kind={project.kind} />
                  <Metadata project={project} />
                  <h4>
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      aria-label={`View ${project.name} project details`}
                      onClick={(event) => {
                        event.currentTarget.focus({ preventScroll: true });
                        onSelect(index);
                      }}
                    >
                      {project.name}
                    </button>
                  </h4>
                  <span className={styles.arrow}><Arrow /></span>
                  <p className={styles.summary}>{project.summary}</p>
                  <Topics tags={project.tags.slice(0, 3)} />
                </article>
              );
            })}
          </div>
        </section>
      ))}
      <dialog
        className={styles.dialog}
        ref={dialog}
        aria-labelledby="project-heading"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={(event) => {
          if (event.currentTarget.open) return;
          opener.current?.focus({ preventScroll: true });
          opener.current = null;
          if (selected !== null) onSelect(null);
        }}
      >
        <div className={styles.dialogHeader}>
          {selected !== null && <Metadata project={projects[selected]} />}
          <button
            type="button"
            aria-label="Close project details"
            ref={closeButton}
            className={styles.close}
            onClick={() => dialog.current?.close()}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="1.6">
              <path d="m6 6 12 12M6 18 18 6" />
            </svg>
          </button>
        </div>
        {selected !== null && (
          <ProjectDetails
            project={projects[selected]}
            next={() => onSelect((selected + 1) % projects.length)}
          />
        )}
      </dialog>
    </section>
  );
}
