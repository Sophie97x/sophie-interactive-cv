import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { type Point, surface } from './avatar-geometry.ts';

// One right-handed model, mirrored at the wrist for the other hand. The wrist
// is the origin. +Z follows the fingers, +Y is the back of the hand.
const { sin, cos, PI, sqrt } = Math;
const { smoothstep } = THREE.MathUtils;
const vector = (p: Point) => new THREE.Vector3(...p);
export function palmGeometry(skin: string) {
  const base = new THREE.Color(skin);
  const warm = base.clone().multiply(new THREE.Color(1, 0.73, 0.69));
  // Half-width, half-thickness and distance along the metacarpals.
  const profile = new THREE.CatmullRomCurve3(
    (
      [
        [0, 0, -0.031],
        [0.029, 0.025, -0.021],
        [0.044, 0.032, 0],
        [0.057, 0.032, 0.027],
        [0.064, 0.031, 0.054],
        [0.065, 0.026, 0.072],
        [0.058, 0.021, 0.084],
        [0.038, 0.014, 0.091],
        [0.001, 0.001, 0.095],
      ] as Point[]
    ).map(vector),
  );
  return surface(
    52,
    36,
    (u, v) => {
      const p = profile.getPoint(v),
        a = 2 * PI * u;
      const thumbPad =
        Math.exp(-(((p.z - 0.041) / 0.024) ** 2)) * Math.max(0, -cos(a)) ** 4;
      const x = p.x * cos(a) - 0.009 * thumbPad;
      const knuckle =
        Math.exp(-(((p.z - 0.07) / 0.017) ** 2)) *
        (0.5 - 0.5 * cos((x * PI) / 0.016));
      const y = sin(a) * (p.y + 0.003 * knuckle) - 0.005 * thumbPad + 0.003 * v;
      const z =
        p.z - 0.009 * Math.max(0, cos(a)) * v * smoothstep(p.x, 0, 0.045);
      return [
        [x, y, z],
        base.clone().lerp(warm, 0.22 * knuckle + 0.22 * thumbPad),
      ];
    },
    true,
  );
}

// Locations of the knuckles and the last joint. Fingertips end in a rounded
// pad, with the nail built on the same curved surface as the finger.
const fingers = [
  { x: -0.048, z: 0.068, length: 0.1, r: 0.0165, spread: -0.008 },
  { x: -0.016, z: 0.072, length: 0.104, r: 0.017, spread: -0.004 },
  { x: 0.016, z: 0.069, length: 0.099, r: 0.016, spread: 0.005 },
  { x: 0.047, z: 0.062, length: 0.095, r: 0.014, spread: 0.009 },
];
type Pose = 'hover' | 'press' | 'cup' | 'snack';
function joints(index: number, pose: Pose): Point[] {
  if (index === 4) {
    const root: Point[] = [
      [-0.032, -0.005, 0.013],
      [-0.052, -0.007, 0.036],
    ];
    if (pose === 'cup')
      return [
        ...root,
        [-0.065, -0.023, 0.041],
        [-0.065, -0.048, 0.045],
        [-0.056, -0.065, 0.055],
      ];
    if (pose === 'snack')
      return [
        ...root,
        [-0.069, -0.023, 0.04],
        [-0.074, -0.044, 0.052],
        [-0.065, -0.065, 0.07],
      ];
    return [
      ...root,
      [-0.075, -0.013, 0.061],
      [-0.095, -0.016, 0.081],
      [-0.107, -0.017, 0.104],
    ];
  }
  const { x, z, length, r, spread } = fingers[index];
  const root: Point[] = [
    [x * 0.82, 0.001, z - 0.024],
    [x, 0.006, z],
  ];
  if (pose === 'cup') {
    // The index rests above the handle, the two centre fingers curl around it.
    const pad = [-0.085, -0.073, -0.071, -0.076][index];
    const tip = [0.101, 0.08, 0.076, 0.091][index];
    return [
      ...root,
      [x, -0.01, z + 0.033],
      [x, -0.039, z + 0.045],
      [x + spread * 0.38, pad, tip],
    ];
  }
  if (pose === 'snack') {
    // The thumb opposes the fingers across the back and front edges.
    const drop = [-0.043, -0.043, -0.051, -0.055][index];
    return [
      ...root,
      [x, -0.003, z + 0.035],
      [x + spread * 0.4, -0.023, z + (index === 2 ? 0.072 : 0.059)],
      [x + spread, drop, z + (index === 2 ? 0.078 : 0.069)],
    ];
  }
  const down = pose === 'press';
  const reach = length - (down ? 0.006 : 0);
  const tip = down ? -0.048 : -0.027 + index * 0.001;
  return [
    ...root,
    [x + spread * 0.48, down ? -0.004 : 0.009, z + reach * 0.39],
    [x + spread * 0.85, down ? -0.029 : -0.01, z + reach * 0.72],
    [x + spread, tip + (r - 0.016) * 0.45, z + reach],
  ];
}

