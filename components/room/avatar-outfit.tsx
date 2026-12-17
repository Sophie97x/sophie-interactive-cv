import { memo, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Box } from './props';
import { type Point, stroke, surface } from './avatar-geometry';

function sweatshirt(color: string) {
  const fabric = new THREE.Color(color);
  const trim = fabric.clone().multiplyScalar(0.72);
  const pieces: THREE.BufferGeometry[] = [];
  // Width, height and depth of the garment from waistband to collar.
  const profile = new THREE.CatmullRomCurve3(
    [
      [0.223, -0.326, 0.162],
      [0.246, -0.315, 0.167],
      [0.252, -0.269, 0.169],
      [0.272, -0.246, 0.184],
      [0.276, -0.214, 0.187],
      [0.256, -0.146, 0.171],
      [0.269, -0.029, 0.183],
      [0.283, 0.065, 0.192],
      [0.288, 0.16, 0.17],
      [0.272, 0.236, 0.142],
      [0.192, 0.273, 0.119],
      [0.083, 0.303, 0.083],
      [0, 0.29, 0],
    ].map((p) => new THREE.Vector3(...p)),
  );
  pieces.push(
    surface(
      64,
      52,
      (u, v) => {
        const a = 2 * Math.PI * u,
          p = profile.getPoint(v);
        const fold = 0.005 * Math.sin(7 * a + v * 7) * Math.sin(v * Math.PI);
        return [
          [
            (p.x + fold) * Math.sin(a),
            p.y,
            (p.z + fold) * Math.cos(a) + 0.028 * p.y,
          ],
          v < 0.175 ? trim : fabric,
        ];
      },
      true,
    ),
  );
  const hood: Point[] = [
    [0.075, 0.211, 0.122],
    [-0.025, 0.225, 0.155],
    [-0.142, 0.257, 0.122],
    [-0.198, 0.276, 0.011],
    [-0.163, 0.274, -0.107],
    [0, 0.257, -0.15],
    [0.163, 0.274, -0.107],
    [0.198, 0.276, 0.011],
    [0.142, 0.257, 0.122],
    [0.034, 0.226, 0.173],
    [-0.098, 0.204, 0.151],
  ];
  pieces.push(
    stroke(hood, 0.065, trim, (t) => Math.sin(t * Math.PI) ** 0.28, 48, 16),
  );
  pieces.push(
    stroke(
      hood.map(([x, y, z]) => [x * 0.94, y + 0.033, z + 0.009]),
      0.044,
      fabric,
      (t) => Math.sin(t * Math.PI) ** 0.23,
      48,
      16,
    ),
  );
  for (const side of [-1, 1]) {
    const x = side * 0.069,
      y = side > 0 ? -0.016 : 0.012;
    pieces.push(
      stroke(
        [
          [x, 0.243, 0.19],
          [x * 0.96, 0.185, 0.209],
          [x * 1.09, 0.089, 0.202],
          [x * 1.03, y, 0.196],
        ],
        0.007,
        new THREE.Color('#fcf2dd'),
        () => 1,
      ),
    );
    pieces.push(
      stroke(
        [
          [x * 1.03, y + 0.008, 0.196],
          [x * 1.03, y - 0.028, 0.196],
        ],
        0.009,
        new THREE.Color('#dda657'),
        (t) => Math.sin(Math.PI * t) ** 0.14,
        12,
      ),
    );
  }
  return mergeGeometries(pieces);
}

export const Hoodie = memo(function Hoodie({ color }: { color: string }) {
  const body = useMemo(() => sweatshirt(color), [color]);
  useEffect(() => () => body.dispose(), [body]);
  return (
    <group>
      <mesh geometry={body} castShadow>
        <meshStandardMaterial vertexColors roughness={0.9} />
      </mesh>
      <group position={[-0.145, 0.082, 0.17]} rotation={[0, -0.37, 0]}>
        {[-1, 1].map((s) => (
          <mesh
            key={s}
            position={[s * 0.011, 0, 0]}
            scale={[0.016, 0.03, 0.006]}
            rotation={[0, 0, -s * 0.68]}
          >
            <sphereGeometry args={[1, 14, 12]} />
            <meshStandardMaterial color="#ffd9ce" />
          </mesh>
        ))}
      </group>
    </group>
  );
});

export const SeatedLegs = memo(function SeatedLegs() {
  return (
    <group>
      <mesh position={[0, 1.019, 0.06]} scale={[0.278, 0.12, 0.202]} castShadow>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color="#32323f" />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.161, 0, 0]}>
          <mesh
            position={[0, 0.971, 0.279]}
            rotation={[Math.PI / 2 + 0.18, 0, 0]}
            castShadow
          >
            <capsuleGeometry args={[0.112, 0.364, 6, 18]} />
            <meshStandardMaterial color="#353644" roughness={0.94} />
          </mesh>
          <mesh
            position={[0, 0.556, 0.499]}
            rotation={[-0.109, 0, 0]}
            castShadow
          >
            <capsuleGeometry args={[0.091, 0.695, 6, 18]} />
            <meshStandardMaterial color="#323442" roughness={0.95} />
          </mesh>
          <group position={[0, 0, 0.55]} rotation={[0, s * 0.094, 0]}>
            <Box
              position={[0, 0.044, 0.069]}
              args={[0.209, 0.074, 0.397]}
              radius={0.036}
              color="#e2dacc"
            />
            <Box
              position={[0, 0.099, 0.069]}
              args={[0.205, 0.117, 0.385]}
              radius={0.055}
              color="#fcf4de"
            />
            <Box
              position={[0, 0.153, -0.005]}
              args={[0.199, 0.143, 0.221]}
              radius={0.062}
              color="#779da2"
            />
            {[0, 1, 2].map((i) => (
              <Box
                key={i}
                args={[0.109, 0.014, 0.017]}
                radius={0.006}
                color="#fbf5e6"
                position={[0, 0.217 - i * 0.021, 0.067 + i * 0.024]}
              />
            ))}
          </group>
        </group>
      ))}
    </group>
  );
});
