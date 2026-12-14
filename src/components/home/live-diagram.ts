import type { ProjectKind } from "@/content/portfolio";
import { makeBoard, mounts, type Point } from "./circuit-layout";
import { camera, paintBoard, tileHeight, tileWidth } from "./circuit-renderer";

const width = 614;
const height = 520;
const center = 229;
const restingAngle = .716;
const restingPitch = .428;
const red = "#ff4925";

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function signal(ctx: CanvasRenderingContext2D, path: Point[], travel: number, elevation: number, active: boolean) {
  const step = Math.floor(travel);
  const [x1, z1] = path[step];
  const [x2, z2] = path[step + 1];
  const x = x1 + (x2 - x1) * (travel - step);
  const y = elevation + z1 + (z2 - z1) * (travel - step);
  const tail = Math.min(travel - step, .32);
  ctx.lineWidth = active ? 1.8 : 1.25;
  ctx.strokeStyle = active ? "#ffc07f" : "#fff";
  ctx.beginPath();
  ctx.moveTo(x - tail * (x2 - x1), y - tail * (z2 - z1));
  ctx.lineTo(x, y);
  ctx.stroke();
  const radius = active ? 11 : 6;
  const light = ctx.createRadialGradient(x, y, .5, x, y, radius);
  light.addColorStop(0, active ? "#ff9e35" : "#dbe9ff");
  light.addColorStop(.18, active ? "#ff4a05a3" : "#b0ceff85");
  light.addColorStop(1, active ? "#ff2c0000" : "#abd8ff00");
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = active ? "#ffdf8c" : "#fff";
  ctx.beginPath();
  ctx.arc(x, y, active ? 1.9 : 1.35, 0, 2 * Math.PI);
  ctx.fill();
}

