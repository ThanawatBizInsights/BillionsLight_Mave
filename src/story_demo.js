// 10-second quality demonstration (Phase 4b): the rebuilt 3D CHANG RCBO 20A in the miniature world.
// A 0–4.0  orbit + turntable: the RCBO turns from its side to face the camera (physical depth, terminals, screws); Uncle presents it
// B 4.0–7.4 macro on the label: TEST button pressed (moves on its own) → lever trips ON → OFF (moves on its own)
// C 7.4–10  pull back to a three-quarter view; Uncle points at the product and gives a thumbs-up
// Voice: line 3 of the approved narration ("ส่วน RCBO จากช้าง ...") at 0.4 s; subtitles follow its real timing.

export const DEMO_SUBS = [
  { t0: 0.44, t1: 3.84, text: 'ส่วน RCBO จาก CHANG\nเพิ่มการตรวจจับไฟรั่ว' },
  { t0: 3.84, t1: 6.7, text: 'ช่วยลดความเสี่ยงจากไฟดูด\nได้อีกด้วย!' },
];
export const DEMO_VOICE = { take: '4OJmcp23ae1P0PNPQzS7', at: 0.4 };
export const DEMO_EVENTS = { testIn: 5.05, testOut: 5.75, trip: 5.45 };

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeIO = x => (x = clamp(x), x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const mixArm = (a, b, k) => ({ sh: a.sh.map((v, i) => v + (b.sh[i] - v) * k), elbow: a.elbow + (b.elbow - a.elbow) * k, wrist: a.wrist.map((v, i) => v + (b.wrist[i] - v) * k) });

export function DEMO(c) {
  const { world, uncle, add, mouthAt, blinkAt, rcbo, THREE } = c;
  const BY = 0.32, PX = 4.3, PZ = 3.9, PY = BY + 0.31;
  const hW = rcbo.userData.heightW, mid = PY + hW * 0.5;
  const ped = world.pedestals.hero;
  const E = DEMO_EVENTS;
  // product state over time (lever: 1 ON → 0 OFF at the trip, with a small bounce; TEST pressed between testIn and testOut)
  const leverAt = t => t < E.trip ? 1 : t < E.trip + 0.1 ? 1 - (t - E.trip) / 0.1 : -0.06 * Math.exp(-(t - E.trip - 0.1) * 9) * Math.cos((t - E.trip - 0.1) * 40);
  const testAt = t => clamp((t - E.testIn) / 0.18) * (1 - clamp((t - E.testOut) / 0.25));
  const place = (yaw, t, rise = 1) => {
    ped.g.visible = true; rcbo.visible = true;
    rcbo.position.set(PX, PY - (1 - rise) * 1.2, PZ); rcbo.rotation.set(0, yaw, 0); ped.turn.rotation.y = yaw;
    rcbo.setLever(Math.max(0, leverAt(t)) + Math.min(0, leverAt(t))); rcbo.setTest(testAt(t));
  };
  const actor = (x, z, ry, pose, t) => { uncle.group.visible = true; uncle.group.position.set(x, BY, z); uncle.group.rotation.y = ry; uncle.setPose({ mouth: mouthAt(t), blink: blinkAt(t), ...pose }); };
  const orbit = (ang, r, y, tx = PX, ty = mid, tz = PZ) => ({ pos: [tx + Math.sin(ang) * r, y, tz + Math.cos(ang) * r], target: [tx, ty, tz] });
  const present = { sh: [0.75, 0.3, 0.45], elbow: 0.9, wrist: [0.2, -0.8, -0.3] }, point = { sh: [1.05, 0.15, 0.62], elbow: 0.35, wrist: [0.1, -0.2, 0] };
  const S = [];

  // A — orbit + turntable
  S.push({ t0: 0, t1: 4.0, sun: [12, 13, 15], bandW: 0.3, aper: 3.2,
    camAt: (k) => ({ ...orbit(0.85 - 0.75 * k, 11.2 - 1.8 * k, 3.1 - 0.4 * k, PX - 0.25, mid - 0.1, PZ), fov: 30 }),
    focus: () => [PX, mid, PZ],
    update(tl, k, t) {
      const rise = easeOut(tl / 1.0), yaw = -0.75 * (1 - easeIO(clamp((tl - 0.2) / 3.6)));
      place(yaw, t, rise);
      const sway = Math.sin(tl * 1.8) * 0.03;
      actor(2.85, 4.55, 0.45, { armL: present, handL: 'open', armR: { sh: [0.1 + 0.1 * Math.sin(tl * 1.4), 0, 0.2], elbow: 0.3, wrist: [0, 0, 0] }, headYaw: 0.35 + 0.1 * Math.sin(tl * 0.9), headRoll: sway, squint: 0.3, brow: 0.3 }, t);
    } });
  // B — macro on the label: slow slide from the logo/ratings down to the lever and TEST button
  S.push({ t0: 4.0, t1: 7.4, sun: [9, 12, 16], bandW: 0.5, aper: 0.6, expo: 1.0,
    camAt: (k) => { const s = rcbo.userData.scale, yTop = PY + 66 * s, yLow = PY + 36 * s, y = yTop + (yLow - yTop) * easeIO(k);
      return { pos: [PX + 0.12 - 0.2 * k, y + 0.1, PZ + 3.7 - 0.25 * k], target: [PX, y, PZ], fov: 30 }; },
    focus: () => [PX, PY + 55 * rcbo.userData.scale, PZ + 0.02],
    update(tl, k, t) { place(0, t); uncle.group.visible = false; } });
  // C — three-quarter pull-back, Uncle points, then thumbs-up
  S.push({ t0: 7.4, t1: 10.0, sun: [12, 13, 15], bandW: 0.3, aper: 3.2,
    camAt: (k) => ({ ...orbit(0.5 - 0.12 * k, 8.6 + 1.4 * easeIO(k), 2.6 + 0.2 * k, PX - 0.55, mid - 0.2, PZ + 0.3), fov: 30 }),
    focus: () => [PX - 0.3, mid, PZ + 0.2],
    update(tl, k, t) {
      place(0.18 * easeIO(tl / 2.4), t);
      const kp = easeIO(clamp(tl / 0.5)), up = easeOut((tl - 1.4) / 0.45);
      const armL = up > 0 ? mixArm(point, { sh: [0.45, 0.1, 0.35], elbow: 1.5, wrist: [0, 0, 0] }, up) : mixArm(present, point, kp);
      actor(2.85, 4.55, 0.55, { armL, handL: up > 0.5 ? 'thumb' : kp > 0.5 ? 'point' : 'open', headYaw: 0.25 - 0.35 * up, squint: 0.35 + 0.3 * up, smile: 1 + 0.2 * up, brow: 0.4 }, t);
    } });

  // overlays (CSS px on the 1080 × 1920 layout)
  add(`<h1>CHANG RCBO <span class="or">20A</span></h1><h2 style="margin-top:2px">BRO-20 · เบรกเกอร์กันดูด</h2>`, 'card', { top: '150px' }, 0.5, 4.0, { anim: 'rise' });
  const fp = (mmX, mmY) => () => { const v = new THREE.Vector3(mmX - 29, 106 - mmY, 4).multiplyScalar(rcbo.userData.scale); return rcbo.localToWorld(v).toArray(); };
  add('ปุ่ม TEST', 'pin', { background: '#ffb21e', color: '#1d3470' }, 4.7, 7.4, { anim: 'pop', at3: fp(28.9, 75.8), base: 'translate(-50%,0)', dy: 26 });
  add('ON', 'pin', { background: '#22b04b', color: '#fff' }, 4.4, E.trip, { anim: 'pop', at3: fp(48, 62), base: 'translate(-50%,-50%)' });
  add('OFF · ตัดวงจร', 'pin', { background: '#e23a3a', color: '#fff' }, E.trip + 0.05, 7.4, { anim: 'pop', at3: fp(45, 62), base: 'translate(-50%,-50%)' });
  // product stills (rendered with ?still=front|tq|macro): the demo state at time t, a clean studio camera, no overlays
  const st = rcbo.userData.scale;
  S.stills = {
    front: { t: 7.0, cam: { pos: [PX, PY + 56 * st, PZ + 7.2], target: [PX, PY + 53 * st, PZ], fov: 30 }, focus: [PX, PY + 53 * st, PZ], hideUncle: true },
    tq: { t: 9.0, cam: { pos: [PX + 3.4, PY + 3.0, PZ + 5.4], target: [PX + 0.05, PY + 52 * st, PZ - 0.1], fov: 30 }, focus: [PX, PY + 53 * st, PZ], hideUncle: true },
    macro: { t: 7.0, cam: { pos: [PX + 0.05, PY + 52 * st, PZ + 3.35], target: [PX, PY + 51 * st, PZ], fov: 30 }, focus: [PX, PY + 52 * st, PZ + 0.02], hideUncle: true },
  };
  return S;
}
