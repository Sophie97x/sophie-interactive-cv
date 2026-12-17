import { memo, useEffect, useMemo, type Ref } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { type Point, stroke, surface } from './avatar-geometry';

const sq = (x: number) => x * x;
const falloff = (x: number, y: number) => Math.exp(-sq(x) - sq(y));

// The same facial surface anchors the eyes, freckles, lips and jewellery.
function section(y: number) {
  const jaw = Math.max(0, -y / 0.235);
  const r = Math.sqrt(Math.max(0, 1 - sq(y / (y < 0 ? 0.235 : 0.268))));
  return {
    width: 0.233 * r * (1 - 0.13 * jaw ** 1.6),
    depth: 0.211 * r,
    centre: 0.073 * jaw ** 1.8,
  };
}
function relief(x: number, y: number) {
  const side = Math.abs(x);
  return (
    0.012 * falloff(x / 0.024, (y + 0.018) / 0.066) +
    0.032 * falloff(x / 0.032, (y + 0.057) / 0.024) +
    0.006 * falloff((side - 0.028) / 0.014, (y + 0.065) / 0.011) +
    0.009 * falloff((side - 0.114) / 0.055, (y + 0.071) / 0.047) +
    0.008 * falloff(x / 0.072, (y + 0.132) / 0.045) -
    0.006 * falloff((side - 0.091) / 0.044, y / 0.037)
  );
}
function front(x: number, y: number) {
  const { width, depth, centre } = section(y);
  return (
    centre + depth * Math.sqrt(Math.max(0, 1 - sq(x / width))) + relief(x, y)
  );
}
function skinGeometry(skin: string) {
  const base = new THREE.Color(skin);
  const blush = base.clone().multiply(new THREE.Color(1.08, 0.38, 0.43));
  const shadow = base.clone().multiply(new THREE.Color(0.66, 0.43, 0.44));
  return surface(
    128,
    88,
    (u, v) => {
      const angle = Math.PI * 2 * u;
      const y = -0.235 + 0.503 * v;
      const { width, depth, centre } = section(y);
      const x = width * Math.sin(angle),
        forward = Math.cos(angle);
      const side = Math.abs(x);
      const z = centre + depth * forward + (forward > 0 ? relief(x, y) : 0);
      const c = base.clone();
      if (forward > 0) {
        const cheek = falloff((side - 0.125) / 0.061, (y + 0.066) / 0.037);
        const nose = falloff(x / 0.036, (y + 0.062) / 0.027);
        c.lerp(blush, 0.64 * cheek + 0.29 * nose);
        c.lerp(
          shadow,
          0.33 * falloff((side - 0.095) / 0.054, (y - 0.026) / 0.025) +
            0.3 * falloff(x / 0.024, (y + 0.078) / 0.01) +
            0.55 * falloff((side - 0.021) / 0.009, (y + 0.072) / 0.005) +
            0.18 * falloff(x / 0.039, (y + 0.148) / 0.009),
        );
      }
      return [[x, y, z], c];
    },
    true,
  );
}

function features(skin: string, hair: string) {
  const strokes: THREE.BufferGeometry[] = [];
  const brow = new THREE.Color(hair)
    .multiplyScalar(0.34)
    .lerp(new THREE.Color('#42232a'), 0.38);
  const lips = new THREE.Color(skin).lerp(new THREE.Color('#b9314a'), 0.78);
  const ink = new THREE.Color('#5f2435');
  const onFace = (path: number[][], z: number): Point[] =>
    path.map(([x, y]) => [x, y, front(x, y) + z]);
  for (const s of [-1, 1]) {
    strokes.push(
      stroke(
        onFace(
          [
            [s * 0.041, 0.063],
            [s * 0.076, 0.079],
            [s * 0.113, 0.08],
            [s * 0.151, 0.062],
          ],
          0.003,
        ),
        0.0079,
        brow,
        (t) => Math.sin(t * Math.PI) ** 0.36 * (1.38 - t),
      ),
    );
    const freckles = new THREE.Color(skin).multiply(
      new THREE.Color(0.68, 0.41, 0.33),
    );
    for (const [x, y, r] of [
      [0.089, -0.055, 0.0027],
      [0.115, -0.064, 0.0035],
      [0.133, -0.051, 0.0024],
      [0.144, -0.073, 0.0028],
      [0.064, -0.062, 0.0019],
    ]) {
      const px = s * x,
        py = y + s * Math.sin(127 * x) * 0.004;
      strokes.push(
        surface(
          9,
          2,
          (u, v) => {
            const a = u * 2 * Math.PI,
              dx = px + r * v * Math.sin(a),
              dy = py + r * v * Math.cos(a);
            return [[dx, dy, front(dx, dy) + 0.00065], freckles];
          },
          true,
        ),
      );
    }
  }
  // The tapered smile wraps around the cheeks instead of floating above them.
  strokes.push(
    stroke(
      onFace(
        [
          [-0.055, -0.109],
          [-0.029, -0.122],
          [0, -0.126],
          [0.028, -0.122],
          [0.055, -0.108],
        ],
        0.001,
      ),
      0.0095,
      lips,
      (t) => Math.sin(t * Math.PI) ** 1.4,
    ),
  );
  strokes.push(
    stroke(
      onFace(
        [
          [-0.057, -0.105],
          [-0.04, -0.114],
          [-0.012, -0.119],
          [0.01, -0.119],
          [0.039, -0.114],
          [0.057, -0.104],
        ],
        0.008,
      ),
      0.0045,
      ink,
    ),
  );
  return mergeGeometries(strokes);
}

