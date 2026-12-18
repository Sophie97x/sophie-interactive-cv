import {
  memo,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  type Ref,
} from 'react';
import * as THREE from 'three';
import { fingerGeometry, palmGeometry } from './hand-geometry';
import { type deskPose, fingerPress } from './desk-motion';
import { Box } from './props';

export type HandRig = {
  pose: (seconds: number, p: ReturnType<typeof deskPose>) => void;
};
const forward = new THREE.Vector3(0, 0, 1);

export const AvatarHand = memo(function AvatarHand({
  ref,
  side,
  skin,
  hoodie,
}: {
  ref: Ref<HandRig>;
  side: number;
  skin: string;
  hoodie: string;
}) {
  const root = useRef<THREE.Group>(null);
  const wrist = useRef<THREE.Group>(null);
  const palm = useRef<THREE.Group>(null);
  const digits = useRef<(THREE.Mesh | null)[]>([]);
  const direction = useMemo(() => new THREE.Vector3(), []);
  const cuff = useMemo(
    () => new THREE.Color(hoodie).multiplyScalar(0.72),
    [hoodie],
  );
  const body = useMemo(() => palmGeometry(skin), [skin]);
  const fingers = useMemo(
    () => Array.from({ length: 5 }, (_, i) => fingerGeometry(i, side, skin)),
    [side, skin],
  );
  useEffect(
    () => () => {
      body.dispose();
      fingers.forEach((g) => g.dispose());
    },
    [body, fingers],
  );
  useImperativeHandle(
    ref,
    () => ({
      pose(seconds, p) {
        if (!root.current || !wrist.current || !palm.current) return;
        const right = side > 0;
        const active = right ? p.phase === 'drink' : p.phase === 'snack';
        const reach = active ? p.reach : 0;
        const grip = active ? p.grip : 0;
        root.current.position.fromArray(right ? p.right : p.left);
        // Keep the cuff on the forearm while the hand turns at the wrist.
        direction
          .fromArray(right ? p.rightElbow : p.leftElbow)
          .sub(root.current.position)
          .negate()
          .normalize();
        wrist.current.quaternion.setFromUnitVectors(forward, direction);
        palm.current.rotation.set(
          active ? p.pitch : 0,
          right ? 0 : 0.65 * reach,
          right ? (-Math.PI / 2) * reach : 0,
        );
        digits.current.forEach((mesh, i) => {
          const weights = mesh?.morphTargetInfluences;
          if (!weights) return;
          weights[0] = i < 4 ? fingerPress(seconds, side, i) : 0;
          weights[1] = grip;
        });
      },
    }),
    [side, direction],
  );
  return (
    <group ref={root}>
      <group ref={wrist}>
        <mesh
          position={[0, 0, -0.024]}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
        >
          <capsuleGeometry args={[0.037, 0.054, 6, 24]} />
          <meshStandardMaterial color={skin} roughness={0.81} />
        </mesh>
        <mesh
          position={[0, 0, -0.077]}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.05, 0.065, 0.064, 32]} />
          <meshStandardMaterial color={cuff} roughness={0.95} />
        </mesh>
        {[-0.099, -0.083, -0.067, -0.051].map((z, i) => (
          <mesh key={z} position={[0, 0, z]}>
            <torusGeometry args={[0.063 - i * 0.00375, 0.0024, 8, 32]} />
            <meshStandardMaterial color={cuff} />
          </mesh>
        ))}
        {side < 0 && (
          <group position={[0, 0, -0.038]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.043, 0.056, 0.031, 32]} />
              <meshStandardMaterial color="#385885" />
            </mesh>
            <Box
              args={[0.062, 0.016, 0.058]}
              position={[0, 0.048, 0]}
              radius={0.007}
              color="#cd9f96"
            />
            <Box
              args={[0.053, 0.009, 0.049]}
              position={[0, 0.056, 0]}
              radius={0.004}
              color="#222936"
            />
            <Box
              args={[0.006, 0.01, 0.013]}
              position={[-0.032, 0.049, 0]}
              radius={0.003}
              color="#e6b5ab"
            />
          </group>
        )}
      </group>
      <group ref={palm} scale={[side, 1, 1]}>
        <mesh geometry={body} castShadow>
          <meshStandardMaterial vertexColors roughness={0.82} />
        </mesh>
        {fingers.map((geometry, i) => (
          <mesh
            key={i}
            ref={(node) => {
              digits.current[i] = node;
            }}
            args={[geometry]}
            castShadow
          >
            <meshStandardMaterial
              attach="material-0"
              vertexColors
              roughness={0.82}
            />
            <meshStandardMaterial
              attach="material-1"
              vertexColors
              roughness={0.32}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
});