// Projected surfaces are cached at display resolution. While the camera is
// still, only the registration lines and signals need new paths.
export function runDiagram(canvas: HTMLCanvasElement, project: ProjectKind, select: (index: number | null) => void) {
  const ctx = canvas.getContext("2d")!;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const layers = [0, 1, 2].map((index) => ({
    board: makeBoard(project, index),
    image: document.createElement("canvas"),
    components: document.createElement("canvas"),
    signals: [] as Point[][],
    emphasis: 1,
    y: 0
  }));
  let scale = 1;
  let angle = restingAngle;
  let pitch = restingPitch;
  let targetAngle = angle;
  let targetPitch = pitch;
  let view = camera(angle, pitch);
  let drag: Point | null = null;
  let moved = false;
  let dirty = true;
  let visible = false;
  let disposed = false;
  let selected: number | null = null;
  let frame = 0;
  let start = performance.now();
  let last = start;

  function renderTiles() {
    view = camera(angle, pitch);
    layers.forEach(({ board, image, components }, index) => {
      paintBoard(image.getContext("2d")!, components.getContext("2d")!, board, view, index === 1);
      layers[index].signals = board.tracks.filter((_, i) => i % 4 === 0)
        .map((path) => path.map(([x, z]) => view.project(x, z)));
    });
    dirty = false;
  }

  function guides(t: number) {
    for (const [mx, mz] of mounts) {
      const [x, y] = view.project(mx, mz);
      const first = layers[0].y + y;
      const end = layers[2].y + y;
      ctx.setLineDash([3.4, 5.7]);
      ctx.strokeStyle = "#dae0e592";
      ctx.lineWidth = .8;
      ctx.beginPath();
      ctx.moveTo(x, first - 14);
      ctx.lineTo(x, end + 16);
      ctx.stroke();
      ctx.setLineDash([]);
      const progress = (t * .00029 + (mx + mz) * .001 + 1) % 1;
      ctx.fillStyle = red;
      ctx.fillRect(x - 1, first + progress * (end - first), 2, 6);
    }
  }

  function draw(t: number) {
    frame = 0;
    const dt = Math.min(48, t - last);
    last = t;
    const elapsed = motion.matches ? 2000 : t - start;
    const time = motion.matches ? 0 : elapsed;
    if (angle !== targetAngle || pitch !== targetPitch) {
      const ease = motion.matches ? 1 : 1 - Math.exp(-dt / (drag ? 46 : 140));
      angle += (targetAngle - angle) * ease;
      pitch += (targetPitch - pitch) * ease;
      if (Math.abs(angle - targetAngle) + Math.abs(pitch - targetPitch) < .003) {
        angle = targetAngle;
        pitch = targetPitch;
      }
      dirty = true;
    }
    if (dirty) renderTiles();
    const open = clamp(elapsed / 950, 0, 1);
    const gap = 145 - 104 * Math.pow(1 - open, 3) * Math.cos(open * 5);
    ctx.clearRect(-center, 0, width, height);
    const floating = motion.matches ? 0 : 3.6 * Math.sin(time * .0014);
    layers.forEach((layer, i) => {
      const brightness = selected === null || selected === i ? 1 : .42;
      layer.emphasis += (brightness - layer.emphasis) * (motion.matches ? 1 : 1 - Math.exp(-dt / 110));
      const expansion = (i - 1) * (1 - layer.emphasis) * 10;
      layer.y = height / 2 + (i - 1) * gap + floating + expansion;
    });
    guides(time);

    for (let i = 2; i >= 0; i--) {
      const { image, components, signals, y } = layers[i];
      const active = i === 1;
      const progress = clamp((elapsed - (2 - i) * 70) / 320, 0, 1);
      ctx.globalAlpha = progress * layers[i].emphasis;
      ctx.drawImage(image, -tileWidth / 2, y - tileHeight / 2, tileWidth, tileHeight);
      signals.forEach((path, n) => {
        const travel = ((time * (.00035 + n % 4 * .00009) + n * .2357) % 1) * 4;
        if (travel >= 3) return;
        signal(ctx, path, travel, y, active);
      });
      ctx.drawImage(components, -tileWidth / 2, y - tileHeight / 2, tileWidth, tileHeight);

      const [edgeX, edgeY] = view.project(157, -122);
      const align = (i - 1) * 145 + height / 2 - 20;
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = red;
      ctx.beginPath();
      ctx.moveTo(edgeX, y + edgeY);
      ctx.lineTo(220, y + edgeY);
      ctx.lineTo(244, align);
      ctx.lineTo(268, align);
      ctx.stroke();
      ctx.fillStyle = red;
      ctx.fillRect(edgeX - 2.2, y + edgeY - 2.2, 4.4, 4.4);
      ctx.fillRect(265.5, align - 2.5, 5, 5);
      ctx.globalAlpha = 1;
    }

    // Front alignment pins are visible across the stack.
    const [x, y] = view.project(147, 117);
    ctx.strokeStyle = "#dadada99";
    ctx.setLineDash([3.4, 5.7]);
    ctx.beginPath();
    ctx.moveTo(x, layers[0].y + y - 19);
    ctx.lineTo(x, layers[2].y + y + 19);
    ctx.stroke();
    ctx.setLineDash([]);
    schedule();
  }

  function schedule(force = false) {
    if (!disposed && !frame && visible && (force || !motion.matches)) frame = requestAnimationFrame(draw);
  }

  function resize() {
    scale = Math.min(3.5, Math.max(1.5, (canvas.clientWidth / width) * Math.max(2, devicePixelRatio)));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, center * scale, 0);
    for (const tile of layers.flatMap(({ image, components }) => [image, components])) {
      tile.width = Math.ceil(tileWidth * scale);
      tile.height = Math.ceil(tileHeight * scale);
      tile.getContext("2d")!.setTransform(scale, 0, 0, scale, tile.width / 2, tile.height / 2);
    }
    dirty = true;
    schedule(true);
  }

  function press(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    drag = [e.clientX, e.clientY];
    moved = false;
    canvas.setPointerCapture(e.pointerId);
  }

  function move(e: PointerEvent) {
    if (!e.isPrimary) return;
    if (!drag) {
      if (!motion.matches && e.pointerType === "mouse") {
        targetAngle = restingAngle + (e.offsetX / canvas.clientWidth - .4) * .26;
        targetPitch = restingPitch + (e.offsetY / canvas.clientHeight - .5) * .085;
      }
      return;
    }
    const dx = (e.clientX - drag[0]) / canvas.clientWidth;
    const dy = (e.clientY - drag[1]) / canvas.clientWidth;
    if (!moved && Math.hypot(dx, dy) < .01) return;
    moved = true;
    targetAngle = clamp(restingAngle + dx * 2.4, .18, 1.35);
    targetPitch = clamp(restingPitch + dy, .24, .47);
    schedule(true);
  }

  function resetCamera() {
    if (drag) return;
    targetAngle = restingAngle;
    targetPitch = restingPitch;
    schedule(true);
  }

  function release(e: PointerEvent) {
    if (!drag || !e.isPrimary) return;
    if (!moved && e.type === "pointerup") {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width * width - center;
      const y = (e.clientY - rect.top) / rect.height * height;
      const index = layers.findIndex((layer) => {
        const z = (y - layer.y) / view.tilt;
        return Math.abs(x * view.c + z * view.s) < 162 && Math.abs(z * view.c - x * view.s) < 132;
      });
      select(index === -1 ? null : index);
    }
    drag = null;
    resetCamera();
  }

  function refreshMotion() {
    start = performance.now() - 2000;
    resetCamera();
  }

  const intersection = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    schedule(true);
  });
  const observer = new ResizeObserver(resize);
  intersection.observe(canvas);
  observer.observe(canvas);
  motion.addEventListener("change", refreshMotion);
  canvas.addEventListener("pointerdown", press);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);
  canvas.addEventListener("pointerleave", resetCamera);
  return {
    highlight(index: number | null) {
      selected = index;
      schedule(true);
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      for (const { image, components } of layers) {
        image.width = components.width = 0;
      }
      motion.removeEventListener("change", refreshMotion);
      canvas.removeEventListener("pointerdown", press);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", release);
      canvas.removeEventListener("pointercancel", release);
      canvas.removeEventListener("pointerleave", resetCamera);
    }
  };
}
