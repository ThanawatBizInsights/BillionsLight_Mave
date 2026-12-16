// EP03 — สาย VAF. Full episode (script v1, approved 2026-12-16). Scenes: B house, C workbench, W wall run (new), E right/wrong, F counter.
// Timing follows the approved MrChoke narration: audio/timeline.json → library/audio/voice_track.py → narration.js (SUBS, SYL).
// No brand anywhere (client decision 2026-12-16). Sheath print = only the type fields of the real shop cable
// (EP03/assets/reference_photos/IMG_7923_vaf_print.jpg), brand and TIS mark removed. The approved test is visual_test.js.
import * as THREE from 'three';
import { createStage } from '../../../../../library/engine/stage.js';
import { poseTrack } from '../../../../../library/animations/poses.js';
import { buildWorkbench } from '../../../../../library/environments/workbench.js';
import { buildRightWrong } from '../../../../../library/environments/rightwrong.js';
import { buildCounter } from '../../../../../library/environments/counter.js';
import { buildWallRun } from '../../../../../library/environments/wallrun.js';
import { makeCable } from '../../../../../library/environments/cables.js';
import { makeCoil } from '../../../../../library/environments/coil.js';
import { addHouseWiring } from '../../../../../library/environments/house_wiring.js';
import { buildWorld } from '../../../../../src/world.js';
import { SUBS, SYL } from './narration.js';

const st = await createStage(THREE, { bg: 0xe6edf6 });
const { scene, uncle, card, sub, add, actor } = st;
uncle.setPose({}); uncle.group.updateMatrixWorld(true);
const U = (b => b.max.y - b.min.y)(new THREE.Box3().setFromObject(uncle.group));
const FINAL = new URLSearchParams(location.search).has('final');

// ---------- sets ----------
const PRINT = 'VAF  2x1.5 SQ.MM.  300/500V  PVC  70°C';
const WHITE = 0xf6f6f3;
const vafOf = (length, scale, print = PRINT) => makeCable(THREE, 'vaf', { length, scale, sheath: WHITE, print });
const SET = { B: [0, 0, 0], C: [60, 0, 0], E: [90, 0, 0], F: [120, 0, 0], W: [150, 0, 0] };
const world = buildWorld(THREE); scene.add(world.root);
const wiring = addHouseWiring(THREE, world);
const C = buildWorkbench(THREE, { unit: U, logoImage: st.logoBL }); C.root.position.set(...SET.C); scene.add(C.root);
const E = buildRightWrong(THREE, { unit: U }); E.root.position.set(...SET.E); scene.add(E.root);
const F = buildCounter(THREE, { unit: U, logoImage: st.logoBL }); F.root.position.set(...SET.F); scene.add(F.root);
const W = buildWallRun(THREE, { unit: U, cable: len => vafOf(len, 0.03 * U) }); W.root.position.set(...SET.W); scene.add(W.root);
const at = (set, p) => [p[0] + SET[set][0], p[1] + SET[set][1], p[2] + SET[set][2]];
const sets = { B: world.root, C: C.root, E: E.root, F: F.root, W: W.root };

// ---------- props ----------
const [bx, by, bz] = at('C', C.benchTop);
const vaf = vafOf(0.6 * U, 0.045 * U);
vaf.position.set(C.benchTop[0] - 0.25 * U, C.benchTop[1] + vaf.userData.radius, C.benchTop[2] + 0.12 * U); C.root.add(vaf);
// scene E: ✗ a VAF length laid in the trench · ✗ a VAF pushed into a conduit on the grass · ✓ VAF clipped on a small indoor wall panel
const vafE = vafOf(0.7 * U, 0.028 * U, null); vafE.rotation.y = Math.PI / 2; vafE.position.set(0, 0.45 * 0.45 * U + vafE.userData.radius, 0.3 * U); E.root.add(vafE);
const G = 0.45 * U + 0.03 * U;   // grass level (rightwrong: SH + 0.03 u)
const pipeE = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * U, 0.045 * U, 0.42 * U, 28), new THREE.MeshPhysicalMaterial({ color: 0xd9dee5, roughness: 0.5, clearcoat: 0.4 }));
pipeE.rotation.z = Math.PI / 2; pipeE.position.set(-0.42 * U, G + 0.045 * U, -0.1 * U); pipeE.castShadow = true; E.root.add(pipeE);
const vafP = vafOf(0.2 * U, 0.02 * U, null); vafP.position.set(-0.83 * U, G + 0.045 * U, -0.1 * U); E.root.add(vafP);   // end feeding into the pipe
const panel = new THREE.Group(); panel.position.set(0.66 * U, 0, 0.42 * U); panel.scale.setScalar(0.85); E.root.add(panel);
{ const m = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.6, ...o });
  const b = (w, h, d, mat, x, y, z) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; panel.add(k); return k; };
  b(0.34 * U, 0.42 * U, 0.03 * U, m(0xf1e6d2), 0, 0.21 * U, 0); b(0.36 * U, 0.03 * U, 0.06 * U, m(0xc98a4e), 0, 0.015 * U, 0.02 * U);
  const w = vafOf(0.3 * U, 0.018 * U, null); w.rotation.x = Math.PI / 2; w.position.set(-0.17 * U, 0.28 * U, 0.015 * U + w.userData.radius); panel.add(w);
  for (const x of [-0.1, 0, 0.1]) b(0.018 * U, 0.06 * U, 0.03 * U, m(0xffffff), x * U, 0.28 * U, 0.03 * U); }
