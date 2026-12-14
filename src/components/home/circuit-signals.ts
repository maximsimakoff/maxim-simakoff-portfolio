import * as THREE from "three";
import type { Board, Point } from "./circuit-layout";

// Each instance covers just the illuminated part of a trace. Clipping by arc
// length keeps the packet moving at a constant speed through both bends.
const vertexShader = `
  attribute vec4 firstPair;
  attribute vec4 lastPair;
  attribute vec3 lengths;
  attribute vec3 timing;
  uniform float seconds;
  uniform float energy;
  uniform float copper;

  varying vec2 boardPoint;
  varying vec4 first;
  varying vec4 last;
  varying vec4 intensity;
  varying float arrival;

  vec2 along(float distanceOnTrack) {
    vec3 segmentLengths = lengths - vec3(0.0, lengths.xy);
    vec3 t = clamp((distanceOnTrack - vec3(0.0, lengths.xy))
      / max(segmentLengths, vec3(0.0001)), 0.0, 1.0);
    return firstPair.xy + (firstPair.zw - firstPair.xy) * t.x
      + (lastPair.xy - firstPair.zw) * t.y
      + (lastPair.zw - lastPair.xy) * t.z;
  }

  void main() {
    float head = mod(seconds + timing.x, timing.y) * timing.z;
    float span = min(lengths.z * 0.45, 22.0 + copper * 3.0) * (1.0 + 0.5 * energy);
    if (head > lengths.z + span) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }

    float start = max(head - span, 0.0);
    float end = min(head, lengths.z);
    vec4 knots = vec4(start, clamp(lengths.xy, start, end), end);
    first = vec4(along(knots.x), along(knots.y));
    last = vec4(along(knots.z), along(knots.w));
    intensity = (1.0 - (head - knots) / span) * smoothstep(0.0, 3.5, head);
    arrival = smoothstep(0.82, 1.0, end / lengths.z);

    vec2 lower = min(min(first.xy, first.zw), min(last.xy, last.zw));
    vec2 upper = max(max(first.xy, first.zw), max(last.xy, last.zw));
    float radius = 10.0 + copper * 5.0 + energy * 4.0;
    boardPoint = mix(lower - radius, upper + radius, position.xz);
    boardPoint = clamp(boardPoint, vec2(-162.0, -132.0), vec2(162.0, 132.0));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(boardPoint.x, 0.5, boardPoint.y, 1.0);
  }
`;

const fragmentShader = `
  uniform float energy;
  uniform float copper;
  varying vec2 boardPoint;
  varying vec4 first;
  varying vec4 last;
  varying vec4 intensity;
  varying float arrival;

  float streak(vec2 a, vec2 b, vec2 brightness, float falloff) {
    vec2 axis = b - a;
    float t = clamp(dot(boardPoint - a, axis) / max(dot(axis, axis), 0.0001), 0.0, 1.0);
    vec2 offset = boardPoint - mix(a, b, t);
    return mix(brightness.x, brightness.y, t) * exp2(-dot(offset, offset) * falloff);
  }

  void main() {
    float falloff = 1.5 - 0.55 * copper - 0.35 * energy;
    float trail = max(streak(first.xy, first.zw, intensity.xy, falloff),
      max(streak(first.zw, last.xy, intensity.yz, falloff),
          streak(last.xy, last.zw, intensity.zw, falloff)));

    vec2 offset = boardPoint - last.zw;
    float radius2 = dot(offset, offset) / (1.0 + 0.65 * energy + 0.35 * arrival);
    float core = exp2(-radius2 * (0.45 - 0.19 * copper));
    float pool = exp2(-radius2 * (0.09 - 0.05 * copper));
    float light = trail * 0.86 + intensity.w * (core + pool * (0.34 + 0.15 * copper));
    vec3 tail = mix(vec3(0.22, 0.50, 0.86), vec3(1.0, 0.035, 0.003), copper);
    vec3 tip = mix(vec3(0.8, 0.95, 1.0), vec3(1.0, 0.84, 0.48), max(copper, arrival));
    gl_FragColor = vec4(mix(tail, tip, min(1.0, core * 1.75)), light * (0.88 + 0.55 * energy));
    #include <colorspace_fragment>
  }
`;

function distance([x, z]: Point, [otherX, otherZ]: Point) {
  return Math.hypot(x - otherX, z - otherZ);
}

