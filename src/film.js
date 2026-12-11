// BILLIONSLIGHT × CHANG RCBO — 60 s vertical film (1080×1920, 30 fps). window.render(t) draws the frame at t seconds.
// Picture = three.js miniature world + tilt-shift post (lib/tiltpost.js); text = HTML overlays (Thai shaping by the browser).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makePost } from './lib/tiltpost.js';
import { createMascot } from './mascot.js';
import { buildWorld } from './world.js';
import { SCENES, SUBS, DISCLAIMER } from './story.js';
import { makeRCBO, makeBCH } from './breaker3d.js';
import { DEMO, DEMO_SUBS, DEMO_VOICE } from './story_demo.js';
import { SYLLABLES } from './voice_timing.js';

const q = new URLSearchParams(location.search);
const FROM = +(q.get('from') || 0), SLICE = q.has('dur') ? +q.get('dur') : null;
const W = innerWidth, H = innerHeight, SSAA = +(q.get('ssaa') || 2);
const UI = W / 1080, CW = 1080, CH = H / UI;          // overlays are laid out on 1080 CSS px and scaled up for a 4K master
const DEMO_MODE = q.get('mode') === 'demo', STILL = q.get('still');
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
const [logoBL, logoCH] = await Promise.all([loadImg('assets/logos/logo_billionslight_official.jpg'), loadImg('assets/logos/logo_chang_official.jpg')]);
for (const f of ['500 20px Arimo', '700 20px Arimo', '800 20px Prompt', '700 20px Prompt', '600 20px Prompt', '500 20px "Noto Sans Thai"', '700 20px "Noto Sans Thai"']) await document.fonts.load(f, 'กขค');

// ---------- scene ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdfe9f7); scene.fog = new THREE.Fog(0xdfe9f7, 40, 75);
const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.45;
scene.add(new THREE.HemisphereLight(0xd8e6ff, 0x9a7a5a, 0.85));
const sun = new THREE.DirectionalLight(0xfff0dc, 3.0); sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 });
sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3; scene.add(sun, sun.target);
const rimBlue = new THREE.DirectionalLight(0x6f95ff, 1.1); rimBlue.position.set(-12, 8, -10); scene.add(rimBlue);
const rimOrange = new THREE.DirectionalLight(0xff9a55, 0.9); rimOrange.position.set(12, 6, -8); scene.add(rimOrange);

const world = buildWorld(THREE); scene.add(world.root);
const uncle = createMascot(THREE, { logoImage: logoBL }); uncle.group.scale.setScalar(0.6); scene.add(uncle.group);

// products used in the film: every one is a rebuilt 3D model (breaker3d.js) — separate housing, label, lever, TEST button, screws
const R = (model, scale) => makeRCBO(THREE, { model, scale, logo: logoCH }), B = scale => makeBCH(THREE, { scale, logo: logoCH });
const P = {
  bch: B(0.0115), rcboHero: R('BRO-20', 0.021),
  hookBCH: B(0.0135), hookRCBO: R('BRO-20', 0.0135),
  l16: R('BRO-16', 0.016), l20: R('BRO-20', 0.016), l32: R('BRO-32', 0.016),
  d16: R('BRO-16', 0.019), d20: R('BRO-20', 0.019), d32: R('BRO-32', 0.019),
};
for (const p of Object.values(P)) scene.add(p);
// rebuilt 3D RCBO (breaker3d.js): separate housing, label, lever, TEST button, screws
const rcbo = makeRCBO(THREE, { model: 'BRO-20', scale: 0.021, logo: logoCH }); rcbo.visible = false; scene.add(rcbo);
// floating halo (under a hovering product) and a small glowing display disc for the per-amp shots
const halo = new THREE.Group(); scene.add(halo);
{ const r = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.025, 8, 96), new THREE.MeshBasicMaterial({ color: 0xff8a3c })); r.rotation.x = Math.PI / 2; halo.add(r);
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, 'rgba(255,190,120,.85)'); gr.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.95, 48), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); gl.rotation.x = -Math.PI / 2; halo.add(gl); }
const disc = new THREE.Group(); scene.add(disc);
{ const m = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.9, 0.16, 64), world.M.pedestal); m.position.y = 0.08; m.castShadow = m.receiveShadow = true; disc.add(m);
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.02, 64), world.M.pedTop); t.position.y = 0.17; disc.add(t);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.018, 8, 96), new THREE.MeshBasicMaterial({ color: 0xff8a3c })); r.rotation.x = Math.PI / 2; r.position.y = 0.17; disc.add(r); }

