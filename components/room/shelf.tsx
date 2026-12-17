'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { applyZoom, type ZoomCommand } from './zoom';
import {
  Box,
  Cyl,
  Tower,
  ServerRack,
  MeshNode,
  Printer3D,
  Brownies,
  Plant,
  MotionContext,
} from './props';
import type { Entry } from '@/content';
import { CanvasBoundary, ContextGuard } from './world';
import { HomeLab } from './attic-extras';
import { ITSupportRobot } from './it-robot';

const SHELF_WIDTH = 9.35;
const ITEM_SPACING = 2.15;
const SIDE_CLEARANCE = 1.45;
const MAX_COLUMNS =
  Math.floor((SHELF_WIDTH - SIDE_CLEARANCE * 2) / ITEM_SPACING) + 1;

function Plaque({ entry, index }: { entry: Entry; index: number }) {
  const texture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 200;
    const x = c.getContext('2d')!;
    x.fillStyle = '#f6edda';
    x.fillRect(0, 0, 640, 200);
    x.fillStyle = '#35594a';
    x.font = 'bold 42px sans-serif';
    x.textAlign = 'center';
    const words = entry.title.split(' ');
    const lines: string[] = [''];
    for (const word of words) {
      const last = lines.length - 1;
      if (lines[last] && x.measureText(lines[last] + ' ' + word).width > 590)
        lines.push(word);
      else lines[last] += (lines[last] ? ' ' : '') + word;
    }
    if (lines.length > 3)
      lines.splice(2, lines.length - 2, lines.slice(2).join(' '));
    const step = lines.length === 3 ? 39 : 47;
    if (lines.length === 3) x.font = 'bold 36px sans-serif';
    lines.forEach((s, i) =>
      x.fillText(s, 320, 91 + (i - (lines.length - 1) / 2) * step, 590),
    );
    x.fillStyle = '#536d5e';
    x.font = '24px monospace';
    x.fillText(String(index + 1).padStart(2, '0'), 320, 170);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [entry, index]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group position={[0, -0.15, 0.795]}>
      <Box args={[1.925, 0.595, 0.07]} radius={0.032} color="#8f6847" />
      <mesh position={[0, 0, 0.036]}>
        <planeGeometry args={[1.86, 0.55]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

function MiniMonitor({ color, entry }: { color: string; entry: Entry }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 160;
    const c = canvas.getContext('2d')!;
    c.fillStyle = '#183a3b';
    c.fillRect(0, 0, 256, 160);
    c.fillStyle = color;
    c.fillRect(0, 0, 256, 22);
    c.fillStyle = '#e8eadc';
    const title =
      entry.id === 'p-agents'
        ? 'TASK BOARD'
        : entry.id === 'p-autopick'
          ? 'AUTOPICK'
          : entry.category === 'automation'
            ? 'FLOW / RUN'
            : entry.category === 'identity'
              ? 'ACCOUNT / ACCESS'
              : 'PROJECT / OVERVIEW';
    c.font = 'bold 12px sans-serif';
    c.fillText(title, 10, 15);
    if (entry.id === 'p-autopick') {
      const wash = c.createLinearGradient(0, 25, 255, 160);
      wash.addColorStop(0, '#653a7a');
      wash.addColorStop(1, '#c36b80');
      c.fillStyle = wash;
      c.fillRect(7, 28, 242, 125);
      c.fillStyle = '#fff2dc';
      c.beginPath();
      c.moveTo(108, 55);
      c.lineTo(160, 85);
      c.lineTo(108, 115);
      c.closePath();
      c.fill();
      c.fillRect(22, 135, 212, 4);
      c.fillStyle = '#ffb17c';
      c.fillRect(22, 135, 78, 4);
    } else if (entry.id === 'p-agents') {
      ['#e8bf73', '#d789b6', '#8cdbd1'].forEach((ink, i) => {
        const x = 10 + i * 81;
        c.fillStyle = ink;
        c.fillRect(x, 33, 72, 9);
        for (let j = 0; j < [2, 3, 1][i]; j++) {
          c.fillStyle = '#faf5f0';
          c.fillRect(x, 49 + j * 34, 72, 27);
          c.fillStyle = ink;
          c.fillRect(x + 5, 55 + j * 34, 12, 12);
          c.fillStyle = '#8a979e';
          c.fillRect(x + 23, 59 + j * 34, 37, 5);
        }
      });
    } else if (entry.category === 'automation') {
      [
        [38, 60],
        [128, 60],
        [218, 60],
        [83, 120],
        [173, 120],
      ].forEach(([x, y], i) => {
        c.fillStyle = ['#d5b8a0', '#a7d6bf', '#d5b8a0', '#a7d6bf', '#a7d6bf'][
          i
        ];
        c.beginPath();
        c.roundRect(x - 16, y - 12, 32, 24, 6);
        c.fill();
      });
      c.strokeStyle = '#dce4d2';
      c.lineWidth = 3;
      [
        [54, 60, 112, 60],
        [144, 60, 202, 60],
        [128, 72, 83, 108],
        [128, 72, 173, 108],
      ].forEach(([x, y, a, b]) => {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(a, b);
        c.stroke();
      });
    } else if (entry.category === 'identity') {
      c.fillStyle = '#d8e6d6';
      c.fillRect(18, 40, 220, 100);
      c.fillStyle = color;
      c.fillRect(28, 51, 54, 78);
      c.fillStyle = '#477a69';
      [0, 1, 2, 3].forEach((i) => c.fillRect(95, 54 + i * 20, 120 - i * 20, 7));
    } else {
      c.fillStyle = '#e2e7d9';
      c.fillRect(16, 38, 224, 106);
      c.fillStyle = '#91c9ae';
      [25, 44, 31, 68, 51, 90, 61, 106, 83, 75, 96, 118].forEach((h, i) =>
        c.fillRect(28 + i * 16, 134 - h * 0.74, 9, h * 0.74),
      );
      c.fillStyle = '#d6bb83';
      c.beginPath();
      c.arc(198, 76, 20, 0, Math.PI * 2);
      c.fill();
    }
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [color, entry]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group>
      <Box
        position={[0, 0.035, 0]}
        args={[0.55, 0.07, 0.34]}
        radius={0.03}
        color="#9c8a78"
      />
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.07, 0.1, 0.25, 12]} />
        <meshStandardMaterial color="#d4d3cb" />
      </mesh>
      <Box
        position={[0, 0.62, 0]}
        args={[1.05, 0.74, 0.12]}
        radius={0.055}
        color="#ede2d3"
        roughness={0.55}
      />
      <Box
        args={[0.65, 0.045, 0.2]}
        radius={0.021}
        position={[0, 0.024, 0.32]}
        color="#776e6b"
      />
      <mesh position={[0, 0.62, 0.064]}>
        <planeGeometry args={[0.91, 0.55]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}
function MiniPhone() {
  return (
    <group rotation={[-0.12, 0.2, 0]}>
      <Box
        args={[0.58, 0.065, 0.28]}
        radius={0.03}
        color="#705d70"
        position={[0, 0.025, 0]}
      />
      <Box
        radius={0.032}
        args={[0.51, 0.95, 0.065]}
        position={[0, 0.5, 0]}
        color="#405448"
      />
      <Box
        args={[0.44, 0.78, 0.015]}
        position={[0, 0.52, 0.043]}
        color="#91c4b4"
      />
      <Box
        args={[0.13, 0.018, 0.01]}
        color="#14232e"
        position={[0, 0.938, 0.033]}
      />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Box
          key={i}
          radius={0.012}
          args={[0.097, 0.097, 0.025]}
          position={[
            ((i % 3) - 1) * 0.133,
            0.46 - Math.floor(i / 3) * 0.14,
            0.05,
          ]}
          color={
            ['#2a676c', '#fff5e5', '#efaaa0', '#567695', '#ffda85', '#477368'][
              i
            ]
          }
        />
      ))}
      <Box
        args={[0.34, 0.115, 0.018]}
        radius={0.009}
        position={[0, 0.72, 0.05]}
        color="#e4f2e5"
      />
      <Cyl
        args={[0.025, 0.025, 0.015, 12]}
        position={[0, 0.08, 0.04]}
        rotation={[Math.PI / 2, 0, 0]}
        color="#c4d9c5"
      />
    </group>
  );
}
function MiniGame() {
  return (
    <group>
      <Box
        args={[0.93, 0.38, 0.36]}
        radius={0.165}
        position={[0, 0.455, 0]}
        color="#b5a2ce"
      />
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.377, 0.292, 0]}
          rotation={[0, 0, side * 0.3]}
        >
          <capsuleGeometry args={[0.174, 0.257, 5, 16]} />
          <meshStandardMaterial color="#b5a2ce" />
        </mesh>
      ))}
      <Box
        args={[0.22, 0.04, 0.07]}
        position={[-0.21, 0.46, 0.196]}
        color="#596150"
      />
      <Box
        args={[0.07, 0.17, 0.07]}
        position={[-0.21, 0.46, 0.196]}
        color="#596150"
      />
      {[
        [-0.04, 0.1],
        [0.07, 0.0],
        [0.18, 0.1],
        [0.07, 0.2],
      ].map(([x, y], i) => (
        <mesh key={i} position={[x + 0.14, y + 0.35, 0.181]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshStandardMaterial
            color={['#d3a692', '#adc291', '#dbcd98', '#aac4d2'][i]}
          />
        </mesh>
      ))}
    </group>
  );
}
function Miniature({ entry }: { entry: Entry }) {
  if (entry.id === 'p-homelab')
    return (
      <group position={[0, -0.014, 0]} scale={0.7}>
        <HomeLab mirrored={false} />
      </group>
    );
  if (entry.id === 'm-microsoft-it-bot') return <ITSupportRobot />;
  if (entry.id === 'm-meraki')
    return (
      <group>
        <Box
          args={[0.83, 0.11, 0.55]}
          position={[0, 0.055, 0]}
          radius={0.04}
          color="#485866"
        />
        <Box
          args={[0.115, 0.59, 0.1]}
          position={[0, 0.33, -0.11]}
          color="#79838a"
        />
        <Box
          args={[0.88, 0.83, 0.2]}
          position={[0, 0.65, 0]}
          radius={0.095}
          color="#e1e6e6"
        />
        {[0.1, 0.195, 0.29].map((r) => (
          <mesh
            key={r}
            position={[0, 0.54, 0.105]}
            rotation={[0, 0, Math.PI / 4]}
          >
            <torusGeometry args={[r, 0.023, 6, 24, Math.PI / 2]} />
            <meshStandardMaterial color="#227876" />
          </mesh>
        ))}
        <mesh position={[0, 0.53, 0.109]}>
          <sphereGeometry args={[0.041, 12, 8]} />
          <meshBasicMaterial color="#1d766a" />
        </mesh>
      </group>
    );
  const name = entry.title.toLowerCase();
  if (/heltec|slidekb/.test(name)) return <MiniHandheld />;
  if (/simpsons/.test(name)) return <MiniTV />;
  if (/card reader|identity|access/.test(name)) return <MiniCard />;
  if (/3d|case/.test(name)) return <Printer3D scale={0.65} />;
  if (/mesh|bobcat|radio/.test(name)) return <MeshNode scale={2.2} />;
  if (/homelab|server|docker|hermes/.test(name))
    return <ServerRack scale={0.75} units={4} />;
  if (/carrier|telecom|\bline\b|\bsim\b|trunk|phone|usage|imei/.test(name))
    return <MiniPhone />;
  if (/game|surge|collection/.test(name)) return <MiniGame />;
  if (/spoon|brownie/.test(name)) return <Brownies scale={2.1} />;
  if (/pantry|household/.test(name)) return <Plant scale={1.7} />;
  if (entry.category === 'endpoint') return <Tower scale={0.8} />;
  return (
    <MiniMonitor
      color={entry.category === 'automation' ? '#a48791' : '#80a894'}
      entry={entry}
    />
  );
}

