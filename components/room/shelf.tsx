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
      if ((lines[last] + ' ' + word).trim().length > 24) lines.push(word);
      else lines[last] += (lines[last] ? ' ' : '') + word;
    }
    lines.slice(0, 2).forEach((s, i) => x.fillText(s, 320, 70 + i * 47, 590));
    x.fillStyle = '#536d5e';
    x.font = '24px monospace';
    x.fillText(String(index + 1).padStart(2, '0'), 320, 170);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [entry, index]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={[0, -0.21, 0.81]}>
      <planeGeometry args={[1.86, 0.55]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  );
}

function MiniMonitor({
  color,
  lines = true,
}: {
  color: string;
  lines?: boolean;
}) {
  return (
    <group>
      <Box args={[0.5, 0.06, 0.32]} position={[0, 0.035, 0]} color="#ddd8ce" />
      <Box args={[0.08, 0.25, 0.08]} position={[0, 0.17, 0]} color="#d4d3cb" />
      <Box args={[1.03, 0.69, 0.08]} position={[0, 0.62, 0]} color="#ede2d3" />
      <Box
        args={[0.92, 0.56, 0.013]}
        position={[0, 0.62, 0.05]}
        color={color}
      />
      {lines &&
        Array.from({ length: 4 }, (_, i) => (
          <Box
            key={i}
            args={[0.58 - i * 0.08, 0.03, 0.005]}
            position={[-0.08, 0.78 - i * 0.1, 0.06]}
            color="#d4e4cf"
          />
        ))}
    </group>
  );
}
function MiniPhone() {
  return (
    <group rotation={[-0.12, 0.2, 0]}>
      <Box args={[0.51, 0.95, 0.065]} position={[0, 0.5, 0]} color="#405448" />
      <Box
        args={[0.44, 0.78, 0.015]}
        position={[0, 0.52, 0.043]}
        color="#91c4b4"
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
      <mesh position={[0, 0.4, 0]} scale={[1.8, 1, 0.8]}>
        <capsuleGeometry args={[0.23, 0.32, 6, 16]} />
        <meshStandardMaterial color="#c3b4d4" roughness={0.8} />
      </mesh>
      <Box
        args={[0.22, 0.04, 0.07]}
        position={[-0.2, 0.47, 0.22]}
        color="#596150"
      />
      <Box
        args={[0.07, 0.17, 0.07]}
        position={[-0.2, 0.47, 0.22]}
        color="#596150"
      />
      {[
        [-0.04, 0.1],
        [0.07, 0.0],
        [0.18, 0.1],
        [0.07, 0.2],
      ].map(([x, y], i) => (
        <mesh key={i} position={[x + 0.14, y + 0.35, 0.23]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshStandardMaterial
            color={['#d3a692', '#adc291', '#dbcd98', '#aac4d2'][i]}
          />
        </mesh>
      ))}
    </group>
  );
}
function MiniRobot() {
  return (
    <group>
      <Box args={[0.7, 0.56, 0.42]} position={[0, 0.36, 0]} color="#a8d8c3" />
      <Box args={[0.82, 0.55, 0.47]} position={[0, 0.91, 0]} color="#bce8d1" />
      <Box
        args={[0.62, 0.35, 0.02]}
        position={[0, 0.91, 0.24]}
        color="#354557"
      />
      <Box
        args={[0.33, 0.17, 0.025]}
        position={[0, 0.4, 0.22]}
        color="#489583"
      />
      {[-0.43, 0.43].map((x) => (
        <Box
          key={x}
          args={[0.14, 0.35, 0.24]}
          position={[x, 0.41, 0]}
          color="#69b6a0"
        />
      ))}
      {[-0.16, 0.16].map((x) => (
        <mesh key={x} position={[x, 0.96, 0.254]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial color="#a1f1e2" />
        </mesh>
      ))}
      <Box
        args={[0.24, 0.035, 0.025]}
        position={[0, 0.813, 0.256]}
        color="#ecb7b2"
      />
      <Cyl
        args={[0.025, 0.025, 0.3, 8]}
        position={[0, 1.32, 0]}
        color="#789c8d"
      />
      <mesh position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshStandardMaterial color="#f3d883" />
      </mesh>
      {[-0.22, 0.22].map((x) => (
        <Box
          key={x}
          args={[0.13, 0.3, 0.14]}
          position={[x, 0.08, 0]}
          color="#86b9a3"
        />
      ))}
    </group>
  );
}
function MiniChatBubbles() {
  return (
    <group>
      <Box
        args={[0.83, 0.55, 0.18]}
        position={[-0.12, 0.72, 0]}
        color="#9677be"
      />
      <Box
        args={[0.61, 0.42, 0.18]}
        position={[0.27, 0.34, 0.08]}
        color="#65ae9e"
      />
      {[
        [-0.33, 0.72],
        [-0.12, 0.72],
        [0.09, 0.72],
      ].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.105]}>
          <sphereGeometry args={[0.055, 8, 8]} />
          <meshStandardMaterial color="#fff3df" />
        </mesh>
      ))}
      <mesh position={[-0.37, 0.42, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.2, 0.2, 0.18]} />
        <meshStandardMaterial color="#9677be" />
      </mesh>
    </group>
  );
}
function MiniTicket() {
  return (
    <group rotation={[0, 0, -0.07]}>
      <Box args={[0.72, 1.03, 0.12]} position={[0, 0.57, 0]} color="#f2e4c9" />
      <Box
        args={[0.38, 0.11, 0.025]}
        position={[0, 1.11, 0.07]}
        color="#a88cc4"
      />
      {[0.82, 0.63, 0.44].map((y) => (
        <Box
          key={y}
          args={[0.42, 0.04, 0.02]}
          position={[0.05, y, 0.07]}
          color="#597f71"
        />
      ))}
      <Box
        args={[0.16, 0.11, 0.025]}
        position={[-0.22, 0.47, 0.07]}
        color="#e4a498"
      />
    </group>
  );
}
function MiniCheckMonitor() {
  return (
    <group>
      <MiniMonitor color="#357761" lines={false} />
      <Box
        args={[0.065, 0.3, 0.03]}
        position={[-0.16, 0.56, 0.07]}
        rotation={[0, 0, 0.78]}
        color="#fff6df"
      />
      <Box
        args={[0.065, 0.52, 0.03]}
        position={[0.1, 0.65, 0.07]}
        rotation={[0, 0, -0.72]}
        color="#fff6df"
      />
    </group>
  );
}
function Miniature({ entry }: { entry: Entry }) {
  if (entry.id === 'm-microsoft-it-bot') return <MiniRobot />;
  if (entry.id === 'ai-questions') return <MiniChatBubbles />;
  if (entry.id === 'ai-tickets') return <MiniTicket />;
  if (entry.id === 'ai-testing') return <MiniCheckMonitor />;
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
    />
  );
}

