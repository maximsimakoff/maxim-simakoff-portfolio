import * as THREE from "three";
import type { ProjectKind } from "@/content/portfolio";
import { buildModel } from "./project-models";
import { makeBoard } from "./circuit-layout";
import { buildParts } from "./circuit-parts";
import { buildSubstrate } from "./circuit-substrate";
import { buildSignals } from "./circuit-signals";
import { lightStudio, makeInterconnects, releaseObjects } from "./circuit-studio";

export type ViewOptions = {
  project: ProjectKind;
  selected: number | null;
  packed: boolean;
  expanded: boolean;
  paused: boolean;
  zoom: number;
};

const { clamp, lerp } = THREE.MathUtils;
const initialYaw = .663;
const distance = 1240;

function buildLayer(project: ProjectKind, index: number) {
  const board = makeBoard(project, index);
  const active = index === 1;
  const group = new THREE.Group();
  const signals = buildSignals(board, active);
  group.add(buildSubstrate(board, active), buildParts(board, active), signals.group);

  // Simple picking volumes avoid testing every face of every pin on pointer move.
  const boxes = [new THREE.Box3(new THREE.Vector3(-162, -10, -132), new THREE.Vector3(162, 1, 132))];
  for (const { x, z, width, depth, height } of board.parts) {
    if (height < 5) continue;
    boxes.push(new THREE.Box3(
      new THREE.Vector3(x-width/2, 0, z-depth/2),
      new THREE.Vector3(x+width/2, height * (active ? 1.4 : 1), z+depth/2)
    ));
  }
  return { group, signals, boxes, hover: 0, focus: 0, offset: 0 };
}

// The SVG overlay remains crisp independently of the WebGL pixel budget.
// Keep each callout attached to the right silhouette as new corners come into view.
const corner = new THREE.Vector3();
function route(path: SVGPathElement, board: THREE.Group, camera: THREE.Camera, index: number) {
  let right = 0, y = 0, weight = 0;
  for (let i = 0; i < 4; i++) {
    corner.set(i & 1 ? 157 : -157, 1, i & 2 ? 127 : -127);
    corner.applyMatrix4(board.matrixWorld).project(camera);
    const x = (1 + corner.x) * 307;
    right = Math.max(right, x);
    const contribution = Math.exp((x - 440) * .075);
    y += (1 - corner.y) * 260 * contribution;
    weight += contribution;
  }
  const start = Math.round(Math.min(462, right));
  const row = Math.round(y / weight);
  const end = 95 + index * 145;
  path.setAttribute("d", `M${start} ${row}H${Math.max(451, start+6)}L477 ${end}H497`);
}

