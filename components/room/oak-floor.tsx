import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

function floorTexture() {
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

  const backShade = context.createLinearGradient(0, 0, 0, canvas.height);
  backShade.addColorStop(0, 'rgba(102, 72, 47, 0.14)');
  backShade.addColorStop(0.28, 'rgba(102, 72, 47, 0)');
  context.fillStyle = backShade;
  context.fillRect(0, 0, canvas.width, canvas.height);
  const leftShade = context.createLinearGradient(0, 0, canvas.width * 0.34, 0);
  leftShade.addColorStop(0, 'rgba(102, 72, 47, 0.11)');
  leftShade.addColorStop(1, 'rgba(102, 72, 47, 0)');
  context.fillStyle = leftShade;
  context.fillRect(0, 0, canvas.width, canvas.height);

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
export function OakFloorMaterial({ color }: { color: string }) {
  const texture = useMemo(() => floorTexture(), []);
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