// ---------- post (tilt-shift) ----------
const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 120);
const post = makePost(renderer, scene, camera, W, H, { ssaa: SSAA, msaa: 0, ao: q.get('ao') !== '0', aoRadius: 0.25, aoThickness: 0.5, aoScale: 1.2, aoAmt: 0.7 });
post.grade.uniforms.sat.value = 1.18; post.grade.uniforms.contrast.value = 0.32; post.grade.uniforms.amt.value = 0.22; post.grade.uniforms.warm.value = 0.25;
post.bloom.strength = 0.12; post.bloom.threshold = 0.92;

// ---------- overlays ----------
const ov = document.getElementById('ov'); ov.innerHTML = '';
Object.assign(ov.style, { width: CW + 'px', height: CH + 'px', inset: 'auto', left: 0, top: 0, transform: `scale(${UI})`, transformOrigin: '0 0' });
const css = document.createElement('style'); css.textContent = `
  #ov { font-family: 'Noto Sans Thai', sans-serif; }
  .o { position: absolute; will-change: transform, opacity; }
  .card { left: 60px; right: 60px; border-radius: 34px; padding: 30px 40px 34px; background: rgba(255,255,255,.94); box-shadow: 0 14px 40px rgba(16,32,80,.25); border: 4px solid #fff; }
  .card h1 { margin: 0; font-family: Prompt; font-weight: 800; font-size: 64px; line-height: 1.25; color: #1d3470; }
  .card h1 .or { color: #f8662c; }
  .card h2 { margin: 6px 0 0; font-family: Prompt; font-weight: 700; font-size: 44px; line-height: 1.3; color: #1d3470; }
  .tag { display: inline-block; font-family: Prompt; font-weight: 800; color: #fff; background: linear-gradient(90deg,#f8662c,#ff8c42); border-radius: 22px; padding: 4px 28px 8px; font-size: 60px; box-shadow: 0 8px 20px rgba(248,102,44,.35); }
  .row { display: flex; align-items: center; gap: 20px; font-family: Prompt; font-weight: 700; font-size: 46px; color: #1d3470; margin-top: 14px; }
  .row.no { color: #d6262b; }
  .ic { flex: none; width: 66px; height: 66px; border-radius: 50%; display: grid; place-items: center; }
  .ic.ok { background: #22b04b; } .ic.x { background: #e23a3a; }
  .sub { left: 50px; right: 50px; text-align: center; }
  .sub span { display: inline-block; background: rgba(16,30,72,.86); color: #fff; font-family: 'Noto Sans Thai'; font-weight: 700; font-size: 46px; line-height: 1.38; padding: 14px 30px 18px; border-radius: 22px; border-bottom: 6px solid #f8662c; }
  .disc { left: 70px; right: 70px; text-align: center; color: #1d3470; font-size: 26px; font-weight: 600; line-height: 1.35; }
  .disc span { background: rgba(255,244,214,.95); padding: 6px 18px 8px; border-radius: 14px; display: inline-block; border: 2px solid #f8662c; }
  .pin { transform: translate(-50%, -100%); font-family: Prompt; font-weight: 700; font-size: 34px; color: #1d3470; background: #fff; padding: 4px 18px 6px; border-radius: 16px; box-shadow: 0 6px 16px rgba(0,0,0,.25); white-space: nowrap; }
  .pin::after { content: ''; position: absolute; left: 50%; bottom: -12px; margin-left: -10px; border: 10px solid transparent; border-top-color: #fff; border-bottom: 0; }
  .shield { width: 190px; text-align: center; font-family: Prompt; font-weight: 700; font-size: 32px; color: #1d3470; transform: translate(-50%, -50%); }
  .shield .s { width: 150px; height: 170px; margin: 0 auto 4px; }
  .bubble { font-family: Prompt; font-weight: 800; font-size: 70px; color: #fff; background: #f8662c; padding: 10px 34px 16px; border-radius: 40px; transform: translate(-50%, -100%) rotate(-4deg); box-shadow: 0 10px 26px rgba(248,102,44,.45); white-space: nowrap; }
  .logos { left: 60px; right: 60px; display: flex; gap: 26px; justify-content: center; align-items: center; }
  .logos img { background: #fff; border-radius: 26px; padding: 14px 22px; box-shadow: 0 10px 30px rgba(16,32,80,.22); }
  .ring { width: 120px; height: 120px; border: 8px solid #ffb21e; border-radius: 26px; transform: translate(-50%, -50%); box-shadow: 0 0 24px #ffb21e, inset 0 0 18px rgba(255,178,30,.6); }
  .callout { width: 330px; border-radius: 30px; background: #fff; padding: 18px; box-shadow: 0 14px 36px rgba(0,0,0,.3); text-align: center; font-family: Prompt; font-weight: 800; color: #d6262b; font-size: 40px; }
  .zap { transform: translate(-50%, -50%); }
  .cimg { position: relative; width: 230px; margin: 0 auto 6px; }
  .cimg > img { width: 230px; display: block; }
  .levwin { position: absolute; left: 40.3%; width: 19.6%; top: 30.9%; height: 28.7%; overflow: hidden; }
  .levwin .lev { position: absolute; left: 0; bottom: 0; width: 100%; height: 90.2%; }
  .flash { position: absolute; inset: -10%; background: radial-gradient(circle at 50% 45%, rgba(255,255,255,.95), rgba(255,220,120,.4) 35%, rgba(255,255,255,0) 65%); opacity: 0; pointer-events: none; }
`; document.head.appendChild(css);
const svgCheck = '<svg width="40" height="40" viewBox="0 0 40 40"><path d="M8 21l8 8 16-17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const svgX = '<svg width="40" height="40" viewBox="0 0 40 40"><path d="M10 10l20 20M30 10L10 30" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>';
const row = (ok, txt) => `<div class="row ${ok ? '' : 'no'}"><div class="ic ${ok ? 'ok' : 'x'}">${ok ? svgCheck : svgX}</div><div>${txt}</div></div>`;
const shieldSVG = (icon, col) => `<svg class="s" viewBox="0 0 150 170"><defs><linearGradient id="g${col.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}"/><stop offset="1" stop-color="#1d3470"/></linearGradient></defs>
  <path d="M75 6 L140 30 V82 C140 125 110 152 75 164 C40 152 10 125 10 82 V30 Z" fill="url(#g${col.slice(1)})" stroke="#fff" stroke-width="8"/>${icon}</svg>`;
