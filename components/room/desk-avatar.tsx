import { memo, useContext, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Box, Cyl } from './props';
import { RoomAppearance } from './appearance';
import { AvatarFace } from './avatar-face';
import { AvatarHair } from './avatar-hair';
import { Hoodie, SeatedLegs } from './avatar-outfit';
import { deskPose, DESK_LAYOUT, DESK_TOP, fingerPress } from './desk-motion';

type V3 = [number, number, number];
function Soft({ at, size, color }: { at: V3; size: V3; color: string }) {
  return (
    <mesh position={at} scale={size} castShadow>
      <sphereGeometry args={[1, 24, 16]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  );
}
export const DeskAvatar = memo(function DeskAvatar({
  motion,
  portrait = false,
}: {
  motion: boolean;
  portrait?: boolean;
}) {
  const elapsed = useRef(0),
    head = useRef<THREE.Group>(null),
    torso = useRef<THREE.Group>(null),
    eyes = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null),
    left = useRef<THREE.Group>(null),
    cup = useRef<THREE.Group>(null),
    snack = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Mesh>(null),
    leftArm = useRef<THREE.Mesh>(null);
  const upperArms = useRef<(THREE.Mesh | null)[]>([]);
  const elbows = useRef<(THREE.Group | null)[]>([]);
  // Retain the studio palette and hairstyle across all views.
  const appearance = useContext(RoomAppearance);
  const skin = appearance.skin,
    hoodie = appearance.hoodie,
    hair = appearance.hair,
    hairStyle = appearance.hairStyle ?? 'long';
  const cuff = useMemo(
    () => new THREE.Color(hoodie).multiplyScalar(0.72),
    [hoodie],
  );
  const axis = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const delta = useMemo(() => new THREE.Vector3(), []);
  const moveArm = (mesh: THREE.Mesh | null, elbow: V3, hand: V3) => {
    if (!mesh) return;
    mesh.position.fromArray(elbow);
    delta.fromArray(hand).sub(mesh.position);
    mesh.position.addScaledVector(delta, 0.5);
    mesh.scale.y = delta.length();
    mesh.quaternion.setFromUnitVectors(axis, delta.normalize());
  };
  useFrame((_, dt) => {
    if (motion) elapsed.current += Math.min(dt, 0.05);
    const p = deskPose(elapsed.current);
    if (right.current) right.current.position.set(...p.right);
    if (left.current) left.current.position.set(...p.left);
    moveArm(rightArm.current, p.rightElbow, p.right);
    moveArm(leftArm.current, p.leftElbow, p.left);
    moveArm(upperArms.current[0] ?? null, [0.24, 1.52, 0.055], p.rightElbow);
    moveArm(upperArms.current[1] ?? null, [-0.24, 1.52, 0.055], p.leftElbow);
    elbows.current[0]?.position.set(...p.rightElbow);
    elbows.current[1]?.position.set(...p.leftElbow);
    if (head.current) {
      // Look towards the visitor in the close-up, then back to the cup or snack.
      const attention = portrait ? 1 - p.grip : 0;
      const turn =
        attention * (-0.35 + 0.04 * Math.sin(elapsed.current * 0.87));
      const follow = motion ? 1 - Math.exp(-dt * 6) : 1;
      head.current.rotation.x +=
        (p.headTilt - 0.19 * attention - head.current.rotation.x) * follow;
      head.current.rotation.y +=
        (p.headTurn + turn - head.current.rotation.y) * follow;
      head.current.rotation.z +=
        (0.052 * attention - head.current.rotation.z) * follow;
      head.current.position.y = 1.9 + p.breath * 0.3;
    }
    if (torso.current)
      torso.current.scale.set(1 + p.breath * 0.4, 1 + p.breath, 1 + p.breath);
    if (eyes.current) eyes.current.scale.y = 1 - p.blinkAmount * 0.88;
    for (const [i, hand] of [right.current, left.current].entries()) {
      if (!hand) continue;
      const holding =
        (i === 0 && p.phase === 'drink') || (i === 1 && p.phase === 'snack');
      const grip = holding ? p.grip : 0;
      const side = i === 0 ? 1 : -1;
      hand.rotation.set(
        -0.065 * grip,
        -side * 0.48 * grip,
        -side * 1.46 * grip,
        'YXZ',
      );
      hand.children.forEach((finger) => {
        if (finger.name === 'thumb') {
          finger.rotation.x = grip * 0.46;
          finger.rotation.y = side * (-0.73 + grip * 1.06);
        } else if (finger.name.startsWith('typing-finger'))
          finger.rotation.x = holding
            ? p.grip * 0.8
            : 0.04 +
              fingerPress(
                elapsed.current,
                side,
                Number(finger.name.slice(-1)),
              ) *
                0.23;
      });
    }
    if (cup.current) {
      cup.current.position.set(...p.cup);
      cup.current.rotation.x = p.phase === 'drink' ? -p.lift * 0.45 : 0;
    }
    if (snack.current) {
      snack.current.position.set(...p.snack);
      snack.current.rotation.x = p.phase === 'snack' ? -p.lift * 0.47 : 0;
    }
  });
  return (
    <group position={DESK_LAYOUT.avatar}>
      <SeatedLegs />
      <group ref={torso} position={[0, 1.35, 0.045]}>
        <Hoodie color={hoodie} />
      </group>
      <Cyl
        args={[0.079, 0.095, 0.176, 24]}
        color={skin}
        position={[0, 1.68, 0.04]}
      />
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            ref={(node) => {
              upperArms.current[side > 0 ? 0 : 1] = node;
            }}
            castShadow
          >
            <cylinderGeometry args={[0.092, 0.109, 1, 24]} />
            <meshStandardMaterial color={hoodie} roughness={0.95} />
          </mesh>
          <group
            ref={(node) => {
              elbows.current[side > 0 ? 0 : 1] = node;
            }}
          >
            <Soft at={[0, 0, 0]} size={[0.095, 0.096, 0.095]} color={hoodie} />
          </group>
          <Soft
            at={[side * 0.24, 1.52, 0.055]}
            size={[0.109, 0.11, 0.109]}
            color={hoodie}
          />
          <mesh ref={side > 0 ? rightArm : leftArm} castShadow>
            <cylinderGeometry args={[0.065, 0.095, 1, 24]} />
            <meshStandardMaterial color={hoodie} roughness={0.9} />
          </mesh>
          <group
            ref={side > 0 ? right : left}
            position={[side * 0.2, 1.282, 0.64]}
          >
            <mesh
              position={[0, 0, -0.027]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            >
              <cylinderGeometry args={[0.061, 0.074, 0.072, 32]} />
              <meshStandardMaterial color={cuff} roughness={0.98} />
            </mesh>
            {[-0.046, -0.033, -0.02, -0.007].map((z, i) => (
              <mesh key={z} position={[0, 0, z]}>
                <torusGeometry args={[0.071 - i * 0.0024, 0.0025, 6, 24]} />
                <meshStandardMaterial color={cuff} />
              </mesh>
            ))}
            <Soft
              at={[0, -0.001, 0.034]}
              size={[0.072, 0.042, 0.082]}
              color={skin}
            />
            {[
              { x: -0.045, length: 0.054, width: 0.014 },
              { x: -0.016, length: 0.069, width: 0.016 },
              { x: 0.015, length: 0.064, width: 0.016 },
              { x: 0.043, length: 0.051, width: 0.013 },
            ].map((finger, index) => (
              <group
                key={index}
                name={`typing-finger-${index}`}
                position={[
                  side * finger.x,
                  -0.009 + (index === 3 ? -0.004 : 0),
                  0.076,
                ]}
              >
                <Soft
                  at={[0, 0, finger.length * 0.52]}
                  size={[finger.width, 0.018, finger.length]}
                  color={skin}
                />
                <Soft
                  at={[0, 0.014, finger.length * 0.92]}
                  size={[finger.width * 0.72, 0.006, 0.017]}
                  color="#bb466d"
                />
              </group>
            ))}
            <group
              name="thumb"
              position={[-side * 0.066, -0.014, 0.038]}
              rotation={[0, -side * 0.73, side * 0.2]}
            >
              <Soft
                at={[0, 0, 0.034]}
                size={[0.019, 0.021, 0.043]}
                color={skin}
              />
              <Soft
                at={[0, 0.015, 0.068]}
                size={[0.014, 0.006, 0.015]}
                color="#bb466d"
              />
            </group>
            {side < 0 && (
              <group position={[0, 0.005, -0.026]}>
                <mesh>
                  <torusGeometry args={[0.071, 0.011, 8, 24]} />
                  <meshStandardMaterial color="#385885" />
                </mesh>
                <Box
                  args={[0.073, 0.019, 0.075]}
                  position={[0, 0.071, 0]}
                  radius={0.009}
                  color="#c5a4a1"
                />
                <Box
                  args={[0.059, 0.022, 0.062]}
                  position={[0, 0.078, 0]}
                  radius={0.01}
                  color="#252b35"
                />
                <Box
                  args={[0.012, 0.025, 0.052]}
                  position={[-0.038, 0.068, 0]}
                  radius={0.005}
                  color="#d69daf"
                />
              </group>
            )}
          </group>
        </group>
      ))}
      <group ref={head} position={[0, 1.9, 0.06]} scale={1.02}>
        <AvatarFace skin={skin} hair={hair} eyes={eyes} />
        <AvatarHair
          style={hairStyle}
          color={hair}
          pin={!appearance.personalized}
        />
      </group>
      <Cyl
        args={[0.105, 0.105, 0.014, 32]}
        position={[DESK_LAYOUT.cup[0], DESK_TOP + 0.007, DESK_LAYOUT.cup[2]]}
        color="#be987c"
      />
      <group ref={cup} position={DESK_LAYOUT.cup}>
        <Cyl
          args={[0.062, 0.052, 0.14, 20]}
          position={[0, 0.02, 0]}
          color="#e6b8ce"
        />
        <Cyl
          args={[0.051, 0.051, 0.006, 20]}
          position={[0, 0.092, 0]}
          color="#6d4835"
        />
        <mesh position={[0.075, 0.025, 0]}>
          <torusGeometry args={[0.04, 0.012, 8, 16]} />
          <meshStandardMaterial color="#e6b8ce" />
        </mesh>
      </group>
      <Cyl
        args={[0.13, 0.13, 0.012, 24]}
        position={[
          DESK_LAYOUT.snack[0],
          DESK_TOP + 0.006,
          DESK_LAYOUT.snack[2],
        ]}
        color="#f0e8df"
      />
      <group ref={snack} position={DESK_LAYOUT.snack}>
        <Box args={[0.12, 0.045, 0.1]} color="#855335" />
        {[
          [-0.03, 0.027, 0.02],
          [0.035, 0.027, -0.02],
        ].map((p, i) => (
          <Soft
            key={i}
            at={p as V3}
            size={[0.012, 0.006, 0.01]}
            color="#4e342a"
          />
        ))}
      </group>
      <pointLight
        position={[0, 1.8, 0.75]}
        color="#c9e6ff"
        intensity={0.46}
        distance={2}
        decay={1.3}
      />
    </group>
  );
});
