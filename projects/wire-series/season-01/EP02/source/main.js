// EP02 — สาย THW หรือ 60227 IEC 01. Full episode (script v1, approved). Scenes: C workbench, B house, E right/wrong, F counter.
// Timing follows the approved MrChoke narration: audio/timeline.json → library/audio/voice_track.py → narration.js (SUBS, SYL).
// Brand: the client approved showing Thai Yazaki on the THW (2026-12-15) — on-screen name label only, no logo artwork,
// no printing on the insulation until a close photo of the real cable print is available (research.md). The approved test is visual_test.js.
import * as THREE from 'three';
import { createStage } from '../../../../../library/engine/stage.js';
import { poseTrack } from '../../../../../library/animations/poses.js';
import { buildWorkbench } from '../../../../../library/environments/workbench.js';
import { buildRightWrong } from '../../../../../library/environments/rightwrong.js';
import { buildCounter } from '../../../../../library/environments/counter.js';
import { makeCable } from '../../../../../library/environments/cables.js';
import { makeCoil } from '../../../../../library/environments/coil.js';
import { makeInsulatorRun } from '../../../../../library/environments/insulators.js';
import { addHouseWiring } from '../../../../../library/environments/house_wiring.js';
import { buildWorld } from '../../../../../src/world.js';
import { SUBS, SYL } from './narration.js';

const st = await createStage(THREE, { bg: 0xe6edf6 });
const { scene, uncle, card, sub, add, actor } = st;
uncle.setPose({}); uncle.group.updateMatrixWorld(true);
const U = (b => b.max.y - b.min.y)(new THREE.Box3().setFromObject(uncle.group));
const FINAL = new URLSearchParams(location.search).has('final');

// ---------- sets ----------
const SET = { B: [0, 0, 0], C: [60, 0, 0], E: [90, 0, 0], F: [120, 0, 0] };
const world = buildWorld(THREE); scene.add(world.root);
const wiring = addHouseWiring(THREE, world);
const C = buildWorkbench(THREE, { unit: U, logoImage: st.logoBL }); C.root.position.set(...SET.C); scene.add(C.root);
const E = buildRightWrong(THREE, { unit: U }); E.root.position.set(...SET.E); scene.add(E.root);
const F = buildCounter(THREE, { unit: U, logoImage: st.logoBL }); F.root.position.set(...SET.F); scene.add(F.root);
const at = (set, p) => [p[0] + SET[set][0], p[1] + SET[set][1], p[2] + SET[set][2]];
const sets = { B: world.root, C: C.root, E: E.root, F: F.root };

// ---------- props ----------
const [bx, by, bz] = at('C', C.benchTop);
const coil = makeCoil(THREE, { R: 0.17 * U, H: 0.1 * U, wire: 0.008 * U }); coil.position.set(bx - 0.35 * U, by, bz - 0.12 * U); scene.add(coil); C.root.attach(coil);
const thw = makeCable(THREE, 'iec01', { length: 0.6 * U, scale: 0.045 * U }); thw.position.set(bx - 0.25 * U, by + thw.userData.radius, bz + 0.2 * U); scene.add(thw); C.root.attach(thw);
const thwS = makeCable(THREE, 'iec01s', { length: 0.6 * U, scale: 0.045 * U }); thwS.position.set(bx - 0.25 * U, by + thwS.userData.radius, bz + 0.02 * U); scene.add(thwS); C.root.attach(thwS);
const endOf = (c, back = 0) => { const p = new THREE.Vector3(); c.getWorldPosition(p); return [p.x + c.userData.endX - back, p.y, p.z]; };
// open wiring on spool insulators, left wall of the house, below the conduit
const ins = makeInsulatorRun(THREE, { a: [-5.93, 1.95, -1.75], b: [-5.93, 1.95, -0.85], n: 3, normal: [1, 0, 0], size: 0.09, wire: 0.02 }); world.root.add(ins);
// scene E: ✗ a THW length laid in the trench · ✓ THW inside a conduit on a small indoor wall panel
const thwE = makeCable(THREE, 'iec01', { length: 0.7 * U, scale: 0.03 * U }); thwE.rotation.y = Math.PI / 2; thwE.position.set(0, 0.45 * 0.45 * U + 0.012 * U, 0.3 * U); E.root.add(thwE);
const panel = new THREE.Group(); panel.position.set(0.66 * U, 0, 0.42 * U); panel.scale.setScalar(0.85); E.root.add(panel);
{ const m = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.6, ...o });
  const b = (w, h, d, mat, x, y, z) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; panel.add(k); return k; };
  b(0.34 * U, 0.42 * U, 0.03 * U, m(0xf1e6d2), 0, 0.21 * U, 0); b(0.36 * U, 0.03 * U, 0.06 * U, m(0xc98a4e), 0, 0.015 * U, 0.02 * U);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.022 * U, 0.022 * U, 0.3 * U, 24), m(0xf7f7f3, { clearcoat: 0.4 })); pipe.rotation.z = Math.PI / 2; pipe.position.set(0, 0.28 * U, 0.04 * U); pipe.castShadow = true; panel.add(pipe);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(0.011 * U, 0.011 * U, 0.36 * U, 16), m(0x3d7fd1, { roughness: 0.42 })); w.rotation.z = Math.PI / 2; w.position.set(0, 0.28 * U, 0.04 * U); panel.add(w);
  for (const x of [-0.1, 0.1]) b(0.025 * U, 0.06 * U, 0.03 * U, m(0xffffff), x * U, 0.28 * U, 0.06 * U); }
