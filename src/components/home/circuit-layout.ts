import type { ProjectKind } from "@/content/portfolio";

// Dimensions are in board space, with the origin at the centre of the PCB.
export type Point = [number, number];
export type Part = {
  kind: "processor" | "memory" | "socket" | "capacitor" | "connector" | "resistor";
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
};
export type Board = { parts: Part[]; tracks: Point[][] };

export const mounts: Point[] = [[-147, -117], [147, -117], [147, 117], [-147, 117]];

// Keep each circuit attached to its project when the gallery order changes.
const layouts: Record<ProjectKind, number> = {
  hubclaw: 0, dashboard: 1, polyglot: 2, assembly: 3, scheduler: 4, sat: 5
};

export function makeBoard(kind: ProjectKind, layer: number): Board {
  const project = layouts[kind];
  const parts: Part[] = [];
  const tracks: Point[][] = [];
  const variant = (project + layer * 2) % 5;

  function part(kind: Part["kind"], x: number, z: number, w: number, d: number, h: number) {
    parts.push({ kind, x, z, width: w, depth: d, height: h });
  }

  // Fan out from each processor in parallel lanes with 45-degree bends.
  function processor(x: number, z: number, size: number, count: number, reach: number) {
    part("processor", x, z, size, size, size * .185);
    const pad = size / 2;
    for (let side = 0; side < 4; side++) {
      const axisX = [1, 0, -1, 0][side];
      const axisZ = [0, 1, 0, -1][side];
      function pin(out: number, across: number): Point {
        return [x + axisX * out - axisZ * across, z + axisZ * out + axisX * across];
      }
      for (let i = 0; i < count; i++) {
        const lane = (i + .5) / count - .5;
        const inner = lane * size * .9;
        const outer = lane * reach * 1.4;
        const bend = pad + 7 + (1 - Math.abs(lane) * 2) * 11;
        const end = Math.max(bend + Math.abs(outer - inner) + 3, reach - ((i * 7 + side * 5 + variant) % 4) * 4);
        tracks.push([
          pin(pad + 2, inner), pin(bend, inner),
          pin(bend + Math.abs(outer - inner), outer), pin(end, outer)
        ]);
      }
    }
  }

  function bus(x: number, z: number, bend: number, span: number, count: number, across = false) {
    for (let i = 0; i < count; i++) {
      const offset = i * 5.3;
      const path: Point[] = [
        [x + offset, z], [x + offset, z + span * .38 - offset * .42],
        [x + offset + bend, z + span * .38 + Math.abs(bend) - offset * .42],
        [x + offset + bend, z + span]
      ];
      tracks.push(across ? path.map(([a, b]) => [b, a]) : path);
    }
  }

  function capacitors(x: number, z: number) {
    for (let i = 0; i < 6; i++) {
      part("capacitor", x + (i % 3) * 21, z + Math.floor(i / 3) * 22, 16, 16, i % 3 === 1 ? 22 : 28);
    }
  }

  function memory(x: number, z: number, count: number, height: number) {
    for (let i = 0; i < count; i++) part("memory", x + i * 23, z, 18, 72, height);
  }

  if (layer === 1) {
    if (kind === "hubclaw") processor(0, 0, 86, 16, 122);
    if (kind === "dashboard") {
      processor(-40, 0, 69, 12, 100);
      memory(83, 0, 3, 15);
    }
    if (kind === "sat") {
      processor(0, -30, 64, 13, 91);
      memory(-119, 27, 2, 13);
      memory(96, 27, 2, 13);
      for (const x of [-53, 0, 53]) part("socket", x, 80, 39, 36, 7);
    }
    if (kind === "polyglot") {
      processor(-68, -34, 46, 9, 79);
      processor(68, 34, 46, 9, 79);
    }
    if (kind === "assembly") {
      processor(0, -18, 74, 14, 96);
      part("socket", 0, 95, 109, 26, 8);
      bus(-23, 65, 8, 30, 9);
    }
    if (kind === "scheduler") {
      for (const x of [-72, 72]) for (const z of [-55, 55]) processor(x, z, 34, 6, 53);
    }
    for (const x of [-125, 125]) {
      for (const z of [-94, 94]) part("socket", x, z, 27, 18, 9);
    }
  } else {
    // Data and I/O layers use different component populations and routing.
    const flip = project % 2 === 0 ? 1 : -1;
    bus(-48, -112, 39, 224, 7);
    bus(-33, -137, 30, 122, 5, true);
    bus(65, -93, -27, 195, 5);
    bus(49, -115, 19, 105, 4, true);
    bus(13, 68, -21, 64, 6, true);
    bus(-81, 14, 18, 118, 4, true);
    bus(-119, 33, -10, 61, 4);

    if (layer === 0) {
      part("memory", -93 * flip, 0, 43, 95, 16);
      part("socket", 36 * flip, -2, 50, 83, 7);
      for (let i = 0; i <= (project % 3) + 1; i++) {
        part("connector", (-75 + 49 * i) * flip, -98, 38, 23, 20);
      }
      if (project === 0 || project === 3) {
        part("socket", 114 * flip, -53, 26, 47, 12);
        part("connector", 109 * flip, 65, 28, 50, 9);
      } else if (project === 2) capacitors(80, -22);
      else memory(flip === 1 ? 80 : -125, 15, project === 1 ? 3 : 2, 13);
    } else {
      if (project === 0 || project === 4) capacitors(-104, 53);
      else memory(-110, 48, 3, 11);
      part("socket", -85, -60, 63, 45, 10);
      if (project === 0 || project === 1) {
        part("memory", 83, -53, 84, 62, project === 0 ? 23 : 11);
      } else memory(52, -50, project === 3 ? 4 : 3, 18);
      part("socket", 95, 60, 67, 38, 14);
      if (project === 3) part("connector", -9, 27, 35, 46, 18);
    }
  }

  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 19; i++) {
      if ((i + variant) % 7 === 0) continue;
      const z = -91 + 10 * i;
      part("resistor", side * 147, z, 10, 4.8, i % 6 === 0 ? 6 : 3);
    }
    for (let bank = 0; bank < 2; bank++) {
      part("connector", (bank === 0 ? -1 : 1) * 87, side * 116, 55, 11, 6);
    }
  }
  return { parts, tracks };
}