function MiniHandheld() {
  return (
    <group rotation={[-0.12, 0, 0]}>
      <Box
        radius={0.06}
        args={[0.83, 0.9, 0.2]}
        position={[0, 0.5, 0]}
        color="#d9a49e"
      />
      <Box
        args={[0.63, 0.35, 0.02]}
        position={[0, 0.69, 0.11]}
        color="#405c50"
      />
      <Box
        args={[0.36, 0.03, 0.025]}
        position={[-0.06, 0.72, 0.13]}
        color="#b9dcb4"
      />
      {Array.from({ length: 21 }, (_, i) => (
        <Box
          key={i}
          args={[0.072, 0.065, 0.04]}
          position={[
            ((i % 7) - 3) * 0.095,
            0.38 - Math.floor(i / 7) * 0.09,
            0.12,
          ]}
          color={i === 20 ? '#d8b671' : '#f4e9cf'}
        />
      ))}
      <Cyl
        args={[0.022, 0.028, 0.38, 8]}
        position={[0.31, 1.09, 0]}
        color="#687769"
      />
    </group>
  );
}

function MiniTV() {
  return (
    <group>
      <Box
        radius={0.075}
        args={[1, 0.79, 0.45]}
        position={[0, 0.5, 0]}
        color="#ba9dbb"
      />
      <Box
        args={[0.69, 0.56, 0.025]}
        position={[-0.095, 0.52, 0.24]}
        color="#f0cc89"
      />
      <Box
        args={[0.48, 0.045, 0.03]}
        position={[-0.09, 0.38, 0.26]}
        color="#d89c80"
      />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Cyl
            args={[0.012, 0.012, 0.4, 8]}
            position={[s * 0.1, 1.05, 0]}
            rotation={[0, 0, -s * 0.65]}
            color="#6c7769"
          />
          <Box
            args={[0.16, 0.1, 0.28]}
            position={[s * 0.29, 0.055, 0]}
            color="#6b655b"
          />
        </group>
      ))}
      {[0.38, 0.62].map((y) => (
        <mesh
          key={y}
          position={[0.37, y, 0.255]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.055, 0.055, 0.04, 12]} />
          <meshStandardMaterial color="#f3dfbf" />
        </mesh>
      ))}
    </group>
  );
}

