// Character reference + key-pose sheets for ลุงช่าง (modes: sheet, poses)
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createMascot, COLORS } from './mascot.js';

const q = new URLSearchParams(location.search), MODE = q.get('mode') || 'sheet';
const W = innerWidth, H = innerHeight;
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(2); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.setScissorTest(true); renderer.setClearColor(0x000000, 0);

const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
const logoBL = await loadImg('assets/logos/logo_billionslight_official.jpg');
await document.fonts.load('700 20px Prompt'); await document.fonts.load('800 20px Prompt'); await document.fonts.load('500 20px "Noto Sans Thai"');

const scene = new THREE.Scene();
const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
scene.add(new THREE.HemisphereLight(0xdfe8ff, 0xb08a6a, 0.9));
const key = new THREE.DirectionalLight(0xfff1e0, 2.6); key.position.set(3, 6, 5); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -2.5, right: 2.5, top: 4, bottom: -1, near: 0.5, far: 20 }); key.shadow.radius = 6; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
scene.add(key);
const rim = new THREE.DirectionalLight(0xbcd4ff, 1.4); rim.position.set(-4, 4, -5); scene.add(rim);
const fill = new THREE.DirectionalLight(0xffd2b0, 0.5); fill.position.set(-4, 2, 4); scene.add(fill);

// miniature turned-wood display base
const base = new THREE.Group(); scene.add(base);
const wood = new THREE.MeshPhysicalMaterial({ color: 0xc58b52, roughness: 0.45, clearcoat: 0.6 });
const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.02, 0.14, 64), wood); b1.position.y = -0.07; b1.receiveShadow = true; base.add(b1);
const top = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.012, 64), new THREE.MeshStandardMaterial({ color: 0x1d3470, roughness: 0.8 })); top.position.y = 0.006; top.receiveShadow = true; base.add(top);
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.905, 0.012, 8, 96), new THREE.MeshStandardMaterial({ color: COLORS.orange })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.012; base.add(ring);

const uncle = createMascot(THREE, { logoImage: logoBL }); scene.add(uncle.group);

const ui = document.getElementById('ui'), ov = document.getElementById('ov');
const el = (cls, css, html = '', parent = ui) => { const d = document.createElement('div'); d.className = cls; Object.assign(d.style, css); d.innerHTML = html; parent.appendChild(d); return d; };
const px = n => n + 'px';

