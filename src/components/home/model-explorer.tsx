"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { portfolioContent, type ProjectKind } from "@/content/portfolio";
import { Arrow } from "../marks";
import type { createCircuit, ViewOptions } from "./circuit-world";
import { ProjectDiagram } from "./project-diagram";
import { runDiagram } from "./live-diagram";
import styles from "./hero.module.css";

const systems = portfolioContent.projects;
const minZoom = .75, maxZoom = 2.25;
const limitZoom = (value: number) => Math.max(minZoom, Math.min(maxZoom, value));
type PickLayer = (index: number | null) => void;

function DiagramFallback({ project, selected, select }: {
  project: ProjectKind; selected: number | null; select: PickLayer
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef<ReturnType<typeof runDiagram> | null>(null);
  useEffect(() => {
    const diagram = runDiagram(canvas.current!, project, select);
    drawing.current = diagram;
    return () => diagram.dispose();
  }, [project, select]);
  useEffect(() => { drawing.current?.highlight(selected); }, [selected, project]);
  return <canvas ref={canvas} width="614" height="520" title="Drag to rotate" aria-hidden="true" />;
}

const icons = {
  stack: "m3 7 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 17l9 5 9-5",
  separate: "m3 12 9-4 9 4-9 4-9-4Zm6-7 3-3 3 3m-6 14 3 3 3-3",
  reset: "M3 5v6h6m-6 0a9 9 0 1 1 2 7",
  expand: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  close: "M5 5l14 14M19 5 5 19",
  minus: "M5 12h14",
  plus: "M5 12h14M12 5v14"
};

function Tool({ icon, label, action, disabled = false }: {
  icon: keyof typeof icons; label: string; action: () => void; disabled?: boolean
}) {
  return (
    <button type="button" aria-label={label} title={label} onClick={action} disabled={disabled}>
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor"
        strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={icons[icon]} />
      </svg>
    </button>
  );
}

export function ModelExplorer({ onOpen, paused }: { onOpen: (index: number) => void; paused: boolean }) {
  const [project, setProject] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [packed, setPacked] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [mode, setMode] = useState<"loading" | "3d" | "fallback">("loading");
  const world = useRef<ReturnType<typeof createCircuit> | null>(null);
  const viewer = useRef<HTMLDivElement>(null);
  const inline = useRef<HTMLDivElement>(null);
  const large = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const guides = useRef<SVGSVGElement>(null);
  const model = systems[project];
  const boards = model.kind === "hubclaw";
  const select = useCallback<PickLayer>((index) => {
    setSelected((current) => current === index ? null : index);
    setZoom(1);
  }, []);
  const view = useRef<ViewOptions>({ project: model.kind, selected, packed, expanded, paused, zoom });

  // The dialog and the hero share a single WebGL context. Moving the existing
  // canvas also preserves the camera, animation clock and loaded textures.
  useLayoutEffect(() => {
    const panel = dialog.current!;
    const canvas = world.current?.canvas;
    if (expanded) {
      if (!panel.open) panel.showModal();
      if (canvas && canvas.parentNode !== large.current) large.current!.append(canvas);
    } else {
      if (canvas && canvas.parentNode !== inline.current) inline.current!.append(canvas);
      if (panel.open) panel.close();
    }
    view.current = { project: model.kind, selected, packed, expanded, paused, zoom };
    world.current?.options(view.current);
  }, [model.kind, selected, packed, expanded, paused, zoom]);

  useEffect(() => {
    let gone = false;
    const canvas = document.createElement("canvas");
    canvas.tabIndex = 0;
    canvas.onblur = () => { delete canvas.dataset.pointer; };
    canvas.setAttribute("role", "group");
    function fallback() {
      if (gone) return;
      world.current?.dispose();
      world.current = null;
      canvas.remove();
      setExpanded(false);
      setPacked(false);
      setHovered(null);
      setMode("fallback");
    }
    const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!context) {
      fallback();
      return;
    }
    canvas.addEventListener("webglcontextlost", fallback);
    import("./circuit-world").then(({ createCircuit }) => {
      if (gone || context.isContextLost()) return;
      inline.current!.append(canvas);
      const lines = Array.from(guides.current!.querySelectorAll("path"));
      const renderer = createCircuit(canvas, context, lines, select, setHovered);
      world.current = renderer;
      renderer.options(view.current);
      setMode("3d");
    }).catch(fallback);
    return () => {
      gone = true;
      canvas.removeEventListener("webglcontextlost", fallback);
      world.current?.dispose();
      world.current = null;
      canvas.remove();
    };
  }, [select]);

  // Leave scrolling and native pinch zoom alone on the portfolio itself.
  useEffect(() => {
    if (!expanded) return;
    const surface = large.current!;
    let span = 0;
    function wheel(event: WheelEvent) {
      event.preventDefault();
      const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? surface.clientHeight : 1;
      const speed = event.ctrlKey ? .01 : .0018;
      const factor = Math.exp(-event.deltaY * units * speed);
      setZoom(current => limitZoom(current * factor));
    }
    function pinch(event: TouchEvent) {
      if (event.touches.length !== 2) {
        span = 0;
        return;
      }
      const [a, b] = event.touches;
      const next = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
      if (span && next) {
        const factor = next / span;
        setZoom(current => limitZoom(current * factor));
      }
      span = next;
    }
    surface.addEventListener("wheel", wheel, { passive: false });
    surface.addEventListener("touchstart", pinch);
    surface.addEventListener("touchmove", pinch);
    surface.addEventListener("touchend", pinch);
    surface.addEventListener("touchcancel", pinch);
    return () => {
      surface.removeEventListener("wheel", wheel);
      surface.removeEventListener("touchstart", pinch);
      surface.removeEventListener("touchmove", pinch);
      surface.removeEventListener("touchend", pinch);
      surface.removeEventListener("touchcancel", pinch);
    };
  }, [expanded]);

  useEffect(() => {
    if (selected === null || expanded) return;
    // Only the 3D canvas takes keyboard focus. Keep Escape available after
    // picking a board directly on the fallback drawing.
    if (mode === "fallback") {
      viewer.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus({ preventScroll: true });
    }
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !viewer.current?.contains(event.target)) select(null);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [mode, expanded, selected, select]);

  function advance(direction: number) {
    setProject((current) => (current + direction + systems.length) % systems.length);
    setSelected(null);
    setPacked(false);
    setZoom(1);
  }

  function reset() {
    setSelected(null);
    setPacked(false);
    setZoom(1);
    world.current?.reset();
  }

  function pack() {
    setSelected(null);
    setZoom(1);
    setPacked((current) => !current);
  }

  function controls(full: boolean) {
    const separate = boards ? packed : !packed;
    const target = boards ? "layers" : "parts";
    return (
      <div className={styles.tools}>
        <Tool icon={separate ? "separate" : "stack"} label={`${separate ? "Separate" : "Assemble"} ${target}`} action={pack} />
        <Tool icon="reset" label="Reset view" action={reset} />
        {!full && <Tool icon="expand" label={boards ? "Enlarge circuit" : "Enlarge model"} action={() => setExpanded(true)} />}
      </div>
    );
  }

  return (
    <div className={styles.explorer} role="group" aria-label="Interactive project models" ref={viewer}
      data-renderer={mode}
      onKeyDown={(e) => {
        if (e.key === "Escape" && selected !== null) {
          e.preventDefault();
          select(null);
        }
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && !expanded) select(null);
      }}
    >
      <div className={styles.assembly} data-packed={packed && selected === null}>
        <div ref={inline} className={styles.surface} />
        {mode === "fallback" && (model.kind === "hubclaw"
          ? <DiagramFallback project={model.kind} selected={selected} select={select} />
          : <ProjectDiagram key={model.kind} project={model.kind} selected={selected} select={select} />)}
        <svg ref={guides} className={styles.guides} viewBox="0 0 614 520" aria-hidden="true">
          <defs>
            <marker id="contact-pin" markerWidth="5" markerHeight="5" refX="2.5" refY="2.5">
              <rect width="5" height="5" fill="var(--accent)" />
            </marker>
          </defs>
          {model.layers.map((_, i) => (
            <path key={i} opacity={selected === null || selected === i ? 1 : 0}
              markerStart="url(#contact-pin)" markerEnd="url(#contact-pin)" />
          ))}
        </svg>
        {model.layers.map(([label, detail], index) => (
          <div key={label} className={styles.layer} style={{ top: `${(95 + 145 * index) / 5.2}%` }}
            data-hovered={hovered === index}>
            <button type="button" aria-label={`Explore ${label}${boards ? " layer" : ""}`}
              aria-expanded={selected === index} aria-controls={`layer-${index}`}
              onPointerEnter={() => world.current?.preview(index)}
              onPointerLeave={() => world.current?.preview(null)}
              onClick={() => select(index)}>
              {label}
            </button>
            {mode === "fallback" && <p id={`layer-${index}`} hidden={selected !== index}>{detail}</p>}
          </div>
        ))}
        {mode === "3d" && model.layers.map(([, detail], index) => (
          <div className={styles.caption} key={index} id={`layer-${index}`} hidden={selected !== index}>
            <p role="status">{detail}</p>
            <Tool icon="close" label={boards ? "Show all layers" : "Show all parts"} action={() => select(null)} />
          </div>
        ))}
      </div>
      <div className={styles.bar}>
        <div className={styles.selector} onKeyDown={(event) => {
          if (event.key === "ArrowLeft") advance(-1);
          if (event.key === "ArrowRight") advance(1);
        }}>
          <button type="button" aria-label="Previous model" onClick={() => advance(-1)}>
            <Arrow angle={180} size={22} />
          </button>
          <button type="button" className={styles.openProject} aria-haspopup="dialog"
            aria-label={`Open ${model.name} project`}
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              onOpen(project);
            }}>
            <span aria-live="polite"><span key={model.name}>{model.name}</span></span>
            <Arrow size={15} />
          </button>
          <button type="button" aria-label="Next model" onClick={() => advance(1)}>
            <Arrow angle={0} size={22} />
          </button>
        </div>
        {mode === "3d" && controls(false)}
      </div>
      <dialog className={styles.inspector} aria-label={boards ? "Circuit inspector" : "Model inspector"} ref={dialog}
        onCancel={(e) => { e.preventDefault(); setExpanded(false); }}>
        <div className={styles.inspectorHead}>
          <div className={styles.tools}>
            <button type="button" aria-label="Previous model" onClick={() => advance(-1)}><Arrow angle={180}/></button>
            <span aria-live="polite">{model.name}</span>
            <button type="button" aria-label="Next model" onClick={() => advance(1)}><Arrow angle={0}/></button>
          </div>
          <Tool icon="close" label="Close inspector" action={() => setExpanded(false)} />
        </div>
        <div ref={large} className={styles.large} />
        <div className={styles.readout} role="status">
          {selected !== null ? model.layers[selected][1] : `Drag to rotate · Scroll or pinch to zoom · Select a ${boards ? "layer" : "part"}`}
        </div>
        <div className={styles.inspectorBar}>
          {controls(true)}
          <div className={styles.layers}>
            {model.layers.map(([label], index) => (
              <button key={label} type="button" aria-pressed={selected === index} onClick={() => select(index)}>{label}</button>
            ))}
          </div>
          <div className={styles.tools}>
            <Tool icon="minus" label="Zoom out" disabled={zoom <= minZoom} action={() => setZoom(limitZoom(zoom - .25))} />
            <button type="button" aria-label="Reset zoom" onClick={() => setZoom(1)}>{Math.round(zoom * 100)}%</button>
            <Tool icon="plus" label="Zoom in" disabled={zoom >= maxZoom} action={() => setZoom(limitZoom(zoom + .25))} />
          </div>
        </div>
      </dialog>
    </div>
  );
}
