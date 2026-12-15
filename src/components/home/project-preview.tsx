"use client";

import { useId, useState } from "react";
import { portfolioContent, type ProjectKind } from "@/content/portfolio";
import styles from "./project-preview.module.css";

const queries = [
  { query: "next follow-up", answer: "Send the pilot brief", source: "meeting-notes.md" },
  { query: "account owner", answer: "Research team", source: "sample-contact.json" },
  { query: "pilot status", answer: "In technical review", source: "pipeline-notes.md" }
];

function crmSearch(step: number) {
  const { query, answer, source } = queries[step];
  return {
    summary: `Sample CRM search for ${query}. ${answer}. Cited from ${source}.`,
    view: (
      <div className={styles.terminal}>
        <p className={styles.heading}>HubClaw <small>SAMPLE CRM</small></p>
        <p><b>❯</b> find &quot;{query}&quot;</p>
        <p className={styles.result}><b>↳</b> {answer}</p>
        <p className={styles.citation}>[1] {source}</p>
      </div>
    )
  };
}

const datasets = [
  { title: "Portfolio value", millions: [12, 16, 14, 19], ceiling: 22 },
  { title: "Contributions", millions: [3, 6, 4, 5], ceiling: 7 },
  { title: "Distributions", millions: [2, 1, 3, 4], ceiling: 5 }
];

function report(step: number) {
  const { title, millions, ceiling } = datasets[step];
  const points = millions.map((amount, i) => `${50 + 100 * i},${70 - 66 * amount / ceiling}`).join(" ");
  const values = millions.map((amount, i) => `Quarter ${i + 1}, ${amount}`).join(". ");
  return {
    summary: `Illustrative ${title.toLowerCase()}, in millions of dollars. ${values}.`,
    view: (
      <>
        <p className={styles.heading}>{title} <small>LP<b>.</b></small></p>
        <svg className={styles.chart} viewBox="0 0 400 70" preserveAspectRatio="none" fill="none">
          <path d="M0 12H400M0 40H400M0 69H400" stroke="var(--line)" strokeDasharray="3 4" />
          <polygon points={`50,70 ${points} 350,70`} fill="var(--accent)" fillOpacity=".12" />
          <polyline className={styles.trace} pathLength="1" points={points} />
          {millions.map((amount, i) => (
            <circle key={i} cx={50 + 100 * i} cy={70 - 66 * amount / ceiling} r="3" fill="var(--ink)" />
          ))}
        </svg>
        <div className={styles.values}>
          {millions.map((amount, i) => <span key={i}>Q{i + 1} <strong>${amount}m</strong></span>)}
        </div>
      </>
    )
  };
}

const exercises = [
  {
    equation: "y = (x − 1)²", question: "Find the vertex.", answer: "(1, 0)",
    description: "The parabola has its vertex at (1, 0).",
    start: -1.22, end: 3, point: [1, 0], fn: (x: number) => (x - 1) ** 2
  },
  {
    equation: "y = 2x + 1", question: "Find the y-intercept.", answer: "(0, 1)",
    description: "The line crosses the y-axis at (0, 1).",
    start: -1, end: 2, point: [0, 1], fn: (x: number) => 2 * x + 1
  },
  {
    equation: "y = |x + 1|", question: "Find the x-intercept.", answer: "(−1, 0)",
    description: "The absolute value graph touches the x-axis at (negative 1, 0).",
    start: -3, end: 3, point: [-1, 0], fn: (x: number) => Math.abs(x + 1)
  }
];

function exercise(step: number) {
  const { equation, question, answer, description, start, end, point, fn } = exercises[step];
  const points = Array.from({ length: 61 }, (_, i) => {
    const x = start + (end - start) * i / 60;
    return `${60 + 18 * x},${95 - 17 * fn(x)}`;
  });
  return {
    summary: `${equation}. ${question} ${description}`,
    view: (
      <div className={styles.exercise}>
        <div>
          <strong>{equation}</strong>
          <p>{question}</p>
          <p>Answer <b>{answer}</b></p>
        </div>
        <svg viewBox="0 0 120 116" fill="none">
          <path d="M4 95H116M60 5V114" stroke="var(--muted)" />
          <polyline className={styles.trace} pathLength="1" points={points.join(" ")} />
          <circle cx={60 + 18 * point[0]} cy={95 - 17 * point[1]} r="4" fill="var(--ink)" />
        </svg>
      </div>
    )
  };
}

const languages = [
  { language: "Python", file: "inc.py", code: "def inc(n):\n    return n + 1" },
  { language: "JavaScript", file: "inc.js", code: "const inc = n =>\n  n + 1;" }
];

function translation(step: number) {
  const { language, file, code } = languages[step];
  return {
    summary: `A C function that adds one to its argument is translated into ${language}.`,
    view: (
      <>
        <p className={styles.heading}>Polyglot <small>{file}</small></p>
        <div className={styles.editor}>
          <div><b>C</b><pre>{"int inc(int n) {\n  return n + 1;\n}"}</pre></div>
          <div><b>{language}</b><pre>{code}</pre></div>
        </div>
      </>
    )
  };
}

