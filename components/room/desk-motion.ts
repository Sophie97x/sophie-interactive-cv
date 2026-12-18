type V3 = [number, number, number];
// One coordinate system for the person, input devices and resting props.
export const DESK_TOP = 1.105;
export const DESK_LAYOUT = {
  avatar: [0.5, 0, -2.88] as V3,
  keyboard: [0, 1.14525, 0.8] as V3,
  keyboardScale: 1.1,
  cup: [0.735, 1.169, 0.599] as V3,
  snack: [-0.758, 1.1395, 0.616] as V3,
};
export const KEY_TOP =
  DESK_LAYOUT.keyboard[1] + 0.086 * DESK_LAYOUT.keyboardScale;
// Each beat presses one key. The digits run from index to little finger,
// with the sign choosing the hand. A silent beat leaves room between words.
const strokes = [1, -2, 2, -1, 3, 1, -3, 0, -1, 2, -4, 4, -2, 1, 0, 0];
export function fingerPress(seconds: number, side: number, finger: number) {
  const t = ((seconds % DESK_CYCLE) + DESK_CYCLE) % DESK_CYCLE;
  if ((side > 0 && t >= 22 && t < 29) || (side < 0 && t >= 37 && t < 44))
    return 0;
  const beat = t * 4;
  if (strokes[Math.floor(beat) % strokes.length] !== side * (finger + 1))
    return 0;
  return Math.sin(Math.PI * (beat % 1)) ** 2;
}

// The keyboard faces the sitter, so increasing column numbers run towards
// negative X. Each neighbouring pair of fingers shares a home-row key.
export function keyPress(seconds: number, column: number) {
  if (column !== 2 && column !== 3 && column !== 7 && column !== 8) return 0;
  const side = column < 5 ? 1 : -1;
  const first = column === 3 || column === 7 ? 0 : 2;
  const travel = Math.max(
    fingerPress(seconds, side, first),
    fingerPress(seconds, side, first + 1),
  );
  // The fingertip crosses the air gap before moving the spring-loaded key.
  return Math.max(0, (travel - 0.67) / 0.33);
}

/** Two fixed-length arm bones, with elbows bending outwards and down. */
export function elbowPose(side: number, hand: V3): V3 {
  const shoulder: V3 = [side * 0.24, 1.52, 0.055];
  const delta = hand.map((v, i) => v - shoulder[i]);
  const distance = Math.hypot(...delta);
  const direction = delta.map((v) => v / distance);
  const along = (0.4 ** 2 - 0.48 ** 2 + distance ** 2) / (2 * distance);
  const bend = [side * 0.7, -1, -0.3];
  const dot = bend.reduce((n, v, i) => n + v * direction[i], 0);
  const normal = bend.map((v, i) => v - dot * direction[i]);
  const length = Math.hypot(...normal);
  const height = Math.sqrt(Math.max(0, 0.4 ** 2 - along ** 2));
  return shoulder.map(
    (v, i) => v + direction[i] * along + (normal[i] / length) * height,
  ) as V3;
}
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};
const blend = (a: V3, b: V3, t: number): V3 =>
  a.map((n, i) => n + (b[i] - n) * t) as V3;
export const DESK_CYCLE = 46;
export function deskPose(seconds: number) {
  const t = ((seconds % DESK_CYCLE) + DESK_CYCLE) % DESK_CYCLE;
  const rightHome: V3 = [0.191, 1.2854, 0.64],
    leftHome: V3 = [-0.195, 1.2854, 0.64];
  const cupRest = DESK_LAYOUT.cup,
    snackRest = DESK_LAYOUT.snack;
  let right: V3 = [...rightHome],
    left: V3 = [...leftHome];
  let cup: V3 = [...cupRest],
    snack: V3 = [...snackRest];
  let lift = 0,
    grip = 0,
    phase = 'typing',
    reach = 0,
    pitch = 0;
  if ((t >= 22 && t < 29) || (t >= 37 && t < 44)) {
    const drink = t < 29,
      u = t - (drink ? 22 : 37);
    phase = drink ? 'drink' : 'snack';
    const rest = drink ? cupRest : snackRest;
    const mouth: V3 = [
      drink ? 0.02 : -0.061,
      drink ? 1.73 : 1.78,
      drink ? 0.365 : 0.349,
    ];
    const home = drink ? rightHome : leftHome;
    lift = ease((u - 0.65) / 1.2) * (1 - ease((u - 4.7) / 1.3));
    const object = blend(rest, mouth, lift);
    // Rotate the grasp and the prop together. Lead the sideways reach with
    // an open hand, closing the fingers only as they meet the handle or edge.
    reach = ease(u / 0.65) * (1 - ease(u - 6));
    grip = ease((u - 0.36) / 0.29) * (1 - ease((u - 6) / 0.35));
    pitch = -lift * (drink ? 0.45 : 0.29);
    const [dx, dy, dz] = drink
      ? [0.137, 0.024, -0.07]
      : [-0.103, 0.067, -0.069];
    const hold: V3 = [
      object[0] + dx,
      object[1] + dy * Math.cos(pitch) - dz * Math.sin(pitch),
      object[2] + dy * Math.sin(pitch) + dz * Math.cos(pitch),
    ];
    const hand = blend(home, hold, reach);
    hand[1] += 0.113 * Math.sin(Math.PI * reach);
    if (drink) {
      right = hand;
      cup = object;
    } else {
      left = hand;
      snack = object;
    }
  } else {
    const typing = Math.sin(t * Math.PI * 4) ** 2;
    right[0] += Math.sin(t * 1.4) * 0.003 * typing;
    left[0] += Math.sin(t * 1.2 + 1) * 0.003 * typing;
  }
  return {
    phase,
    right,
    left,
    cup,
    snack,
    lift,
    grip,
    reach,
    pitch,
    rightElbow: elbowPose(1, right),
    leftElbow: elbowPose(-1, left),
    headTilt:
      phase === 'drink' ? -lift * 0.13 : 0.07 + Math.sin(t * 0.55) * 0.018,
    headTurn:
      phase === 'typing' ? Math.sin(t * 0.31) * Math.sin(t * 0.12) * 0.12 : 0,
    breath: Math.sin(t * 1.6) * 0.008,
    blinkAmount: Math.exp(-((((t % 5.4) - 5.3) / 0.065) ** 2)),
    blink: t % 5.4 > 5.22,
  };
}
