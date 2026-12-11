// The 60-second story: 10 scenes on the approved script. Times in seconds. Thai text exactly as approved.
// Each scene: { t0, t1, cam: [start, end], focus(tl,k) → [x,y,z], cut: {wall: height}, roof, sun, update(tl,k,t), key }
// SUBS: subtitle cues (planned narration timing; adjusted to the real voice later). DISCLAIMER: shown 30–56 s.

export const DISCLAIMER = 'ตัวอย่างการใช้งานเท่านั้น ควรเลือกขนาดเบรกเกอร์และสายไฟตามคู่มือเครื่องใช้ไฟฟ้าและให้ช่างไฟฟ้าตรวจสอบ';

export const SUBS = [
  { t0: 0.4, t1: 4.9, text: 'รู้หรือไม่ครับ?\nเบรกเกอร์ที่บ้านคุณ อาจไม่ได้ป้องกันไฟดูด!' },
  { t0: 5.3, t1: 8.7, text: 'เบรกเกอร์ธรรมดา\nป้องกันไฟเกินและไฟฟ้าลัดวงจร' },
  { t0: 8.7, t1: 11.9, text: 'แต่ไม่ได้ออกแบบมา\nเพื่อตรวจจับไฟรั่วครับ' },
  { t0: 12.3, t1: 16.0, text: 'ส่วน RCBO จาก CHANG\nเพิ่มการตรวจจับไฟรั่ว' },
  { t0: 16.0, t1: 19.9, text: 'ช่วยลดความเสี่ยงจากไฟดูด\nได้อีกด้วย!' },
  { t0: 20.3, t1: 24.6, text: 'เมื่อไฟรั่วถึงระดับที่กำหนด\nRCBO จะตัดวงจรอัตโนมัติ' },
  { t0: 24.6, t1: 26.9, text: 'ช่วยเพิ่มความปลอดภัย' },
  { t0: 27.2, t1: 29.9, text: 'แล้วจะเลือกกี่แอมป์ดี?\nมาดูตัวอย่างกันครับ!' },
  { t0: 30.3, t1: 33.6, text: '16 แอมป์ สำหรับวงจรทั่วไป\nที่ใช้กระแสไม่สูง' },
  { t0: 33.6, t1: 36.9, text: 'เช่น ทีวี พัดลม\nและคอมพิวเตอร์' },
  { t0: 37.3, t1: 40.4, text: '20 แอมป์ สำหรับวงจร\nที่ใช้กำลังไฟสูงขึ้น' },
  { t0: 40.4, t1: 43.9, text: 'เช่น ไมโครเวฟ\nหรือเครื่องทำน้ำอุ่นบางรุ่น' },
  { t0: 44.3, t1: 47.2, text: '32 แอมป์\nสำหรับวงจรโหลดสูง' },
  { t0: 47.2, t1: 50.9, text: 'เช่น เตาไฟฟ้า\nหรือเครื่องทำน้ำอุ่นกำลังสูงบางรุ่น' },
  { t0: 51.2, t1: 53.4, text: 'แอมป์สูงกว่า\nไม่ได้แปลว่าปลอดภัยกว่า' },
  { t0: 53.4, t1: 55.9, text: 'เลือกให้เหมาะกับโหลด\nและสายไฟนะครับ!' },
  { t0: 56.2, t1: 59.8, text: 'เลือกความปลอดภัย\nเลือก CHANG RCBO ที่แสงพันล้าน!' },
];

// real voice timing (ElevenLabs takes placed by src/audio/build_vo.py): subtitles follow the voice; a cue stays up 0.5 s after its line, never into the next
import { CUE_TIMES, SYLLABLES } from './voice_timing.js';
CUE_TIMES.forEach(([i, a, b], n) => { const next = CUE_TIMES[n + 1]; SUBS[i].t0 = a; SUBS[i].t1 = next ? Math.min(b + 0.5, next[1] - 0.04) : Math.min(b + 0.5, 60); });