const ICON = {
  overload: '<path d="M42 110 A36 36 0 1 1 108 110" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M75 96 L100 62" stroke="#ffd23f" stroke-width="9" stroke-linecap="round"/><circle cx="75" cy="96" r="9" fill="#fff"/>',
  short: '<path d="M85 34 L52 92 H76 L62 138 L104 74 H80 Z" fill="#ffd23f" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>',
  leak: '<path d="M75 36 C95 64 108 80 108 100 A33 33 0 0 1 42 100 C42 80 55 64 75 36 Z" fill="#7fd0ff" stroke="#fff" stroke-width="6"/><path d="M80 78 L64 104 H78 L70 126" fill="none" stroke="#ffd23f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
};
const zapSVG = (s = 90, c = '#ff2d2d') => `<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M58 4 L22 56 H46 L36 96 L80 38 H54 Z" fill="${c}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg>`;
const iconCircle = (svg, label) => `<div style="text-align:center;width:250px"><div style="width:150px;height:150px;border-radius:50%;background:#fff;margin:0 auto;display:grid;place-items:center;box-shadow:0 10px 24px rgba(0,0,0,.25)">${svg}</div><div style="display:inline-block;font-family:Prompt;font-weight:700;font-size:32px;color:#1d3470;background:#fff;border-radius:16px;padding:2px 16px 6px;margin-top:10px;box-shadow:0 6px 16px rgba(0,0,0,.2)">${label}</div></div>`;