// scene F: a Yazaki THW coil on the counter
const [fx, fy, fz] = at('F', F.counterTop);
const coilF = makeCoil(THREE, { R: 0.14 * U, H: 0.085 * U, wire: 0.007 * U }); coilF.rotation.z = Math.PI / 2; coilF.position.set(fx + 0.42 * U, fy + 0.14 * U, fz + 0.02 * U); scene.add(coilF); F.root.attach(coilF);   // standing on its edge, label band to camera

// ---------- timing (cut points on the narration; word cues from audio/timeline.json) ----------
const T = { s1: 0, s2: 6.2, s3: 15.35, s4: 21.5, s5: 27.0, s6: 31.8, end: 42.0 };
const cue = { talk: 6.4, core: 10.64, copper: 11.76, pvc: 13.44, solid: 16.62, strand: 17.74, noSheath: 19.34, conduit: 23.09, spool: 24.61, dry: 25.89,
  bury: 28.83, sizeAsk: 36.11, next: 37.83 };

// ---------- text ----------
card(`<h1 style="text-align:center">สาย THW<br><span class="or">คือสายแบบไหน?</span></h1>`, T.s1 + 0.2, T.s2 - 0.05);
card(`<div style="text-align:center"><span class="series">ลุงช่างเล่าเรื่องไฟ <b>by BILLIONSLIGHT</b></span></div>
  <h1 style="text-align:center;font-size:56px"><span class="or">EP02</span> สาย THW (60227 IEC 01)</h1>`, T.s2 + 0.2, cue.core - 0.1);
card(`<h1 style="text-align:center;font-size:54px">แกนเดียว <span class="or">·</span> ฉนวน PVC ชั้นเดียว</h1>`, cue.core, T.s3);
card(`<h1 style="text-align:center;font-size:50px">450/750 V <span class="or">·</span> 70°C<br><span style="font-size:38px">มอก. 11 เล่ม 3-2553</span></h1>`, cue.noSheath - 0.6, T.s4);
card(`<h1 style="text-align:center;font-size:50px">ในท่อ <span class="or">/</span> บนลูกถ้วยฉนวน<br><span class="or">ในที่แห้ง</span></h1>`, cue.conduit - 0.3, T.s5);
card(`<h1 style="text-align:center;font-size:50px">ที่เปียก / ฝังดิน<br><span class="or">→ เลือกสายชนิดอื่น</span></h1>`, T.s5 + 0.2, T.s6);
card(`<h1 style="text-align:center;font-size:50px">ขนาดสาย<br><span class="or">ให้ช่างไฟฟ้าช่วยเลือก</span></h1>`, cue.sizeAsk - 0.2, cue.next - 0.1);
card(`<div style="text-align:center"><span class="series">ลุงช่างเล่าเรื่องไฟ <b>by BILLIONSLIGHT</b></span></div>
  <h2 style="text-align:center">ตอนหน้า: <span style="color:#f8662c">สาย VAF</span></h2>`, cue.next, T.end + 1, 120);
for (const [a, b, t] of SUBS) sub(t, a, b);
const pin = (text, p, t0, t1, below = false) => add(text, 'pin', {}, t0, t1, { at3: () => p(), base: below ? 'translate(-50%,0)' : 'translate(-50%,-100%)', dy: below ? 18 : -14 });
const coilTop = () => { const p = new THREE.Vector3(); coil.getWorldPosition(p); return [p.x, p.y + coil.userData.H, p.z]; };
pin('Thai Yazaki · 60227 IEC 01 THW', coilTop, 1.0, T.s2);
pin('ตัวนำทองแดง', () => endOf(thw, 0.035 * U), cue.copper, T.s3);
pin('ฉนวน PVC', () => endOf(thw, 0.1 * U), cue.pvc, T.s3, true);
pin('เส้นเดี่ยว (Solid)', () => endOf(thw, 0.035 * U), cue.solid, T.s4);
pin('ตีเกลียว (Stranded)', () => endOf(thwS, 0.035 * U), cue.strand, T.s4, true);
pin('ในท่อร้อยสาย', () => wiring.conduit.mid, cue.conduit, T.s5);
pin('บนลูกถ้วยฉนวน', () => ins.userData.mid, cue.spool, T.s5, true);
pin('ฝังดิน', () => at('E', [0, 0.25 * U, 0.3 * U]), cue.bury, T.s6);
pin('ในท่อ ในอาคาร', () => at('E', [0.66 * U, 0.3 * U, 0.46 * U]), cue.bury + 0.5, T.s6);
pin('Thai Yazaki · THW', () => { const p = new THREE.Vector3(); coilF.getWorldPosition(p); return [p.x - coilF.userData.H / 2, p.y + coilF.userData.R, p.z]; }, T.s6 + 0.6, cue.next);
if (!FINAL) add('PREVIEW 480p', 'tagtest', {}, 0, 99);
st.setSyllables(SYL);

