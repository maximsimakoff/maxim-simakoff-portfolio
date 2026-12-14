import * as THREE from "three";

import { mounts, type Board, type Part } from "./circuit-layout";

const width = 324;
const depth = 264;
const pixelsPerUnit = 3;

// The shape is drawn in XY and rotated onto XZ, so local Y corresponds to -Z.
function outline(inset: number) {
  const radius = 9 - inset;
  const x = width / 2 - 9;
  const y = depth / 2 - 9;
  const shape = new THREE.Shape();
  shape.absarc(x, y, radius, 0, Math.PI / 2);
  shape.absarc(-x, y, radius, Math.PI / 2, Math.PI);
  shape.absarc(-x, -y, radius, Math.PI, 1.5 * Math.PI);
  shape.absarc(x, -y, radius, 1.5 * Math.PI, 2 * Math.PI);
  shape.closePath();
  return shape;
}

function footprint(path: Path2D, part: Part, shadowOffset: number) {
  const x = part.x + part.height * shadowOffset * (200 / 340);
  const z = part.z - part.height * shadowOffset * (250 / 340);
  if (part.kind === "capacitor") {
    path.moveTo(x + part.width / 2, z);
    path.arc(x, z, part.width / 2, 0, Math.PI * 2);
  } else {
    path.rect(x - part.width / 2, z - part.depth / 2, part.width, part.depth);
  }
}

