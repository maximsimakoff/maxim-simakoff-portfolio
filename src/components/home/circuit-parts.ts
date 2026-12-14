import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { monogramPath } from "../marks";
import type { Board, Part } from "./circuit-layout";

function processorFace() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const wash = ctx.createLinearGradient(0, 0, 512, 410);
  wash.addColorStop(0, "#1d0602");
  wash.addColorStop(.38, "#621708");
  wash.addColorStop(.53, "#340a04");
  wash.addColorStop(1, "#120300");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "#fa4810";
  ctx.lineWidth = 6;
  ctx.shadowColor = "#ff3200";
  ctx.shadowBlur = 22;
  ctx.strokeRect(6, 6, 500, 500);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ff8f4e";
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < 24; i++) {
      ctx.fillRect(45 + i * 18, 24, 6, i % 6 === 0 ? 17 : 6);
    }
    ctx.translate(512, 0);
    ctx.rotate(Math.PI / 2);
  }

  // Align the mark with the resting camera and compensate for the shallow viewing angle.
  ctx.translate(256, 256);
  ctx.rotate(-38 * Math.PI / 180);
  ctx.scale(6.1, 9);
  ctx.translate(-26.5, -16);
  const mark = new Path2D(monogramPath);
  ctx.fillStyle = "#fff5d0";
  ctx.shadowBlur = 55;
  ctx.fill(mark);
  ctx.shadowBlur = 12;
  ctx.fill(mark);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function buildParts(board: Board, active: boolean): THREE.Group {
  const group = new THREE.Group();
  const finishes = {
    ceramic: { color: 0x17181b, metalness: .18, roughness: .52 },
    graphite: { color: 0x353a42, metalness: .71, roughness: .34 },
    titanium: { color: active ? 0xb65e3b : 0x929ba6, metalness: .82, roughness: .31 },
    silver: { color: active ? 0xffba85 : 0xe0e4eb, metalness: .85, roughness: .23 },
    gold: {
      color: active ? 0xff934c : 0xe8b878, metalness: .81, roughness: .28,
      emissive: active ? 0x7b1802 : 0x000000
    },
    lamp: { color: 0x30150a, emissive: active ? 0xff4709 : 0xe3efff, emissiveIntensity: 1.6 },
    face: { color: 0x230801, metalness: .5, roughness: .38, envMapIntensity: .35, emissive: 0xffffff }
  };
  type Finish = keyof typeof finishes;
  const blocks = new Map<Finish, THREE.Matrix4[]>();
  const castings = new Map<Finish, THREE.Matrix4[]>();
  const cylinders = new Map<Finish, THREE.Matrix4[]>();
  const labels = new Map<Finish, THREE.Matrix4[]>();

  // Each shape/finish pair occupies one draw call, including repeated pins and fins.
  function place(
    finish: Finish, x: number, z: number, width: number, depth: number,
    bottom: number, height: number, batch = blocks
  ) {
    const matrix = new THREE.Matrix4()
      .makeScale(width, height, depth)
      .setPosition(x, bottom + height / 2, z);
    const list = batch.get(finish);
    if (list) list.push(matrix);
    else batch.set(finish, [matrix]);
  }

  function processor({ x, z, width: size, height }: Part) {
    const h = height * 1.4;
    // Pick up the exact pad spacing for this processor, including multi-chip layouts.
    for (const [[px, pz]] of board.tracks) {
      const dx = px - x;
      const dz = pz - z;
      if (Math.max(Math.abs(dx), Math.abs(dz)) !== size / 2 + 2) continue;
      const alongX = Math.abs(dx) > Math.abs(dz);
      const sx = alongX ? Math.sign(dx) : 0;
      const sz = alongX ? 0 : Math.sign(dz);
      place("gold", px, pz, alongX ? 5 : 2.3, alongX ? 2.3 : 5, 0, 1.5);
      place("gold", px - sx, pz - sz, 2.3, 2.3, 1, h * .37);
      place("gold", px - sx * 3, pz - sz * 3, alongX ? 6 : 2.3, alongX ? 2.3 : 6, h * .37, 1.8, castings);
    }
    place("graphite", x, z, size * .90, size * .90, 0, h * .33, castings);
    place("gold", x, z, size * .95, size * .95, h * .28, h * .12, castings);
    place("ceramic", x, z, size, size, h * .36, h * .36, castings);
    place("lamp", x, z, size * .96, size * .96, h * .69, h * .10, castings);
    place("gold", x, z, size * .89, size * .89, h * .77, h * .13, castings);
    place("graphite", x, z, size * .81, size * .81, h * .86, h * .14, castings);
    place("face", x, z, size * .74, size * .74, h, .12, labels);
  }

  function memory({ x, z, width: w, depth: d, height: h }: Part) {
    place("ceramic", x, z, w, d, 0, h * .28, castings);
    place("titanium", x, z, w - 1, d - 1, h * .24, h * .15, castings);
    place("graphite", x, z, w - 2, d - 2, h * .37, h * .1);
    const count = Math.max(4, Math.round(w / 4.6));
    const pitch = (w - 3) / count;
    for (let i = 0; i < count; i++) {
      const fx = x + (i + .5 - count / 2) * pitch;
      for (const side of [-1, 1]) {
        const fz = z + side * d / 4;
        place("graphite", fx, fz, pitch * .57, d / 2 - 4, h * .44, h * .54);
        place("titanium", fx - pitch * .16, fz, pitch * .25, d / 2 - 4, h * .98, h * .02);
      }
    }
    place("titanium", x, z, w - 1, 2.6, h * .46, h * .36);
    place("lamp", x - w * .28, z, 3.5, 2, h * .82, .45);
  }

  function capacitor({ x, z, width: w, height: h }: Part) {
    place("ceramic", x, z, w, w, 0, 2, castings);
    place("silver", x, z, w, w, 1.8, 2, cylinders);
    place("graphite", x, z, w - .4, w - .4, 3.6, h - 6, cylinders);
    place("titanium", x, z, w, w, h - 3.1, 2.6, cylinders);
    place("ceramic", x, z, w - 2, w - 2, h - .5, .35, cylinders);
    place("silver", x, z, w - 4, w - 4, h - .15, .35, cylinders);
    place("titanium", x, z + w / 2 - .4, 3, .55, 4, h - 7.3);
    place("graphite", x, z, 8, .8, h + .2, .15);
    place("graphite", x, z, .8, 8, h + .2, .15);
  }

  function socket({ x, z, width: w, depth: d, height: h }: Part) {
    place("ceramic", x, z, w, d, 0, h * .84, castings);
    place("titanium", x, z, w - 1, d - 1, h * .78, h * .18, castings);
    place("ceramic", x, z, w - 5, d - 5, h * .94, h * .06);
    const columns = Math.floor((w - 6) / 6);
    const rows = Math.floor((d - 6) / 6);
    for (let i = 0; i < columns; i++) {
      const px = x + (i + .5 - columns / 2) * 6;
      for (let j = 0; j < rows; j++) {
        const pz = z + (j + .5 - rows / 2) * 6;
        place("gold", px, pz, 3.4, 3.4, h, .65);
        place("ceramic", px, pz, 1.8, 1.8, h + .65, .12);
      }
      for (const side of [-1, 1]) {
        place("silver", px, z + side * d / 2, 2, 1.4, 0, h * .6);
      }
    }
  }

  function connector({ x, z, width: w, depth: d, height: h }: Part) {
    const count = Math.floor(w / 6);
    const pitch = (w - 4) / count;
    // Taller ports have a recessed tongue under a folded metal shell.
    if (h >= 12) {
      place("graphite", x, z, w, d, 0, h * .15, castings);
      place("ceramic", x, z - d * .16, w - 4, d * .68, h * .14, h * .75);
      place("ceramic", x, z + d * .25, w - 9, d * .36, h * .39, h * .14);
      place("titanium", x, z, w, d, h * .86, h * .14, castings);
      for (const side of [-1, 1]) {
        place("silver", x + side * (w / 2 - 1.2), z, 2.4, d, h * .14, h * .74);
        place("graphite", x + side * w * .23, z + 2, 4, d * .22, h, .2);
      }
      for (let i = 0; i < count; i++) {
        const px = x + (i + .5 - count / 2) * (w - 10) / count;
        place("gold", px, z + d * .32, 2.2, d * .23, h * .53, .7);
      }
      return;
    }
    place("graphite", x, z, w - 1, d - .2, 0, h * .91, castings);
    place("ceramic", x, z, w - 4, d - 3, h * .9, h * .1);
    for (let i = 0; i < count; i++) {
      const px = x + (i + .5 - count / 2) * pitch;
      place("gold", px, z, 2.1, d - 6, h, 1.1, castings);
      place("titanium", px, z + d / 2, 2.5, .9, .6, h * .74);
    }
    for (const side of [-1, 1]) {
      place("silver", x + side * (w / 2 - 1.3), z, 2.6, d, 0, h + .35);
    }
  }

  for (const part of board.parts) {
    switch (part.kind) {
      case "processor": processor(part); break;
      case "memory": memory(part); break;
      case "capacitor": capacitor(part); break;
      case "socket": socket(part); break;
      case "connector": connector(part); break;
      case "resistor": {
        const { x, z, width: w, depth: d, height: h } = part;
        place("ceramic", x, z, w * .6, d - .2, 0, h, castings);
        for (const side of [-1, 1]) {
          place("silver", x + side * w * .38, z, w * .24, d, 0, h + .3, castings);
        }
        if (h > 4) place("lamp", x, z, w * .42, d * .76, h, 1, castings);
        break;
      }
    }
  }

  function assemble(batch: Map<Finish, THREE.Matrix4[]>, geometry: THREE.BufferGeometry) {
    for (const [finish, matrices] of batch) {
      const material = new THREE.MeshStandardMaterial(finishes[finish]);
      if (finish === "face") material.emissiveMap = processorFace();
      const mesh = new THREE.InstancedMesh(geometry, material, matrices.length);
      matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
      group.add(mesh);
    }
  }

  assemble(blocks, new THREE.BoxGeometry());
  assemble(castings, new RoundedBoxGeometry(1, .3, 1, 1, .045).scale(1, 1 / .3, 1));
  if (cylinders.size) assemble(cylinders, new THREE.CylinderGeometry(.5, .5, 1, 24));
  if (labels.size) assemble(labels, new THREE.PlaneGeometry().rotateX(-Math.PI / 2));
  return group;
}