// Curved almond-shaped sclera, domed irises, and tapered upper lids.
function eyeGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    const cx = side * 0.091;
    const point = (x: number, y: number, offset = 0): Point => {
      const d = sq((x - cx) / 0.054) + sq(y / 0.04);
      return [x, y, front(x, y) + 0.002 + 0.013 * Math.max(0, 1 - d) + offset];
    };
    const lid = (u: number, top: boolean) => {
      const x = cx + 0.051 * (2 * u - 1);
      const y =
        (top ? 0.037 : -0.031) * Math.sin(Math.PI * u) ** 0.76 +
        side * (u - 0.5) * 0.006;
      return point(x, y, 0.001);
    };
    const white = new THREE.Color('#fffbef');
    parts.push(
      surface(32, 10, (u, v) => {
        const [x, y] = lid(u, false);
        return [
          point(x, THREE.MathUtils.lerp(y, lid(u, true)[1], v)),
          white.clone().multiplyScalar(1 - 0.32 * v ** 4),
        ];
      }),
    );
    const edge = new THREE.Color('#1e242b'),
      iris = new THREE.Color('#529686');
    const ix = cx - side * 0.004;
    parts.push(
      surface(
        40,
        16,
        (u, r) => {
          const angle = u * 2 * Math.PI;
          const x = ix + 0.031 * r * Math.sin(angle),
            y = 0.002 + 0.032 * r * Math.cos(angle);
          const band =
            THREE.MathUtils.smoothstep(r, 0.52, 0.64) *
            (1 - THREE.MathUtils.smoothstep(r, 0.82, 0.97));
          const color = edge
            .clone()
            .lerp(
              iris,
              band *
                (0.54 - 0.42 * Math.cos(angle) + 0.06 * Math.sin(12 * angle)),
            );
          return [point(x, y, 0.001 + 0.004 * (1 - r * r)), color];
        },
        true,
      ),
    );
    const lash = new THREE.Color('#301f25');
    const outline = Array.from({ length: 13 }, (_, i) =>
      lid(side > 0 ? i / 12 : 1 - i / 12, true),
    );
    outline.push(point(cx + side * 0.061, 0.014, 0.002));
    parts.push(
      stroke(
        outline,
        0.0058,
        lash,
        (t) => Math.sin(Math.PI * t) ** 0.43 * (0.66 + 0.86 * t),
        26,
      ),
    );
    parts.push(
      stroke(
        [
          point(cx + side * 0.036, 0.021, 0.002),
          point(cx + side * 0.048, 0.023, 0.002),
          point(cx + side * 0.057, 0.03),
        ],
        0.0037,
        lash,
      ),
    );
    for (const [dx, dy, r] of [
      [-0.009, 0.014, 0.008],
      [0.011, -0.008, 0.0036],
    ]) {
      parts.push(
        surface(
          16,
          3,
          (u, v) => {
            const a = u * Math.PI * 2;
            return [
              point(
                ix + dx + v * r * Math.sin(a),
                dy + v * r * Math.cos(a),
                0.006,
              ),
              new THREE.Color(2.5, 2.6, 2.7),
            ];
          },
          true,
        ),
      );
    }
  }
  return mergeGeometries(parts);
}

export const AvatarFace = memo(function AvatarFace({
  skin,
  hair,
  eyes,
}: {
  skin: string;
  hair: string;
  eyes: Ref<THREE.Group>;
}) {
  const face = useMemo(() => skinGeometry(skin), [skin]);
  const detail = useMemo(() => features(skin, hair), [skin, hair]);
  const eyesMesh = useMemo(() => eyeGeometry(), []);
  useEffect(() => () => face.dispose(), [face]);
  useEffect(() => () => detail.dispose(), [detail]);
  useEffect(() => () => eyesMesh.dispose(), [eyesMesh]);
  return (
    <>
      <mesh geometry={face} castShadow>
        <meshStandardMaterial vertexColors roughness={0.81} />
      </mesh>
      <mesh geometry={detail}>
        <meshStandardMaterial vertexColors roughness={0.72} />
      </mesh>
      <group ref={eyes}>
        <mesh geometry={eyesMesh}>
          <meshStandardMaterial vertexColors roughness={0.45} />
        </mesh>
      </group>
      <mesh position={[-0.026, -0.057, front(-0.026, -0.057) + 0.002]}>
        <sphereGeometry args={[0.0056, 12, 10]} />
        <meshStandardMaterial
          color="#f3f6fb"
          metalness={0.35}
          roughness={0.2}
        />
      </mesh>
      {[-1, 1].map((s) => (
        <group
          key={s}
          position={[s * 0.226, -0.037, 0.017]}
          rotation={[0, s * 0.55, s * -0.12]}
        >
          <mesh scale={[0.032, 0.054, 0.028]}>
            <sphereGeometry args={[1, 20, 16]} />
            <meshStandardMaterial color={skin} />
          </mesh>
          <mesh position={[0, 0.001, 0.02]} scale={[0.018, 0.032, 0.01]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial
              color={new THREE.Color(skin).multiply(
                new THREE.Color(0.91, 0.58, 0.53),
              )}
            />
          </mesh>
          <mesh position={[0, -0.06, 0.025]} rotation={[0, s * 0.44, 0]}>
            <torusGeometry args={[0.021, 0.0048, 8, 24]} />
            <meshStandardMaterial
              color="#f3c274"
              metalness={0.36}
              roughness={0.28}
            />
          </mesh>
        </group>
      ))}
    </>
  );
});
