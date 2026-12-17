import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { ZoneId } from '@/lib/profile';

function floorTexture(zones: ZoneId[], plants: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 1152;
  canvas.height = 896;
  const context = canvas.getContext('2d')!;
  const random = (() => {
    let state = 0x6d2b79f5;
    return () => {
      state = Math.imul(state ^ (state >>> 15), state | 1);
      state ^= state + Math.imul(state ^ (state >>> 7), state | 61);
      return ((state ^ (state >>> 14)) >>> 0) / 4294967296;
    };
  })();
  const boardHeight = 68;

  context.fillStyle = '#fffaf0';
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let row = 0; row < Math.ceil(canvas.height / boardHeight); row += 1) {
    const top = row * boardHeight;
    const warmth = 244 + Math.floor(random() * 7);
    context.fillStyle = `rgb(255, ${warmth + 3}, ${warmth - 8})`;
    context.fillRect(0, top, canvas.width, boardHeight - 2);

    const offset = row % 2 ? -172 : -12;
    for (let joint = offset; joint < canvas.width; joint += 344) {
      context.fillStyle = 'rgba(132, 90, 52, 0.2)';
      context.fillRect(joint, top, 2, boardHeight - 2);
    }

    for (let grain = 0; grain < 34; grain += 1) {
      const y = top + 7 + random() * (boardHeight - 16);
      context.strokeStyle = `rgba(123, 87, 49, ${0.025 + random() * 0.035})`;
      context.lineWidth = 0.45 + random() * 0.5;
      context.beginPath();
      context.moveTo(0, y);
      for (let x = 48; x <= canvas.width; x += 48) {
        context.lineTo(
          x,
          y + Math.sin(x * 0.024 + row * 1.7) * (1 + random() * 1.5),
        );
      }
      context.stroke();
    }

    context.fillStyle = 'rgba(112, 73, 38, 0.22)';
    context.fillRect(0, top + boardHeight - 2, canvas.width, 2);
  }

  const backShade = context.createLinearGradient(0, canvas.height, 0, 0);
  backShade.addColorStop(0, 'rgba(102, 72, 47, 0.14)');
  backShade.addColorStop(0.28, 'rgba(102, 72, 47, 0)');
  context.fillStyle = backShade;
  context.fillRect(0, 0, canvas.width, canvas.height);
  const leftShade = context.createLinearGradient(0, 0, canvas.width * 0.34, 0);
  leftShade.addColorStop(0, 'rgba(102, 72, 47, 0.11)');
  leftShade.addColorStop(1, 'rgba(102, 72, 47, 0)');
  context.fillStyle = leftShade;
  context.fillRect(0, 0, canvas.width, canvas.height);

  // Bake the soft contact shade into the boards, leaving the hatch cut-out clear.
  // The shell is stretched to 11.25 by 9.1 world units in the room.
  function shade(
    x: number,
    z: number,
    width: number,
    depth: number,
    alpha: number,
  ) {
    context.save();
    context.translate(
      (x / 11.25 + 0.5) * canvas.width,
      (0.5 - z / 9.1) * canvas.height,
    );
    context.scale(
      (width * canvas.width) / 11.25,
      (depth * canvas.height) / 9.1,
    );
    const gradient = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, 'rgba(56,33,30,' + alpha + ')');
    gradient.addColorStop(0.54, 'rgba(56,33,30,' + alpha * 0.68 + ')');
    gradient.addColorStop(1, 'rgba(56,33,30,0)');
    context.fillStyle = gradient;
    context.fillRect(-1, -1, 2, 2);
    context.restore();
  }
  shade(4.4, 3.15, 1.15, 1.08, 0.49);
  if (zones.includes('desk')) {
    shade(1.25, -0.65, 2.82, 1.19, 0.32);
    shade(1.25, -1.88, 0.98, 0.83, 0.32);
    shade(2.8, -0.65, 0.52, 0.69, 0.4);
    for (const x of [-0.78, 3.28])
      for (const z of [-1.28, -0.02]) shade(x, z, 0.21, 0.21, 0.38);
  }
  if (zones.includes('repair')) shade(-4.45, 0.34, 1.1, 2.0, 0.32);
  if (zones.includes('homelab')) shade(4.56, 0.68, 1.14, 0.87, 0.52);
  if (zones.includes('projects')) shade(-1.55, -3.9, 1, 0.63, 0.42);
  if (zones.includes('work')) shade(0.85, -3.95, 1.2, 0.65, 0.47);
  if (zones.includes('radio')) shade(3.5, -3.64, 0.8, 0.56, 0.45);
  for (const [x, z] of [
    [-3.9, 2.3],
    [3.1, 2.54],
    [-2.4, -2.9],
  ].slice(0, plants))
    shade(x, z, 0.5, 0.43, 0.45);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1 / 9, 1 / 7);
  texture.offset.set(0.5, 0.5);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  return texture;
}

/** Drop-in oak flooring for the 9 × 7 attic ShapeGeometry. */
export function OakFloorMaterial({
  color,
  zones,
  plants,
}: {
  color: string;
  zones: ZoneId[];
  plants: number;
}) {
  const texture = useMemo(() => floorTexture(zones, plants), [zones, plants]);
  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <meshStandardMaterial
      color={color}
      map={texture}
      side={THREE.DoubleSide}
      roughness={0.9}
      metalness={0}
    />
  );
}