// scene F: a plain white flat-cable coil standing on its edge + a short sample lying print-up
const [fx, fy, fz] = at('F', F.counterTop);
const coilF = makeCoil(THREE, { R: 0.14 * U, H: 0.085 * U, wire: 0.007 * U, color: WHITE, band: 0xdfe6ee }); coilF.rotation.z = Math.PI / 2; coilF.position.set(fx + 0.42 * U, fy + 0.14 * U, fz + 0.02 * U); scene.add(coilF); F.root.attach(coilF);
{ const mat = new THREE.Mesh(new THREE.BoxGeometry(0.62 * U, 0.006 * U, 0.2 * U), new THREE.MeshPhysicalMaterial({ color: 0x2f9e6e, roughness: 0.7 }));
  mat.position.set(fx + 0.0 * U, fy + 0.003 * U, fz + 0.12 * U); mat.receiveShadow = true; scene.add(mat); F.root.attach(mat); }
const vafF = vafOf(0.5 * U, 0.03 * U); vafF.position.set(fx - 0.25 * U, fy + 0.006 * U + vafF.userData.radius, fz + 0.12 * U); scene.add(vafF); F.root.attach(vafF);
scene.updateMatrixWorld(true);
const wp = o => { const p = new THREE.Vector3(); o.getWorldPosition(p); return p; };
const endOf = (back = 0, z = 0) => { const p = wp(vaf); return [p.x + vaf.userData.endX - back, p.y, p.z + z]; };
const printF = () => { const p = wp(vafF); return [p.x + vafF.userData.length * 0.45, p.y + vafF.userData.radius, p.z]; };

// ---------- timing (cut points on the narration; word cues from audio/timeline.json) ----------
const T = { s1: 0, s2: 5.45, s2b: 9.9, s3: 14.1, s4: 20.2, s5: 25.55, s5b: 29.05, s6: 32.65, end: 40.0 };
const cue = { talk: 5.6, cores: 8.64, ins: 11.12, sheath: 12.16, wall: 15.93, trunk: 18.09, noPipe: 22.43, noBury: 23.87, print: 26.9, size: 29.22, next: 32.88 };

// ---------- text ----------
card(`<h1 style="text-align:center">สายแบนสีขาว<br><span class="or">คือสายอะไร?</span></h1>`, T.s1 + 0.2, T.s2 - 0.05);
card(`<div style="text-align:center"><span class="series">ลุงช่างเล่าเรื่องไฟ <b>by BILLIONSLIGHT</b></span></div>
  <h1 style="text-align:center;font-size:60px"><span class="or">EP03</span> สาย VAF</h1>`, T.s2 + 0.2, cue.cores - 0.1);
