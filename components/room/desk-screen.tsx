'use client';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Box } from './props';

type V3 = [number, number, number];

function makeScreenTexture(variant: number, mirrored: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 448;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = ['#172b36', '#202d35', '#1d2c37'][variant];
  ctx.fillRect(0, 0, 768, 448);
  ctx.fillStyle = '#263c47';
  ctx.fillRect(0, 0, 768, 53);
  ctx.fillStyle = '#9ad8cc';
  ctx.font = '600 24px monospace';
  ctx.fillText(
    ['01 / EDITOR', '02 / SERVICE DESK', '03 / NETWORK'][variant],
    32,
    34,
  );
  if (variant === 0) {
    const rows = [
      'const jobs = [',
      '  "Set up laptop",',
      '  "Check Wi-Fi",',
      '  "Install updates"',
      '];',
      'jobs.forEach(job => console.log(job));',
    ];
    rows.forEach((row, i) => {
      ctx.fillStyle = ['#8ab8d2', '#e1bd7c', '#b4d39a'][i % 3];
      ctx.font = '27px monospace';
      ctx.fillText(row, 72, 120 + i * 46);
      ctx.fillStyle = '#718994';
      ctx.fillText(String(i + 1).padStart(2, '0'), 20, 120 + i * 46);
    });
  } else if (variant === 1) {
    ctx.fillStyle = '#dbe6df';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('SERVICE DESK', 34, 111);
    ['INCOMING', 'IN PROGRESS', 'RESOLVED'].forEach((s, i) => {
      const x = 28 + i * 242;
      ctx.fillStyle = ['#304a52', '#344a51', '#304b49'][i];
      ctx.fillRect(x, 145, 220, 247);
      ctx.fillStyle = ['#e7bd7c', '#92c9bf', '#a8d09c'][i];
      ctx.fillRect(x + 14, 162, 192, 8);
      ctx.fillStyle = '#dce6e0';
      ctx.font = 'bold 19px sans-serif';
      ctx.fillText(s, x + 14, 193);
      [0, 1, 2].slice(0, i === 2 ? 2 : 3).forEach((_, j) => {
        ctx.fillStyle = '#405a62';
        ctx.fillRect(x + 12, 210 + j * 55, 196, 43);
        ctx.fillStyle = '#bdcec9';
        ctx.fillRect(x + 24, 222 + j * 55, 112 + (j % 2) * 34, 5);
        ctx.fillStyle = '#829e9d';
        ctx.fillRect(x + 24, 235 + j * 55, 72, 4);
      });
    });
  } else {
    ctx.fillStyle = '#dbe6df';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('NETWORK OVERVIEW', 34, 111);
    const nodes = [
      [105, 210],
      [270, 180],
      [260, 320],
      [455, 220],
      [650, 165],
      [620, 330],
    ];
    ctx.strokeStyle = '#537a80';
    ctx.lineWidth = 5;
    [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 3],
      [2, 3],
      [3, 4],
      [3, 5],
      [4, 5],
    ].forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(nodes[a][0], nodes[a][1]);
      ctx.lineTo(nodes[b][0], nodes[b][1]);
      ctx.stroke();
    });
    nodes.forEach(([x, y], i) => {
      ctx.fillStyle = ['#9ad8cc', '#e6bd7e', '#91bad0'][i % 3];
      ctx.beginPath();
      ctx.arc(x, y, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#91a8aa';
      ctx.fillRect(x - 28, y + 25, 56, 5);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (mirrored) {
    tex.repeat.x = -1;
    tex.offset.x = 1;
  }
  return tex;
}

export function Screen({
  position,
  rotation,
  variant,
  mirrored,
}: {
  position: V3;
  rotation: V3;
  variant: number;
  mirrored: boolean;
}) {
  const texture = useMemo(
    () => makeScreenTexture(variant, mirrored),
    [variant, mirrored],
  );
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group position={position} rotation={rotation}>
      <Box
        radius={0.026}
        args={[0.52, 0.055, 0.32]}
        color="#343a40"
        position={[0, 0.03, 0]}
      />
      <Box args={[0.075, 0.28, 0.07]} color="#343a40" position={[0, 0.18, 0]} />
      <Box
        radius={0.037}
        args={[1.45, 0.9, 0.075]}
        color="#20262b"
        position={[0, 0.74, 0]}
      />
      <Box
        radius={0.017}
        args={[0.56, 0.36, 0.035]}
        color="#303940"
        position={[0, 0.71, -0.05]}
      />
      <Box
        args={[1.27, 0.032, 0.013]}
        emissiveIntensity={0.55}
        emissive={['#9ad8cc', '#e7bd7c', '#91bad0'][variant]}
        color={['#9ad8cc', '#e7bd7c', '#91bad0'][variant]}
        position={[0, 0.39, -0.04]}
      />
      <Box
        args={[0.074, 0.51, 0.085]}
        color="#48545b"
        position={[0, 0.42, -0.095]}
      />
      {Array.from({ length: 7 }, (_, i) => (
        <Box
          key={i}
          args={[0.33, 0.014, 0.008]}
          color="#11191f"
          position={[-0.46, 0.59 + i * 0.048, -0.039]}
        />
      ))}
      <Box
        args={[0.22, 0.025, 0.012]}
        radius={0.006}
        color="#485967"
        position={[0.46, 0.55, -0.04]}
      />
      <Box
        args={[0.16, 0.016, 0.012]}
        color="#485967"
        position={[0.49, 0.6, -0.04]}
      />
      <mesh position={[0, 0.74, 0.039]}>
        <planeGeometry args={[1.32, 0.77]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}
