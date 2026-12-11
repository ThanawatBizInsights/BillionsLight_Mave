// ลุงช่าง BILLIONSLIGHT — original procedural 3D mascot (three.js).
// createMascot(THREE, { logoImage }) → { group, setPose(pose), parts }
// Units: about 2.85 tall, feet on y = 0, facing +z. Pose fields are all optional (see DEFAULT_POSE).
// The BILLIONSLIGHT logo on the chest badge is the official file, drawn as-is. No CHANG mark on the uniform, ever.

export const COLORS = {
  skin: 0xf0bf98, skinRose: 0xeaa287, navy: 0x1d3470, navyDark: 0x162a5c, trousers: 0x1c2333,
  orange: 0xf8662c, blue: 0x253bae, hair: 0xa4a7ab, glasses: 0x141414, belt: 0x6e4122, pouch: 0x8a5630,
  shoe: 0x1d1d1f, sole: 0x3b3b3e, mouth: 0x6b1f22, tongue: 0xe0716c, white: 0xffffff, pupil: 0x1a1412,
};

export const DEFAULT_POSE = {
  headYaw: 0, headPitch: 0, headRoll: 0, lean: 0, twist: 0,
  blink: 0,          // 0 open … 1 closed
  squint: 0,         // happy eyes (lower lids up)
  mouth: 0.25,       // 0 closed smile … 1 wide open
  smile: 1,          // corner lift
  brow: 0,           // -1 frown … 1 raised
  look: [0, 0],      // pupil offset x, y (-1…1)
  // arms: sh = [forward(x), twist(y), outward(z)] radians, elbow bend (rad, + = forearm forward/up), wrist [x,y,z]
  armL: { sh: [0, 0, 0.18], elbow: 0.15, wrist: [0, 0, 0] },
  armR: { sh: [0, 0, 0.18], elbow: 0.15, wrist: [0, 0, 0] },
  handL: 'relaxed', handR: 'relaxed',   // relaxed | open | point | fist | thumb
  walk: null,        // phase in radians, or null for standing
};

const HANDS = {
  //            index  middle ring  pinky   thumb [x, y, z, curl]
  relaxed: { f: [0.35, 0.45, 0.55, 0.6], t: [0.2, 0, 0.5, 0.2] },
  open:    { f: [0.05, 0.05, 0.08, 0.1], t: [0.0, 0, 0.9, 0.0] },
  point:   { f: [0.0, 1.45, 1.5, 1.5],   t: [0.9, -0.2, 0.1, 0.9] },
  fist:    { f: [1.5, 1.55, 1.55, 1.55], t: [0.9, -0.2, 0.1, 0.9] },
  thumb:   { f: [1.5, 1.55, 1.55, 1.55], t: [0.0, 0, 2.2, 0.0] },
};