// overlay registry: { el, t0, t1, anim, at3 (3D anchor fn), dx, dy }
const OV = [];
const add = (html, cls, style, t0, t1, o = {}) => { const d = document.createElement('div'); d.className = 'o ' + cls; d.innerHTML = html; Object.assign(d.style, style); ov.appendChild(d); OV.push({ el: d, t0, t1, ...o }); return d; };
// ---------- story ----------
// lip sync from the voice syllables (demo: line 3 moved from 12.3 s to its demo time)
const SYL = DEMO_MODE ? SYLLABLES.filter(([a]) => a > 12.2 && a < 18.4).map(([a, b]) => [a - 12.3 + DEMO_VOICE.at, b - 12.3 + DEMO_VOICE.at]) : SYLLABLES;
const mouthAt = t => { let m = 0; for (const [a, b] of SYL) { if (b < t - 0.2) continue; if (a > t + 0.2) break;
  const c = (a + b) / 2, w = Math.max(0.11, b - a) * 0.62, x = (t - c) / w; if (Math.abs(x) < 1) m = Math.max(m, Math.cos(x * Math.PI / 2) * (0.55 + 0.4 * Math.min(1, (b - a) / 0.2))); }
  return 0.18 + 0.72 * m; };
const blinkAt = t => ((t % 3.3) / 3.3 > 0.96 ? 1 : 0);
const ctx = { THREE, camera, world, P, uncle, disc, halo, add, row, shieldSVG, ICON, zapSVG, iconCircle, logoBL, rcbo, mouthAt, blinkAt };
let shots = DEMO_MODE ? DEMO(ctx) : SCENES(ctx);
// ?look=BCH|BRO-16|…&yaw=&lev=&dist= : product inspection shot on the hero pedestal (development check, no overlays)
if (q.get('look')) { const m = q.get('look'), L = m === 'BCH' ? makeBCH(THREE, { scale: 0.021, logo: logoCH }) : makeRCBO(THREE, { model: m, scale: 0.021, logo: logoCH }); scene.add(L);
  const yaw = +(q.get('yaw') || 0), d = +(q.get('dist') || 7), el = +(q.get('el') || 0.25), hh = L.userData.heightW, PX = 4.3, PZ = 3.9, PY = 0.63;
  shots = [{ t0: 0, t1: 99, sun: [12, 13, 15], bandW: 0.4, aper: 3, camAt: () => ({ pos: [PX + Math.sin(yaw) * d, PY + hh / 2 + el * d, PZ + Math.cos(yaw) * d], target: [PX, PY + hh / 2, PZ], fov: 30 }),
    focus: () => [PX, PY + hh / 2, PZ], update() { world.pedestals.hero.g.visible = true; L.position.set(PX, PY, PZ); L.setLever(+(q.get('lev') || 0)); } }];
  for (const o of OV) o.t1 = -1; }
if (DEMO_MODE) { if (!STILL) for (const s of DEMO_SUBS) add(`<span>${s.text.replace(/\n/g, '<br>')}</span>`, 'sub', { top: '1585px' }, s.t0, s.t1, { anim: 'fade' }); }
else for (const s of SUBS) if (!q.has('cleanstart') || s.t0 >= FROM - 0.05) add(`<span>${s.text.replace(/\n/g, '<br>')}</span>`, 'sub', { top: '1405px' }, s.t0, s.t1, { anim: 'fade', sub: true });
if (!DEMO_MODE) add(`<span>${DISCLAIMER}</span>`, 'disc', { top: '398px' }, 30.3, 56, { anim: 'fade' });

// ---------- render ----------
const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const lerp = (a, b, k) => a + (b - a) * k, lerp3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const v3 = new THREE.Vector3();
function project(p) { v3.set(...p).project(camera); return [(v3.x * 0.5 + 0.5) * CW, (-v3.y * 0.5 + 0.5) * CH, v3.z]; }   // overlay CSS px
window.project = project;

