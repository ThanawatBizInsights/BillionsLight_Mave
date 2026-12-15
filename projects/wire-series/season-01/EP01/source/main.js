// EP01 — รู้จักประเภทสายไฟในบ้าน. Full episode layout (storyboard v1). Scenes: C workbench, B house, E right/wrong, F counter.
// Timing follows the approved MrChoke narration: audio/timeline.json → library/audio/voice_track.py → narration.js (SUBS, SYL).
// The approved Phase-4 visual test is kept unchanged in visual_test.js.
import * as THREE from 'three';
import { createStage } from '../../../../../library/engine/stage.js';
import { poseTrack } from '../../../../../library/animations/poses.js';
import { buildWorkbench } from '../../../../../library/environments/workbench.js';
import { buildRightWrong } from '../../../../../library/environments/rightwrong.js';
import { buildCounter } from '../../../../../library/environments/counter.js';
import { makeCable } from '../../../../../library/environments/cables.js';
import { addHouseWiring } from '../../../../../library/environments/house_wiring.js';
import { buildWorld } from '../../../../../src/world.js';
import { SUBS, SYL } from './narration.js';

const st = await createStage(THREE, { bg: 0xe6edf6 });
const { scene, uncle, card, sub, add, actor } = st;
uncle.setPose({}); uncle.group.updateMatrixWorld(true);
const U = (b => b.max.y - b.min.y)(new THREE.Box3().setFromObject(uncle.group));

// ---------- sets (each on its own island; only the active one is visible) ----------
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
const cables = ['iec01', 'vaf', 'nyy', 'iec53'].map((type, i) => {
  const c = makeCable(THREE, type, { length: 0.75 * U, scale: 0.03 * U });
  c.position.set(bx - 0.6 * U, by + c.userData.radius, bz + 0.24 * U - i * 0.15 * U); scene.add(c); C.root.attach(c); return c;
});
const cableEnd = (i, back = 0) => { const p = new THREE.Vector3(); cables[i].getWorldPosition(p); return [p.x + cables[i].userData.endX - back, p.y, p.z]; };
// two identical-looking black cables for scene E (generic: no type, no printing)
const blackMat = new THREE.MeshPhysicalMaterial({ color: 0x222326, roughness: 0.42, clearcoat: 0.25 });
const blackCable = (x, z, ry) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * U, 0.03 * U, 0.42 * U, 32), blackMat); m.rotation.set(0, ry, Math.PI / 2, 'YXZ');
  m.position.set(x, E.ground + 0.03 * U, z); m.castShadow = true; E.root.add(m); return m; };
blackCable(-0.33 * U, 0.1 * U, 0.15); blackCable(0.33 * U, 0.1 * U, -0.15);

// ---------- timing (cut points on the narration phrases; see audio/timeline.json) ----------
// s3b = one move VAF → NYY ("เปลือกนอก"), s3d = IEC 53 ("สายอ่อน"); cue = word starts used for pins/highlights
const T = { s1: 0, s2: 4.0, s3a: 10.1, s3b: 14.34, s3d: 16.5, s4a: 19.66, s4b: 24.62, s5: 27.1, s6: 36.5, end: 44.9 };
const cue = { talk: 6.9, vafNyy: 15.4, conduit: 22.16, color: 28.66, type: 34.15, next: 40.0 };

// ---------- text ----------
card(`<h1 style="text-align:center">สายไฟหน้าตาคล้ายกัน<br><span class="or">ใช้แทนกันได้ไหม?</span></h1>`, T.s1 + 0.2, T.s2 - 0.05);
card(`<div style="text-align:center"><span class="series">ลุงช่างเล่าเรื่องไฟ <b>by BILLIONSLIGHT</b></span></div>
  <h1 style="text-align:center;font-size:56px"><span class="or">EP01</span> รู้จักประเภทสายไฟในบ้าน</h1>`, T.s2 + 0.2, T.s3a);
