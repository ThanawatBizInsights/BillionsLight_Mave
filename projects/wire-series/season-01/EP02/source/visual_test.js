// EP02 — สาย THW หรือ 60227 IEC 01. Phase 4 visual test: storyboard shots 1–2 (0–8 s), scene C, no real narration yet.
// Brand: the client approved showing Thai Yazaki on the THW (2026-12-15). Shown as an on-screen name label only — no logo artwork
// and no printing on the insulation until a close photo of the real cable print is available (research.md).
import * as THREE from 'three';
import { createStage } from '../../../../../library/engine/stage.js';
import { poseTrack } from '../../../../../library/animations/poses.js';
import { buildWorkbench } from '../../../../../library/environments/workbench.js';
import { makeCable } from '../../../../../library/environments/cables.js';
import { makeCoil } from '../../../../../library/environments/coil.js';

const st = await createStage(THREE, { bg: 0xe6edf6 });
const { scene, uncle, card, sub, add, actor } = st;
uncle.setPose({}); uncle.group.updateMatrixWorld(true);
const U = (b => b.max.y - b.min.y)(new THREE.Box3().setFromObject(uncle.group));
const C = buildWorkbench(THREE, { unit: U, logoImage: st.logoBL }); scene.add(C.root);
const [bx, by, bz] = C.benchTop;

// a blue Yazaki THW coil (as stocked at the shop) and one sample cut from it, stripped end to the right (+X)
const coil = makeCoil(THREE, { R: 0.17 * U, H: 0.1 * U, wire: 0.008 * U }); coil.position.set(bx - 0.35 * U, by, bz - 0.12 * U); scene.add(coil);
const thw = makeCable(THREE, 'iec01', { length: 0.6 * U, scale: 0.045 * U }); thw.position.set(bx - 0.25 * U, by + thw.userData.radius, bz + 0.2 * U); scene.add(thw);
const end = (back = 0) => [thw.position.x + thw.userData.endX - back, thw.position.y, thw.position.z];
const copper = () => end(0.035 * U), insul = () => end(0.1 * U);

// ---------- text ----------
card(`<h1 style="text-align:center">สาย THW<br><span class="or">คือสายแบบไหน?</span></h1>`, 0.2, 3.15);
card(`<div style="text-align:center"><span class="series">ลุงช่างเล่าเรื่องไฟ <b>by BILLIONSLIGHT</b></span></div>
  <h1 style="text-align:center;font-size:56px"><span class="or">EP02</span> สาย THW (60227 IEC 01)</h1>`, 3.4, 8.0);
sub('สาย THW ที่ใช้เดินไฟในบ้าน\nคือสายแบบไหน?', 0.3, 3.15);
sub('ชื่อตามมาตรฐานคือ 60227 IEC 01', 3.4, 5.5);
sub('สายแกนเดียว ฉนวน PVC ชั้นเดียว', 5.5, 8.0);
const pin = (text, p, t0, t1) => add(text, 'pin', {}, t0, t1, { at3: () => p(), base: 'translate(-50%,-100%)', dy: -14 });
pin('Thai Yazaki · 60227 IEC 01 THW', () => [coil.position.x, by + coil.userData.H, coil.position.z], 0.8, 3.15);
pin('ตัวนำทองแดง', copper, 5.7, 8.0);
add('ฉนวน PVC', 'pin', {}, 6.2, 8.0, { at3: () => insul(), base: 'translate(-50%,0)', dy: 18 });
add('ทดสอบภาพ · ยังไม่มีเสียงจริง', 'tagtest', {}, 0, 99);

const syl = []; for (const [a, b] of [[0.35, 3.0], [3.5, 5.4], [5.6, 7.8]]) for (let t = a; t < b; t += 0.18) syl.push([t, t + 0.13]);
st.setSyllables(syl);

// ---------- acting ----------
const acting = poseTrack([[0, 'think'], [1.6, 'pointRight'], [3.2, 'talk']]);
const stand = C.standAt, place = (tl, k, t) => actor(stand[0], stand[1], stand[2], 0, acting(t), t);
const cam = (p, tg, fov = 32) => ({ pos: [bx + p[0] * U, by + p[1] * U, bz + p[2] * U], target: [bx + tg[0] * U, by + tg[1] * U, bz + tg[2] * U], fov });

const shots = [
  { t0: 0, t1: 3.3, sun: [3 * U, 6 * U, 4 * U], aper: 4, bandW: 0.22, cam: [cam([0.75, 2.3, 2.95], [-0.05, 0.18, -0.08]), cam([0.6, 1.95, 2.55], [-0.05, 0.16, -0.08])],
    focus: () => [coil.position.x, by, coil.position.z + 0.1 * U], update: place },
  { t0: 3.3, t1: 8.0, sun: [3 * U, 6 * U, 4 * U], aper: 2.2, bandW: 0.12,
    cam: [{ ...cam([0.75, 0.35, 0.95], [0, 0, 0]), target: end(0.16 * U) }, { ...cam([0.55, 0.3, 0.8], [0, 0, 0]), target: end(0.1 * U) }],
    focus: () => end(0.06 * U), update: () => {} },
];
st.play(shots, 8);