export function createCircuit(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  guides: SVGPathElement[],
  select: (index: number | null) => void,
  onHover: (index: number | null) => void
) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(25, 1, 35, 3300);
  const stage = new THREE.Group();
  scene.add(stage);
  const studio = lightStudio(scene, renderer);
  const links = makeInterconnects();
  stage.add(links.group);
  let layers: ReturnType<typeof buildLayer>[] = [];
  let model: ReturnType<typeof buildModel> | null = null;
  let config: ViewOptions;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = new THREE.Vector2();
  const hoverPoint = new THREE.Vector3();
  let hovered: number | null = null;
  let width = 0, height = 0;
  let visible = false, disposed = false;
  let frame = 0, lastFrame = 0, elapsed = 0, opening = 0;
  let yaw = initialYaw, pitch = .46, rotation = initialYaw, elevation = 0;
  let velocity = 0, zoom = 1, focus = 0, packed = 0, pulse = 0;
  let drag: { id: number; x: number; y: number; stamp: number; moved: boolean } | null = null;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    // Keep fine traces clean on Retina displays and cap full-screen fill cost.
    const density = Math.min(2.5, Math.max(devicePixelRatio, 1.45), Math.sqrt(3700000 / (width * height)));
    renderer.setSize(Math.round(width * density), Math.round(height * density), false);
    schedule();
  }

  function schedule() {
    if (!frame && visible && !disposed && config && !config.paused && !document.hidden && width && height) {
      frame = requestAnimationFrame(draw);
    }
  }

  function poseModel(time: number, selected: number | null, ease: (speed: number) => number) {
    if (!model) return;
    model.animate(time);
    model.parts.forEach((part, i) => {
      const { group, spread, center, radius } = part;
      part.hover = lerp(part.hover, Number(hovered === i && !drag), ease(12));
      part.focus = lerp(part.focus, Number(selected === i), ease(8));
      const other = Math.max(0, focus - part.focus);
      const scale = lerp(1 + .04 * part.hover, Math.min(2.1, 202 / radius), part.focus);
      group.visible = other < .985;
      group.scale.setScalar(scale * (1 - other));
      // Scale around each part's own centre, then bring the inspected part to the origin.
      group.position.copy(center).multiplyScalar(1 - group.scale.x - part.focus);
      group.position.addScaledVector(spread, (packed + (1-opening)**3) * (1-focus));
      group.position.y += part.hover * 4 * (1-focus);
    });
  }

  // Fit the rotated silhouette before applying manual zoom. The circular scheduler
  // already fits at every angle, so its empty bounding-box corners can be ignored.
  function fitModel(scale: number, sin: number, cos: number) {
    if (!model || config.project === "scheduler") return scale;
    stage.updateMatrix();
    const halfHeight = 229 - focus * 34;
    for (const { group, corners } of model.parts) {
      if (!group.visible) continue;
      group.updateMatrix();
      for (const point of corners) {
        corner.copy(point).applyMatrix4(group.matrix).applyMatrix4(stage.matrix);
        const { x,y,z } = corner;
        const perspective = (distance - y*sin - z*cos) / distance;
        scale = Math.min(scale, 222 * perspective / Math.abs(x), halfHeight * perspective / Math.abs(y*cos - z*sin));
      }
    }
    return scale;
  }

  function draw(timestamp: number) {
    frame = 0;
    if (!visible || disposed || config.paused || document.hidden || !width || !height) return;
    const still = motion.matches;
    const dt = Math.min(.05, (timestamp - lastFrame) / 1000);
    lastFrame = timestamp;
    const ease = (speed: number) => still ? 1 : 1 - Math.exp(-speed * dt);
    const { selected, expanded } = config;
    elapsed += still ? 0 : dt;
    opening = still ? 1 : Math.min(1, opening + dt / .98);
    const lift = 1 - (1 - opening) ** 3 * Math.cos(5.6 * opening);
    pulse *= 1 - ease(2.9);
    if (!drag && !still) {
      rotation += velocity * dt;
      velocity *= Math.exp(-5.8 * dt);
    }
    const drift = still || drag ? 0 : Math.sin(elapsed * .53) * .052;
    yaw = lerp(yaw, rotation + drift + pointer.x * .085, ease(drag ? 36 : 9));
    packed = lerp(packed, Number(config.packed), ease(7));
    focus = lerp(focus, Number(selected !== null), ease(8));
    zoom = lerp(zoom, expanded ? config.zoom : 1, ease(11));
    const target = (model ? model.pitch : .46 + .06 * packed + .34 * focus) + elevation + pointer.y * .038;
    pitch = lerp(pitch, clamp(target, .17, model ? 1.42 : .7 + focus * .67 + packed * .22), ease(drag ? 32 : 8));
    const sin = Math.sin(pitch), cos = Math.cos(pitch);
    const gap = lerp(42, 162, (1 - packed) * lift);
    const time = still ? 0 : elapsed;
    stage.rotation.y = -yaw + .65 * (1 - opening) ** 3 + (model ? initialYaw - model.yaw : .38 * packed);
    stage.position.y = Math.sin(time * 1.35) * 2.1;
    const viewport = expanded ? Math.min(width / 465, height / 525) : width / 614;
    poseModel(time, selected, ease);
    const fit = Math.min(.975, 237 / (170 * cos + 209 * sin));
    const fullWidth = width / (450 * viewport);
    const closeup = expanded ? Math.min(1.48, fullWidth, 1.12 / sin) : Math.min(1.055, .92 / sin);
    const scale = model
      ? fitModel(lerp(model.scale * (1 - .13 * packed), 1, focus), sin, cos)
      : lerp(lerp(fit, expanded ? Math.min(1.21, fullWidth) : 1.015, packed), closeup, focus);
    const focal = viewport * scale * distance * zoom;
    camera.fov = 2 * Math.atan(height / (2 * focal)) * 180 / Math.PI;
    camera.position.set(0, distance * sin, distance * cos);
    camera.lookAt(0, 0, 0);
    const centerX = expanded ? width / 2 : 231 * viewport;
    const centerY = expanded ? height * .47 : (240 - focus * 34) * viewport;
    camera.setViewOffset(width, height, width/2 - centerX, height/2 - centerY, width, height);

    for (let i = 0; i < layers.length; i++) {
      const layer = layers[i];
      const { group } = layer;
      layer.hover = lerp(layer.hover, Number(hovered === i && !drag), ease(12));
      layer.focus = lerp(layer.focus, Number(selected === i), ease(8));
      // Draw the requested board to the inspection plane while the rest
      // withdraw above and below. This also works when skipping a layer.
      const offset = selected === null ? 0 : (selected-i) * 900;
      layer.offset = lerp(layer.offset, offset, ease(6.5));
      const liftOnHover = (1 - packed) * (1 - focus) * layer.hover;
      group.position.y = ((1-i) * gap + 8 * liftOnHover) * (1 - focus) + layer.offset;
      group.rotation.x = -.038 * liftOnHover;
      group.visible = Math.abs(group.position.y) < 680;
      layer.signals.update(time, Math.min(1, pulse + .8 * layer.hover + .45 * layer.focus));
    }

    links.group.visible = !model && focus < .03;
    if (links.group.visible) links.update(layers[0].group.position.y, layers[1].group.position.y, layers[2].group.position.y, time);
    studio.bounce.position.set(32 * Math.sin(.85 * time), 42, 60);
    studio.bounce.intensity = (model ? .38 : 1 - focus + layers[1].focus) * (16900 + pulse * 12600 + Math.sin(time * 2) * 1700);
    studio.pointer.position.lerp(hoverPoint, ease(18));
    const shine = hovered !== null && !drag ? 4500 : 0;
    studio.pointer.intensity = lerp(studio.pointer.intensity, shine, ease(12));
    scene.environmentRotation.y = Math.sin(time * .38) * .17;
    renderer.render(scene, camera);

    if (!expanded) {
      for (let i = 0; i < 3; i++) {
        if (selected !== null && selected !== i) continue;
        if (model) {
          const { anchor, group } = model.parts[i];
          corner.copy(anchor).applyMatrix4(group.matrixWorld).project(camera);
          const x = clamp(Math.round((1 + corner.x) * 307), 8, 459);
          const y = clamp(Math.round((1 - corner.y) * 260), 8, 505);
          const end = 95 + 145*i;
          guides[i].setAttribute("d", `M${x} ${y}H${Math.max(x+5,429)}L477 ${end}H497`);
        } else {
          route(guides[i], layers[i].group, camera, i);
        }
      }
    }
    if (!still) schedule();
  }

  const raycaster = new THREE.Raycaster();
  const local = new THREE.Ray();
  const inverse = new THREE.Matrix4();
  const hit = new THREE.Vector3();
  const screen = new THREE.Vector2();

  function pick(event: PointerEvent) {
    const bounds = canvas.getBoundingClientRect();
    screen.set((event.clientX - bounds.left) / bounds.width * 2 - 1,
      1 - (event.clientY - bounds.top) / bounds.height * 2);
    raycaster.setFromCamera(screen, camera);
    let nearest = Infinity;
    let index: number | null = null;
    if (model) {
      model.parts.forEach(({ group }, i) => {
        if (!group.visible || (config.selected !== null && config.selected !== i)) return;
        const [hit] = raycaster.intersectObject(group, true);
        if (hit && hit.distance < nearest) {
          index = i;
          nearest = hit.distance;
          hoverPoint.copy(hit.point);
          hoverPoint.y += 47;
        }
      });
      return index;
    }
    for (let i = 0; i < layers.length; i++) {
      const { group, boxes } = layers[i];
      if (!group.visible || (config.selected !== null && config.selected !== i)) continue;
      local.copy(raycaster.ray).applyMatrix4(inverse.copy(group.matrixWorld).invert());
      for (const box of boxes) {
        if (!local.intersectBox(box, hit)) continue;
        const length = hit.distanceToSquared(local.origin);
        if (length < nearest) {
          index = i;
          nearest = length;
          hoverPoint.copy(hit).applyMatrix4(group.matrixWorld);
          hoverPoint.y += 47;
        }
      }
    }
    return index;
  }

  function hover(index: number | null) {
    if (index !== hovered) {
      hovered = index;
      onHover(hovered);
      schedule();
    }
  }

  function press(e: PointerEvent) {
    // A second finger hands the gesture to pinch zoom. Releasing either
    // finger must not also select a board or impart momentum to the stack.
    if (!e.isPrimary && e.pointerType === "touch") {
      drag = null;
      velocity = 0;
      return;
    }
    if (!e.isPrimary || e.button !== 0) return;
    velocity = 0;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, stamp: e.timeStamp, moved: false };
    canvas.setPointerCapture(e.pointerId);
    canvas.dataset.pointer = "true";
    schedule();
  }

  function move(e: PointerEvent) {
    if (!e.isPrimary) return;
    if (!drag) {
      if (e.pointerType !== "mouse") return;
      hover(pick(e));
      if (!motion.matches) pointer.set(screen.x + (config.expanded ? 0 : .25), screen.y);
      return;
    }
    if (e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx,dy) < 5) return;
    const sensitivity = 5.8 / Math.min(width, height * 1.35);
    const change = -dx * sensitivity;
    const dt = clamp((e.timeStamp - drag.stamp) / 1000, .008, .1);
    velocity = lerp(velocity, clamp(change / dt, -5, 5), .45);
    rotation += change;
    elevation = clamp(elevation + dy * sensitivity * .48, -.55, .65);
    drag.moved = true;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.stamp = e.timeStamp;
    pointer.set(0,0);
    hover(null);
    schedule();
  }

  function up(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return;
    const click = !drag.moved && e.type === "pointerup";
    if (!drag.moved || e.timeStamp - drag.stamp > 85 || e.type !== "pointerup") velocity = 0;
    drag = null;
    if (click) select(pick(e));
    schedule();
  }

  function leave() {
    pointer.set(0,0);
    hover(null);
  }

  function reset() {
    velocity = elevation = 0;
    yaw -= Math.round((yaw - initialYaw) / (Math.PI*2)) * Math.PI*2;
    rotation = initialYaw;
    leave();
    schedule();
  }

  function keydown(e: KeyboardEvent) {
    delete canvas.dataset.pointer;
    if (e.key === "Home") reset();
    else if (e.key === "ArrowLeft") rotation += .27;
    else if (e.key === "ArrowRight") rotation -= .27;
    else if (e.key === "ArrowUp") elevation = Math.min(.65, elevation + .1);
    else if (e.key === "ArrowDown") elevation = Math.max(-.55, elevation - .1);
    else return;
    e.preventDefault();
    velocity = 0;
    schedule();
  }

  function options(next: ViewOptions) {
    if (disposed) return;
    if (next.project !== config?.project) {
      for (const layer of model?.parts ?? layers) {
        stage.remove(layer.group);
        releaseObjects(layer.group);
      }
      model = next.project === "hubclaw" ? null : buildModel(next.project);
      layers = model ? [] : [0,1,2].map(i => buildLayer(next.project, i));
      for (const layer of model?.parts ?? layers) stage.add(layer.group);
      pitch = model?.pitch ?? .46;
      yaw = initialYaw;
      canvas.title = model ? "Drag to rotate · Select a part to inspect" : "Drag to rotate · Select a layer to inspect";
      canvas.setAttribute("aria-label", `${model ? "3D project model" : "3D circuit boards"}. Drag or use arrow keys to rotate. Press Home to reset.`);
      opening = focus = packed = 0;
      reset();
    }
    if (config?.selected !== next.selected || config?.packed !== next.packed) {
      pulse = 1;
      elevation = 0;
      leave();
    }
    const resized = next.expanded !== config?.expanded;
    if (resized) {
      leave();
      zoom = next.expanded ? next.zoom : 1;
    }
    config = next;
    if (resized) resize();
    schedule();
  }

  const intersection = new IntersectionObserver((entries) => {
    visible = entries[entries.length-1].isIntersecting;
    schedule();
  });
  const observer = new ResizeObserver(resize);
  intersection.observe(canvas);
  observer.observe(canvas);
  canvas.addEventListener("pointerdown", press);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("lostpointercapture", up);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("keydown", keydown);
  document.addEventListener("visibilitychange", schedule);
  motion.addEventListener("change", reset);

  return {
    canvas, options, reset,
    preview(index: number | null) {
      if (index !== null) {
        if (model) {
          const { center, group } = model.parts[index];
          hoverPoint.copy(center).applyMatrix4(group.matrixWorld);
          hoverPoint.y += 78;
        } else hoverPoint.set(50, layers[index].group.position.y + 78, 0);
      }
      hover(index);
    },
    dispose() {
      disposed = true;
      observer.disconnect();
      intersection.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointerdown", press);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("lostpointercapture", up);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("keydown", keydown);
      document.removeEventListener("visibilitychange", schedule);
      motion.removeEventListener("change", reset);
      releaseObjects(scene);
      studio.reflection.dispose();
      renderer.dispose();
    }
  };
}