// ---------- acting ----------
const acting = poseTrack([[0, 'think'], [1.6, 'pointRight'], [cue.talk, 'talk'], [T.s4, 'pointLeft'], [cue.spool + 0.4, 'explain'],
  [T.s5, 'warn'], [T.s6, 'smile'], [cue.sizeAsk - 0.4, 'explain'], [cue.next, 'wave']]);
const stand = { C: at('C', C.standAt), E: at('E', E.standAt), F: at('F', F.standAt), B: [-3.2, 0.42, -1.55] };
const place = (set, ry = 0) => (tl, k, t) => actor(...stand[set], ry, acting(t), t);
const noUncle = () => {};

// ---------- shots ----------
const camC = (p, tg, fov = 32) => ({ pos: [bx + p[0] * U, by + p[1] * U, bz + p[2] * U], target: [bx + tg[0] * U, by + tg[1] * U, bz + tg[2] * U], fov });
const sunC = { sun: [3 * U, 6 * U, 4 * U], sunTarget: SET.C };
const mid2 = () => endOf(thw, 0.05 * U).map((v, i) => (v + endOf(thwS, 0.05 * U)[i]) / 2);
const shots = [
  { t0: T.s1, t1: T.s2, ...sunC, aper: 4, bandW: 0.22, cam: [camC([0.75, 2.3, 2.95], [-0.05, 0.18, -0.08]), camC([0.6, 1.95, 2.55], [-0.05, 0.16, -0.08])],
    focus: () => coilTop(), update: (...a) => { thwS.visible = true; place('C')(...a); } },
  { t0: T.s2, t1: T.s3, ...sunC, aper: 2.2, bandW: 0.12,
    cam: [{ ...camC([0.75, 0.35, 0.95], [0, 0, 0]), target: endOf(thw, 0.16 * U) }, { ...camC([0.55, 0.3, 0.8], [0, 0, 0]), target: endOf(thw, 0.1 * U) }],
    focus: () => endOf(thw, 0.06 * U), update: () => { thwS.visible = false; } },
  { t0: T.s3, t1: T.s4, ...sunC, aper: 2.6, bandW: 0.16,
    cam: [{ ...camC([0.7, 0.42, 0.95], [0, 0, 0]), target: mid2() }, { ...camC([0.55, 0.38, 0.75], [0, 0, 0]), target: mid2() }],
    focus: () => mid2(), update: () => { thwS.visible = true; } },
  { t0: T.s4, t1: T.s5, sun: [3, 16, 9], shadowR: 13, cut: { front: 0.35, div3: 0.35 }, aper: 7, bandW: 0.25,
    cam: [{ pos: [-3.3, 2.85, 1.6], target: [-5.9, 2.2, -0.95], fov: 36 }, { pos: [-3.7, 2.7, 1.1], target: [-5.9, 2.2, -1.0], fov: 36 }],
    focus: () => [-5.85, 2.15, -1.0], update: (tl, k, t) => { wiring.setHighlight('flat', 0); wiring.setHighlight('conduit', Math.min(1, Math.max(0, (t - cue.conduit) / 0.6))); place('B', 0.5)(tl, k, t); } },
  { t0: T.s5, t1: T.s6, sun: [2 * U, 6 * U, 5 * U], sunTarget: SET.E, aper: 5, bandW: 0.3,
    cam: [{ pos: at('E', [0.2 * U, 1.9 * U, 4.4 * U]), target: at('E', [0.13 * U, 0.6 * U, 0.1 * U]), fov: 36 }, { pos: at('E', [0.12 * U, 1.75 * U, 4.0 * U]), target: at('E', [0.13 * U, 0.6 * U, 0.1 * U]), fov: 36 }],
    focus: () => at('E', [0, E.ground, 0.3 * U]), update: place('E') },
  { t0: T.s6, t1: T.end + 1, sun: [2 * U, 6 * U, 5 * U], sunTarget: SET.F, aper: 5, bandW: 0.35,
    cam: [{ pos: at('F', [0.15 * U, 0.95 * U, 2.6 * U]), target: at('F', [0.1 * U, 0.92 * U, -0.5 * U]), fov: 34 }, { pos: at('F', [0.05 * U, 1.0 * U, 3.2 * U]), target: at('F', [0.05 * U, 0.95 * U, -0.5 * U]), fov: 34 }],
    focus: () => at('F', [0, 0.6 * U, F.standAt[2]]), update: place('F') },
];
const setOf = s => s.cut ? 'B' : s.sunTarget === SET.E ? 'E' : s.sunTarget === SET.F ? 'F' : 'C';
for (const s of shots) { const u = s.update, k = setOf(s); s.update = (...a) => { for (const [n, g] of Object.entries(sets)) g.visible = n === k; if (k === 'B') { world.setCut(s.cut); world.roof.visible = false; } u(...a); }; }
st.play(shots, T.end);
