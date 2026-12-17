'use client';

import { useContext, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Box, Cyl, MotionContext } from './props';
import { LaptopKeys } from './laptop-keys';

const ink = '#ecf4ff',
  pink = '#f099c7',
  mint = '#7ee4c2',
  gold = '#ffd18e';
const command = 'python homelab.py';
// A miniature editor and terminal drawn onto the lid. No server connection.
function editorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const row = (
    left: number,
    y: number,
    size: number,
    ...parts: [string, string][]
  ) => {
    ctx.font = '600 ' + size + 'px Menlo, Consolas, monospace';
    for (const [color, text] of parts) {
      ctx.fillStyle = color;
      ctx.fillText(text, left, y);
      left += ctx.measureText(text).width;
    }
    return left;
  };
  ctx.fillStyle = '#151d31';
  ctx.fillRect(0, 0, 1024, 576);
  ctx.fillStyle = '#293654';
  ctx.fillRect(0, 0, 1024, 84);
  [pink, gold, mint].forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(44 + i * 42, 42, 13, 0, Math.PI * 2);
    ctx.fill();
  });
  row(378, 58, 45, [ink, 'homelab.py']);
  [159, 242, 325].forEach((y, i) => row(34, y, 43, ['#8096b5', String(i + 1)]));
  row(
    105,
    159,
    58,
    [ink, 'apps '],
    [pink, '= '],
    [ink, '['],
    [gold, '"cv"'],
    [ink, ', '],
    [gold, '"files"'],
    [ink, ']'],
  );
  row(
    105,
    242,
    58,
    [pink, 'for '],
    [ink, 'app '],
    [pink, 'in '],
    [ink, 'apps:'],
  );
  row(
    105,
    325,
    58,
    [mint, '    print'],
    [ink, '(app, '],
    [gold, '"ready"'],
    [ink, ')'],
  );
  ctx.fillStyle = '#4c6275';
  ctx.fillRect(0, 375, 1024, 3);
  let previous = -1;
  function draw(tick: number) {
    // Limit uploads to changed characters, then hold the completed example.
    const step = Math.min(tick % 96, command.length + 11);
    if (step === previous) return;
    previous = step;
    ctx.fillStyle = '#0c1525';
    ctx.fillRect(0, 378, 1024, 198);
    const end = row(38, 459, 53, [mint, '$ '], [ink, command.slice(0, step)]);
    if (step <= command.length) {
      ctx.fillStyle = mint;
      ctx.fillRect(end + 5, 416, 9, 53);
    }
    if (step > command.length + 3) row(38, 540, 52, [mint, 'cv ready']);
    if (step > command.length + 10) row(452, 540, 52, [mint, 'files ready']);
    texture.needsUpdate = true;
  }
  draw(40);
  return { texture, draw };
}

function Case({
  size,
  color,
}: {
  size: [number, number, number];
  color: string;
}) {
  const [width, height, depth] = size;
  const geometry = useMemo(
    () => new RoundedBoxGeometry(width, height, depth, 3, 0.015),
    [width, height, depth],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh castShadow receiveShadow geometry={geometry}>
      <meshStandardMaterial color={color} roughness={0.37} metalness={0.28} />
    </mesh>
  );
}

export function HomelabLaptop({ mirrored }: { mirrored: boolean }) {
  const moving = useContext(MotionContext);
  const elapsed = useRef(4);
  const editor = useMemo(() => editorTexture(), []);
  useEffect(() => () => editor.texture.dispose(), [editor]);
  useFrame((_, delta) => {
    if (!moving) return;
    elapsed.current += Math.min(delta, 0.1);
    editor.draw(Math.floor(elapsed.current * 10));
  });
  return (
    <group position={[0, 1.49, 0.08]} rotation={[0, 0.14, 0]}>
      <Case size={[1.05, 0.04, 0.7]} color="#c4cad6" />
      <Box
        args={[0.83, 0.009, 0.27]}
        position={[0, 0.027, -0.13]}
        color="#111827"
      />
      <LaptopKeys mirrored={mirrored} />
      <Box
        args={[0.327, 0.004, 0.204]}
        position={[0, 0.022, 0.16]}
        color="#8b94a8"
      />
      <Box
        args={[0.32, 0.004, 0.197]}
        position={[0, 0.023, 0.16]}
        color="#c3c9d5"
      />
      <Cyl
        args={[0.021, 0.021, 0.89, 16]}
        color="#383944"
        position={[0, 0.023, -0.326]}
        rotation={[0, 0, Math.PI / 2]}
      />
      <group position={[0, 0.025, -0.329]} rotation={[-0.225, 0, 0]}>
        <group position={[0, 0.315, 0]}>
          <Case size={[1.05, 0.63, 0.03]} color="#aeb8cb" />
          <Box
            args={[1.028, 0.612, 0.004]}
            position={[0, 0, 0.016]}
            color="#121722"
          />
          <mesh position={[0, 0, 0.019]} scale={[mirrored ? -1 : 1, 1, 1]}>
            <planeGeometry args={[0.986, 0.555]} />
            <meshBasicMaterial map={editor.texture} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.291, 0.019]}>
            <circleGeometry args={[0.007, 12]} />
            <meshBasicMaterial color="#46526b" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
