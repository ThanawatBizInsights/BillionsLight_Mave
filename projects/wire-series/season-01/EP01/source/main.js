// EP01 — รู้จักประเภทสายไฟในบ้าน. Phase 4 visual test: storyboard shots 1–2 (0–8 s), scene C, no real narration yet.
// Lip sync uses a placeholder rhythm during the subtitle lines until the approved MrChoke narration exists.
import * as THREE from 'three';
import { createStage } from '../../../../../library/engine/stage.js';
import { POSES, poseTrack } from '../../../../../library/animations/poses.js';
import { buildWorkbench } from '../../../../../library/environments/workbench.js';
import { makeCable } from '../../../../../library/environments/cables.js';

const st = await createStage(THREE, { bg: 0xe6edf6 });
const { scene, uncle, card, sub, add, actor } = st;

// fit the set to the approved mascot: measure his standing height
uncle.setPose({}); uncle.group.updateMatrixWorld(true);
const box3 = new THREE.Box3().setFromObject(uncle.group), U = box3.max.y - box3.min.y;
const C = buildWorkbench(THREE, { unit: U, logoImage: st.logoBL }); scene.add(C.root);
const [bx, by, bz] = C.benchTop;

// four cable samples laid side by side on the cutting mat, stripped ends to the right (+X)
const cables = ['iec01', 'vaf', 'nyy', 'iec53'].map((type, i) => {
  const c = makeCable(THREE, type, { length: 0.75 * U, scale: 0.03 * U });
  c.position.set(bx - 0.6 * U, by + c.userData.radius, bz + 0.24 * U - i * 0.15 * U);
  scene.add(c); return c;
});
const endOf = c => [c.position.x + c.userData.endX, c.position.y, c.position.z];

// ---------- text ----------
card(`<h1 style="text-align:center">สายไฟหน้าตาคล้ายกัน<br><span class="or">ใช้แทนกันได้ไหม?</span></h1>`, 0.2, 2.95);
card(`<div style="text-align:center"><span class="series">ลุงช่างเล่าเรื่องไฟ <b>by BILLIONSLIGHT</b></span></div>
  <h1 style="text-align:center;font-size:56px"><span class="or">EP01</span> รู้จักประเภทสายไฟในบ้าน</h1>`, 3.2, 8.0);
sub('สายไฟหน้าตาคล้ายกัน\nใช้แทนกันได้ไหม?', 0.3, 2.95);
sub('สวัสดีครับ ลุงช่างจากแสงพันล้าน', 3.2, 5.4);
sub('วันนี้มารู้จักสายไฟในบ้านกัน', 5.4, 8.0);
add('ทดสอบภาพ · ยังไม่มีเสียงจริง', 'tagtest', {}, 0, 99);

// placeholder lip-sync rhythm (≈5.5 syllables/s) inside the spoken lines
const syl = []; for (const [a, b] of [[0.35, 2.8], [3.3, 5.3], [5.5, 7.8]]) for (let t = a; t < b; t += 0.18) syl.push([t, t + 0.13]);
st.setSyllables(syl);

// ---------- acting ----------
const acting = poseTrack([[0, 'think'], [3.0, 'greet'], [5.1, 'talk']]);
const stand = C.standAt;

// ---------- shots ----------
const midCable = cables[1].position, focusBench = [bx + 0.1 * U, by + 0.05 * U, bz];
const shots = [
  { t0: 0, t1: 3.0, sun: [3 * U, 6 * U, 4 * U], aper: 4, bandW: 0.22,
    cam: [{ pos: [bx + 0.8 * U, by + 2.6 * U, bz + 3.3 * U], target: [bx - 0.12 * U, by + 0.2 * U, bz - 0.15 * U], fov: 32 },
          { pos: [bx + 0.6 * U, by + 2.1 * U, bz + 2.75 * U], target: [bx - 0.12 * U, by + 0.18 * U, bz - 0.15 * U], fov: 32 }],
    focus: () => [midCable.x + 0.3 * U, midCable.y, midCable.z],
    update: (tl, k, t) => actor(stand[0], stand[1], stand[2], 0, acting(t), t) },
  { t0: 3.0, t1: 8.0, sun: [3 * U, 6 * U, 4 * U], aper: 5, bandW: 0.3,
    cam: [{ pos: [bx + 0.6 * U, by + 0.7 * U, bz + 2.3 * U], target: [stand[0], by + 0.42 * U, stand[2] + 0.35 * U], fov: 32 },
          { pos: [bx + 0.3 * U, by + 0.62 * U, bz + 2.75 * U], target: [stand[0], by + 0.4 * U, stand[2] + 0.35 * U], fov: 32 }],
    focus: () => [stand[0], by + 0.5 * U, stand[2]],
    update: (tl, k, t) => actor(stand[0], stand[1], stand[2], 0, acting(t), t) },
];
window.EP = { U, cables: cables.map(c => c.userData.label), endOf: cables.map(endOf) };
st.play(shots, 8);
