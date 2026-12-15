import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type Point = [number, number, number];
export type Part = {
  group: THREE.Group;
  anchor: THREE.Vector3;
  center: THREE.Vector3;
  spread: THREE.Vector3;
  radius: number;
  corners: THREE.Vector3[];
  hover: number;
  focus: number;
};
type Parent = THREE.Object3D;
type Finish = THREE.Material;
type Paint = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

export function metal(color: number, metalness = .68, roughness = .32) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness });
}

export function light(color: number) {
  return new THREE.MeshBasicMaterial({ color });
}

// All resources belong to one model and are released on a project switch.
export function kit() {
  const ink = metal(0x171e29, .44), slate = metal(0x414c60), steel = metal(0xb5c3d3, .83, .23);
  const black = metal(0x07090e, .18), brass = metal(0xe38139);
  const ember = metal(0xff4511, .38);
  ember.emissive.setHex(0x8a1100);
  const hot = light(0xff4a14), white = light(0xffecc9), frost = light(0xbddcff);
  const parts: Part[] = [];
  const animations: ((time: number) => void)[] = [];
  const geometries = new Map<string, THREE.BufferGeometry>();

  function shape(key: string, create: () => THREE.BufferGeometry) {
    if (!geometries.has(key)) geometries.set(key, create());
    return geometries.get(key)!;
  }
  function attach<T extends THREE.Object3D>(parent: Parent, item: T, at: Point) {
    item.position.set(...at);
    parent.add(item);
    return item;
  }
  function part(anchor: Point, spread: Point) {
    const group = new THREE.Group();
    parts.push({ group, anchor: new THREE.Vector3(...anchor), spread: new THREE.Vector3(...spread),
      center: new THREE.Vector3(), radius: 1, corners: [], hover: 0, focus: 0 });
    return group;
  }
  function group(parent: Parent, at: Point) {
    return attach(parent, new THREE.Group(), at);
  }
  function box(parent: Parent, mat: Finish, at: Point, size: Point, bevel = 0) {
    const geometry = shape(`b${size}/${bevel}`, () => bevel
      ? new RoundedBoxGeometry(...size, 2, bevel) : new THREE.BoxGeometry(...size));
    return attach(parent, new THREE.Mesh(geometry, mat), at);
  }
  function drum(parent: Parent, mat: Finish, at: Point, radius: number, height: number, sides = 48) {
    const geometry = shape(`d${radius}/${height}/${sides}`, () => new THREE.CylinderGeometry(radius, radius, height, sides));
    return attach(parent, new THREE.Mesh(geometry, mat), at);
  }
  function ring(parent: Parent, mat: Finish, at: Point, radius: number, wire: number) {
    const geometry = shape(`r${radius}/${wire}`, () => new THREE.TorusGeometry(radius, wire, 8, 96));
    const item = attach(parent, new THREE.Mesh(geometry, mat), at);
    item.rotation.x = -Math.PI/2;
    return item;
  }
  function dot(parent: Parent, mat: Finish, at: Point, radius: number) {
    const geometry = shape(`s${radius}`, () => new THREE.SphereGeometry(radius, 16, 12));
    return attach(parent, new THREE.Mesh(geometry, mat), at);
  }
  function path(parent: Parent, mat: Finish, points: Point[], radius: number, smooth = false) {
    const vertices = points.map(p => new THREE.Vector3(...p));
    const curve = new THREE.CatmullRomCurve3(vertices);
    if (smooth) {
      parent.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, radius, 8, false), mat));
    } else {
      const up = new THREE.Vector3(0, 1, 0);
      vertices.slice(1).forEach((end, i) => {
        const delta = end.clone().sub(vertices[i]);
        const segment = drum(parent, mat, [0, 0, 0], radius, delta.length(), 10);
        segment.position.lerpVectors(vertices[i], end, .5);
        segment.quaternion.setFromUnitVectors(up, delta.normalize());
      });
    }
    return curve;
  }

  // Use high-resolution local type for faceplates and displays, including in the inspector.
  function face(parent: Parent, at: Point, w: number, h: number, paint: Paint, flat = false) {
    const canvas = document.createElement("canvas");
    const scale = Math.min(5, 1280 / Math.max(w, h));
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.scale(scale, scale);
    paint(ctx, w, h);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
    const panel = attach(parent, new THREE.Mesh(new THREE.PlaneGeometry(w, h), material), at);
    if (flat) panel.rotation.x = -Math.PI/2;
    return panel;
  }
  function stamp(parent: Parent, at: Point, w: number, h: number, text: string, flat = false, color = "#eef4ff") {
    face(parent, at, w, h, (ctx) => {
      ctx.fillStyle = color;
      ctx.font = `bold ${h * .86}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, w/2, h/2, w);
    }, flat);
  }
  function bolt(parent: Parent, at: Point) {
    const seat = group(parent, at);
    drum(seat, black, [0,0,0], 4.2, 1, 16);
    drum(seat, steel, [0,1,0], 3.3, 1.7, 12);
    drum(seat, ink, [0,2,0], 1.65, .4, 6);
  }
  function ticks(parent: Parent, radius: number, y: number, count: number, mat: Finish) {
    for (let i = 0; i < count; i++) {
      const a = i * Math.PI * 2 / count;
      box(parent, i % 5 ? mat : white, [radius*Math.sin(a), y, radius*Math.cos(a)],
        [i % 5 ? 1.2 : 2, 1, i % 5 ? 4 : 9]).rotation.y = a;
    }
  }
  // Batch repeated hardware in its own local space, so moving parts still animate.
  function batch(root: Parent) {
    const batches = new Map<THREE.BufferGeometry, Map<Finish, THREE.Mesh[]>>();
    for (const item of root.children) {
      if (!(item instanceof THREE.Mesh) || item.material.transparent || item.userData.moving) continue;
      if (!batches.has(item.geometry)) batches.set(item.geometry, new Map());
      const materials = batches.get(item.geometry)!;
      if (!materials.has(item.material)) materials.set(item.material, []);
      materials.get(item.material)!.push(item);
    }
    for (const materials of batches.values()) for (const [material, items] of materials) {
      if (items.length < 3) continue;
      const batch = new THREE.InstancedMesh(items[0].geometry, material, items.length);
      items.forEach((item, i) => {
        item.updateMatrix();
        batch.setMatrixAt(i, item.matrix);
        root.remove(item);
      });
      root.add(batch);
    }
  }
  function finish(yaw: number, pitch: number, scale: number) {
    for (const part of parts) {
      batch(part.group);
      const bounds = new THREE.Box3().setFromObject(part.group);
      bounds.getCenter(part.center);
      part.radius = bounds.getBoundingSphere(new THREE.Sphere()).radius;
      for (let i=0; i<8; i++) {
        const { min, max } = bounds;
        part.corners.push(new THREE.Vector3(i&1 ? min.x : max.x, i&2 ? min.y : max.y, i&4 ? min.z : max.z));
      }
    }
    return { parts, yaw, pitch, scale, animate(time: number) {
      for (const update of animations) update(time);
    } };
  }
  return { ink, slate, steel, black, brass, ember, hot, white, frost, animations,
    part, group, box, drum, ring, dot, path, face, stamp, bolt, ticks, batch, finish };
}