// Billboards on the indicator lamps add a soft optical halo without a
// full-screen blur pass. Their depth is tested against the other boards.
function indicatorLights(board: Board, seconds: THREE.IUniform, energy: THREE.IUniform, active: boolean) {
  const lights: number[] = [];
  for (const { kind, x, z, width, height } of board.parts) {
    if (kind === "resistor" && height > 4) lights.push(x, height + 1.25, z, 27);
    if (kind === "memory") lights.push(x - width * .28, height * .82 + .5, z, 23);
    if (kind === "processor") lights.push(x, height * 1.4 + .2, z, width * 2.25);
  }
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute([
    -1,-1,0, 1,-1,0, 1,1,0, -1,1,0
  ], 3));
  geometry.setIndex([0,1,2, 0,2,3]);
  geometry.setAttribute("light", new THREE.InstancedBufferAttribute(new Float32Array(lights), 4));
  geometry.instanceCount = lights.length / 4;
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 240);
  const material = new THREE.ShaderMaterial({
    uniforms: { seconds, energy, tint: { value: new THREE.Color(active ? 0xff4704 : 0xb7dfff) } },
    vertexShader: `
      uniform float seconds;
      uniform float energy;
      attribute vec4 light;
      varying vec2 coords;
      varying float brightness;
      void main() {
        coords = position.xy;
        vec4 center = modelViewMatrix * vec4(light.xyz, 1.);
        center.xy += coords * light.w * .5;
        float wave = .5 + .5 * cos(3. * seconds + light.z * .04 + light.x * .1);
        brightness = (.30 + .65 * wave * wave + energy * .45) * (light.w > 32. ? .34 : .92);
        gl_Position = projectionMatrix * center;
      }`,
    fragmentShader: `
      varying vec2 coords;
      varying float brightness;
      uniform vec3 tint;
      void main() {
        float r2 = dot(coords, coords);
        gl_FragColor = vec4(tint, brightness * (.53 * exp(-5. * r2) + .47 * exp(-24. * r2)));
        #include <colorspace_fragment>
      }`,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false
  });
  return new THREE.Mesh(geometry, material);
}

export function buildSignals(board: Board, active: boolean) {
  const group = new THREE.Group();
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute([
    0, 0, 0,  0, 0, 1,  1, 0, 1,  1, 0, 0
  ], 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 210);

  const starts: number[] = [];
  const ends: number[] = [];
  const lengths: number[] = [];
  const timing: number[] = [];
  const layerOffset = (board.parts[0]?.z ?? 0) * 0.013;
  board.tracks.forEach((track, index) => {
    // Adjacent lanes fire in staggered trios. Outer buses also carry replies.
    const bundle = Math.floor(index / 3);
    const [a, b, c, d] = !active && bundle % 2 ? [...track].reverse() : track;
    const first = distance(a, b);
    const second = first + distance(b, c);
    const total = second + distance(c, d);
    if (!total) return;
    starts.push(...a, ...b);
    ends.push(...c, ...d);
    lengths.push(first, second, total);
    const period = (active ? 2.6 : 5.3) + (bundle * 5 % 7) * 0.19;
    const offset = ((bundle * 0.618 + 0.16) % 1) * period + layerOffset - (index % 3) * 0.16;
    timing.push(offset, period, 78 + (bundle * 13 % 31));
  });

  geometry.instanceCount = starts.length / 4;
  geometry.setAttribute("firstPair", new THREE.InstancedBufferAttribute(new Float32Array(starts), 4));
  geometry.setAttribute("lastPair", new THREE.InstancedBufferAttribute(new Float32Array(ends), 4));
  geometry.setAttribute("lengths", new THREE.InstancedBufferAttribute(new Float32Array(lengths), 3));
  geometry.setAttribute("timing", new THREE.InstancedBufferAttribute(new Float32Array(timing), 3));

  const uniforms = { seconds: { value: 0 }, energy: { value: 0 }, copper: { value: active ? 1 : 0 } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false
  });
  group.add(new THREE.Mesh(geometry, material), indicatorLights(board, uniforms.seconds, uniforms.energy, active));

  return {
    group,
    update(time: number, energy: number) {
      uniforms.seconds.value = time;
      uniforms.energy.value = energy;
    }
  };
}
