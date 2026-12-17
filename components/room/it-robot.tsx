import { Box } from './props';
import { Cable } from './attic-extras';

const mint = '#a8e6ce';
const ivory = '#f4eedf';
const dark = '#173a3b';

export function ITSupportRobot() {
  return (
    <group>
      {/* compact, stable feet and softly tapered body */}
      <Box
        position={[-0.2, 0.085, 0]}
        args={[0.28, 0.17, 0.38]}
        color={dark}
        radius={0.07}
      />
      <Box
        position={[0.2, 0.085, 0]}
        args={[0.28, 0.17, 0.38]}
        color={dark}
        radius={0.07}
      />
      <Box
        position={[0, 0.48, 0]}
        args={[0.72, 0.72, 0.56]}
        color={mint}
        radius={0.16}
      />
      <Box
        position={[0, 0.35, 0.285]}
        args={[0.38, 0.16, 0.035]}
        color={ivory}
        radius={0.017}
      />
      <mesh position={[0, 0.35, 0.31]}>
        <circleGeometry args={[0.035, 20]} />
        <meshStandardMaterial
          color="#53b99b"
          emissive="#28765f"
          emissiveIntensity={0.25}
        />
      </mesh>
      {/* neck and oversized friendly head */}
      <mesh position={[0, 0.87, 0]}>
        <cylinderGeometry args={[0.12, 0.14, 0.2, 20]} />
        <meshStandardMaterial color={ivory} roughness={0.48} />
      </mesh>
      <Box
        position={[0, 1.08, 0.015]}
        args={[0.82, 0.62, 0.62]}
        color={ivory}
        radius={0.19}
      />
      <Box
        position={[0, 1.08, 0.326]}
        args={[0.66, 0.4, 0.055]}
        color={dark}
        radius={0.027}
        roughness={0.19}
        metalness={0.18}
      />
      {/* glowing crescent eyes and curved smile */}
      {[-0.16, 0.16].map((x) => (
        <mesh key={x} position={[x, 1.11, 0.36]}>
          <torusGeometry args={[0.045, 0.015, 8, 20, Math.PI]} />
          <meshStandardMaterial
            color={mint}
            emissive={mint}
            emissiveIntensity={0.7}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.98, 0.36]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.07, 0.009, 6, 24, Math.PI]} />
        <meshStandardMaterial color="#a8e6ce" />
      </mesh>
      {/* padded headset band, ear cups, and a small forward microphone */}
      <mesh position={[0, 1.075, 0.02]} scale={[1, 0.8, 1]}>
        <torusGeometry args={[0.415, 0.035, 10, 32, Math.PI]} />
        <meshStandardMaterial color={mint} roughness={0.42} />
      </mesh>
      {[-0.41, 0.41].map((x) => (
        <Box
          key={x}
          position={[x, 1.1, 0.04]}
          args={[0.12, 0.25, 0.2]}
          color={mint}
          radius={0.06}
        />
      ))}
      <Cable
        color={dark}
        radius={0.018}
        points={[
          [-0.43, 1.05, 0.11],
          [-0.46, 0.96, 0.25],
          [-0.37, 0.93, 0.38],
          [-0.23, 0.93, 0.39],
        ]}
      />
      <mesh position={[-0.22, 0.93, 0.39]}>
        <sphereGeometry args={[0.035, 16, 12]} />
        <meshStandardMaterial
          color="#64c6a5"
          emissive="#267659"
          emissiveIntensity={0.3}
        />
      </mesh>
      {/* simple shoulder joints keep the silhouette soft */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.43, 0.59, 0]}
          rotation={[0, 0, side * 0.35]}
        >
          <capsuleGeometry args={[0.09, 0.25, 5, 14]} />
          <meshStandardMaterial color={ivory} roughness={0.55} />
        </mesh>
      ))}
    </group>
  );
}