const BY = 0.32, FY = 0.42;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const easeIO = x => (x = clamp(x), x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const mixArm = (a, b, k) => ({ sh: a.sh.map((v, i) => v + (b.sh[i] - v) * k), elbow: a.elbow + (b.elbow - a.elbow) * k, wrist: a.wrist.map((v, i) => v + (b.wrist[i] - v) * k) });
// lip sync from the voice's syllable timings: each syllable opens the mouth in a smooth bump (min width 0.11 s, so 30 fps never flickers)
const mouthAt = t => { let m = 0;
  for (const [a, b] of SYLLABLES) { if (b < t - 0.2) continue; if (a > t + 0.2) break;
    const c = (a + b) / 2, w = Math.max(0.11, b - a) * 0.62, x = (t - c) / w; if (Math.abs(x) < 1) m = Math.max(m, Math.cos(x * Math.PI / 2) * (0.55 + 0.4 * Math.min(1, (b - a) / 0.2))); }
  return 0.18 + 0.72 * m; };
// lever trip: 1 ON → 0 OFF at tt (fast snap with a small mechanical bounce); TEST press curve
const leverTrip = (t, tt) => t < tt ? 1 : t < tt + 0.1 ? 1 - (t - tt) / 0.1 : Math.max(-0.08, -0.06 * Math.exp(-(t - tt - 0.1) * 9) * Math.cos((t - tt - 0.1) * 40));
const pressAt = (t, a, b) => clamp((t - a) / 0.18) * (1 - clamp((t - b) / 0.25));
const blinkAt = t => { const p = (t % 3.3) / 3.3; return p > 0.96 ? 1 : 0; };

export function SCENES(c) {
  const { world, P, uncle, disc, halo, add, row, camera } = c;
  // turn a product to the camera; tilt its face back toward a high camera so the label reads (pivot at the bottom)
  const faceCam = (obj, x, y, z, extra = 0, tilt = 0.8) => { obj.visible = true; obj.position.set(x, y, z);
    const cx = camera.position.x - x, cz = camera.position.z - z, h = obj.userData.heightW * obj.scale.y * 0.5;
    obj.rotation.set(-Math.atan2(camera.position.y - (y + h), Math.hypot(cx, cz)) * tilt, Math.atan2(cx, cz) + extra, 0, 'YXZ'); };
  const actor = (x, z, ry, pose, t, y = BY) => {
    uncle.group.visible = true; uncle.group.position.set(x, y, z); uncle.group.rotation.y = ry;
    uncle.setPose({ mouth: mouthAt(t), blink: blinkAt(t), ...pose });
  };
  const frontPt = (prod, mmX, mmY) => {   // world point on a product's front face from photo mm coordinates
    const u = prod.userData, m = u.meta; const v = new c.THREE.Vector3((mmX - m.mm_w / 2) * u.scale, (m.mm_h - mmY) * u.scale, 1.5 * u.scale);
    return prod.localToWorld(v).toArray();
  };
  const top = 'top';
  const pinBase = 'translate(-50%,-100%)';
  const interior = { front: 0.35, mid: 0.35 };
  const S = [];
  const tripT = 23.6;

  // 1 — Hook (0–5)
  S.push({ t0: 0, t1: 5, key: 4.4, roof: true, sun: [8, 16, 12],
    cam: [{ pos: [-1.0, 17, 23], target: [-1.0, 1.0, -1.0], fov: 30 }, { pos: [-1.2, 7.2, 12.6], target: [-1.2, 0.95, 3.0], fov: 30 }],
    focus: (tl, k) => k < 0.6 ? [-1.0, 1.5, -0.5] : [-1.2, 1.1, 3.3], bandW: 0.11,
    update(tl, k, t) {
      faceCam(P.hookBCH, -2.15, BY, 3.15); faceCam(P.hookRCBO, -0.25, BY, 3.15);
      const raise = easeOut((tl - 1.0) / 0.6);
      actor(-1.2, 3.55, 0, { armR: { sh: [1.2 * raise, 0, 0.18 + 0.37 * raise], elbow: 0.15 + 1.75 * raise, wrist: [0, -0.4 * raise, 0] }, handR: raise > 0.5 ? 'point' : 'relaxed', brow: 0.9 * raise, headRoll: 0.06 * raise }, t);
    } });
  add(`<h1>เบรกเกอร์ที่บ้านคุณ<br><span class="or">ป้องกันไฟดูดได้หรือไม่?</span></h1>`, 'card', { top: '170px' }, 0.8, 5, { anim: 'rise' });
  add('รู้หรือไม่?', 'bubble', {}, 1.4, 5, { anim: 'pop', at3: () => [-1.2, BY + 2.1, 3.55], base: 'translate(-50%,-100%) rotate(-4deg)' });
  add('เบรกเกอร์ธรรมดา', 'pin', {}, 2.4, 5, { anim: 'pop', at3: () => [-2.15, BY + 1.52, 3.15], base: pinBase });
  add('RCBO', 'pin', {}, 2.9, 5, { anim: 'pop', at3: () => [-0.25, BY + 1.52, 3.15], base: pinBase });

  // 2 — Normal breaker (5–12)
  S.push({ t0: 5, t1: 12, key: 10.2, cut: interior, sun: [3, 16, 9],
    cam: [{ pos: [-2.9, 8.4, 2.6], target: [-3.1, 1.6, -5.0], fov: 32 }, { pos: [-3.0, 7.5, 1.6], target: [-3.1, 1.6, -5.0], fov: 32 }],
    focus: () => [-3.0, FY + 1.4, -5.3], bandW: 0.13,
    update(tl, k, t) {
      world.appliances.upper.visible = false;
      faceCam(P.bch, -3.25, FY + 0.93, -5.3);
      actor(-2.6, -4.55, -0.35, { armR: { sh: [0.75, 0.3, 0.45], elbow: 0.9, wrist: [0.2, -0.8, -0.3] }, handR: 'open', headYaw: -0.35, squint: 0.2 }, t);
    } });
  add(`<h1>เบรกเกอร์ธรรมดา</h1>${row(true, 'ป้องกันไฟเกิน')}${row(true, 'ป้องกันไฟฟ้าลัดวงจร')}${row(false, 'ไม่ตรวจจับไฟรั่ว')}`, 'card', { top: '170px' }, 5.4, 12, { anim: 'rise',
    tick: (tl, el) => el.querySelectorAll('.row').forEach((r, i) => { const x = clamp((tl - [0.9, 2.3, 4.0][i]) / 0.35); r.style.opacity = x; r.style.transform = `translateX(${(1 - x) * 40}px)`; }) });
  add(c.shieldSVG(c.ICON.overload, '#22b04b'), 'shield', { width: '120px', left: '150px', top: '700px', transform: 'translate(-50%,-50%)' }, 6.3, 12, { anim: 'pop', base: 'translate(-50%,-50%)' });
  add(c.shieldSVG(c.ICON.short, '#22b04b'), 'shield', { width: '120px', left: '150px', top: '900px' }, 7.7, 12, { anim: 'pop', base: 'translate(-50%,-50%)' });
  add(c.shieldSVG(c.ICON.leak, '#e23a3a') + '<div style="position:absolute;right:8px;top:-6px;width:54px;height:54px;border-radius:50%;background:#e23a3a;display:grid;place-items:center;border:4px solid #fff">' + c.zapSVG(0).slice(0, 0) + '<svg width="30" height="30" viewBox="0 0 40 40"><path d="M10 10l20 20M30 10L10 30" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg></div>', 'shield', { width: '120px', left: '150px', top: '1100px' }, 9.4, 12, { anim: 'pop', base: 'translate(-50%,-50%)',
    tick: (tl, el) => { el.style.filter = tl % 0.5 < 0.25 ? 'none' : 'brightness(1.25)'; } });

  // 3 — RCBO introduction (12–20)
  S.push({ t0: 12, t1: 20, key: 18.0, sun: [10, 14, 14],
    cam: [{ pos: [4.8, 3.6, 16.5], target: [4.0, 1.8, 3.9], fov: 30 }, { pos: [3.9, 3.4, 15.0], target: [3.9, 1.7, 3.9], fov: 30 }],
    focus: () => [4.3, BY + 1.2, 3.9], bandW: 0.14,
    update(tl, k, t) {
      const ped = world.pedestals.hero; ped.g.visible = true;
      // reveal: rises out of the pedestal (0–1.1 s) seen from the side, then turns to face the camera by 16.6 s
      const r = easeOut(tl / 1.1), a = 1.15 * (1 - easeIO(clamp((tl - 0.3) / 4.3))) + 0.12 * Math.sin((tl - 4.6) * 0.8) * easeOut((tl - 4.6) / 1);
      P.rcboHero.scale.setScalar(0.75 + 0.25 * r); faceCam(P.rcboHero, 4.3, BY + 0.31 - (1 - r) * 0.9, 3.9, a); ped.turn.rotation.y = a;
      P.rcboHero.setTest(pressAt(t, 17.2, 17.75)); P.rcboHero.setLever(leverTrip(t, 17.45));
      halo.visible = r < 1; halo.position.set(4.3, BY + 0.34, 3.9); halo.scale.setScalar(0.9 * (1 - r) + 0.01);
      // uncle: presents (open hand), nods on "ลดความเสี่ยง", then points at the TEST button
      const present = { sh: [0.75, 0.3, 0.45], elbow: 0.9, wrist: [0.2, -0.8, -0.3] }, point = { sh: [1.05, 0.15, 0.62], elbow: 0.35, wrist: [0.1, -0.2, 0] };
      const kp = easeIO(clamp((tl - 4.2) / 0.5)), sway = Math.sin(tl * 1.9) * 0.03;
      actor(3.0, 4.75, 0.25 + 0.1 * kp, { armL: mixArm(present, point, kp), handL: kp > 0.5 ? 'point' : 'open',
        armR: { sh: [0.1 + 0.15 * Math.sin(tl * 1.3), 0, 0.2], elbow: 0.3 + 0.2 * Math.sin(tl * 1.3), wrist: [0, 0, 0] },
        headYaw: 0.3 + 0.25 * kp, headPitch: 0.12 * Math.sin(clamp((tl - 4.0) / 0.9) * Math.PI * 2) + 0.1 * kp, headRoll: sway, lean: 0.03 * kp, squint: 0.3, brow: 0.5 * kp }, t);
    } });
  add(`<h1>CHANG RCBO</h1><h2 style="color:#f8662c;margin-top:0">เบรกเกอร์กันดูด</h2><div style="display:flex;gap:18px;flex-wrap:wrap">${row(true, 'ไฟเกิน')}${row(true, 'ไฟฟ้าลัดวงจร')}${row(true, 'ไฟรั่ว')}</div>`, 'card', { top: '170px' }, 12.6, 20, { anim: 'rise',
    tick: (tl, el) => el.querySelectorAll('.row').forEach((r, i) => { const x = clamp((tl - [1.6, 2.4, 3.2][i]) / 0.35); r.style.opacity = x; r.style.transform = `scale(${0.7 + 0.3 * x})`; r.style.fontSize = '40px'; }) });
  [['overload', '#3b6cf0', 720, 14.2], ['short', '#f8662c', 900, 15.0], ['leak', '#22b04b', 1080, 15.8]].forEach(([ic, col, x, t0]) =>
    add(c.shieldSVG(c.ICON[ic], col), 'shield', { width: '130px', left: '975px', top: x + 'px' }, t0, 20, { anim: 'pop', base: 'translate(-50%,-50%)', tick: (tl, el) => { el.style.marginTop = (Math.sin(tl * 2.2 + x) * 8) + 'px'; } }));
  add('', 'ring', {}, 16.4, 20, { anim: 'pop', at3: () => frontPt(P.rcboHero, 29, 71.5), tick: (tl, el) => { el.style.boxShadow = `0 0 ${18 + 14 * Math.sin(tl * 6)}px #ffb21e`; } });
  add('ปุ่ม TEST', 'pin', { background: '#ffb21e', color: '#1d3470' }, 16.6, 20, { anim: 'pop', at3: () => frontPt(P.rcboHero, 29, 71.5), base: 'translate(-50%,0)', dy: 70 });

  // 4 — Leakage demonstration (20–27): nobody touches the appliance
  S.push({ t0: 20, t1: 23.0, key: 22.6, cut: { ...interior, div3: 0.35 }, sun: [6, 16, 8],
    cam: [{ pos: [3.35, 5.4, -0.2], target: [3.1, 1.0, -5.2], fov: 32 }, { pos: [3.3, 4.8, -1.0], target: [3.1, 1.0, -5.2], fov: 32 }], expo: 0.8,
    focus: () => [3.1, FY + 0.6, -5.4], bandW: 0.12,
    update(tl, k, t) { world.appliances.upper.visible = false;
      const d = world.appliances.drum; if (d) { const run = t < tripT ? 1 : Math.max(0, 1 - (t - tripT) / 0.8); d.rotation.z = -(t < tripT ? (t - 20) * 9 : (tripT - 20) * 9 + (1 - Math.pow(run, 2)) * 0.6); d.position.x = run * Math.sin(t * 37) * 0.006; } } });
  // 4b — macro on the RCBO itself (rebuilt 3D): the lever trips ON → OFF on its own pivot
  const leakCut = 23.0;
  S.push({ t0: leakCut, t1: 27, key: 26.0, sun: [9, 12, 16], bandW: 0.5, aper: 0.7, expo: 1.0,
    camAt: (k) => { const p = P.rcboHero, s = p.userData.scale, y0 = BY + 0.31, yA = y0 + 62 * s, yB = y0 + 50 * s, y = yA + (yB - yA) * easeIO(k);
      return { pos: [4.3 + 0.35 - 0.5 * k, y + 0.12, 3.9 + 4.3 - 0.5 * k], target: [4.3, y, 3.9], fov: 30 }; },
    focus: () => [4.3, BY + 0.31 + 55 * P.rcboHero.userData.scale, 3.92],
    update(tl, k, t) { const ped = world.pedestals.hero; ped.g.visible = true; ped.turn.rotation.y = 0;
      const p = P.rcboHero; p.visible = true; p.position.set(4.3, BY + 0.31, 3.9); p.rotation.set(0, 0, 0); p.setLever(leverTrip(t, tripT + 0.55)); } });
  { const fp = (mx, my) => () => frontPt(P.rcboHero, mx, my);
    add('ON', 'pin', { background: '#22b04b', color: '#fff' }, leakCut + 0.15, tripT + 0.55, { anim: 'pop', at3: fp(48, 62), base: 'translate(-50%,-50%)' });
    add('OFF · ตัดวงจร!', 'pin', { background: '#e23a3a', color: '#fff', fontSize: '42px' }, tripT + 0.6, 27, { anim: 'pop', at3: fp(43, 64), base: 'translate(-50%,-50%)',
      tick: (tl, el) => { el.style.boxShadow = tl < 1.0 && tl % 0.3 < 0.15 ? '0 0 0 8px rgba(226,58,58,.45)' : '0 6px 16px rgba(0,0,0,.25)'; } }); }
  for (const [p, t0, s] of [[[2.6, FY + 0.75, -5.0], 20.6, 130], [[3.6, FY + 0.95, -5.0], 21.0, 115], [[2.75, FY + 0.15, -4.9], 21.4, 100], [[3.55, FY + 0.3, -4.9], 21.8, 95]])
    add(c.zapSVG(s), 'zap', {}, t0, leakCut, { anim: 'pop', at3: () => p, tick: (tl, el) => { el.style.opacity = (Math.sin(tl * 23 + s) > -0.2 ? 1 : 0.7) * clamp((leakCut - (t0 + tl)) / 0.3); } });
  add('<span style="font-family:Prompt;font-weight:800">ไฟรั่ว!</span>', 'pin', { background: '#e23a3a', color: '#fff' }, 20.9, leakCut, { anim: 'pop', at3: () => [3.1, FY + 1.35, -5.4], base: pinBase });
  add(`<h1>ตรวจจับไฟรั่ว <span class="or">30mA</span></h1><h2>ตัดวงจรอัตโนมัติ</h2>`, 'card', { top: '170px' }, 20.5, 27, { anim: 'rise',
    tick: (tl, el) => { const h2 = el.querySelector('h2'); const x = clamp((tl - (tripT - 20.5)) / 0.35); h2.style.opacity = x; } });

  // 5 — Product lineup (27–30)
  const lineup = [[P.l16, -5.08], [P.l20, -4.0], [P.l32, -2.92]];
  S.push({ t0: 27, t1: 30, key: 29.5, sun: [8, 15, 13],
    cam: [{ pos: [-3.4, 3.6, 18.5], target: [-3.65, 2.0, 3.9], fov: 34 }, { pos: [-3.6, 3.8, 17.5], target: [-3.75, 2.0, 3.9], fov: 34 }],
    focus: () => [-4.0, BY + 1.2, 3.9], bandW: 0.14,
    update(tl, k, t) {
      world.pedestals.lineup.g.visible = true;
      lineup.forEach(([p, x], i) => { const r = easeOut((tl - 0.2 - i * 0.25) / 1.1); faceCam(p, x, BY + 0.31 - (1 - r) * 1.9, 3.9); });
      const walk = clamp(tl / 2.0);
      actor(-1.0 - walk * 0.85, 5.3, walk < 1 ? -1.3 : -0.35, walk < 1 ? { walk: tl * 7.5, headYaw: 0.6 } : { armL: { sh: [0.75, 0.3, 0.45], elbow: 0.9, wrist: [0.2, -0.8, -0.3] }, handL: 'open', squint: 0.3 }, t);
    } });
  add(`<h1>แล้วจะเลือก<span class="or">กี่แอมป์</span>ดี?</h1>`, 'card', { top: '170px' }, 27.3, 30, { anim: 'rise' });
  lineup.forEach(([p, x], i) => add(`<span class="tag" style="font-size:46px;padding:2px 20px 6px">${['16A', '20A', '32A'][i]}</span>`, 'pin', { background: 'none', boxShadow: 'none' }, 28.0 + i * 0.25, 30, { anim: 'pop', at3: () => [x, BY + 0.31 + 1.85, 3.9], base: pinBase }));

  // 6–8 — amp examples: product on a display disc in the garden, the rooms behind
  const ampShot = (t0, prod, where, cam, focusP, tags, label, model, desc, extraUpdate, cut = interior) => {
    const floating = where.length === 3;               // [x, y, z] hovering with a halo; [x, z] standing on the garden disc
    S.push({ t0, t1: t0 + 7, key: t0 + 5.5, cut, sun: [5, 16, 10], cam, focus: () => focusP, bandW: 0.2, aper: 6,
      update(tl, k, t) {
        world.appliances.upper.visible = false; if (floating) world.appliances.dining.visible = false;
        const rise = easeOut(tl / 0.8), bob = floating ? Math.sin(tl * 1.6) * 0.06 : 0;
        const x = where[0], z = floating ? where[2] : where[1], y = floating ? where[1] : BY + 0.18;
        if (floating) { halo.visible = true; halo.position.set(x, y - 0.12 + bob * 0.5, z); halo.scale.setScalar(0.6 + 0.4 * rise); }
        else { disc.visible = true; disc.position.set(x, BY, z); }
        prod.scale.setScalar(0.4 + 0.6 * rise); faceCam(prod, x, y - (1 - rise) * 0.5 + bob, z, 0.28 * Math.sin(tl * 0.7));
        prod.setLever(easeOut((tl - 1.1) / 0.22));
        extraUpdate?.(tl, t);
      } });
    add(`<div><span class="tag">${label}</span> <span style="font-family:Prompt;font-weight:800;font-size:60px;color:#1d3470">— ${model}</span></div><h2>${desc}</h2>`, 'card', { top: '170px', padding: '22px 36px 24px' }, t0 + 0.3, t0 + 7, { anim: 'rise' });
    tags.forEach(([txt, p], i) => add(txt, 'pin', {}, t0 + 1.2 + i * 0.45, t0 + 7, { anim: 'pop', at3: () => p, base: pinBase }));
  };
  const appliancesOn = (tl, which) => {
    const A = world.appliances;
    if (which.includes('tv')) A.tv.material.emissiveIntensity = 1.2;
    if (which.includes('fan')) A.fan.children.at(-1).rotation.z = 0;
  };
  ampShot(30, P.d16, [-3.0, 1.3, 2.9],
    [{ pos: [-3.1, 10.8, 14.5], target: [-3.1, 1.6, 1.2], fov: 36 }, { pos: [-3.1, 10.0, 13.5], target: [-3.1, 1.6, 1.2], fov: 36 }], [-3.0, 2.2, 2.9],
    [['ทีวี', [-3.5, FY + 1.75, -2.0]], ['พัดลม', [-5.25, FY + 1.65, -1.15]], ['คอมพิวเตอร์', [-1.5, FY + 1.42, -1.8]], ['หลอดไฟ', [-5.0, FY + 1.8, 0.6]]],
    '16A', 'BRO-16', 'ตัวอย่างวงจรโหลดไม่สูง', (tl) => {
      const A = world.appliances; A.tv.material.emissiveIntensity = 1.0; A.monitor.material.emissiveIntensity = 1.0;
      A.fan.children[2].rotation.y = Math.sin(tl * 0.8) * 0.5; A.fan.children[2].children.forEach((ch, i) => { if (i > 1) ch.rotation.z = i * 2.094 + tl * 18; });
    });
  ampShot(37, P.d20, [2.3, 1.75, -0.3],
    [{ pos: [2.7, 10.0, 9.2], target: [2.5, 1.6, -2.8], fov: 36 }, { pos: [2.6, 9.4, 8.4], target: [2.5, 1.6, -2.8], fov: 36 }], [2.3, 2.6, -0.3],
    [['เครื่องซักผ้า', [3.1, FY + 1.0, -5.4]], ['ไมโครเวฟ', [4.3, FY + 1.38, -1.88]], ['เครื่องทำน้ำอุ่น 3,500W (บางรุ่น)', [0.9, FY + 1.62, -5.8]]],
    '20A', 'BRO-20', 'ตัวอย่างวงจรโหลดปานกลาง', () => { world.appliances.mwLight.visible = true; world.appliances.heaterLed.visible = true; }, { ...interior, div3: 0.35 });
  ampShot(44, P.d32, [1.3, 1.75, -0.3],
    [{ pos: [1.6, 10.0, 9.2], target: [1.4, 1.6, -2.8], fov: 36 }, { pos: [1.5, 9.4, 8.4], target: [1.4, 1.6, -2.8], fov: 36 }], [1.3, 2.6, -0.3],
    [['เตาไฟฟ้า', [2.3, FY + 1.2, -1.85]], ['เครื่องทำน้ำอุ่นกำลังสูง (บางรุ่น)', [0.9, FY + 1.62, -5.8]]],
    '32A', 'BRO-32', 'ตัวอย่างวงจรโหลดสูง', () => { world.appliances.cooktop.userData.rings.forEach(r => r.visible = true); world.appliances.heaterLed.visible = true; }, { ...interior, div3: 0.35 });

  // 9 — Safety recommendation (51–56)
  S.push({ t0: 51, t1: 56, key: 55.0, cut: { ...interior, div3: 0.35 }, sun: [5, 16, 9],
    cam: [{ pos: [2.85, 5.8, 3.0], target: [2.75, 1.2, -5.0], fov: 36 }, { pos: [2.8, 5.4, 2.2], target: [2.75, 1.2, -5.0], fov: 36 }],
    focus: () => [2.6, FY + 1.0, -5.1], bandW: 0.14,
    update(tl, k, t) {
      world.appliances.upper.visible = false;
      actor(2.35, -4.6, 0.25, { armL: { sh: [0.95, 0.35, 0.55], elbow: 0.45, wrist: [0, -0.3, 0] }, handL: 'point', armR: { sh: [0.55, 0, 0.3], elbow: 1.25, wrist: [0, 0, 0] }, handR: 'fist', headYaw: 0.35, brow: 0.4 }, t, FY);
      coil.visible = true;
    } });
  add(`<h1>เลือกให้เหมาะกับโหลด</h1><h2>ขนาดสายไฟ และคู่มือเครื่องใช้ไฟฟ้า</h2>`, 'card', { top: '170px' }, 51.3, 56, { anim: 'rise' });
  const ammeter = '<svg width="96" height="96" viewBox="0 0 150 150">' + c.ICON.overload.replaceAll('#fff', '#1d3470') + '<text x="75" y="140" font-family="Prompt" font-weight="800" font-size="34" fill="#f8662c" text-anchor="middle">A</text></svg>';
  const cableIc = '<svg width="96" height="96" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#1d3470"/><circle cx="50" cy="50" r="28" fill="#f8662c"/><circle cx="50" cy="50" r="17" fill="#e8a060"/><circle cx="50" cy="50" r="17" fill="none" stroke="#b87333" stroke-width="5"/><text x="50" y="57" font-family="Prompt" font-weight="800" font-size="19" fill="#5a2d0c" text-anchor="middle">mm²</text></svg>';
  const bookIc = '<svg width="96" height="96" viewBox="0 0 100 100"><path d="M10 20 Q30 12 50 22 Q70 12 90 20 V82 Q70 74 50 84 Q30 74 10 82 Z" fill="#1d3470"/><path d="M50 22 V84" stroke="#fff" stroke-width="4"/><path d="M18 34 Q32 29 44 35 M18 46 Q32 41 44 47 M56 35 Q68 29 82 34 M56 47 Q68 41 82 46" stroke="#fff" stroke-width="4" fill="none"/></svg>';
  [[ammeter, 'กระแสโหลด'], [cableIc, 'ขนาดสายไฟ'], [bookIc, 'คู่มือเครื่องใช้ไฟฟ้า']].forEach(([svg, lab], i) =>
    add(c.iconCircle(svg, lab), '', { left: (45 + i * 335) + 'px', top: '500px' }, 52.0 + i * 0.5, 56, { anim: 'pop' }));
  add('ฉลากเครื่อง', 'pin', {}, 52.6, 56, { anim: 'pop', at3: () => [3.32, FY + 0.32, -5.0], base: pinBase });

  // 10 — Final commercial shot (56–60)
  S.push({ t0: 56, t1: 60, key: 59.3, roof: true, sun: [8, 15, 13],
    cam: [{ pos: [-3.2, 4.6, 17.5], target: [-3.5, 1.8, 1.8], fov: 36 }, { pos: [-3.4, 5.0, 18.5], target: [-3.6, 1.9, 1.6], fov: 36 }],
    focus: () => [-3.5, BY + 1.2, 3.9], bandW: 0.18, aper: 6,
    update(tl, k, t) {
      const ped = world.pedestals.lineup; ped.g.visible = true; ped.turn.rotation.y = tl * 0.3;
      const sway = Math.sin(tl * 0.9 - 0.6) * 0.34;
      lineup.forEach(([p, x]) => faceCam(p, x, BY + 0.31, 3.9, sway));
      const up = easeOut((tl - 0.6) / 0.6);
      actor(-1.65, 5.15, -0.3, { armR: { sh: [0.45 * up, 0.1, 0.18 + 0.17 * up], elbow: 0.15 + 1.35 * up, wrist: [0, 0, 0] }, handR: up > 0.5 ? 'thumb' : 'relaxed', squint: 0.6, smile: 1.2, headRoll: -0.08 }, t);
    } });
  add(`<img src="assets/logos/logo_chang_official.jpg" style="height:150px"><img src="assets/logos/logo_billionslight_official.jpg" style="height:150px">`, 'logos', { top: '150px' }, 56.2, 60, { anim: 'rise' });
  add(`<h1 style="text-align:center">CHANG RCBO<br><span class="or">เบรกเกอร์กันดูด</span></h1><div style="text-align:center;margin-top:10px"><span class="tag">16A</span> <span class="tag" style="background:#1d3470">20A</span> <span class="tag">32A</span></div><h2 style="text-align:center;font-size:36px;margin-top:16px">จัดจำหน่ายโดย BILLIONSLIGHT แสงพันล้าน</h2>`, 'card', { top: '380px' }, 56.5, 60, { anim: 'rise' });

  // cable coil held in uncle's right hand (scene 9 only)
  const T3 = c.THREE, coil = new T3.Group();
  for (let i = 0; i < 4; i++) { const m = new T3.Mesh(new T3.TorusGeometry(0.13, 0.022, 8, 40), new T3.MeshPhysicalMaterial({ color: i % 2 ? 0x2b59c3 : 0xf8662c, roughness: 0.5 })); m.position.z = (i - 1.5) * 0.04; m.castShadow = true; coil.add(m); }
  coil.position.set(0, -0.2, 0.0); coil.rotation.set(0, Math.PI / 2, 0); uncle.parts.arms[1].wr.add(coil); coil.visible = false;
  const prevUpdate = S.map(s => s.update);
  S.forEach((s, i) => { s.update = (...a) => { coil.visible = false; prevUpdate[i]?.(...a); }; });
  return S;
}