card(`<h1 style="text-align:center;font-size:54px">สายแบน 2 แกน <span class="or">·</span> มีเปลือกนอก</h1>`, cue.cores, cue.sheath + 0.4);
card(`<h1 style="text-align:center;font-size:50px">300/500 V <span class="or">·</span> 70°C<br><span style="font-size:38px">มอก. 11 เล่ม 101</span></h1>`, cue.sheath + 0.5, T.s3);
card(`<h1 style="text-align:center;font-size:50px"><span style="color:#22b04b">✓</span> เดินเกาะผนัง<br><span style="color:#22b04b">✓</span> ในรางเดินสาย</h1>`, cue.wall - 0.3, T.s4);
card(`<h1 style="text-align:center;font-size:50px"><span style="color:#e23a3a">✗</span> ห้ามร้อยท่อ<br><span style="color:#e23a3a">✗</span> ห้ามฝังดิน</h1>`, cue.noPipe - 0.3, T.s5);
card(`<h1 style="text-align:center;font-size:50px">ซื้อสาย<br><span class="or">ดูตัวหนังสือบนเปลือก</span></h1>`, cue.print - 0.2, cue.size - 0.1);
card(`<h1 style="text-align:center;font-size:50px">ขนาดสาย<br><span class="or">ให้ช่างไฟฟ้าช่วยเลือก</span></h1>`, cue.size, cue.next - 0.1);
card(`<div style="text-align:center"><span class="series">ลุงช่างเล่าเรื่องไฟ <b>by BILLIONSLIGHT</b></span></div>
  <h2 style="text-align:center">ตอนหน้า: <span style="color:#f8662c">สาย VAF-G</span></h2>`, cue.next, T.end + 1, 120);
for (const [a, b, t] of SUBS) sub(t, a, b);
const pin = (text, p, t0, t1, below = false) => add(text, 'pin', {}, t0, t1, { at3: () => p(), base: below ? 'translate(-50%,0)' : 'translate(-50%,-100%)', dy: below ? 18 : -14 });
pin('สายแบน ตีกิ๊บ', () => [-1.25, 2.47, -2.15], 1.0, T.s2);
pin('2 แกน', () => endOf(0.09 * U, 0.03 * U), cue.cores, T.s3, true);
pin('ฉนวน', () => endOf(0.075 * U, -0.027 * U), cue.ins, T.s3);
pin('เปลือกนอก (สีขาว)', () => endOf(0.2 * U), cue.sheath, T.s3);
pin('เดินเกาะผนัง · ตีกิ๊บ', () => at('W', W.clipRun), cue.wall, T.s4);
pin('ในรางเดินสาย', () => at('W', W.trunkOpen), cue.trunk, T.s4, true);
pin('ร้อยท่อ', () => at('E', [-0.42 * U, G + 0.1 * U, -0.1 * U]), cue.noPipe, T.s5);
pin('ฝังดิน', () => at('E', [0, 0.25 * U, 0.3 * U]), cue.noBury, T.s5);
pin('เกาะผนัง', () => at('E', [0.6 * U, 0.3 * U, 0.46 * U]), cue.noBury + 0.5, T.s5);
pin('ตัวหนังสือบนเปลือก', printF, cue.print, T.s5b);
pin('สาย VAF', () => { const p = wp(coilF); return [p.x - coilF.userData.H / 2, p.y + coilF.userData.R, p.z]; }, T.s5b + 0.4, cue.next);
if (!FINAL) add('PREVIEW 480p', 'tagtest', {}, 0, 99);
st.setSyllables(SYL);

// ---------- acting ----------
const acting = poseTrack([[0, 'think'], [1.4, 'pointLeft'], [cue.talk, 'talk'], [T.s4, 'warn'], [T.s5, 'explain'], [cue.size - 0.3, 'explain'], [cue.next, 'wave']]);
const stand = { E: at('E', E.standAt), F: at('F', F.standAt) };
const place = (set, ry = 0) => (tl, k, t) => actor(...stand[set], ry, acting(t), t);

