import * as THREE from "three";
import { mounts } from "./circuit-layout";

// Rectangular studio lights for the polished sides, pins, and bevels. The
// reflection map is generated once locally, including its roughness levels.
export function lightStudio(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x131924);
  const plane = new THREE.PlaneGeometry();
  function panel(x: number, y: number, z: number, w: number, h: number, power: number, tint = 0xffffff) {
    const color = new THREE.Color(tint).multiplyScalar(power);
    const surface = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ color }));
    surface.position.set(x, y, z);
    surface.scale.set(w, h, 1);
    surface.lookAt(0, 0, 0);
    studio.add(surface);
  }
  panel(-6, 7, 5, 8, 4, 4.2);
  panel(9, 1, 1, 1.5, 13, 9, 0xbcd8ff);
  panel(-8, 1, -4, 2, 12, 7);
  panel(7, 5, -9, 6, 1.5, 4.5, 0xd9e7ff);
  panel(-1, 9, -1, 3, 12, 1.8, 0xe7f2ff);
  panel(1, -3, 8, 14, .7, 5);
  panel(5, -5, -6, 10, 2, 4, 0xff7844);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const reflection = pmrem.fromScene(studio, .025, .1, 40, { size: 128 });
  scene.environment = reflection.texture;
  scene.environmentIntensity = .68;
  pmrem.dispose();
  releaseObjects(studio);

  const key = new THREE.DirectionalLight(0xfff6e9, 2.3);
  key.position.set(-200, 340, 250);
  const rim = new THREE.DirectionalLight(0xcadaff, 2.8);
  rim.position.set(280, 105, -220);
  const bounce = new THREE.PointLight(0xff3605, 23000, 400);
  const pointer = new THREE.PointLight(0xffb78b, 0, 175);
  scene.add(key, rim, bounce, pointer);
  return { reflection, bounce, pointer };
}

// Physical standoffs below the two upper plates. A moving column of light
// connects each pair of mounting holes across the exploded assembly.
export function makeInterconnects() {
  const group = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xc4bdd0, metalness: .9, roughness: .24 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xf19e53, metalness: .74, roughness: .28 });
  const socket = new THREE.CylinderGeometry(6.6, 6.6, 6, 6);
  const stem = new THREE.CylinderGeometry(3, 3, 26, 16);
  const diode = new THREE.MeshBasicMaterial({ color: 0xff6227 });
  const pin = new THREE.CylinderGeometry(1, 1, 8, 8);
  const wires = new THREE.BufferGeometry();
  const anchors: number[] = [];
  const packets = mounts.map(([x,z]) => {
    anchors.push(x,0,z,x,1,z);
    const lamp = new THREE.Mesh(pin, diode);
    lamp.position.set(x, 0, z);
    group.add(lamp);
    return lamp;
  });
  wires.setAttribute("position", new THREE.Float32BufferAttribute(anchors, 3));
  // Distances in the geometry are fractions of the current separation.
  const guides = new THREE.LineSegments(wires, new THREE.LineDashedMaterial({
    color: 0xffaa83, dashSize: .012, gapSize: .022, transparent: true, opacity: .54, depthWrite: false
  }));
  guides.computeLineDistances();
  group.add(guides);
  const feet = [0, 1].map(() => {
    const holder = new THREE.Group();
    for (const [x,z] of mounts) {
      const collar = new THREE.Mesh(socket, gold);
      collar.position.set(x, -13, z);
      const shaft = new THREE.Mesh(stem, metal);
      shaft.position.set(x, -29, z);
      holder.add(collar, shaft);
    }
    group.add(holder);
    return holder;
  });
  return {
    group,
    update(top: number, middle: number, bottom: number, time: number) {
      feet[0].position.y = top;
      feet[1].position.y = middle;
      guides.position.y = bottom;
      guides.scale.y = top - bottom;
      packets.forEach((lamp, index) => {
        const phase = (time * .42 + index * .23) % 1;
        lamp.position.y = THREE.MathUtils.lerp(bottom, top, index % 2 ? phase : 1 - phase);
      });
    }
  };
}

export function releaseObjects(root: THREE.Object3D) {
  const resources = new Set<{ dispose(): void }>();
  root.traverse((object) => {
    if (object instanceof THREE.InstancedMesh) resources.add(object);
    if (!(object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Sprite)) return;
    resources.add(object.geometry);
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      resources.add(material);
      for (const item of Object.values(material)) {
        if (item instanceof THREE.Texture) resources.add(item);
      }
    }
  });
  for (const item of resources) item.dispose();
  root.clear();
}
