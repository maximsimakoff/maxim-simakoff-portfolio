import { monogramPath } from "../marks";
import { type Board, type Part, type Point, mounts } from "./circuit-layout";

const metal = {
  face: "#111418", edge: "#eef2f5", side: "#727b87", line: "#bbc1c8",
  low: "#383f48", shadow: "#040506", light: "#ffffff"
};
const copper = {
  face: "#430e02", edge: "#ff8154", side: "#ed380d", line: "#ff4720",
  low: "#7b1b04", shadow: "#0e0100", light: "#ffe3bf"
};

export const tileWidth = 456;
export const tileHeight = 250;

export function camera(angle: number, pitch: number) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const tilt = Math.sin(pitch);
  const lift = Math.cos(pitch);
  return {
    c, s, tilt, lift,
    project(x: number, z: number, height = 0): Point {
      return [x * c - z * s, (x * s + z * c) * tilt - height * lift];
    }
  };
}

type View = ReturnType<typeof camera>;
type Paint = string | CanvasGradient;

// Draw the side faces in screen space and project the upper surfaces onto
// their local planes. The camera stays in the positive x,z quadrant.
export function paintBoard(
  ctx: CanvasRenderingContext2D,
  components: CanvasRenderingContext2D,
  board: Board,
  view: View,
  lit: boolean
) {
  const ink = lit ? copper : metal;
  const { project, c, s, tilt, lift } = view;
  for (const surface of [ctx, components]) {
    surface.clearRect(-tileWidth / 2, -tileHeight / 2, tileWidth, tileHeight);
    surface.lineJoin = "round";
    surface.lineCap = "round";
  }

  function finish(start: number, end: number) {
    const metal = ctx.createLinearGradient(start, 0, end, 0);
    metal.addColorStop(0, ink.shadow);
    metal.addColorStop(.16, ink.low);
    metal.addColorStop(.27, ink.side);
    metal.addColorStop(.31, ink.edge);
    metal.addColorStop(.39, ink.side);
    metal.addColorStop(.6, ink.low);
    metal.addColorStop(.9, ink.face);
    metal.addColorStop(1, ink.side);
    return metal;
  }

  function plane(height: number) {
    ctx.save();
    ctx.transform(c, s * tilt, -s, c * tilt, 0, -height * lift);
  }

  function rect(x: number, z: number, w: number, d: number, color: Paint) {
    ctx.fillStyle = color;
    ctx.fillRect(x - w / 2, z - d / 2, w, d);
  }

  function frame(x: number, z: number, w: number, d: number, color: string, weight = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.strokeRect(x - w / 2, z - d / 2, w, d);
  }

  function pad(x: number, z: number, r: number, color: string) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, z, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function wall(a: Point, b: Point, h: number, color: Paint, pins = 0) {
    const dy = h * lift;
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.lineTo(b[0], b[1] + dy);
    ctx.lineTo(a[0], a[1] + dy);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = .65;
    ctx.strokeStyle = ink.line;
    ctx.stroke();
    if (!pins) return;
    ctx.beginPath();
    for (let n = 0; n < pins; n++) {
      const t = (n + .5) / pins;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      ctx.moveTo(x, y + 1.5);
      ctx.lineTo(x, y + dy);
    }
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = ink.edge;
    ctx.stroke();
  }

  function body(x: number, z: number, w: number, d: number, height: number, pins = false) {
    const tip = project(x + w / 2, z + d / 2, height);
    const left = project(x - w / 2, z + d / 2, height);
    const right = project(x + w / 2, z - d / 2, height);
    const reflection = finish(tip[0], left[0]);
    wall(left, tip, height, reflection, pins ? Math.floor(w / 4) : 0);
    wall(tip, right, height, ink.shadow, pins ? Math.floor(d / 4) : 0);
    plane(height);
    const face = ctx.createLinearGradient(x - w / 2, z, x + w / 2, z + d * .32);
    face.addColorStop(0, ink.face);
    face.addColorStop(.25, ink.low);
    face.addColorStop(.42, ink.face);
    face.addColorStop(1, ink.shadow);
    rect(x, z, w, d, face);
    frame(x, z, w, d, ink.edge, 1.25);
    ctx.restore();
  }

  function capacitor(x: number, z: number, height: number) {
    const [cx, cy] = project(x, z, height);
    ctx.fillStyle = finish(cx - 8, cx + 8);
    ctx.strokeStyle = ink.edge;
    ctx.lineWidth = .7;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 8, 8 * tilt, 0, Math.PI, 2 * Math.PI);
    ctx.ellipse(cx, cy + height * lift, 8, 8 * tilt, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    plane(height);
    pad(x, z, 8.3, ink.edge);
    pad(x, z, 7.2, ink.face);
    pad(x, z, 5.6, ink.side);
    rect(x, z, 8, 1, ink.edge);
    rect(x, z, 1, 8, ink.edge);
    ctx.restore();
  }

  function component({ kind, x, z, width: w, depth: d, height: h }: Part) {
    if (kind === "capacitor") {
      capacitor(x, z, h);
      return;
    }

    body(x, z, w, d, h, kind === "processor" || kind === "socket");
    plane(h);
    switch (kind) {
      case "processor": {
        const shine = ctx.createLinearGradient(x - w / 2, z, x + w / 2, z);
        shine.addColorStop(0, "#100201");
        shine.addColorStop(.18, "#3c0b04");
        shine.addColorStop(.44, "#962205");
        shine.addColorStop(.55, "#521204");
        shine.addColorStop(1, "#180301");
        ctx.shadowColor = "#ff3b00";
        ctx.shadowBlur = 14;
        rect(x, z, w - 7, d - 7, shine);
        frame(x, z, w - 6, d - 6, ink.light, 2.3);
        ctx.shadowBlur = 0;
        frame(x, z, w - 10, d - 10, ink.line);
        for (let i = 8; i < w - 6; i += 4) {
          for (let j = 8; j < d - 6; j += 4) {
            pad(x + i - w / 2, z + j - d / 2, .9, (i + j) % 16 ? ink.line : ink.light);
          }
        }
        if (w >= 68) {
          rect(x, z, 48, 44, "#230603");
          frame(x, z, 48, 44, ink.edge, 1.4);
          ctx.save();
          ctx.translate(x - 19, z - 12);
          ctx.scale(.72, .72);
          ctx.shadowColor = "#ff4700";
          ctx.shadowBlur = 10;
          ctx.fillStyle = "#ffb792";
          ctx.fill(new Path2D(monogramPath));
          ctx.restore();
        }
        pad(x - w / 2 + 5, z - d / 2 + 5, 1.8, ink.light);
        break;
      }
      case "memory":
        frame(x, z, w - 5, d - 5, ink.line);
        for (let i = 6; i < w - 4; i += 3.4) {
          rect(x - w / 2 + i, z, 1.4, d - 11, ink.side);
          rect(x - w / 2 + i, z - d / 3, .85, d / 8, ink.edge);
        }
        rect(x, z, w - 3, 2.5, ink.shadow);
        break;
      case "connector":
        for (let i = 4; i < w - 2; i += 6) {
          rect(x - w / 2 + i, z, 3.5, d - 4, ink.side);
          rect(x - w / 2 + i, z, 1.7, d - 6, ink.shadow);
        }
        break;
      case "resistor":
        rect(x - 3.5, z, 2.5, d, ink.edge);
        rect(x + 3.5, z, 2.5, d, ink.edge);
        break;
      case "socket":
        frame(x, z, w - 6, d - 6, ink.low);
        for (let i = 7; i < w - 6; i += 6) {
          for (let j = 7; j < d - 4; j += 6) {
            pad(x + i - w / 2, z + j - d / 2, 1.3, ink.line);
          }
        }
        break;
    }
    ctx.restore();
  }

  // PCB substrate, stepped perimeter and plated mounting holes.
  const left = project(-162, 132);
  const near = project(162, 132);
  const right = project(162, -132);
  wall(left, near, 8, finish(left[0], near[0]));
  wall(near, right, 8, finish(right[0], near[0]));
  plane(-5);
  frame(0, 0, 324, 264, ink.shadow, 2.8);
  ctx.restore();
  plane(0);
  const surface = ctx.createLinearGradient(-154, -124, 146, 112);
  surface.addColorStop(0, ink.shadow);
  surface.addColorStop(.28, lit ? "#390801" : "#14171c");
  surface.addColorStop(.42, lit ? "#661306" : "#262c33");
  surface.addColorStop(.57, lit ? "#330702" : "#101317");
  surface.addColorStop(1, ink.shadow);
  rect(0, 0, 324, 264, surface);
  if (lit) {
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 150);
    light.addColorStop(0, "#ff2f0099");
    light.addColorStop(.6, "#ff370023");
    light.addColorStop(1, "#ff360000");
    rect(0, 0, 324, 264, light);
  }
  frame(0, 0, 324, 264, ink.edge, 1.8);
  frame(0, 0, 316, 256, ink.low, .9);
  for (const [x, z] of mounts) {
    pad(x, z, 8, ink.edge);
    pad(x, z, 6.5, ink.shadow);
    pad(x, z, 4.3, ink.side);
    pad(x, z, 3, "#010102");
  }

  // Copper lanes catch light under the chip and at exposed solder points.
  ctx.beginPath();
  for (const track of board.tracks) {
    ctx.moveTo(...track[0]);
    for (let i = 1; i < track.length; i++) ctx.lineTo(...track[i]);
  }
  ctx.lineWidth = 3.25;
  ctx.strokeStyle = ink.shadow;
  ctx.stroke();
  ctx.lineWidth = lit ? 1.85 : 1.3;
  ctx.strokeStyle = ink.line;
  if (lit) {
    ctx.shadowBlur = 6;
    ctx.shadowColor = "#ff3700";
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
  for (const path of board.tracks) {
    const [x, z] = path[path.length - 1];
    pad(x, z, 2.1, ink.edge);
    pad(x, z, 1.05, ink.shadow);
    pad(...path[0], 1.8, ink.light);
  }
  // Rows of tiny solder pads along the outer edges.
  for (const side of [-1, 1]) {
    for (let i = -122; i <= 122; i += 4) {
      pad(i, side * 125, .72, ink.line);
      if (Math.abs(i) < 92) pad(side * 136, i, .84, ink.line);
    }
  }
  ctx.restore();

  // Occlude signals as they pass underneath the packages.
  ctx = components;
  plane(0);
  for (const part of board.parts) {
    rect(part.x + 1, part.z + 2, part.width + 4, part.depth + 6, "#020205c9");
    if (part.width < 16) continue;
    frame(part.x, part.z, part.width + 6, part.depth + 6, ink.side, .85);
    pad(part.x - part.width / 2 - 6, part.z - part.depth / 2, 1.85, ink.edge);
  }
  ctx.restore();
  const depth = (p: Part) => p.x * s + p.z * c;
  const sorted = [...board.parts].sort((a, b) => depth(a) - depth(b));
  for (const part of sorted) component(part);
}