function MiniHandheld() {
  return (
    <group rotation={[-0.12, 0, 0]}>
      <Box args={[0.83, 0.9, 0.2]} position={[0, 0.5, 0]} color="#d9a49e" />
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
      <Box args={[1, 0.79, 0.45]} position={[0, 0.5, 0]} color="#ba9dbb" />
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
    <group rotation={[0, -0.15, -0.1]}>
      <Box args={[0.92, 0.66, 0.09]} position={[0, 0.43, 0]} color="#efe6cd" />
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
  onSelect,
  onHover,
  motion,
  ai,
}: {
  entry: Entry;
  index: number;
  onSelect: (entry: Entry) => void;
  onHover: (entry: Entry | null) => void;
  motion: boolean;
  ai: boolean;
}) {
  const model = useRef<THREE.Group>(null),
    hovered = useRef(false);
  useFrame(({ clock }, dt) => {
    if (!model.current) return;
    const goal = hovered.current ? 1.12 : 1;
    model.current.scale.lerp(
      new THREE.Vector3(goal, goal, goal),
      1 - Math.exp(-Math.min(dt, 0.1) * 8),
    );
    if (motion)
      model.current.rotation.y =
        Math.sin(clock.elapsedTime * 0.45 + index) * 0.08;
  });
  const x = ai ? ((index % 2) - 0.5) * 2.15 : ((index % 4) - 1.5) * 2.15,
    y = ai ? (index < 2 ? 2.64 : 0.67) : index < 4 ? 2.64 : 0.67;
  return (
    <group
      position={[x, y, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(entry);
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
      <Plaque entry={entry} index={index} />
      <mesh position={[0, 0.46, 0]}>
        <boxGeometry args={[1.75, 1.2, 0.9]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function ShelfModel({
  entries,
  onSelect,
  onHover,
  motion,
  hobby,
  ai,
}: {
  entries: Entry[];
  onSelect: (entry: Entry) => void;
  onHover: (entry: Entry | null) => void;
  motion: boolean;
  hobby: boolean;
  ai?: boolean;
}) {
  const width = ai ? 5.05 : 9.35;
  return (
    <MotionContext.Provider value={motion}>
      <group rotation={[0, -0.12, 0]}>
        <Box
          args={[width, 4.8, 0.17]}
          position={[0, 2.35, -0.66]}
          color={ai ? '#d9cceb' : hobby ? '#abc1a5' : '#b1cbd0'}
        />
        {[0.48, 2.46, 4.65].map((y) => (
          <Box
            key={y}
            args={[width + 0.25, 0.14, 1.52]}
            position={[0, y, 0]}
            color="#d5ad89"
          />
        ))}
        {[-(width / 2), width / 2].map((x) => (
          <Box
            key={x}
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
            onSelect={onSelect}
            onHover={onHover}
            motion={motion}
            ai={Boolean(ai)}
          />
        ))}
      </group>
    </MotionContext.Provider>
  );
}

export default function ProjectShelf({
  entries,
  hobby,
  ai,
  motion,
  onSelect,
  onHover,
  onFail,
  zoomCommand,
}: {
  entries: Entry[];
  hobby: boolean;
  ai?: boolean;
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
        dpr={[1, 1.5]}
        frameloop={motion ? 'always' : 'demand'}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        onCreated={({ camera }) => camera.lookAt(0, 2.1, 0)}
      >
        <ShelfCamera zoomCommand={zoomCommand} ai={ai} />
        <ContextGuard onFail={onFail} />
        <hemisphereLight args={['#fff0d7', '#a3a68c', 2]} />
        <directionalLight
          position={[2, 7, 7]}
          intensity={3.1}
          color="#fff0d7"
        />
        <directionalLight position={[-6, 3, 1]} intensity={1} color="#c8e5db" />
        <ShelfModel
          entries={entries}
          hobby={hobby}
          ai={ai}
          motion={motion}
          onSelect={onSelect}
          onHover={onHover}
        />
      </Canvas>
    </CanvasBoundary>
  );
}

function ShelfCamera({
  zoomCommand,
  ai,
}: {
  zoomCommand: ZoomCommand;
  ai?: boolean;
}) {
  const { camera, gl, size, invalidate } = useThree();
  const controls = useRef<OrbitControls | null>(null),
    handledZoom = useRef(zoomCommand.id),
    previousFit = useRef<number | null>(null);
  useEffect(() => {
    const c = new OrbitControls(camera, gl.domElement);
    c.enableRotate = false;
    c.enablePan = false;
    c.enableZoom = true;
    c.zoomToCursor = false;
    c.zoomSpeed = 0.75;
    c.target.set(0, 2.1, 0);
    c.addEventListener('change', () => invalidate());
    controls.current = c;
    return () => {
      c.dispose();
      controls.current = null;
    };
  }, [camera, gl, invalidate]);
  useEffect(() => {
    const distance = Math.max(
      ai ? 10.5 : 15.4,
      (ai ? 3.4 : 5.7) /
        Math.tan(THREE.MathUtils.degToRad(17.5)) /
        (size.width / size.height),
    );
    const ratio = distance / (ai ? 10.5 : 15.4);
    const c = controls.current;
    const zoomRatio =
      previousFit.current && c ? c.getDistance() / previousFit.current : 1;
    const offset = new THREE.Vector3(
      (ai ? 2.3 : 3.4) * ratio,
      2.8 * ratio,
      distance,
    );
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
    camera.position.copy(offset).add(new THREE.Vector3(0, 2.1, 0));
    camera.lookAt(0, 2.1, 0);
    camera.updateProjectionMatrix();
    c?.update();
    invalidate();
  }, [camera, size.width, size.height, invalidate, ai]);
  useEffect(() => {
    if (handledZoom.current === zoomCommand.id || !controls.current) return;
    handledZoom.current = zoomCommand.id;
    applyZoom(controls.current, zoomCommand.direction);
    invalidate();
  }, [zoomCommand, invalidate]);
  return null;
}