card(`<h1 style="text-align:center;font-size:50px">ฉนวนชั้นเดียว <span class="or">·</span> มีเปลือกนอก<br><span class="or">·</span> สายอ่อน</h1>`, T.s3a + 0.1, T.s4a);
card(`<h1 style="text-align:center">ชนิดสาย <span class="or">=</span> วิธีเดินสาย</h1>`, T.s4a + 0.1, T.s5);
card(`<h1 style="text-align:center">ดูชนิดสาย<br><span class="or">ไม่ใช่ดูสี</span></h1>`, T.s5 + 0.1, T.s6);
card(`<div style="text-align:center"><span class="series">ลุงช่างเล่าเรื่องไฟ <b>by BILLIONSLIGHT</b></span></div>
  <h2 style="text-align:center">ตอนหน้า: <span style="color:#f8662c">สาย THW (60227 IEC 01)</span></h2>`, cue.next, T.end + 1, 120);
for (const [a, b, t] of SUBS) sub(t, a, b);
// labels pinned to the cable ends (names as verified in research.md)
const pin = (text, p, t0, t1) => add(text, 'pin', {}, t0, t1, { at3: () => p(), base: 'translate(-50%,-100%)', dy: -14 });
pin('60227 IEC 01 (THW)', () => cableEnd(0, 0.05 * U), T.s3a + 0.3, T.s3b);
pin('VAF', () => cableEnd(1, 0.09 * U), T.s3b + 0.2, cue.vafNyy + 0.3);
pin('NYY', () => cableEnd(2, 0.08 * U), cue.vafNyy + 0.2, T.s3d);
pin('60227 IEC 53', () => cableEnd(3, 0.1 * U), T.s3d + 0.2, T.s4a);
pin('สายแกนเดียว ในท่อ', () => wiring.conduit.mid, cue.conduit, T.s4b);
pin('สายแบน ตีกิ๊บ', () => [-1.25, 2.47, -2.15], T.s4b + 0.6, T.s5);
pin('ดูแค่สี', () => at('E', E.left), cue.color, T.s6);
pin('ดูชนิดสาย', () => at('E', E.right), cue.type, T.s6);
if (!new URLSearchParams(location.search).has('final')) add('PREVIEW 480p', 'tagtest', {}, 0, 99);   // hidden in the final (--q 'final=1')

st.setSyllables(SYL);  // mouth opens on the syllable nuclei of the real voice

// ---------- acting ----------
const acting = poseTrack([[0, 'think'], [T.s2, 'greet'], [cue.talk, 'talk'], [T.s3d, 'pointRight'], [T.s4a, 'pointLeft'], [T.s4b, 'explain'],
  [T.s5, 'warn'], [T.s6, 'smile'], [cue.next, 'wave']]);
const stand = { C: at('C', C.standAt), E: at('E', E.standAt), F: at('F', F.standAt), B: [-3.2, 0.42, -1.55], B2: [-2.65, 0.42, -1.25] };
const place = (set, ry = 0) => (tl, k, t) => actor(...stand[set], ry, acting(t), t);
const noUncle = () => {};

// ---------- shots ----------
const camC = (pos, tgt) => ({ pos: [bx + pos[0] * U, by + pos[1] * U, bz + pos[2] * U], target: [bx + tgt[0] * U, by + tgt[1] * U, bz + tgt[2] * U], fov: 32 });
const sunC = { sun: [3 * U, 6 * U, 4 * U], sunTarget: SET.C };
const closeUp = (t0, t1, i, from, to) => ({ t0, t1, ...sunC, aper: 2.2, bandW: 0.12,
  cam: [{ ...camC(from, [0, 0, 0]), target: cableEnd(i, 0.12 * U) }, { ...camC(to, [0, 0, 0]), target: cableEnd(i, 0.08 * U) }],
  focus: () => cableEnd(i, 0.06 * U), update: noUncle });