function MiniCard() {
  return (
    <group rotation={[0, -0.15, 0]}>
      <Box
        args={[0.64, 0.12, 0.28]}
        radius={0.04}
        position={[0, 0.06, 0]}
        color="#78645b"
      />
      <Box
        radius={0.043}
        args={[0.92, 0.66, 0.09]}
        position={[0, 0.43, 0]}
        color="#efe6cd"
      />
      <Box
        args={[0.92, 0.13, 0.012]}
        position={[0, 0.65, 0.05]}
        color="#a4bda6"
      />
      <Box
        args={[0.19, 0.17, 0.012]}
        position={[-0.25, 0.4, 0.05]}
        color="#c5a563"
      />
      {[0.32, 0.4, 0.48].map((y) => (
        <Box
          key={y}
          args={[0.3, 0.018, 0.012]}
          position={[0.14, y, 0.05]}
          color="#91a48c"
        />
      ))}
    </group>
  );
}

function ShelfItem({
  entry,
  index,
  entriesCount,
  startIndex,
  onSelect,
  onHover,
  motion,
}: {
  entry: Entry;
  index: number;
  entriesCount: number;
  startIndex: number;
  onSelect: (entry: Entry) => void;
  onHover: (entry: Entry | null) => void;
  motion: boolean;
}) {
  const model = useRef<THREE.Group>(null),
    hovered = useRef(false);
  useFrame(({ clock }, dt) => {
    if (!model.current) return;
    const goal = hovered.current ? 1.12 : 1;
    model.current.scale.setScalar(
      motion
        ? THREE.MathUtils.damp(
            model.current.scale.x,
            goal,
            8,
            Math.min(dt, 0.1),
          )
        : 1,
    );
    if (motion)
      model.current.rotation.y =
        Math.sin(clock.elapsedTime * 0.45 + index) * 0.08;
  });
  const columns = Math.min(
    MAX_COLUMNS,
    entriesCount - Math.floor(index / MAX_COLUMNS) * MAX_COLUMNS,
  );
  const x = ((index % MAX_COLUMNS) - (columns - 1) / 2) * ITEM_SPACING;
  const y = index < MAX_COLUMNS ? 2.53 : 0.55;
  return (
    <group
      position={[x, y, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta <= 5) onSelect(entry);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        hovered.current = true;
        onHover(entry);
      }}
      onPointerOut={() => {
        hovered.current = false;
        onHover(null);
      }}
    >
      <group ref={model}>
        <Miniature entry={entry} />
      </group>
      <Plaque entry={entry} index={startIndex + index} />
      <mesh position={[0, 0.46, 0]}>
        <boxGeometry args={[1.75, 1.2, 0.9]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function ShelfModel({
  entries,
  startIndex,
  onSelect,
  onHover,
  motion,
  hobby,
}: {
  entries: Entry[];
  startIndex: number;
  onSelect: (entry: Entry) => void;
  onHover: (entry: Entry | null) => void;
  motion: boolean;
  hobby: boolean;
}) {
  const width = SHELF_WIDTH;
  return (
    <MotionContext.Provider value={motion}>
      <group rotation={[0, -0.12, 0]}>
        <Box
          args={[width, 4.8, 0.17]}
          position={[0, 2.35, -0.66]}
          color={hobby ? '#abc1a5' : '#b1cbd0'}
        />
        {[2.46, 4.65].map((y) => (
          <group key={y} position={[0, y - 0.095, 0.48]}>
            <Box
              args={[width - 0.3, 0.05, 0.125]}
              radius={0.019}
              color="#b08768"
            />
            <Box
              args={[width - 0.45, 0.032, 0.08]}
              position={[0, -0.027, 0.015]}
              color="#fff2cb"
              emissive="#ffdca4"
              emissiveIntensity={0.8}
            />
          </group>
        ))}
        {[0.48, 2.46, 4.65].map((y) => (
          <Box
            key={y}
            radius={0.04}
            args={[width + 0.25, 0.14, 1.52]}
            position={[0, y, 0]}
            color="#d5ad89"
          />
        ))}
        {[-(width / 2), width / 2].map((x) => (
          <Box
            key={x}
            radius={0.036}
            args={[0.15, 4.8, 1.52]}
            position={[x, 2.4, 0]}
            color="#c79e79"
          />
        ))}
        {entries.map((e, i) => (
          <ShelfItem
            key={e.id}
            entry={e}
            index={i}
            entriesCount={entries.length}
            startIndex={startIndex}
            onSelect={onSelect}
            onHover={onHover}
            motion={motion}
          />
        ))}
      </group>
    </MotionContext.Provider>
  );
}

export default function ProjectShelf({
  entries,
  startIndex = 0,
  hobby,
  motion,
  onSelect,
  onHover,
  onFail,
  zoomCommand,
}: {
  entries: Entry[];
  startIndex?: number;
  hobby: boolean;
  motion: boolean;
  onSelect: (entry: Entry) => void;
  onHover: (entry: Entry | null) => void;
  onFail: () => void;
  zoomCommand: ZoomCommand;
}) {
  return (
    <CanvasBoundary onFail={onFail}>
      <Canvas
        camera={{ fov: 35, position: [3.4, 4.9, 15.4], near: 0.1, far: 70 }}
        shadows="percentage"
        dpr={[1, 1.5]}
        frameloop={motion ? 'always' : 'demand'}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        onCreated={({ camera }) => camera.lookAt(0, 2.1, 0)}
      >
        <ShelfCamera zoomCommand={zoomCommand} />
        <ContextGuard onFail={onFail} />
        <hemisphereLight args={['#fff3e2', '#b9b1a5', 1.6]} />
        <directionalLight
          position={[-3, 6, 8]}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-6}
          shadow-camera-right={6}
          shadow-camera-top={6}
          shadow-camera-bottom={-1.5}
          shadow-normalBias={0.014}
          shadow-bias={-0.00035}
          shadow-radius={2}
          intensity={2.55}
          color="#fff0d7"
        />
        <directionalLight
          position={[6, 4, 3]}
          intensity={0.85}
          color="#c8e5db"
        />
        <ShelfModel
          entries={entries}
          startIndex={startIndex}
          hobby={hobby}
          motion={motion}
          onSelect={onSelect}
          onHover={onHover}
        />
      </Canvas>
    </CanvasBoundary>
  );
}

function ShelfCamera({ zoomCommand }: { zoomCommand: ZoomCommand }) {
  const { camera, gl, size, invalidate } = useThree();
  const controls = useRef<OrbitControls | null>(null),
    handledZoom = useRef(zoomCommand.id),
    previousFit = useRef<number | null>(null);
  useEffect(() => {
    const c = new OrbitControls(camera, gl.domElement);
    c.enableRotate = false;
    // Keep zoomed-in edge items reachable by right-drag or two fingers.
    c.enablePan = true;
    c.screenSpacePanning = true;
    c.enableZoom = true;
    c.zoomToCursor = false;
    c.zoomSpeed = 0.75;
    c.target.set(0, 2.1, 0);
    c.addEventListener('change', () => {
      const delta = c.target
        .clone()
        .clamp(new THREE.Vector3(-4, 0.4, -0.5), new THREE.Vector3(4, 4.2, 0.5))
        .sub(c.target);
      c.target.add(delta);
      camera.position.add(delta);
      invalidate();
    });
    controls.current = c;
    return () => {
      c.dispose();
      controls.current = null;
    };
  }, [camera, gl, invalidate]);
  useEffect(() => {
    const distance = Math.max(
      15.4,
      5.7 /
        Math.tan(THREE.MathUtils.degToRad(17.5)) /
        (size.width / size.height),
    );
    const ratio = distance / 15.4;
    const c = controls.current;
    const zoomRatio =
      previousFit.current && c ? c.getDistance() / previousFit.current : 1;
    const offset = new THREE.Vector3(3.4 * ratio, 2.8 * ratio, distance);
    const fitLength = offset.length();
    previousFit.current = fitLength;
    if (c) {
      c.minDistance = 5;
      c.maxDistance = Math.max(32, fitLength * 1.1);
    }
    offset.setLength(
      THREE.MathUtils.clamp(
        fitLength * zoomRatio,
        5,
        Math.max(32, fitLength * 1.1),
      ),
    );
    const target = c?.target ?? new THREE.Vector3(0, 2.1, 0);
    camera.position.copy(offset).add(target);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    c?.update();
    invalidate();
  }, [camera, size.width, size.height, invalidate]);
  useEffect(() => {
    if (handledZoom.current === zoomCommand.id || !controls.current) return;
    handledZoom.current = zoomCommand.id;
    applyZoom(controls.current, zoomCommand.direction);
    invalidate();
  }, [zoomCommand, invalidate]);
  return null;
}
