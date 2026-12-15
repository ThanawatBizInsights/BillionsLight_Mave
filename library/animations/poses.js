// Reusable acting for ลุงช่าง BILLIONSLIGHT (approved model src/mascot.js; this file only sets pose parameters, never the design).
// Each pose is a function of local time tl (seconds since the pose started) → mascot pose params, with small idle motion so he never freezes.
// Use: uncle.setPose({ ...POSES.talk(tl) })  or blend two: mixPose(POSES.think(tl), POSES.greet(tl), k)
// Status: DRAFT for client approval (wire series). After approval, do not change a pose that an approved episode uses; add a new one instead.

const S = Math.sin;
const arm = (f, tw, out, elbow, wrist = [0, 0, 0]) => ({ sh: [f, tw, out], elbow, wrist });
const REST = () => arm(0, 0, 0.18, 0.15);
const breathe = tl => 0.015 * S(tl * 1.6);

export const POSES = {
  // 1. greeting: right hand raised, palm open, small wave
  greet: tl => ({ armR: arm(1.25, 0.1, 0.55, 1.6 + 0.18 * S(tl * 7), [0, -0.3, 0.25 * S(tl * 7)]), handR: 'open', armL: REST(),
    squint: 0.35, smile: 1.15, brow: 0.5, headRoll: -0.06, lean: breathe(tl) }),
  // 2. talking: relaxed beat gestures with the right hand
  talk: tl => ({ armR: arm(0.45 + 0.12 * S(tl * 2.2), 0.15, 0.32, 1.15 + 0.15 * S(tl * 2.2 + 1)), handR: 'open',
    armL: arm(0.12, 0, 0.22, 0.35), headYaw: 0.06 * S(tl * 0.9), headPitch: 0.03 * S(tl * 1.7), brow: 0.25, lean: breathe(tl) }),
  // 3. pointing to his left (viewer's right)
  pointLeft: tl => ({ armL: arm(0.95, 0.35, 0.75, 0.25, [0, -0.3, 0]), handL: 'point', armR: REST(), headYaw: 0.4, brow: 0.4, lean: breathe(tl) }),
  // 4. pointing to his right (viewer's left)
  pointRight: tl => ({ armR: arm(0.95, -0.35, 0.75, 0.25, [0, 0.3, 0]), handR: 'point', armL: REST(), headYaw: -0.4, brow: 0.4, lean: breathe(tl) }),
  // 5. holding a cable sample in front of the chest (attach the cable to uncle.parts.arms[1].wr)
  holdCable: tl => ({ armR: arm(0.75, 0.2, 0.3, 1.35, [0.2, -0.5, 0]), handR: 'fist', armL: arm(0.6, -0.2, 0.3, 1.2, [0, 0.4, 0]), handL: 'open',
    headPitch: 0.12, look: [0.2, -0.6], brow: 0.2, lean: breathe(tl) }),
  // 6. explaining a product: open palm presenting to the side
  explain: tl => ({ armL: arm(0.75, 0.3, 0.45, 0.9, [0.2, -0.8, -0.3]), handL: 'open', armR: arm(0.2, 0, 0.22, 0.5), headYaw: 0.25 + 0.05 * S(tl), squint: 0.2, brow: 0.3, lean: breathe(tl) }),
  // 7. thinking: hand to chin, head tilted, eyes up
  think: tl => ({ armR: arm(0.9, 0.55, 0.12, 2.15, [0.3, 0, 0]), handR: 'fist', armL: arm(0.35, -0.3, 0.2, 1.55), handL: 'relaxed',
    headRoll: 0.12 + 0.02 * S(tl * 1.2), headPitch: -0.06, look: [0.5, 0.7], brow: 0.8, smile: 0.6, mouth: 0.12, lean: breathe(tl) }),
  // 8. warning: index finger raised, brows down, serious
  warn: tl => ({ armR: arm(1.15, 0.05, 0.3, 1.9 + 0.06 * S(tl * 5), [0, 0, 0]), handR: 'point', armL: REST(), brow: -0.6, smile: 0.2, headPitch: 0.05, lean: breathe(tl) }),
  // 9. smiling: thumbs up, happy eyes
  smile: tl => ({ armR: arm(0.45, 0.1, 0.35, 1.5, [0, 0, 0]), handR: 'thumb', armL: REST(), squint: 0.6, smile: 1.25, headRoll: -0.08, lean: breathe(tl) }),
  // 10. closing + waving goodbye: bigger, slower wave
  wave: tl => ({ armR: arm(1.4, 0.1, 0.75, 1.3 + 0.35 * S(tl * 5.5), [0, -0.2, 0.35 * S(tl * 5.5)]), handR: 'open', armL: arm(0.1, 0, 0.25, 0.3),
    squint: 0.5, smile: 1.2, brow: 0.4, headRoll: -0.05 * S(tl * 2.75), lean: breathe(tl) }),
};

// blend two poses (k: 0 → a, 1 → b); hand shapes switch at the midpoint
export function mixPose(a, b, k) {
  const out = { ...a, ...b }, L = (x, y) => x + (y - x) * k;
  for (const key of Object.keys(out)) {
    const x = a[key], y = b[key];
    if (typeof x === 'number' && typeof y === 'number') out[key] = L(x, y);
    else if (Array.isArray(x) && Array.isArray(y)) out[key] = x.map((v, i) => L(v, y[i]));
    else if (x && y && typeof x === 'object') out[key] = { sh: x.sh.map((v, i) => L(v, y.sh[i])), elbow: L(x.elbow, y.elbow), wrist: (x.wrist || [0, 0, 0]).map((v, i) => L(v, (y.wrist || [0, 0, 0])[i])) };
    else out[key] = k < 0.5 ? (x ?? y) : (y ?? x);
  }
  return out;
}

// pose track: [[t, 'poseName'], ...] with a smooth 0.4 s blend between consecutive poses
export function poseTrack(track, blend = 0.4) {
  return t => {
    let i = 0; while (i + 1 < track.length && t >= track[i + 1][0]) i++;
    const [t0, name] = track[i], cur = POSES[name](t - t0);
    if (i > 0 && t - t0 < blend) { const [p0, prev] = track[i - 1]; const k = (t - t0) / blend; return mixPose(POSES[prev](t - p0), cur, k * k * (3 - 2 * k)); }
    return cur;
  };
}