const shots = [
  { t0: T.s1, t1: T.s2, ...sunC, aper: 4, bandW: 0.22, cam: [camC([0.8, 2.6, 3.3], [-0.12, 0.2, -0.15]), camC([0.6, 2.1, 2.75], [-0.12, 0.18, -0.15])],
    focus: () => cableEnd(1, 0.4 * U), update: place('C') },
  { t0: T.s2, t1: T.s3a, ...sunC, aper: 5, bandW: 0.3, cam: [camC([0.6, 0.7, 2.3], [-0.05, 0.42, -0.42]), camC([0.3, 0.62, 2.75], [-0.05, 0.4, -0.42])],
    focus: () => [stand.C[0], by + 0.5 * U, stand.C[2]], update: place('C') },
  closeUp(T.s3a, T.s3b, 0, [0.75, 0.32, 0.95], [0.55, 0.28, 0.85]),
  // one camera move along the bench: VAF → NYY (both have an outer sheath)
  { t0: T.s3b, t1: T.s3d, ...sunC, aper: 2.6, bandW: 0.14,
    cam: [{ ...camC([0.7, 0.32, 0.8], [0, 0, 0]), target: cableEnd(1, 0.1 * U) }, { ...camC([0.6, 0.3, 0.6], [0, 0, 0]), target: cableEnd(2, 0.08 * U) }],
    focus: (tl, k) => { const a = cableEnd(1, 0.06 * U), b = cableEnd(2, 0.06 * U); return a.map((v, j) => v + (b[j] - v) * k); }, update: noUncle },
  { t0: T.s3d, t1: T.s4a, ...sunC, aper: 3.5, bandW: 0.2, cam: [camC([0.75, 0.6, 1.3], [0.05, 0.12, -0.2]), camC([0.85, 0.75, 1.7], [0.0, 0.18, -0.25])],
    focus: () => cableEnd(3, 0.1 * U), update: place('C') },
  // house: left-wall conduit, then the flat cable on the middle wall (front wall cut low)
  { t0: T.s4a, t1: T.s4b, sun: [3, 16, 9], shadowR: 13, cut: { front: 0.35, div3: 0.35 }, aper: 7, bandW: 0.2,
    cam: [{ pos: [-1.6, 3.6, 2.6], target: [-5.6, 1.7, -0.4], fov: 34 }, { pos: [-2.4, 3.2, 1.9], target: [-5.8, 1.9, -0.5], fov: 34 }],
    focus: () => wiring.conduit.mid, update: (tl, k, t) => { wiring.setHighlight('flat', 0); wiring.setHighlight('conduit', Math.min(1, Math.max(0, (tl - (cue.conduit - T.s4a)) / 0.6))); place('B', 0.5)(tl, k, t); } },
  { t0: T.s4b, t1: T.s5, sun: [3, 16, 9], shadowR: 13, cut: { front: 0.35, div3: 0.35 }, aper: 7, bandW: 0.2,
    cam: [{ pos: [-0.2, 2.35, 1.1], target: [-1.0, 1.85, -2.18], fov: 38 }, { pos: [-0.3, 2.33, 0.85], target: [-1.0, 1.87, -2.18], fov: 38 }],
    focus: () => wiring.flat.mid, update: (tl, k, t) => { wiring.setHighlight('conduit', 0); wiring.setHighlight('flat', Math.min(1, tl / 0.6)); place('B2', 0.35)(tl, k, t); } },
  { t0: T.s5, t1: T.s6, sun: [2 * U, 6 * U, 5 * U], sunTarget: SET.E, aper: 5, bandW: 0.3,
    cam: [{ pos: at('E', [0.2 * U, 1.9 * U, 4.4 * U]), target: at('E', [0.0, 0.62 * U, 0.05 * U]), fov: 32 }, { pos: at('E', [0.05 * U, 1.7 * U, 3.9 * U]), target: at('E', [0.0, 0.62 * U, 0.05 * U]), fov: 32 }],
    focus: () => at('E', [0, E.ground, 0.1 * U]), update: place('E') },
  { t0: T.s6, t1: T.end + 1, sun: [2 * U, 6 * U, 5 * U], sunTarget: SET.F, aper: 5, bandW: 0.35,
    cam: [{ pos: at('F', [0.15 * U, 0.95 * U, 2.6 * U]), target: at('F', [0, 0.92 * U, -0.5 * U]), fov: 34 }, { pos: at('F', [0.05 * U, 1.0 * U, 3.2 * U]), target: at('F', [0, 0.95 * U, -0.5 * U]), fov: 34 }],
    focus: () => at('F', [0, 0.6 * U, F.standAt[2]]), update: place('F') },
];
// which set each shot shows; house walls cut per shot
const setOf = s => s.cut ? 'B' : s.sunTarget === SET.E ? 'E' : s.sunTarget === SET.F ? 'F' : 'C';
for (const s of shots) { const u = s.update, k = setOf(s); s.update = (...a) => { for (const [n, g] of Object.entries(sets)) g.visible = n === k; if (k === 'B') { world.setCut(s.cut); world.roof.visible = false; } u(...a); }; }
st.play(shots, T.end);
