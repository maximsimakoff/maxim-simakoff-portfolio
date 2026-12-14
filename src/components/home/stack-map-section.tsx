"use client";

import { useEffect, useState } from "react";
import { portfolioContent } from "@/content/portfolio";
import { Monogram } from "../marks";
import styles from "./background-sections.module.css";

const { clouds, skills, tools } = portfolioContent;
const chips = skills.map(({ label, items }, index) => ({
  label,
  name: index === 0 ? "Cloud" : items[0].replace("Microsoft Graph", "MS Graph"),
  id: `stack-${index}`
}));

// Mirror the upper-left traces into the four corners of the circuit.
const traces = [
  Array.from({ length: 5 }, (_, i) =>
    `M166 ${42 + 8*i}H${226 - 8*i}l${49 + 2*i} ${49 + 2*i}V226`),
  Array.from({ length: 5 }, (_, i) =>
    `M166 ${158 + 8*i}H${191 - 5*i}l17 17V${234 + 6*i}l10 10H222`),
  Array.from({ length: 5 }, (_, i) => `M166 ${274 + 8*i}H218`)
].map((lanes) => lanes.join(""));

function StackDiagram({ active, onSelect }: { active: number | null; onSelect: (index: number) => void }) {
  return (
    <div className={styles.diagram} role="group" aria-label="Stack by technology">
      <svg viewBox="0 0 564 580" aria-hidden="true" fill="none" stroke="currentColor">
        <defs>
          <g id="stack-pins" strokeWidth="9" strokeDasharray="4 4">
            <path d="M32 22H156M32 94H156M18 32V84M170 32V84" />
          </g>
          <g id="stack-vias">
            <path d="M65 97v9l10 10h59m-48-19v5l6 6h12M181 101l22 22v11m-41-40 28 28v19" />
            <circle cx="137" cy="116" r="3" />
            <circle cx="107" cy="108" r="3" />
            <circle cx="180" cy="101" r="3" />
            <circle cx="203" cy="137" r="3" />
            <circle cx="190" cy="144" r="3" />
          </g>
        </defs>
        {chips.map(({ id }, index) => {
          const row = Math.floor(index / 2);
          const right = index % 2 === 1;
          const bottom = row > 2;
          const offset = Math.min(row, 4 - row);
          const path = traces[offset];
          return (
            <g key={id} transform={`translate(${right ? 564 : 0} ${bottom ? 580 : 0}) scale(${right ? -1 : 1} ${bottom ? -1 : 1})`}>
              {offset < 2 && <use href="#stack-vias" y={offset * 116} opacity=".45" />}
              <g className={styles.wires} data-active={active === index}>
                <use href="#stack-pins" y={offset * 116} />
                <path d={path} strokeWidth="1.4" />
                {active === index && <path className={styles.signal} d={path} strokeDasharray="12 94" strokeWidth="2" />}
              </g>
            </g>
          );
        })}
        <g transform="translate(0 80)">
          <path d="M234 150h96M234 270h96M222 162v96M342 162v96" strokeWidth="8" strokeDasharray="4 4" />
          <path d="M226 166l12-12h100v112H226Z" strokeWidth="1.5" />
          <path d="M236 170l6-6h86v92h-92Z" strokeDasharray="3 3" />
          <circle cx="245" cy="173" r="3" />
        </g>
      </svg>
      <span className={styles.processor}><Monogram /></span>
      {chips.map(({ id, name, label }, index) => (
        <button
          type="button"
          key={id}
          aria-controls={id}
          aria-label={`${name}, ${label}`}
          aria-pressed={active === index}
          onClick={() => onSelect(index)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

export function StackMapSection() {
  const [active, setActive] = useState<number | null>(1);
  const [reveal, setReveal] = useState(false);
  function toggle(index: number) {
    setActive((current) => current === index ? null : index);
  }

  // Wait for the previous row to fold up before locating the newly opened one.
  useEffect(() => {
    if (!reveal || active === null) return;
    const panel = document.getElementById(chips[active].id);
    if (!panel) return;
    let cancelled = false;
    Promise.allSettled(panel.getAnimations().map((animation) => animation.finished)).then(() => {
      if (cancelled) return;
      panel.parentElement?.scrollIntoView({ block: "nearest" });
    });
    return () => { cancelled = true; };
  }, [active, reveal]);

  return (
    <section id="systems" className={styles.systems} aria-labelledby="stack">
      <h3 className="section-title" id="stack">Tools &amp; platforms</h3>
      <div className={styles.stack}>
        <StackDiagram active={active} onSelect={(index) => {
          setReveal(true);
          toggle(index);
        }} />
        <div>
          {chips.map(({ id, label }, index) => {
            const expanded = index === active;
            const tool = tools[index - 1];
            return (
              <div className={styles.item} key={id}>
                <h4>
                  <button type="button" aria-expanded={expanded} aria-controls={id} onClick={() => {
                    setReveal(false);
                    toggle(index);
                  }}>
                    {label}
                    <span aria-hidden="true" className={styles.toggle} />
                  </button>
                </h4>
                <div className={styles.panel} id={id} aria-hidden={!expanded}>
                  <div>
                    {index === 0 ? (
                      <dl>
                        {clouds.map(({ name, services }) => (
                          <div key={name}>
                            <dt>{name}</dt>
                            <dd>{services.join(" · ")}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : <p>{[...tool.highlights, ...tool.additional].join(", ")}</p>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