// A single sRGB map supplies the solder mask, local emission and relief. All
// drawing coordinates are board units, including the animated signal routes.
function etchSurface(board: Board, active: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = width * pixelsPerUnit;
  canvas.height = depth * pixelsPerUnit;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(pixelsPerUnit, pixelsPerUnit);
  ctx.translate(width / 2, depth / 2);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const mask = ctx.createLinearGradient(-142, 124, 137, -126);
  mask.addColorStop(0, active ? "#260501" : "#10171e");
  mask.addColorStop(.37, active ? "#551205" : "#202c37");
  mask.addColorStop(.67, active ? "#270502" : "#0a0f17");
  mask.addColorStop(1, active ? "#3b0a01" : "#18222c");
  ctx.fillStyle = mask;
  ctx.fillRect(-width / 2, -depth / 2, width, depth);

  const silk = active ? "#ff743d" : "#c1d0df";
  const shadow = active ? "#140201" : "#03070a";
  const trace = ctx.createLinearGradient(-120, -30, 114, 85);
  trace.addColorStop(0, active ? "#ff4508" : "#97b1c4");
  trace.addColorStop(.28, active ? "#ff7234" : "#f2f6ff");
  trace.addColorStop(.52, active ? "#ff3d05" : "#9faebe");
  trace.addColorStop(.82, active ? "#ff631b" : "#dfe9ee");
  trace.addColorStop(1, active ? "#ff460a" : "#879db2");

  function pad(x: number, z: number, radius: number, color: string | CanvasGradient) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, z, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ground-plane hatching, a perimeter guard trace, and rows of stitched vias.
  ctx.fillStyle = active ? "#ff5b101a" : "#b4d9ff0f";
  for (let z = -125; z <= 125; z += 5) {
    for (let x = -155; x <= 155; x += 5) ctx.fillRect(x, z, 1.1, 1.1);
  }
  ctx.beginPath();
  ctx.roundRect(-158, -128, 316, 256, 7);
  ctx.strokeStyle = trace;
  ctx.lineWidth = .85;
  ctx.stroke();
  for (const side of [-1, 1]) {
    for (let i = -123; i <= 123; i += 4.1) {
      pad(i, side * 124.5, .88, trace);
      if (Math.abs(i) <= 98) pad(side * 136, i, .85, trace);
    }
    for (let n = 0; n < 7; n++) {
      ctx.fillStyle = n % 3 === 0 ? "#ff6b24" : silk;
      ctx.fillRect(side * 128 - 2, side * 100 + (n - 3) * 3, 4, 1.65);
    }
  }

  // A finer second set of tracks and their vias remain visible at macro scale.
  // These escape routes terminate under the sockets and perimeter headers.
  for (const side of [-1, 1]) {
    ctx.strokeStyle = active ? "#ff60227a" : "#b2c7de5c";
    ctx.lineWidth = .72;
    for (let i = 0; i < 8; i++) {
      const x = side * (72 + i * 4.1);
      const z = side * (90 - i * 1.35);
      ctx.beginPath();
      ctx.moveTo(x, side * 110);
      ctx.lineTo(x, z);
      ctx.lineTo(x - side * 26, z - side * 26);
      ctx.lineTo(x - side * 26, side * 23);
      ctx.stroke();
      pad(x - side * 26, side * 23, 1.35, ctx.strokeStyle);
      pad(x - side * 26, side * 23, .68, shadow);
    }
  }
  const contact = new Path2D();
  const cast = new Path2D();
  const codes = { processor: "U", memory: "U", socket: "J", connector: "J", capacitor: "C", resistor: "R" };
  ctx.font = "bold 3.7px monospace";
  for (const [index, part] of board.parts.entries()) {
    footprint(contact, part, 0);
    footprint(cast, part, .68);
    if (part.kind === "resistor") continue;
    const { x, z, width: w, depth: d } = part;
    const left = x - w / 2;
    const top = z - d / 2;
    if (part.kind === "processor") {
      const glow = ctx.createRadialGradient(x, z, w * .45, x, z, w * 1.45);
      glow.addColorStop(0, "#ff400080");
      glow.addColorStop(1, "#ff300000");
      ctx.fillStyle = glow;
      ctx.fillRect(x - w * 1.5, z - w * 1.5, w * 3, w * 3);
    }
    ctx.lineWidth = .62;
    ctx.strokeStyle = silk;
    ctx.strokeRect(left - 2.4, top - 2.4, w + 4.8, d + 4.8);
    pad(left - 2.4, top - 2.4, 1.25, silk);
    ctx.fillStyle = silk;
    ctx.fillText(codes[part.kind] + (index + 1), left, top - 4);
  }

  const routes = new Path2D();
  for (const track of board.tracks) {
    routes.moveTo(...track[0]);
    for (const point of track.slice(1)) routes.lineTo(...point);
  }
  ctx.strokeStyle = shadow;
  ctx.lineWidth = 3.4;
  ctx.stroke(routes);
  ctx.strokeStyle = trace;
  ctx.lineWidth = active ? 1.9 : 1.65;
  if (active) {
    ctx.shadowColor = "#ff3500";
    ctx.shadowBlur = 3.8 * pixelsPerUnit;
  }
  ctx.stroke(routes);
  ctx.shadowBlur = 0;
  for (const track of board.tracks) {
    const [x, z] = track[track.length - 1];
    pad(x, z, 2.75, shadow);
    pad(x, z, 2.12, trace);
    pad(x, z, .94, shadow);
    pad(...track[0], 1.72, active ? "#ffad64" : "#f7faff");
  }

  // Bake two shadow lobes in batched passes: a broad penumbra cast away
  // from the key light, then tighter contact occlusion under every package.
  ctx.fillStyle = "#00000077";
  ctx.shadowColor = "#000b";
  ctx.shadowBlur = 5 * pixelsPerUnit;
  ctx.fill(cast);
  ctx.fillStyle = "#020205e8";
  ctx.shadowColor = "#000";
  ctx.shadowBlur = 2.5 * pixelsPerUnit;
  ctx.fill(contact);
  ctx.shadowBlur = 0;

  for (const [x, z] of mounts) {
    pad(x, z, 10.2, shadow);
    pad(x, z, 9.7, trace);
    pad(x, z, 9.1, shadow);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function buildSubstrate(board: Board, active: boolean): THREE.Group {
  const group = new THREE.Group();
  const body = outline(.9);
  for (const [x, z] of mounts) {
    const hole = new THREE.Path();
    hole.absarc(x, -z, 6.2, 0, 2 * Math.PI, true);
    body.holes.push(hole);
  }
  const base = new THREE.ExtrudeGeometry(body, {
    depth: 8, bevelSize: .9, bevelThickness: .9, bevelSegments: 2, curveSegments: 10
  });
  base.rotateX(-Math.PI / 2).translate(0, -9, 0);
  group.add(new THREE.Mesh(base, new THREE.MeshStandardMaterial({
    color: active ? 0x3e0b04 : 0x171e26, roughness: .37, metalness: .64
  })));

  const face = new THREE.ShapeGeometry(body, 10);
  const { position, uv } = face.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, .5 + position.getX(i) / width, .5 + position.getY(i) / depth);
  }
  face.rotateX(-Math.PI / 2);
  const texture = etchSurface(board, active);
  const finish = new THREE.MeshStandardMaterial({
    map: texture, metalness: .48, roughness: .46,
    bumpMap: texture, bumpScale: .3,
    emissive: active ? 0xffab75 : 0xd6ebff,
    emissiveIntensity: active ? .96 : .34, emissiveMap: texture
  });
  group.add(new THREE.Mesh(face, finish));

  const rim = new THREE.MeshStandardMaterial({
    color: active ? 0xff661b : 0xbfcfdd, metalness: .84, roughness: .23,
    emissive: active ? 0xff3104 : 0x9fb7c8, emissiveIntensity: active ? .92 : .2
  });
  const foil = new THREE.MeshStandardMaterial({
    color: active ? 0xfd682b : 0xb06942, metalness: .75, roughness: .32,
    emissive: active ? 0xff3100 : 0x361300, emissiveIntensity: active ? .62 : .38
  });

  // Four exposed laminations share a single beveled perimeter profile.
  const border = outline(.1);
  border.holes.push(outline(1.6));
  const strip = new THREE.ExtrudeGeometry(border, {
    depth: .7, bevelSize: .22, bevelThickness: .15, bevelSegments: 1, curveSegments: 8
  });
  strip.rotateX(-Math.PI / 2).translate(0, -.35, 0);
  for (const y of [-.45, -3.5, -6.5, -9.5]) {
    const outer = y > -1 || y < -9;
    const band = new THREE.Mesh(strip, outer ? rim : foil);
    band.position.y = y;
    band.scale.y = outer ? 1.12 : .62;
    group.add(band);
  }

  // Each mounting hole is open all the way through the board. The turned
  // profile continues down the bore so the plating catches light on tilt.
  const eyelet = new THREE.LatheGeometry([
    [8.3, -.12], [8.3, .34], [7.7, .92], [6.1, .92], [5.5, .72],
    [4.4, -.4], [4.4, -9.2], [5.2, -10], [7.2, -10]
  ].map(([radius, y]) => new THREE.Vector2(radius, y)), 32);
  for (const [x, z] of mounts) {
    const collar = new THREE.Mesh(eyelet, rim);
    collar.position.set(x, 0, z);
    group.add(collar);
  }
  return group;
}