export function createMascot(THREE, opts = {}) {
  const C = COLORS;
  const std = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.6, metalness: 0, ...o });
  const cloth = (color, sheen = 0xffffff) => std(color, { roughness: 0.88, sheen: 0.6, sheenRoughness: 0.55, sheenColor: new THREE.Color(sheen) });
  const M = {
    skin: std(C.skin, { roughness: 0.48, clearcoat: 0.15, clearcoatRoughness: 0.5, sheen: 0.4, sheenColor: new THREE.Color(0xffd8c0) }),
    rose: std(C.skinRose, { roughness: 0.5 }),
    shirt: cloth(C.navy, 0x6f8ad0), shirtDark: cloth(C.navyDark, 0x5d77c0), trousers: cloth(C.trousers, 0x5a6378),
    orange: cloth(C.orange, 0xffc09a), hair: std(C.hair, { roughness: 0.95, sheen: 0.5, sheenColor: new THREE.Color(0xc4c7ca) }),
    glasses: std(C.glasses, { roughness: 0.25, clearcoat: 1 }), belt: std(C.belt, { roughness: 0.55, clearcoat: 0.3 }),
    pouch: std(C.pouch, { roughness: 0.65 }), metal: std(0xc9c9cf, { metalness: 0.9, roughness: 0.3 }),
    shoe: std(C.shoe, { roughness: 0.35, clearcoat: 0.6 }), sole: std(C.sole, { roughness: 0.9 }),
    mouth: std(C.mouth, { roughness: 0.7 }), tongue: std(C.tongue, { roughness: 0.6 }), white: std(C.white, { roughness: 0.3 }),
    pupil: std(C.pupil, { roughness: 0.2, clearcoat: 1 }), toolA: std(C.orange, { roughness: 0.4 }), toolB: std(0xffcc2a, { roughness: 0.4 }),
    teeth: std(0xfbf8f2, { roughness: 0.35 }),
  };
  const mesh = (geo, mat, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r);
    m.castShadow = true; m.receiveShadow = true; return m;
  };
  const sph = (r, seg = 32) => new THREE.SphereGeometry(r, seg, Math.max(12, seg * 0.75 | 0));
  const cap = (r, len, seg = 16) => new THREE.CapsuleGeometry(r, len, 6, seg);
  const grp = (p = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); return g; };

  const root = grp(), body = grp(), hips = grp([0, 0.93, 0]);
  root.add(hips); hips.add(body); body.position.y = -0.93;   // body pivots at the hips (lean, twist)

  // ---------- torso: lathe profiles (shirt above the belt, trousers below), depth squashed ----------
  const DEPTH = 0.84;
  const shirtProf = [[0.0, 0.92], [0.54, 0.92], [0.585, 1.05], [0.62, 1.24], [0.605, 1.44], [0.55, 1.6], [0.44, 1.72], [0.26, 1.8], [0.12, 1.83], [0.0, 1.84]];
  const pantProf = [[0.0, 0.6], [0.3, 0.6], [0.44, 0.7], [0.53, 0.83], [0.552, 0.96], [0.0, 0.97]];
  const lathe = (prof, mat) => { const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 64); return mesh(g, mat, [0, 0, 0], [1, 1, DEPTH]); };
  body.add(lathe(shirtProf, M.shirt), lathe(pantProf, M.trousers));
  const radiusAt = y => { for (let i = 1; i < shirtProf.length; i++) { const [r0, y0] = shirtProf[i - 1], [r1, y1] = shirtProf[i]; if (y <= y1 && y >= y0) return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0.5; };
  // a point on the chest surface and its outward normal
  const chest = (x, y, out = 0.006) => {
    const r = radiusAt(y), zz = Math.sqrt(Math.max(0.0001, 1 - (x / r) ** 2)) * r * DEPTH;
    const n = new THREE.Vector3(x / r, 0.25, zz / (r * DEPTH) / DEPTH).normalize();
    return { p: new THREE.Vector3(x, y, zz).addScaledVector(n, out), n };
  };
  const onChest = (obj, x, y, out) => { const { p, n } = chest(x, y, out); obj.position.copy(p); obj.lookAt(p.clone().add(n)); return obj; };

  // placket, buttons, collar
  for (let i = 0; i < 4; i++) body.add(onChest(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.01, 16), M.shirtDark, [0, 0, 0], [1, 1, 1]), 0, 1.66 - i * 0.18, 0.004)).children.at(-1).rotateX(Math.PI / 2);
  for (const s of [-1, 1]) {
    const col = mesh(new THREE.BoxGeometry(0.2, 0.13, 0.03), M.shirtDark);
    const c = chest(s * 0.11, 1.77, 0.02); col.position.copy(c.p); col.lookAt(c.p.clone().add(c.n)); col.rotateZ(s * -0.5); col.rotateX(-0.35); body.add(col);
  }
  // V of skin at the neck
  body.add(onChest(mesh(new THREE.CircleGeometry(0.07, 3), M.skin, [0, 0, 0], [1, 1.3, 1]), 0, 1.77, 0.0)).children.at(-1).rotateZ(Math.PI / 2 * 3 / 3 + Math.PI / 6);

  // orange pocket on the character's right chest (viewer's left)
  { const pk = grp(); onChest(pk, -0.27, 1.44, 0.004); body.add(pk);
    pk.add(mesh(new THREE.BoxGeometry(0.2, 0.2, 0.012), M.shirt, [0, -0.04, 0]));
    pk.add(mesh(new THREE.BoxGeometry(0.21, 0.065, 0.02), M.orange, [0, 0.055, 0.008]));
    pk.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 12), M.shirtDark, [0, 0.05, 0.02], [1, 1, 1], [Math.PI / 2, 0, 0]));
    // a pen clipped in the pocket
    pk.add(mesh(cap(0.012, 0.08, 8), M.toolB, [0.05, 0.08, -0.002]));
  }
  // official BILLIONSLIGHT logo badge on the character's left chest (viewer's right)
  const badge = grp(); onChest(badge, 0.27, 1.45, 0.006); body.add(badge);
  if (opts.logoImage) {
    const img = opts.logoImage, W = 1024, H = Math.round(W * 0.36), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; const rr = 46; g.beginPath(); g.roundRect(0, 0, W, H, rr); g.fill();
    const pad = 46, iw = W - pad * 2, ih = iw * img.height / img.width; g.drawImage(img, pad, (H - ih) / 2, iw, ih);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const bw = 0.3, bh = bw * H / W;
    badge.add(mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })));
    badge.add(mesh(new THREE.BoxGeometry(bw + 0.016, bh + 0.016, 0.006), M.orange, [0, 0, -0.004]));
  }

  // ---------- belt + tool pouches ----------
  const beltY = 0.945;
  body.add(mesh(new THREE.CylinderGeometry(1, 1, 0.1, 64, 1, true), M.belt, [0, beltY, 0], [0.565, 1, 0.565 * DEPTH * 1.005]));
  body.children.at(-1).material.side = THREE.DoubleSide;
  { const b = grp([0, beltY, 0.565 * DEPTH + 0.005]); body.add(b);
    b.add(mesh(new THREE.BoxGeometry(0.13, 0.1, 0.02), M.metal)); b.add(mesh(new THREE.BoxGeometry(0.09, 0.06, 0.03), M.belt)); }
  for (const s of [-1, 1]) {
    const a = s * 1.05, px = Math.sin(a) * 0.58, pz = Math.cos(a) * 0.58 * DEPTH;
    const pch = grp([px, beltY - 0.11, pz]); pch.rotation.y = a; body.add(pch);
    pch.add(mesh(new THREE.BoxGeometry(0.2, 0.22, 0.1), M.pouch));
    pch.add(mesh(new THREE.BoxGeometry(0.21, 0.07, 0.11), M.belt, [0, 0.09, 0.005]));
    pch.add(mesh(new THREE.BoxGeometry(0.04, 0.03, 0.02), M.metal, [0, 0.07, 0.065]));
    if (s > 0) { // screwdriver + pliers handles sticking out
      pch.add(mesh(cap(0.022, 0.09, 10), M.toolA, [-0.05, 0.19, -0.01], [1, 1, 1], [0, 0, 0.15]));
      pch.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 8), M.metal, [-0.055, 0.12, -0.01]));
    } else {
      pch.add(mesh(cap(0.016, 0.12, 10), M.toolB, [0.04, 0.2, -0.01], [1, 1, 1], [0, 0, -0.2]));
      pch.add(mesh(cap(0.016, 0.12, 10), M.toolB, [0.07, 0.2, -0.01], [1, 1, 1], [0, 0, -0.05]));
    }
  }

  // ---------- legs + safety shoes (walk-ready: hip and knee pivots) ----------
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = grp([s * 0.21, 0.68, 0]); body.add(hip);
    hip.add(mesh(cap(0.175, 0.22, 20), M.trousers, [0, -0.17, 0]));
    const knee = grp([0, -0.32, 0]); hip.add(knee);
    knee.add(mesh(cap(0.165, 0.16, 20), M.trousers, [0, -0.1, 0]));
    knee.add(mesh(new THREE.CylinderGeometry(0.175, 0.165, 0.05, 20), M.trousers, [0, -0.25, 0])); // hem
    const foot = grp([0, -0.3, 0.0]); knee.add(foot);
    foot.add(mesh(sph(0.15), M.shoe, [0, -0.02, 0.08], [1, 0.62, 1.45]));
    foot.add(mesh(sph(0.11), M.shoe, [0, 0.03, -0.02], [1.1, 1, 1.1]));
    foot.add(mesh(new THREE.CylinderGeometry(0.15, 0.155, 0.045, 24), M.sole, [0, -0.085, 0.08], [1, 1, 1.5]));
    foot.add(mesh(sph(0.1, 20), M.sole, [0, -0.03, 0.27], [1.25, 0.55, 0.6])); // toe cap
    legs.push({ hip, knee, foot });
  }

  // ---------- arms + hands ----------
  const arms = [];
  for (const s of [1, -1]) {   // s = 1: character's left (+x); -1: right (mirrored)
    const mirror = grp(); mirror.scale.x = s; body.add(mirror);
    const sh = grp([0.53, 1.57, 0]); mirror.add(sh);
    sh.add(mesh(sph(0.145), M.shirt, [0, 0, 0], [1, 0.9, 0.95]));
    sh.add(mesh(cap(0.145, 0.3, 18), M.shirt, [0, -0.2, 0]));
    const el = grp([0, -0.4, 0]); sh.add(el);
    el.add(mesh(cap(0.13, 0.22, 18), M.shirt, [0, -0.15, 0]));
    el.add(mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.07, 20), M.orange, [0, -0.33, 0]));   // orange cuff
    const wr = grp([0, -0.38, 0]); el.add(wr);
    const hand = grp(); hand.rotation.y = -Math.PI / 2; wr.add(hand);
    hand.add(mesh(sph(0.1), M.skin, [0, -0.07, 0], [0.95, 1, 0.62]));
    const fingers = [];
    [[0.05, 0.035], [0.018, 0.04], [-0.016, 0.038], [-0.048, 0.03]].forEach(([fx, r], i) => {
      const f1 = grp([fx, -0.145, 0]); hand.add(f1);
      f1.add(mesh(cap(r, 0.035, 12), M.skin, [0, -0.03, 0]));
      const f2 = grp([0, -0.065, 0]); f1.add(f2);
      f2.add(mesh(cap(r * 0.92, 0.025, 12), M.skin, [0, -0.025, 0]));
      fingers.push([f1, f2]);
    });
    const th = grp([0.075, -0.06, 0.03]); hand.add(th);
    th.add(mesh(cap(0.038, 0.04, 12), M.skin, [0, -0.04, 0]));
    const th2 = grp([0, -0.085, 0]); th.add(th2); th2.add(mesh(cap(0.034, 0.03, 12), M.skin, [0, -0.03, 0]));
    arms.push({ sh, el, wr, hand, fingers, th, th2 });
  }

  // ---------- head ----------
  const neck = grp([0, 1.8, 0]); body.add(neck);
  neck.add(mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.18, 24), M.skin, [0, 0.06, 0]));
  const head = grp([0, 0.5, 0]); neck.add(head);   // head centre ~ y 2.3
  const R = 0.52;
  head.add(mesh(sph(R, 48), M.skin, [0, 0, 0], [1, 1, 0.96]));
  head.add(mesh(sph(0.36, 32), M.skin, [0, -0.24, 0.1], [1.15, 0.8, 1]));          // chubby jaw
  const dir = (yawDeg, pitchDeg) => { const y = yawDeg * Math.PI / 180, p = pitchDeg * Math.PI / 180; return new THREE.Vector3(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p) * 0.96); };
  const onHead = (obj, yaw, pitch, out = 0) => { const d = dir(yaw, pitch); const p = d.clone().multiplyScalar(R).addScaledVector(d.clone().normalize(), out); obj.position.copy(p); obj.lookAt(p.clone().add(d)); head.add(obj); return obj; };

  for (const s of [-1, 1]) {
    onHead(mesh(sph(0.15), M.skin, [0, 0, 0], [1, 0.85, 0.7]), s * 30, -26, -0.08);        // cheeks
    // ears
    const ear = onHead(grp(), s * 88, -4, -0.02); ear.add(mesh(sph(0.1), M.skin, [0, 0, 0], [0.55, 1.05, 0.6])); ear.add(mesh(sph(0.05), M.rose, [0, 0, 0.03], [0.5, 1, 0.4]));
  }
  // white hair tufts: sides and back only (bald on top)
  const tuft = [];
  for (let i = 0; i < 26; i++) {
    const side = i < 13 ? 1 : -1, k = i % 13;
    const yaw = side * (68 + k * 8.5), pitch = 6 - (k % 3) * 9 + (k > 9 ? -6 : 0);
    const t = onHead(mesh(sph(0.088, 16), M.hair, [0, 0, 0], [1.1, 0.95, 0.55]), yaw, pitch, -0.025); tuft.push(t);
  }
  // eyes (behind the glasses)
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = onHead(grp(), s * 19, 7, -0.01);
    const lid = grp(); e.add(lid);
    lid.add(mesh(sph(0.07, 24), M.white, [0, 0, 0], [0.9, 1.08, 0.45]));
    const pup = grp([0, 0, 0.03]); lid.add(pup);
    pup.add(mesh(sph(0.045, 20), M.pupil, [0, 0, 0], [1, 1.15, 0.5]));
    pup.add(mesh(sph(0.013, 10), M.white, [0.014, 0.02, 0.02]));
    // upper lid (skin) for blink / squint
    const up = mesh(sph(0.078, 24, ), M.skin, [0, 0.13, 0.005], [1, 1, 0.55]); e.add(up);
    const lo = mesh(sph(0.078, 24), M.skin, [0, -0.13, 0.0], [1, 1, 0.5]); e.add(lo);
    eyes.push({ e, lid, pup, up, lo });
  }
  // round black glasses
  const glasses = grp(); head.add(glasses);
  const ringPos = [];
  for (const s of [-1, 1]) {
    const d = dir(s * 19, 6), p = d.clone().multiplyScalar(R + 0.085);
    const ring = mesh(new THREE.TorusGeometry(0.118, 0.017, 12, 48), M.glasses); ring.position.copy(p); ring.lookAt(p.clone().add(new THREE.Vector3(s * 0.12, 0.05, 1))); glasses.add(ring); ringPos.push(p);
    const lens = mesh(new THREE.CircleGeometry(0.115, 40), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0, transparent: true, opacity: 0.12, roughness: 0, clearcoat: 1 })); lens.position.copy(p); lens.quaternion.copy(ring.quaternion); lens.castShadow = false; glasses.add(lens);
    // temple arm back to the ear
    const a = p.clone().add(new THREE.Vector3(s * 0.115, 0.01, -0.02)), b = dir(s * 86, 2).multiplyScalar(R + 0.01);
    const len = a.distanceTo(b), arm = mesh(new THREE.BoxGeometry(0.018, 0.022, len), M.glasses);
    arm.position.copy(a.clone().add(b).multiplyScalar(0.5)); arm.lookAt(b); glasses.add(arm);
  }
  { const br = mesh(new THREE.TorusGeometry(0.05, 0.013, 8, 16, Math.PI), M.glasses); br.position.set(0, ringPos[0].y + 0.005, ringPos[0].z + 0.012); glasses.add(br); }
  // nose
  onHead(mesh(sph(0.09), M.skin, [0, 0, 0], [1.05, 0.95, 0.9]), 0, -6, 0.05);
  onHead(mesh(sph(0.05), M.rose, [0, 0, 0], [1, 0.8, 0.6]), 0, -4, 0.11).material = M.skin;
  // thick white eyebrows
  const brows = [];
  for (const s of [-1, 1]) {
    const bg = grp(); head.add(bg); const parts = [];
    for (let i = 0; i < 5; i++) { const yaw = s * (8 + i * 6.5), pitch = 26 + Math.sin(i / 4 * Math.PI) * 4 - i * 0.6;
      const m = onHead(mesh(sph(0.05, 14), M.hair, [0, 0, 0], [1.25, 0.85, 0.7]), yaw, pitch, 0.06); head.remove(m); bg.add(m); parts.push(m); }
    brows.push(bg);
  }
  // mouth (shape that opens) sits under the moustache
  const mouthG = grp(); mouthG.position.set(0, -0.335, 0.452); mouthG.lookAt(0, -0.335 - 0.4, 0.452 + 1); head.add(mouthG);
  const mouthMesh = mesh(new THREE.BufferGeometry(), M.mouth); mouthG.add(mouthMesh);
  const tongue = mesh(sph(0.05, 16), M.tongue, [0, -0.03, -0.012], [1.2, 0.6, 0.3]); mouthG.add(tongue);
  const teeth = mesh(new THREE.BoxGeometry(0.12, 0.022, 0.01), M.teeth, [0, 0.004, 0.002]); mouthG.add(teeth);
  function buildMouth(open, smile) {
    const w = 0.12, sh = new THREE.Shape(), top = 0.012 + smile * 0.01, depth = 0.025 + open * 0.085;
    sh.moveTo(-w, top + smile * 0.025);
    sh.bezierCurveTo(-w * 0.4, top, w * 0.4, top, w, top + smile * 0.025);
    sh.bezierCurveTo(w * 0.75, -depth * 1.1, -w * 0.75, -depth * 1.1, -w, top + smile * 0.025);
    mouthMesh.geometry.dispose(); mouthMesh.geometry = new THREE.ShapeGeometry(sh, 24);
    tongue.visible = open > 0.25; tongue.position.y = -depth * 0.55; teeth.visible = open > 0.15; teeth.position.y = top - 0.008; teeth.scale.x = 0.85;
  }
  // short, light-grey moustache
  const stache = grp(); head.add(stache);
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
    const m = onHead(mesh(sph(0.066 - i * 0.008, 18), M.hair, [0, 0, 0], [1.25, 0.8, 0.72]), s * (5 + i * 8), -19.5 - i * 2, 0.07 - i * 0.01);
    m.rotateZ(s * -0.18 * i); head.remove(m); stache.add(m);
  }

  // ---------- pose ----------
  const P = {};
  function setPose(pose = {}) {
    Object.assign(P, DEFAULT_POSE, pose);
    hips.rotation.set(P.lean, P.twist, 0);
    neck.rotation.set(P.headPitch * 0.3, P.headYaw * 0.3, P.headRoll * 0.3);
    head.rotation.set(P.headPitch * 0.7, P.headYaw * 0.7, P.headRoll * 0.7);
    // eyes
    for (const { lid, pup, up, lo } of eyes) {
      const open = 1 - P.blink;
      up.position.y = 0.045 + 0.085 * open; lo.position.y = -0.12 + 0.065 * P.squint;
      lid.scale.y = Math.max(0.08, open);
      pup.position.x = P.look[0] * 0.022; pup.position.y = P.look[1] * 0.02;
    }
    brows.forEach((b, i) => { b.position.y = P.brow * 0.03; b.rotation.z = (i ? 1 : -1) * P.brow * -0.05; });
    buildMouth(P.mouth, P.smile);
    stache.position.y = P.mouth * 0.006;
    // arms
    [P.armL, P.armR].forEach((a, i) => {
      const A = arms[i];
      A.sh.rotation.set(-a.sh[0], a.sh[1], a.sh[2], 'ZXY');
      A.el.rotation.set(-a.elbow, 0, 0);
      const w = a.wrist || [0, 0, 0]; A.wr.rotation.set(w[0], w[1], w[2]);
      const hp = HANDS[i ? P.handR : P.handL] || HANDS.relaxed;
      A.fingers.forEach(([f1, f2], k) => { f1.rotation.x = -hp.f[k] * 0.9; f2.rotation.x = -hp.f[k] * 0.8; });
      const [tx, ty, tz, tc] = hp.t; A.th.rotation.set(-tx, ty, tz); A.th2.rotation.x = -tc;
    });
    // walk cycle
    if (P.walk != null) {
      const ph = P.walk;
      legs.forEach((L, i) => { const p = ph + i * Math.PI; L.hip.rotation.x = Math.sin(p) * 0.45; L.knee.rotation.x = Math.max(0, -Math.cos(p)) * 0.6; L.foot.rotation.x = -Math.sin(p) * 0.2; });
      root.position.y = Math.abs(Math.sin(ph)) * 0.04; hips.rotation.z = Math.sin(ph) * 0.03;
    } else { legs.forEach(L => { L.hip.rotation.x = 0; L.knee.rotation.x = 0; L.foot.rotation.x = 0; }); root.position.y = 0; }
  }
  setPose();
  return { group: root, setPose, parts: { head, badge, body, arms, legs } };
}
