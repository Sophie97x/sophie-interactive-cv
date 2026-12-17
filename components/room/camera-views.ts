import * as THREE from 'three';

type XYZ = [number, number, number];
type Shot = { target: XYZ; from: XYZ; span: [number, number] };

// The screen is angled into the room. Frame the laptop and the whole rack
// separately so a narrow phone preview can still show all the code.
export const rackPosition: XYZ = [4.56, 0, 0.68];
export const rackAngle = -0.43;
const shots: Record<string, Shot> = {
  homelab: {
    target: [4.63, 1.67, 0.48],
    from: [-0.24, 0.34, 1],
    span: [1.36, 1.18],
  },
  rack: {
    target: [4.56, 1.02, 0.68],
    from: [-0.32, 0.415, 1],
    span: [2.13, 2.92],
  },
  portrait: {
    target: [1.25, 1.77, -1.73],
    from: [-0.51, 0.245, 1],
    span: [1.02, 1.1],
  },
  desk: {
    target: [1.16, 1.54, -1.16],
    from: [-1, 0.44, -0.32],
    span: [4.2, 3.45],
  },
  printer: {
    target: [-4.4, 1.76, 0.16],
    from: [1, 0.4, 0.56],
    span: [2.45, 2.28],
  },
  repair: {
    target: [-4.38, 1.38, 0.42],
    from: [1, 0.5, 0.71],
    span: [3.9, 3.18],
  },
  radio: {
    target: [3.52, 1.78, -3.64],
    from: [0.39, 0.2, 1],
    span: [1.24, 1.18],
  },
  projects: {
    target: [-1.55, 1.5, -3.8],
    from: [0.32, 0.25, 1],
    span: [3.1, 3.95],
  },
  work: { target: [0.85, 1.6, -3.9], from: [-0.35, 0.15, 1], span: [3.1, 4.1] },
};

export function cameraView(
  focus: string | null,
  aspect: number,
  layout: string,
  rackView = false,
) {
  const shot = focus
    ? shots[focus === 'homelab' && rackView ? 'rack' : focus]
    : undefined;
  const flip = layout === 'mirrored' ? -1 : 1;
  const scale = layout === 'cosy' ? 0.92 : 1;
  const target = new THREE.Vector3(
    ...(shot?.target ?? ([0, 1.04, -0.27] as XYZ)),
  );
  const direction = new THREE.Vector3(
    ...(shot?.from ?? ([9.8, 10.9, 16.1] as XYZ)),
  ).normalize();
  target.x *= flip;
  direction.x *= flip;
  const distance = shot
    ? Math.max(shot.span[1], shot.span[0] / aspect) /
      (2 * Math.tan(Math.PI / 10))
    : Math.max(20.5, 25.7 / aspect);
  // Stay in front of the pitched roof even in a very tall preview.
  if (focus === 'desk' && direction.z * distance < -1.82) {
    direction.z = -1.82 / distance;
    direction.x = -flip * Math.sqrt(1 - direction.y ** 2 - direction.z ** 2);
  }
  return {
    target: target.clone().multiplyScalar(scale),
    position: target.addScaledVector(direction, distance).multiplyScalar(scale),
  };
}