const instructions = ["MOV EAX, 3", "PUSH EAX", "ADD EAX, 2", "POP EBX"];
const registers = [
  { eax: 0, ebx: 0, stack: null, changed: "", summary: "Ready. Both registers are zero, the stack is empty, and MOV EAX, 3 is next." },
  { eax: 3, ebx: 0, stack: null, changed: "EAX", summary: "MOV set EAX to 3. PUSH EAX is next." },
  { eax: 3, ebx: 0, stack: 3, changed: "STACK", summary: "PUSH copied 3 onto the stack. ADD EAX, 2 is next." },
  { eax: 5, ebx: 0, stack: 3, changed: "EAX", summary: "ADD set EAX to 5. The stack still holds 3. POP EBX is next." },
  { eax: 5, ebx: 3, stack: null, changed: "EBX", summary: "POP moved 3 into EBX and emptied the stack. The program has finished with EAX equal to 5." }
];

function execution(step: number) {
  const { eax, ebx, stack, changed, summary } = registers[step];
  const values = { EAX: String(eax).padStart(2, "0"), EBX: String(ebx).padStart(2, "0"), STACK: `[${stack ?? " "}]` };
  return {
    summary,
    view: (
      <>
        <p className={styles.heading}>x86 <small>{step === instructions.length ? "Complete" : "Next instruction"}</small></p>
        <div className={styles.debugger}>
          <ol>
            {instructions.map((text, i) => <li key={text} data-next={step === i}>{text}</li>)}
          </ol>
          <dl>
            {Object.entries(values).map(([label, value]) => (
              <div key={label} data-changed={changed === label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </div>
      </>
    )
  };
}

const schedules = [
  {
    name: "Arrival order", finish: 8,
    lanes: [[["A", 0, 4], ["D", 4, 8]], [["B", 0, 2], ["C", 2, 4]]],
    summary: "Arrival order. Core 0 runs A then D. Core 1 runs B then C and becomes idle. All four jobs finish in eight ticks."
  },
  {
    name: "Shortest job first", finish: 6,
    lanes: [[["B", 0, 2], ["A", 2, 6]], [["C", 0, 2], ["D", 2, 6]]],
    summary: "Shortest job first. B and C run first, then A and D run together. All four jobs finish in six ticks."
  },
  {
    name: "Round robin", finish: 6,
    lanes: [[["A", 0, 2], ["C", 2, 4], ["A", 4, 6]], [["B", 0, 2], ["D", 2, 4], ["D", 4, 6]]],
    summary: "Round robin with a two-tick quantum. The core pairs run A and B, C and D, then A and D. All four jobs finish in six ticks."
  }
] as const;

function timeline(step: number) {
  const { name, finish, lanes, summary } = schedules[step];
  return {
    summary,
    view: (
      <>
        <p className={styles.heading}>{name} <small>{finish} ticks</small></p>
        <div className={styles.timeline}>
          {lanes.map((lane, i) => (
            <div key={i} className={styles.lane}>
              <span>CPU {i}</span>
              {lane.map(([job, start, end]) => (
                <b key={start} data-job={job} style={{ gridColumn: `${start + 2} / ${end + 2}` }}>{job}</b>
              ))}
            </div>
          ))}
          <div className={styles.ticks}>
            {[0, 2, 4, 6, 8].map((tick) => <span key={tick}>{tick}</span>)}
          </div>
        </div>
      </>
    )
  };
}

const demos = {
  hubclaw: { title: "hubclaw.sh", action: "Next query", count: queries.length, sample: crmSearch },
  dashboard: { title: "lp_dashboard · sample data", action: "Change dataset", count: datasets.length, sample: report },
  sat: { title: "SMARTSTART SAT MATH", action: "Next exercise", count: exercises.length, sample: exercise },
  polyglot: { title: "polyglot.editor", action: "Change language", count: languages.length, sample: translation },
  assembly: { title: "instruction.step", action: "Step instruction", count: registers.length, sample: execution },
  scheduler: { title: "process.timeline", action: "Switch schedule", count: schedules.length, sample: timeline }
};

function Demo({ kind }: { kind: ProjectKind }) {
  const [step, setStep] = useState(0);
  const description = useId();
  const project = portfolioContent.projects.find((item) => item.kind === kind);
  const { title, action, count, sample } = demos[kind];
  const { view, summary } = sample(step);

  return (
    <div className={styles.preview}>
      <p className={styles.title}>{title}</p>
      <div className={styles.stage} key={step} aria-hidden="true">{view}</div>
      <div className={styles.controls}>
        <span className="sr-only" id={description} role="status" aria-atomic="true">{summary}</span>
        <span>{step + 1} / {count}</span>
        <button
          type="button"
          aria-label={project && `${action} in the ${project.name} preview`}
          aria-describedby={description}
          onClick={() => setStep((current) => (current + 1) % count)}
        >
          {action} <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}

export function ProjectPreview({ kind }: { kind: ProjectKind }) {
  return <Demo key={kind} kind={kind} />;
}
