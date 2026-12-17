import { memo, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { HairStyle } from '@/lib/profile';
import { type Point, stroke, surface } from './avatar-geometry';

const { PI, sin, cos } = Math;
const { smoothstep } = THREE.MathUtils;
function hairGeometry(style: HairStyle, color: string) {
  const base = new THREE.Color(color);
  const tint = (strength: number) => base.clone().multiplyScalar(strength);
  const buzz = style === 'buzz';
  const long = style === 'long' || style === 'bob';
  const parts: THREE.BufferGeometry[] = [];
  // Soft bands run down each curl and turn with it. Bake them into vertex
  // colours so the entire hairstyle still renders in one draw call.
  function lock(
    path: Point[],
    radius: number,
    color: THREE.Color,
    taper: (t: number) => number,
    steps: number,
    sides: number,
  ) {
    const ring = sides + 8;
    const geometry = stroke(path, radius, color, taper, steps, ring);
    const shades = geometry.getAttribute('color');
    for (let i = 0; i < shades.count; i++) {
      const t = Math.floor(i / ring) / steps;
      const a = (2 * PI * (i % ring)) / ring + 0.33 * t;
      const gloss =
        0.92 +
        0.085 * cos(4 * a) +
        0.055 * sin(7 * a) +
        0.11 * sin(t * PI) +
        0.07 * cos(9 * t + 0.3);
      shades.setXYZ(i, color.r * gloss, color.g * gloss, color.b * gloss);
    }
    return geometry;
  }
  // The hairline rises over the forehead and wraps down behind the ears.
  parts.push(
    surface(
      112,
      34,
      (u, v) => {
        const a = (u - 0.5) * PI * 2;
        const edge =
          0.177 -
          0.227 * smoothstep(Math.abs(a), 0.5, 1.52) -
          0.124 * smoothstep(Math.abs(a), 1.48, 2.41) +
          0.011 * sin(4 * a);
        const lat = THREE.MathUtils.lerp(
          Math.asin((edge - 0.02) / 0.29),
          PI / 2,
          v,
        );
        const wave = sin(a * 19 + lat * 1.6);
        const tuck = 0.16 * (1 - smoothstep(v, 0, 0.14));
        const r = cos(lat) * (buzz ? 0.935 : 1 + 0.008 * wave - tuck);
        return [
          [
            0.265 * sin(a) * r,
            0.02 + (buzz ? 0.259 : 0.29) * sin(lat),
            0.254 * cos(a) * r - 0.025,
          ],
          tint(
            0.83 +
              0.15 * sin(lat) +
              0.041 * wave +
              0.02 * sin(37 * a + 2 * lat),
          ),
        ];
      },
      true,
    ),
  );
  // Rounded curls and back hair use the same vertex colours as the crown.
  function tuft(p: Point, r: Point, shade: number) {
    parts.push(
      surface(
        16,
        12,
        (u, v) => {
          const a = u * 2 * PI,
            b = (v - 0.5) * PI;
          return [
            [
              p[0] + r[0] * sin(a) * cos(b),
              p[1] + r[1] * sin(b),
              p[2] + r[2] * cos(a) * cos(b),
            ],
            tint(shade),
          ];
        },
        true,
      ),
    );
  }
  if (long) {
    // Overlapping, tapered waves follow the shoulders, with shorter framing
    // locks at the cheek. The nape sits in front of the chair back.
    const bob = style === 'bob';
    const count = 16;
    for (let i = 0; i < count; i++) {
      const a = 1.13 + ((PI * 2 - 2.26) * i) / (count - 1);
      const side = sin(a),
        back = cos(a);
      const length =
        (bob ? 0.405 : 0.735) + 0.047 * sin(4.1 * i) - 0.053 * Math.abs(side);
      const path: Point[] = Array.from({ length: 10 }, (_, j) => {
        const t = j / 9;
        const wave = sin(7.8 * t + 0.79 * i);
        const radius = 0.201 + 0.038 * sin(PI * t) + 0.022 * wave;
        return [
          side * (radius + 0.038 * t),
          0.121 - length * t,
          back * (0.209 - 0.057 * t) +
            0.025 * sin(t * 6.4 + i * 0.96) -
            0.018 +
            0.107 * t * Math.abs(side),
        ];
      });
      parts.push(
        lock(
          path,
          0.057,
          tint([0.84, 0.98, 0.72, 1.03][i % 4]),
          (t) =>
            (1 + 0.075 * sin(t * 11 + i)) *
            (0.55 + 0.45 * smoothstep(t, 0, 0.18)) *
            (1 - smoothstep(t, 0.68, 1)) ** 0.53,
          32,
          12,
        ),
      );
    }
  } else if (!buzz) {
    tuft([0, 0.006, -0.136], [0.218, 0.188, 0.135], 0.84);
    if (style === 'curly') {
      for (let i = 0; i < 20; i++) {
        const a = (i * PI) / 10;
        tuft(
          [
            0.214 * sin(a),
            0.11 + 0.066 * cos(a) + 0.023 * sin(7 * a),
            0.2 * cos(a) - 0.025,
          ],
          [0.074, 0.079, 0.071],
          0.87 + 0.14 * sin(i * 2),
        );
      }
    } else if (style === 'bun' || style === 'ponytail') {
      const bun = style === 'bun';
      const y = bun ? 0.227 : 0.112;
      tuft([0, y, -0.211], [0.091, 0.089, 0.065], 0.52);
      if (bun) tuft([0, 0.276, -0.244], [0.144, 0.127, 0.13], 1.02);
      else
        for (let i = -1; i <= 1; i++)
          parts.push(
            lock(
              [
                [0, y, -0.21],
                [i * 0.047, 0.054, -0.31],
                [i * 0.042, -0.138, -0.303],
                [i * 0.047 + 0.018, -0.32, -0.232],
                [i * 0.04 - 0.014, -0.48, -0.244],
              ],
              0.061,
              tint(0.93 + 0.11 * i),
              (t) => Math.sin(t * PI) ** 0.5,
              28,
              12,
            ),
          );
    }
  }
  if (!buzz && style !== 'curly') {
    // Sweep the fringe away from an off-centre part. Each layer has its
    // own root and tip so the silhouette also reads in profile.
    const locks: [Point[], number, number][] = [
      [
        [
          [-0.092, 0.187, 0.145],
          [-0.04, 0.236, 0.165],
          [0.055, 0.231, 0.165],
          [0.166, 0.166, 0.141],
          [0.224, 0.082, 0.095],
          [0.22, -0.031, 0.064],
        ],
        0.059,
        1.04,
      ],
      [
        [
          [-0.081, 0.213, 0.164],
          [-0.032, 0.179, 0.182],
          [0.044, 0.148, 0.193],
          [0.137, 0.12, 0.161],
          [0.205, 0.059, 0.103],
        ],
        0.034,
        1.12,
      ],
      [
        [
          [-0.076, 0.219, 0.148],
          [-0.127, 0.205, 0.165],
          [-0.203, 0.146, 0.119],
          [-0.227, 0.058, 0.063],
          [-0.22, -0.008, 0.031],
        ],
        0.055,
        1.01,
      ],
      [
        [
          [-0.085, 0.216, 0.151],
          [-0.114, 0.151, 0.18],
          [-0.171, 0.109, 0.154],
          [-0.217, 0.067, 0.083],
        ],
        0.031,
        1.13,
      ],
      [
        [
          [-0.09, 0.209, 0.149],
          [-0.056, 0.273, 0.08],
          [0.034, 0.273, -0.045],
          [0.107, 0.202, -0.16],
          [0.15, 0.09, -0.203],
        ],
        0.046,
        0.98,
      ],
      [
        [
          [-0.088, 0.197, 0.153],
          [-0.148, 0.231, 0.064],
          [-0.169, 0.214, -0.078],
          [-0.205, 0.095, -0.166],
        ],
        0.042,
        0.91,
      ],
    ];
    for (const [path, r, shade] of locks)
      parts.push(
        lock(
          path,
          r,
          tint(shade),
          (t) => Math.sin(PI * t) ** 0.47 * (1.21 - 0.46 * t),
          30,
          14,
        ),
      );
    for (const s of [-1, 1]) {
      const end = long ? (style === 'bob' ? -0.222 : -0.511) : -0.085;
      const path: Point[] = [
        [s * 0.174, 0.144, 0.113],
        [s * 0.207, 0.068, 0.106],
        [s * 0.196, -0.042, 0.109],
      ];
      if (long)
        path.push(
          [s * 0.214, end * 0.53, 0.127],
          [s * 0.184, end * 0.79, 0.216],
          [s * 0.212, end, 0.207],
        );
      else path.push([s * 0.201, end, 0.077]);
      parts.push(
        lock(path, 0.033, tint(0.94), (t) => Math.sin(PI * t) ** 0.58, 28, 12),
      );
    }
  }
  return mergeGeometries(parts);
}

export const AvatarHair = memo(function AvatarHair({
  style,
  color,
  pin,
}: {
  style: HairStyle;
  color: string;
  pin: boolean;
}) {
  const hair = useMemo(() => hairGeometry(style, color), [style, color]);
  useEffect(() => () => hair.dispose(), [hair]);
  return (
    <>
      <mesh geometry={hair} castShadow>
        <meshStandardMaterial vertexColors roughness={0.63} />
      </mesh>
      {pin && style === 'long' && (
        <group
          position={[-0.224, 0.089, 0.169]}
          rotation={[-0.18, -0.67, -0.22]}
        >
          {Array.from({ length: 5 }, (_, i) => (
            <group key={i} rotation={[0, 0, i * Math.PI * 0.4]}>
              <mesh
                position={[0, 0.023, 0]}
                scale={[0.014, 0.023, 0.008]}
                castShadow
              >
                <sphereGeometry args={[1, 12, 10]} />
                <meshStandardMaterial color="#fff2d6" />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0, 0.007]}>
            <sphereGeometry args={[0.015, 16, 12]} />
            <meshStandardMaterial color="#ecab35" roughness={0.46} />
          </mesh>
        </group>
      )}
    </>
  );
});
