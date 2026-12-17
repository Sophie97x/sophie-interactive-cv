import * as THREE from 'three';

export type Point = [number, number, number];

// Keep surfaces indexed so adjoining faces share a smooth normal.
export function surface(
  columns: number,
  rows: number,
  sample: (u: number, v: number) => [Point, THREE.Color],
  wrap = false,
) {
  const position: number[] = [],
    color: number[] = [],
    index: number[] = [];
  const stride = wrap ? columns : columns + 1;
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i < stride; i++) {
      const [point, tint] = sample(i / columns, j / rows);
      position.push(...point);
      color.push(tint.r, tint.g, tint.b);
      if (j === rows || i === columns) continue;
      const a = j * stride + i,
        b = j * stride + ((i + 1) % stride);
      index.push(a, b, a + stride, b, b + stride, a + stride);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

// A tapered stroke follows the curve's transported frame, including at bends.
export function stroke(
  path: Point[],
  radius: number,
  tint: THREE.Color,
  taper: (t: number) => number = (t) => Math.sin(Math.PI * t) ** 0.38,
  steps = 18,
  sides = 8,
) {
  const curve = new THREE.CatmullRomCurve3(
    path.map((p) => new THREE.Vector3(...p)),
  );
  const { normals, binormals } = curve.computeFrenetFrames(steps, false);
  const points = curve.getSpacedPoints(steps);
  return surface(
    sides,
    steps,
    (u, t) => {
      const i = Math.round(t * steps),
        a = u * Math.PI * 2,
        r = radius * taper(t);
      const p = points[i]
        .clone()
        .addScaledVector(normals[i], r * Math.cos(a))
        .addScaledVector(binormals[i], r * Math.sin(a));
      return [p.toArray(), tint];
    },
    true,
  );
}