// panel = { x, y, w, h, cam: {pos, target, fov}, rotY, pose, label }
let panels = [];
if (MODE === 'sheet') {
  el('hdr', {}, 'ลุงช่าง <span>BILLIONSLIGHT</span>');
  el('sub', {}, 'Character reference v3 · มาสคอตต้นฉบับ 3D สร้างด้วยโค้ด (three.js) · โลโก้บนอกเสื้อเป็นไฟล์ทางการ ไม่มีโลโก้ CHANG บนชุด');
  const lg = document.createElement('img'); lg.src = logoBL.src; lg.className = 'logo'; ui.appendChild(lg);
  const T = 140, PH = 860, PW = 440, G = 22;
  const full = (i, rotY, name, sub) => ({ x: 40 + i * (PW + G), y: T, w: PW, h: PH, rotY, label: [name, sub],
    cam: { pos: [0, 1.75, 8.6], target: [0, 1.38, 0], fov: 25 }, pose: {} });
  panels.push(full(0, 0, 'ด้านหน้า', 'FRONT'), full(1, Math.PI / 2, 'ด้านข้าง', 'SIDE'), full(2, 0.62, 'มุม 3/4', 'THREE-QUARTER'));
  const cx = 40 + 3 * (PW + G), cw = 1920 - cx - 40, ch = (PH - 2 * G) / 3;
  panels.push({ x: cx, y: T, w: cw, h: ch, rotY: 0.25, label: ['ยิ้มทักทาย', 'SMILE'], cam: { pos: [0, 2.36, 3.2], target: [0, 2.28, 0], fov: 25 }, pose: { mouth: 0.35, squint: 0.35, headRoll: -0.06 } });
  panels.push({ x: cx, y: T + ch + G, w: cw, h: ch, rotY: -0.25, label: ['กำลังพูด / ลิปซิงก์', 'TALKING'], cam: { pos: [0, 2.36, 3.2], target: [0, 2.28, 0], fov: 25 }, pose: { mouth: 0.9, brow: 0.8, headPitch: -0.05 } });
  panels.push({ x: cx, y: T + 2 * (ch + G), w: cw, h: ch, rotY: -0.3, label: ['โลโก้ทางการบนอกซ้าย', 'CHEST BADGE'], cam: { pos: [0.55, 1.5, 1.55], target: [0.24, 1.43, 0.42], fov: 25 }, pose: {} });
  el('foot', {}, 'สีหลัก' + [['#1d3470', 'เสื้อกรมท่า'], ['#f8662c', 'ส้มแบรนด์'], ['#1c2333', 'กางเกงเข้ม'], ['#6e4122', 'เข็มขัดเครื่องมือ'], ['#f0bf98', 'ผิว'], ['#a4a7ab', 'ผม/หนวด/คิ้ว เทาอ่อน']]
    .map(([c, n]) => `<i class="sw" style="background:${c}"></i>${n}`).join(''));
} else if (MODE === 'poses') {
  el('hdr', {}, 'ลุงช่าง <span>BILLIONSLIGHT</span> · ท่าทางหลัก');
  el('sub', {}, 'Key poses v3 · ใช้ในฉากเปิด อธิบาย และปิดท้าย');
  const lg = document.createElement('img'); lg.src = logoBL.src; lg.className = 'logo'; ui.appendChild(lg);
  const T = 140, PH = 860, PW = 600, G = 20;
  const cam = { pos: [0, 1.75, 8.2], target: [0, 1.42, 0], fov: 25 };
  panels.push({ x: 40, y: T, w: PW, h: PH, rotY: 0.3, cam, label: ['ชูนิ้ว "รู้หรือไม่?"', 'HOOK · SCENE 1'],
    pose: { armR: { sh: [1.2, 0, 0.55], elbow: 1.9, wrist: [0, -0.4, 0] }, handR: 'point', mouth: 0.7, brow: 0.9, headRoll: 0.06, look: [0, 0.2] } });
  panels.push({ x: 40 + PW + G, y: T, w: PW, h: PH, rotY: -0.25, cam, label: ['ผายมืออธิบาย', 'EXPLAIN · SCENE 5–9'],
    pose: { armL: { sh: [0.75, 0.3, 0.45], elbow: 0.9, wrist: [0.2, -0.8, -0.3] }, handL: 'open', mouth: 0.5, squint: 0.2, headYaw: 0.25, headRoll: -0.05 } });
  panels.push({ x: 40 + 2 * (PW + G), y: T, w: PW, h: PH, rotY: 0.2, cam, label: ['ยกนิ้วโป้ง', 'THUMBS-UP · SCENE 10'],
    pose: { armR: { sh: [0.45, 0.1, 0.35], elbow: 1.5, wrist: [0, 0, 0] }, handR: 'thumb', mouth: 0.4, squint: 0.6, smile: 1.2, headRoll: -0.08 } });
}
for (const p of panels) {
  el('card', { left: px(p.x), top: px(p.y), width: px(p.w), height: px(p.h) });
  el('lab', { left: px(p.x + 22), top: px(p.y + 16) }, `${p.label[0]}<small>${p.label[1]}</small>`, ov);
}

const cams = panels.map(p => { const c = new THREE.PerspectiveCamera(p.cam.fov, p.w / p.h, 0.05, 100); c.position.set(...p.cam.pos); c.lookAt(...p.cam.target); return c; });
window.render = (t = 0) => {
  renderer.setScissorTest(true);
  renderer.setScissor(0, 0, W, H); renderer.setViewport(0, 0, W, H); renderer.clear();
  panels.forEach((p, i) => {
    uncle.setPose(p.pose); uncle.group.rotation.y = p.rotY; base.rotation.y = p.rotY;
    const y = H - p.y - p.h;
    renderer.setViewport(p.x, y, p.w, p.h); renderer.setScissor(p.x, y, p.w, p.h);
    renderer.render(scene, cams[i]);
  });
};
window.render(0);
window.READY = true;
