// EP03 — สาย VAF. Phase 4 visual test: storyboard shots 1–2 (0–8 s): house flat cable (scene B), then the VAF end on the bench (scene C).
// No brand anywhere (client decision 2026-12-16). Sheath print = only the type fields of the real shop cable
// (EP03/assets/reference_photos/IMG_7923_vaf_print.jpg), brand and TIS mark removed.
import * as THREE from 'three';
import { createStage } from '../../../../../library/engine/stage.js';
import { poseTrack } from '../../../../../library/animations/poses.js';
import { buildWorkbench } from '../../../../../library/environments/workbench.js';
import { makeCable } from '../../../../../library/environments/cables.js';
import { addHouseWiring } from '../../../../../library/environments/house_wiring.js';
import { buildWorld } from '../../../../../src/world.js';

const st = await createStage(THREE, { bg: 0xe6edf6 });
const { scene, uncle, card, sub, add, actor } = st;
uncle.setPose({}); uncle.group.updateMatrixWorld(true);
const U = (b => b.max.y - b.min.y)(new THREE.Box3().setFromObject(uncle.group));
const FINAL = new URLSearchParams(location.search).has('final');

const SET = { B: [0, 0, 0], C: [60, 0, 0] };
const world = buildWorld(THREE); scene.add(world.root);
const wiring = addHouseWiring(THREE, world);
const C = buildWorkbench(THREE, { unit: U, logoImage: st.logoBL }); C.root.position.set(...SET.C); scene.add(C.root);
const sets = { B: world.root, C: C.root };
const [bx, by, bz] = [C.benchTop[0] + SET.C[0], C.benchTop[1], C.benchTop[2]];

const PRINT = 'VAF  2x1.5 SQ.MM.  300/500V  PVC  70°C';
const vaf = makeCable(THREE, 'vaf', { length: 0.6 * U, scale: 0.045 * U, sheath: 0xf6f6f3, print: PRINT });
vaf.position.set(C.benchTop[0] - 0.25 * U, C.benchTop[1] + vaf.userData.radius, C.benchTop[2] + 0.12 * U); C.root.add(vaf); scene.updateMatrixWorld(true);
const endOf = (back = 0, z = 0) => { const p = new THREE.Vector3(); vaf.getWorldPosition(p); return [p.x + vaf.userData.endX - back, p.y, p.z + z]; };

// ---------- text ----------
card(`<h1 style="text-align:center">สายแบนสีขาว<br><span class="or">คือสายอะไร?</span></h1>`, 0.2, 4.0);
card(`<div style="text-align:center"><span class="series">ลุงช่างเล่าเรื่องไฟ <b>by BILLIONSLIGHT</b></span></div>
  <h1 style="text-align:center;font-size:60px"><span class="or">EP03</span> สาย VAF</h1>`, 4.2, 8.0);
sub('สายแบนสีขาวที่ตีกิ๊บตามผนังบ้าน\nคือสายอะไร?', 0.3, 4.0);
sub('นี่คือสาย VAF', 4.3, 5.6);
sub('สายแบน มีสองแกนอยู่ข้างใน', 5.7, 8.0);
const pin = (text, p, t0, t1, below = false) => add(text, 'pin', {}, t0, t1, { at3: () => p(), base: below ? 'translate(-50%,0)' : 'translate(-50%,-100%)', dy: below ? 18 : -14 });
pin('สายแบน ตีกิ๊บ', () => [-1.25, 2.47, -2.15], 1.0, 4.0);
pin('เปลือกนอก (สีขาว)', () => endOf(0.2 * U), 5.0, 8.0);
pin('2 แกน', () => endOf(0.09 * U, 0.03 * U), 6.0, 8.0, true);
if (!FINAL) add('ทดสอบภาพ · ยังไม่มีเสียงจริง', 'tagtest', {}, 0, 99);
const syl = []; for (const [a, b] of [[0.35, 3.8], [4.4, 5.5], [5.8, 7.8]]) for (let t = a; t < b; t += 0.18) syl.push([t, t + 0.13]);
st.setSyllables(syl);

const acting = poseTrack([[0, 'think'], [1.4, 'pointLeft'], [4.0, 'talk']]);
const shots = [
  { t0: 0, t1: 4.0, sun: [3, 16, 9], shadowR: 13, cut: { front: 0.35, div3: 0.35 }, aper: 6, bandW: 0.25,
    cam: [{ pos: [-0.3, 2.3, 1.3], target: [-1.15, 1.8, -2.18], fov: 40 }, { pos: [-0.45, 2.3, 0.9], target: [-1.15, 1.85, -2.18], fov: 40 }],
    focus: () => [-1.2, 2.2, -2.15], update: (tl, k, t) => { wiring.setHighlight('conduit', 0); wiring.setHighlight('flat', Math.min(1, Math.max(0, (tl - 0.8) / 0.6)));
      actor(-1.62, 0.42, -1.5, 0.3, acting(t), t); } },
  { t0: 4.0, t1: 8.0, sun: [3 * U, 6 * U, 4 * U], sunTarget: SET.C, aper: 2.4, bandW: 0.14,
    cam: [{ pos: [bx + 0.6 * U, by + 0.38 * U, bz + 1.0 * U], target: endOf(0.25 * U), fov: 32 }, { pos: [bx + 0.5 * U, by + 0.36 * U, bz + 1.0 * U], target: endOf(0.12 * U), fov: 32 }],
    focus: () => endOf(0.12 * U), update: () => {} },
];
for (const s of shots) { const u = s.update, k = s.cut ? 'B' : 'C'; s.update = (...a) => { for (const [n, g] of Object.entries(sets)) g.visible = n === k; if (k === 'B') { world.setCut(s.cut); world.roof.visible = false; } u(...a); }; }
st.play(shots, 8);
