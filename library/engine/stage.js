// Shared stage for the wire series (ลุงช่างเล่าเรื่องไฟ): renderer, lights, tilt-shift post, HTML overlays, subtitles, lip sync, shot player.
// Built from the approved RCBO film setup (src/film.js), which is left untouched.
// createStage(THREE, opts) → { scene, camera, uncle, logoBL, add, sub, card, actor, play(shots, dur) }
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makePost } from '../../src/lib/tiltpost.js';
import { createMascot } from '../../src/mascot.js';

const q = new URLSearchParams(location.search);
export const Q = q;
const ASSET = 'src/assets/';            // relative to the render entry (index.html at the repo root)

export async function createStage(THREE, opts = {}) {
  const FROM = +(q.get('from') || 0), SLICE = q.has('dur') ? +q.get('dur') : null;
  const W = innerWidth, H = innerHeight, SSAA = +(q.get('ssaa') || 2);
  const UI = W / 1080, CW = 1080, CH = H / UI;           // overlays are laid out on a 1080-wide canvas and scaled to the render size
  const canvas = document.getElementById('gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const logoBL = await loadImg(ASSET + 'logos/logo_billionslight_official.jpg');
  for (const f of ['800 20px Prompt', '700 20px Prompt', '600 20px Prompt', '500 20px "Noto Sans Thai"', '700 20px "Noto Sans Thai"']) await document.fonts.load(f, 'กขค');

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(opts.bg ?? 0xe8eef7); scene.fog = new THREE.Fog(opts.bg ?? 0xe8eef7, 40, 75);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5;
  scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x9a7a5a, 0.8));
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.8); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 });
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3; scene.add(sun, sun.target);
  const rimBlue = new THREE.DirectionalLight(0x6f95ff, 0.9); rimBlue.position.set(-10, 7, -8); scene.add(rimBlue);
  const rimOrange = new THREE.DirectionalLight(0xff9a55, 0.8); rimOrange.position.set(10, 5, -7); scene.add(rimOrange);

  // the approved mascot, unchanged (src/mascot.js)
  const uncle = createMascot(THREE, { logoImage: logoBL }); uncle.group.scale.setScalar(opts.uncleScale ?? 0.6); scene.add(uncle.group);

  const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 120);
  const post = makePost(renderer, scene, camera, W, H, { ssaa: SSAA, msaa: 0, ao: q.get('ao') !== '0', aoRadius: 0.2, aoThickness: 0.4, aoScale: 1.2, aoAmt: 0.6 });
  post.grade.uniforms.sat.value = 1.12; post.grade.uniforms.contrast.value = 0.28; post.grade.uniforms.amt.value = 0.22; post.grade.uniforms.warm.value = 0.2;
  post.bloom.strength = 0.1; post.bloom.threshold = 0.92;

  // ---------- overlays (HTML, so Thai text is shaped by the browser) ----------
  const ov = document.getElementById('ov'); ov.innerHTML = '';
  Object.assign(ov.style, { width: CW + 'px', height: CH + 'px', inset: 'auto', left: 0, top: 0, transform: `scale(${UI})`, transformOrigin: '0 0' });
  const css = document.createElement('style'); css.textContent = `
    #ov { font-family: 'Noto Sans Thai', sans-serif; }
    .o { position: absolute; will-change: transform, opacity; }
    .card { left: 60px; right: 60px; border-radius: 34px; padding: 28px 40px 32px; background: rgba(255,255,255,.95); box-shadow: 0 14px 40px rgba(16,32,80,.25); border: 4px solid #fff; }
    .card h1 { margin: 0; font-family: Prompt; font-weight: 800; font-size: 62px; line-height: 1.25; color: #1d3470; }
    .card h1 .or { color: #f8662c; }
    .card h2 { margin: 6px 0 0; font-family: Prompt; font-weight: 700; font-size: 40px; line-height: 1.3; color: #1d3470; }
    .series { display: inline-block; font-family: Prompt; font-weight: 700; font-size: 30px; color: #fff; background: #1d3470; border-radius: 16px; padding: 2px 20px 6px; margin-bottom: 10px; }
    .series b { color: #ff9a5c; font-weight: 800; }
    .sub { left: 50px; right: 50px; text-align: center; }
    .sub span { display: inline-block; background: rgba(16,30,72,.86); color: #fff; font-family: 'Noto Sans Thai'; font-weight: 700; font-size: 46px; line-height: 1.38; padding: 14px 30px 18px; border-radius: 22px; border-bottom: 6px solid #f8662c; }
    .pin { transform: translate(-50%, -100%); font-family: Prompt; font-weight: 700; font-size: 32px; color: #1d3470; background: #fff; padding: 4px 18px 6px; border-radius: 16px; box-shadow: 0 6px 16px rgba(0,0,0,.25); white-space: nowrap; }
    .pin::after { content: ''; position: absolute; left: 50%; bottom: -12px; margin-left: -10px; border: 10px solid transparent; border-top-color: #fff; border-bottom: 0; }
    .tagtest { right: 24px; top: 24px; font: 700 26px Prompt; color: #fff; background: #d6262b; padding: 4px 16px 6px; border-radius: 12px; }
  `; document.head.appendChild(css);
  const OV = [];
  const add = (html, cls, style, t0, t1, o = {}) => { const d = document.createElement('div'); d.className = 'o ' + cls; d.innerHTML = html; Object.assign(d.style, style); ov.appendChild(d); OV.push({ el: d, t0, t1, ...o }); return d; };
  const sub = (text, t0, t1) => add(`<span>${text.replace(/\n/g, '<br>')}</span>`, 'sub', { top: '1440px' }, t0, t1, { anim: 'fade' });
  const card = (html, t0, t1, top = 150) => add(html, 'card', { top: top + 'px' }, t0, t1, { anim: 'rise' });

  // ---------- lip sync ----------
  // syllables: [[start, end], ...] in seconds (from the ElevenLabs word timings; a placeholder rhythm before narration exists)
  let SYL = [];
  const setSyllables = s => { SYL = s; };
  const mouthAt = t => { let m = 0; for (const [a, b] of SYL) { if (b < t - 0.2) continue; if (a > t + 0.2) break;
    const c = (a + b) / 2, w = Math.max(0.11, b - a) * 0.62, x = (t - c) / w; if (Math.abs(x) < 1) m = Math.max(m, Math.cos(x * Math.PI / 2) * (0.55 + 0.4 * Math.min(1, (b - a) / 0.2))); }
    return 0.18 + 0.72 * m; };
  const blinkAt = t => ((t % 3.3) / 3.3 > 0.96 ? 1 : 0);
  // place the uncle and pose him; pose = plain object of mascot pose params (see library/animations/poses.js)
  const actor = (x, y, z, ry, pose, t) => {
    uncle.group.visible = true; uncle.group.position.set(x, y, z); uncle.group.rotation.y = ry;
    uncle.setPose({ mouth: mouthAt(t), blink: blinkAt(t), ...pose });
  };

  // ---------- shot player ----------
  const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const lerp = (a, b, k) => a + (b - a) * k, lerp3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const v3 = new THREE.Vector3();
  const project = p => { v3.set(...p).project(camera); return [(v3.x * 0.5 + 0.5) * CW, (-v3.y * 0.5 + 0.5) * CH, v3.z]; };
  function setCamera(s, t) {
    const k = ease(Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0))));
    const c0 = s.cam[0], c1 = s.cam[1] || c0;
    camera.position.set(...lerp3(c0.pos, c1.pos, k)); camera.lookAt(...lerp3(c0.target, c1.target, k));
    camera.fov = lerp(c0.fov, c1.fov ?? c0.fov, k); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
    return k;
  }
  function play(shots, dur, hideAll = () => {}) {
    window.render = (tt = 0) => {
      const t = tt + FROM;
      const s = shots.find(x => t >= x.t0 && t < x.t1) || shots.at(-1);
      uncle.group.visible = false; hideAll();
      const k = setCamera(s, t); post.grade.uniforms.expo.value = s.expo ?? 1;
      s.update?.(t - s.t0, k, t);
      const tg = s.sunTarget || [0, 0, 0], sp = s.sun || [4, 9, 7], sr = s.shadowR || 6;
      sun.position.set(tg[0] + sp[0], tg[1] + sp[1], tg[2] + sp[2]); sun.target.position.set(...tg);
      if (sun.shadow.camera.right !== sr) { Object.assign(sun.shadow.camera, { left: -sr, right: sr, top: sr, bottom: -sr }); sun.shadow.camera.updateProjectionMatrix(); }
      scene.updateMatrixWorld(true);
      const f = s.focus(t - s.t0, k), fp = project(f);
      post.dof.focus = camera.position.distanceTo(v3.set(...f)); post.dof.aper = post.dof.focus * (s.aper ?? 6);
      Object.assign(post.dof.band, { y: 1 - fp[1] / CH, w: s.bandW ?? 0.16, amp: 20 * UI, mix: 0.55, tilt: 0, pow: 1.25 }); post.dof.maxCoc = q.get('dof') === '0' ? 0 : 16 * UI;
      post.composer.render();
      for (const o of OV) {
        const on = t >= o.t0 && t < o.t1; o.el.style.display = on ? 'block' : 'none'; if (!on) continue;
        const a = Math.min(1, (t - o.t0) / 0.35, (o.t1 - t) / 0.3);
        let tr = '';
        if (o.anim === 'rise') tr = `translateY(${(1 - ease(Math.min(1, (t - o.t0) / 0.5))) * 60}px)`;
        if (o.at3) { const [x, y] = project(o.at3(t)); o.el.style.left = x + (o.dx || 0) + 'px'; o.el.style.top = y + (o.dy || 0) + 'px'; }
        o.el.style.opacity = Math.max(0, a); o.el.style.transform = `${o.base || ''} ${tr}`;
      }
    };
    window.TEXTS = t => OV.filter(o => t >= o.t0 && t < o.t1).map((o, i) => ({ id: i, text: o.el.innerText }));
    window.DUR = SLICE ?? dur;
    window.render(+(q.get('t') || 0) - FROM);
    window.READY = true;
  }
  return { sun, scene, camera, uncle, logoBL, add, sub, card, actor, play, project, setSyllables, mouthAt, CW, CH };
}