function setCamera(s, t) {
  const k = ease(Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0))));
  if (s.camAt) { const c = s.camAt(Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0))));
    camera.position.set(...c.pos); camera.lookAt(...c.target); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); return k; }
  const c0 = s.cam[0], c1 = s.cam[1] || c0;
  camera.position.set(...lerp3(c0.pos, c1.pos, k)); camera.lookAt(...lerp3(c0.target, c1.target, k));
  camera.fov = lerp(c0.fov, c1.fov ?? c0.fov, k); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  return k;
}
function hideAll() { rcbo.visible = false; for (const p of Object.values(P)) { p.visible = false; p.scale.setScalar(1); p.setLever(0); p.setTest(0); } disc.visible = false; halo.visible = false; uncle.group.visible = false;
  for (const p of Object.values(world.pedestals)) p.g.visible = false; world.appliances.upper.visible = true;
  const A = world.appliances; A.dining.visible = true; A.mwLight.visible = false; A.heaterLed.visible = false; A.cooktop.userData.rings.forEach(r => r.visible = false); }

window.render = (tt = 0) => {
  const t = STILL && shots.stills?.[STILL] ? shots.stills[STILL].t : tt + FROM;
  const s = shots.find(x => t >= x.t0 && t < x.t1) || shots.at(-1);
  hideAll(); world.setCut(s.cut || {}); world.roof.visible = !!s.roof;
  const k = setCamera(s, t); post.grade.uniforms.expo.value = s.expo ?? (s.cut ? 0.88 : 1);
  s.update?.(t - s.t0, k, t);
  const SV = STILL && shots.stills?.[STILL];
  if (SV) { camera.position.set(...SV.cam.pos); camera.lookAt(...SV.cam.target); camera.fov = SV.cam.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); if (SV.hideUncle) uncle.group.visible = false; }
  // sun per shot (front-light what we see)
  const sp = s.sun || [6, 14, 10]; sun.position.set(...sp); sun.target.position.set(0, 0, -1);
  scene.updateMatrixWorld(true);
  // focus: physical focus at the subject, band centred on it on screen
  const f = SV ? SV.focus : s.focus(t - s.t0, k); const fp = project(f);
  post.dof.focus = camera.position.distanceTo(v3.set(...f)); post.dof.aper = post.dof.focus * (s.aper ?? 9);
  Object.assign(post.dof.band, { y: 1 - fp[1] / CH, w: s.bandW ?? 0.12, amp: 20 * UI, mix: q.has('mix') ? +q.get('mix') : 0.55, tilt: 0, pow: 1.25 }); post.dof.maxCoc = q.get('dof') === '0' ? 0 : 18 * UI;
  post.composer.render();
  // overlays
  for (const o of OV) {
    const on = t >= o.t0 && t < o.t1 && !STILL; o.el.style.display = on ? 'block' : 'none'; if (!on) continue;
    const a = Math.min(1, (t - o.t0) / 0.35, (o.t1 - t) / 0.3);
    let tr = '';
    if (o.anim === 'rise') tr = `translateY(${(1 - ease(Math.min(1, (t - o.t0) / 0.5))) * 60}px)`;
    if (o.anim === 'pop') { const x = Math.min(1, (t - o.t0) / 0.4); tr = `scale(${0.6 + 0.4 * (1 - Math.pow(1 - x, 3)) + Math.sin(x * Math.PI) * 0.08})`; }
    if (o.at3) { if (o.base == null) o.base = 'translate(-50%,-50%)'; let [x, y] = project(o.at3(t)); x += o.dx || 0;
      if (o.base === 'translate(-50%,-100%)') { const hw = o.el.offsetWidth / 2 + 24; x = Math.min(CW - hw, Math.max(hw, x)); }
      o.el.style.left = x + 'px'; o.el.style.top = (y + (o.dy || 0)) + 'px'; }
    const base = o.base || '';
    o.el.style.opacity = Math.max(0, a); o.el.style.transform = `${base} ${tr}`;
    o.tick?.(t - o.t0, o.el);
  }
};
window.TEXTS = t => OV.filter(o => t >= o.t0 && t < o.t1 && !o.pass).map((o, i) => ({ id: o.id || i, text: o.el.innerText }));
window.DUR = SLICE ?? (DEMO_MODE ? 10 : 60);
window.render(STILL && shots.stills?.[STILL] ? shots.stills[STILL].t : +(q.get('t') || 0) - FROM);
window.READY = true;