function digit(index: number, pose: Pose, skin: string) {
  const thumb = index === 4;
  const base = new THREE.Color(skin);
  const warm = base.clone().multiply(new THREE.Color(1.02, 0.68, 0.63));
  const path = new THREE.CatmullRomCurve3(joints(index, pose).map(vector));
  const radius = thumb ? 0.019 : fingers[index].r;
  // Build cross sections normal to each bone. The thumb rolls in as it
  // opposes the fingers. Keep the nail on the outside of that rotation.
  function frame(t: number) {
    const center = path.getPoint(t),
      tangent = path.getTangent(t);
    const normal = tangent
      .clone()
      .cross(new THREE.Vector3(1, 0, 0))
      .normalize();
    if (thumb)
      normal.applyAxisAngle(
        tangent,
        (pose === 'hover' || pose === 'press' ? 0.62 : 0.95) * t,
      );
    const across = normal.clone().cross(tangent);
    const pad = Math.max(0, (t - 0.862) / 0.138);
    const bulge =
      1 -
      0.2 * t +
      0.055 * cos(8 * PI * t) +
      0.08 * Math.exp(-(((t - 0.86) / 0.08) ** 2));
    const width =
      radius *
      bulge *
      sqrt(Math.max(0, 1 - pad * pad)) *
      smoothstep(t, 0, 0.19);
    const thickness = width * (1.04 - 0.09 * t);
    return { center, normal, across, width, thickness };
  }
  const rings = 44;
  const sections = Array.from({ length: rings + 1 }, (_, i) =>
    frame(i / rings),
  );
  const finger = surface(
    16,
    rings,
    (u, t) => {
      const { center, normal, across, width, thickness } =
        sections[Math.round(t * rings)];
      const a = u * 2 * PI;
      const point = center
        .clone()
        .addScaledVector(across, width * cos(a))
        .addScaledVector(normal, thickness * sin(a));
      const shade =
        0.16 * t +
        0.19 * Math.max(0, -sin(a)) +
        0.1 * Math.max(0, cos(t * 8 * PI));
      return [point.toArray(), base.clone().lerp(warm, shade)];
    },
    true,
  );
  const polish = new THREE.Color('#c76b80');
  const nail = surface(16, 20, (u, v) => {
    const t = 0.769 + (0.5 - 0.5 * cos(PI * v)) * 0.182;
    const { center, normal, across, width, thickness } = frame(t);
    const round = sqrt(Math.max(0, 1 - cos(PI * v) ** 4));
    const side = (1 - u * 2) * 0.68 * round;
    const point = center
      .clone()
      .addScaledVector(across, side * width)
      .addScaledVector(
        normal,
        thickness * sqrt(1 - side * side) +
          0.00045 +
          0.001 * round * (1 - side * side),
      );
    return [point.toArray(), polish.clone().multiplyScalar(0.88 + 0.24 * v)];
  });
  return mergeGeometries([finger, nail], true);
}

// Precompute matched surfaces once. WebGL blends the joint poses, including
// the nail beds and normals, without constructing new geometry while typing.
export function fingerGeometry(index: number, side: number, skin: string) {
  const rest = digit(index, 'hover', skin);
  const press = index === 4 ? rest : digit(index, 'press', skin);
  const hold = digit(index, side > 0 ? 'cup' : 'snack', skin);
  for (const key of ['position', 'normal'] as const) {
    rest.morphAttributes[key] = [
      press.getAttribute(key),
      hold.getAttribute(key),
    ];
  }
  return rest;
}
