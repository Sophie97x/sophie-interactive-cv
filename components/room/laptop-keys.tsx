import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

type Key = { x: number; z: number; width: number };

const KEY_HEIGHT = 0.014;
const KEY_DEPTH = 0.04;
const KEY_TOP = 0.039;
const INSET_WIDTH = 0.83;
const INSET_DEPTH = 0.27;

function makeKeys(): Key[] {
  const keys: Key[] = [];
  const rows = [-0.238, -0.184, -0.13, -0.076];
  const keyWidth = 0.052;
  const gap = 0.009;

  rows.forEach((z) => {
    for (let column = 0; column < 12; column += 1) {
      keys.push({
        x: (column - 5.5) * (keyWidth + gap),
        z,
        width: keyWidth,
      });
    }
  });

  [-0.347, -0.277, -0.207].forEach((x) =>
    keys.push({ x, z: -0.022, width: 0.058 }),
  );
  keys.push({ x: 0, z: -0.022, width: 0.3 });
  [0.207, 0.277, 0.347].forEach((x) =>
    keys.push({ x, z: -0.022, width: 0.058 }),
  );

  return keys;
}

function legends(mirrored: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = 1152;
  canvas.height = 384;
  const context = canvas.getContext('2d')!;
  const rows = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", '↵'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', '↑', '⌫'],
  ];
  const keyWidth = 0.052;
  const gap = 0.009;
  const zRows = [-0.238, -0.184, -0.13, -0.076];
  const toX = (x: number) =>
    ((x + INSET_WIDTH / 2) / INSET_WIDTH) * canvas.width;
  const toY = (z: number) =>
    ((z + INSET_DEPTH / 2 + 0.13) / INSET_DEPTH) * canvas.height;

  context.fillStyle = '#f4f0e8';
  context.font = '500 26px Arial, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  if (mirrored) {
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
  }
  rows.forEach((labels, row) =>
    labels.forEach((label, column) =>
      context.fillText(
        label,
        toX((column - 5.5) * (keyWidth + gap)),
        toY(zRows[row]),
      ),
    ),
  );
  ['⌃', '⌥', '⌘', '', '⌘', '⌥', '⌃'].forEach((label, index) => {
    if (label)
      context.fillText(
        label,
        toX([-0.347, -0.277, -0.207, 0, 0.207, 0.277, 0.347][index]),
        toY(-0.022),
      );
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Low-profile keycaps sized for the HomeLab MacBook inset. */
export function LaptopKeys({ mirrored = false }: { mirrored?: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const keys = useMemo(() => makeKeys(), []);
  const geometry = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 2, 0.14), []);
  const legendTexture = useMemo(() => legends(mirrored), [mirrored]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => legendTexture.dispose(), [legendTexture]);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    const matrix = new THREE.Matrix4();
    const scale = new THREE.Vector3();

    keys.forEach((key, index) => {
      scale.set(key.width, KEY_HEIGHT, KEY_DEPTH);
      matrix.compose(
        new THREE.Vector3(key.x, KEY_TOP - KEY_HEIGHT / 2, key.z),
        new THREE.Quaternion(),
        scale,
      );
      mesh.current!.setMatrixAt(index, matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [keys]);

  return (
    <>
      <instancedMesh
        ref={mesh}
        args={[geometry, undefined, keys.length]}
        castShadow
      >
        <meshStandardMaterial
          color="#252630"
          roughness={0.78}
          metalness={0.05}
        />
      </instancedMesh>
      <mesh
        position={[0, KEY_TOP + 0.0005, -0.13]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[INSET_WIDTH, INSET_DEPTH]} />
        <meshBasicMaterial
          map={legendTexture}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </>
  );
}