// ---------- shots ----------
const camC = (p, tg, fov = 32) => ({ pos: [bx + p[0] * U, by + p[1] * U, bz + p[2] * U], target: [bx + tg[0] * U, by + tg[1] * U, bz + tg[2] * U], fov });
const sunC = { sun: [3 * U, 6 * U, 4 * U], sunTarget: SET.C };
const camW = (p, tg, fov = 34) => ({ pos: at('W', p.map(v => v * U)), target: at('W', tg.map(v => v * U)), fov });
const shots = [
  { t0: T.s1, t1: T.s2, sun: [3, 16, 9], shadowR: 13, cut: { front: 0.35, div3: 0.35 }, aper: 6, bandW: 0.25,
    cam: [{ pos: [-0.3, 2.3, 1.3], target: [-1.15, 1.8, -2.18], fov: 40 }, { pos: [-0.45, 2.3, 0.9], target: [-1.15, 1.85, -2.18], fov: 40 }],
    focus: () => [-1.2, 2.2, -2.15], update: (tl, k, t) => { wiring.setHighlight('conduit', 0); wiring.setHighlight('flat', Math.min(1, Math.max(0, (tl - 0.8) / 0.6)));
      actor(-1.62, 0.42, -1.5, 0.3, acting(t), t); } },
  { t0: T.s2, t1: T.s2b, ...sunC, aper: 2.4, bandW: 0.14,
    cam: [{ ...camC([0.6, 0.38, 1.0], [0, 0, 0]), target: endOf(0.25 * U) }, { ...camC([0.5, 0.36, 1.0], [0, 0, 0]), target: endOf(0.12 * U) }],
    focus: () => endOf(0.12 * U), update: () => {} },
  { t0: T.s2b, t1: T.s3, ...sunC, aper: 2.2, bandW: 0.12,
    cam: [{ ...camC([0.55, 0.3, 0.85], [0, 0, 0]), target: endOf(0.13 * U) }, { ...camC([0.42, 0.26, 0.75], [0, 0, 0]), target: endOf(0.14 * U) }],
    focus: () => endOf(0.1 * U), update: () => {} },
  { t0: T.s3, t1: T.s4, sun: [-3 * U, 4 * U, 3 * U], sunTarget: SET.W, aper: 4, bandW: 0.2,
    cam: [camW([0.4, 1.05, 1.6], [-0.15, 0.78, 0]), camW([0.45, 0.9, 1.7], [-0.05, 0.64, 0])],
    focus: () => at('W', [0, 0.75 * U, 0]), update: () => {} },
  { t0: T.s4, t1: T.s5, sun: [2 * U, 6 * U, 5 * U], sunTarget: SET.E, aper: 5, bandW: 0.3,
    cam: [{ pos: at('E', [0.2 * U, 1.9 * U, 4.4 * U]), target: at('E', [0.17 * U, 0.6 * U, 0.1 * U]), fov: 38 }, { pos: at('E', [0.12 * U, 1.75 * U, 4.0 * U]), target: at('E', [0.17 * U, 0.6 * U, 0.1 * U]), fov: 36 }],
    focus: () => at('E', [0, E.ground, 0.3 * U]), update: place('E') },
  { t0: T.s5, t1: T.s5b, sun: [2 * U, 6 * U, 5 * U], sunTarget: SET.F, aper: 2.6, bandW: 0.14,
    cam: [{ pos: [printF()[0] + 0.25 * U, printF()[1] + 0.8 * U, printF()[2] + 0.8 * U], target: [printF()[0] + 0.12 * U, printF()[1], printF()[2]], fov: 30 }, { pos: [printF()[0] + 0.2 * U, printF()[1] + 0.7 * U, printF()[2] + 0.7 * U], target: [printF()[0] + 0.08 * U, printF()[1], printF()[2]], fov: 30 }],
    focus: () => printF(), update: place('F') },
  { t0: T.s5b, t1: T.s6, sun: [2 * U, 6 * U, 5 * U], sunTarget: SET.F, aper: 5, bandW: 0.35,
    cam: [{ pos: at('F', [0.3 * U, 1.05 * U, 2.2 * U]), target: at('F', [0.15 * U, 0.9 * U, -0.5 * U]), fov: 34 }, { pos: at('F', [0.2 * U, 1.0 * U, 2.5 * U]), target: at('F', [0.12 * U, 0.92 * U, -0.5 * U]), fov: 34 }],
    focus: () => at('F', [0, 0.6 * U, F.standAt[2]]), update: place('F') },
  { t0: T.s6, t1: T.end + 1, sun: [2 * U, 6 * U, 5 * U], sunTarget: SET.F, aper: 5, bandW: 0.35,
    cam: [{ pos: at('F', [0.15 * U, 0.95 * U, 2.6 * U]), target: at('F', [0.1 * U, 0.92 * U, -0.5 * U]), fov: 34 }, { pos: at('F', [0.05 * U, 1.0 * U, 3.2 * U]), target: at('F', [0.05 * U, 0.95 * U, -0.5 * U]), fov: 34 }],
    focus: () => at('F', [0, 0.6 * U, F.standAt[2]]), update: place('F') },
];
const setOf = s => s.cut ? 'B' : ({ [SET.E]: 'E', [SET.F]: 'F', [SET.W]: 'W' })[s.sunTarget] || 'C';
for (const s of shots) { const u = s.update, k = setOf(s); s.update = (...a) => { for (const [n, g] of Object.entries(sets)) g.visible = n === k; if (k === 'B') { world.setCut(s.cut); world.roof.visible = false; } u(...a); }; }
st.play(shots, T.end);
