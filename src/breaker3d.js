// CHANG RCBO (BRO-16 / BRO-20 / BRO-32) rebuilt as a real 3D object, every part separate and animatable.
// Units are millimetres inside, scaled to the world by `scale`. Origin: bottom centre; the label face is at z ≈ 0, the housing goes back to z = -64; front = +z.
// Geometry and every printed text/position were measured from the straightened product photographs (src/assets/products/front_BRO-*.png, 8 px/mm),
// cross-checked with the supplied SVG traces (CHANG_Vector_Set.zip) for outline and proportions. Nothing on the label is invented: same texts, same places.
// The CHANG logo is the official artwork (references/logo_chang_official.jpg), unchanged, laid out as on the product (elephant left of the wordmark).
//
// makeRCBO(THREE, { model, scale, logo }) → Group with
//   .userData = { model, heightW, widthW, depthW, meta, scale, frontZ, parts }
//   parts: housing, label, lever (pivot group), test (button mesh), screws[], window
//   setLever(k)  k = 1 ON … 0 OFF (lever rotates on its own pivot)
//   setTest(k)   k = 0 out … 1 pressed (button moves into the housing)

const W = 58, H = 106, D = 64;                // overall outline (mm)
const LAB = { x0: 6, y0: 26, x1: 52, y1: 80 };    // label plate, photo coordinates (mm from top-left)
const PX = 40;                                   // label texture resolution: 40 px per mm → 1840 × 2160 px

// photo coordinates (x from left, y from top, mm) → local (x from centre, y from bottom)
const lx = x => x - W / 2, ly = y => H - y;

export const RCBO_SPECS = {   // read from the product photographs
  'BRO-16': { amps: 16, curve: 'C16' }, 'BRO-20': { amps: 20, curve: 'C20' }, 'BRO-32': { amps: 32, curve: 'C32' },
};

let MAT = null;
function materials(THREE) {
  if (MAT) return MAT;
  const P = (o) => new THREE.MeshPhysicalMaterial(o);
  MAT = {
    housing: P({ color: 0x151517, roughness: 0.34, clearcoat: 0.45, clearcoatRoughness: 0.32, sheen: 0.2, sheenColor: 0x444a55 }),
    terminal: P({ color: 0x131315, roughness: 0.46, clearcoat: 0.25, clearcoatRoughness: 0.5 }),
    lever: P({ color: 0x1f1e1d, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
    rim: P({ color: 0x0e0e0f, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    cavity: new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.9, side: THREE.DoubleSide }),
    hole: new THREE.MeshStandardMaterial({ color: 0x070708, roughness: 0.85, side: THREE.BackSide }),
    test: P({ color: 0xc9c9c4, roughness: 0.55, clearcoat: 0.2 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xd8d5cf, metalness: 1, roughness: 0.26 }),
    metalDark: new THREE.MeshStandardMaterial({ color: 0x9c988f, metalness: 1, roughness: 0.35 }),
    slot: new THREE.MeshStandardMaterial({ color: 0x2a2826, metalness: 0.6, roughness: 0.5 }),
  };
  return MAT;
}

function rrectShape(THREE, x0, y0, x1, y1, r) {
  const s = new THREE.Shape();
  s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r);
  s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return s;
}
const rrectPath = (THREE, ...a) => { const s = rrectShape(THREE, ...a); const p = new THREE.Path(); p.curves = s.curves; return p; };
function circlePath(THREE, cx, cy, r, hole = true) { const p = hole ? new THREE.Path() : new THREE.Shape(); p.absarc(cx, cy, r, 0, Math.PI * 2, true); return p; }

// a rounded block extruded along z from z0 to z1 (bevelled front edge), local x/y given in photo mm
function block(THREE, mat, x0, y0, x1, y1, z0, z1, r = 2, bevel = 0.9, holes = []) {
  const s = rrectShape(THREE, lx(x0), ly(y1), lx(x1), ly(y0), r);
  holes.forEach(h => s.holes.push(h));
  const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0 - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 4, curveSegments: 18 });
  g.translate(0, 0, z0 + bevel);
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}

// ---------- label artwork (vector drawing → high-resolution texture) ----------
function drawLabel(THREE, model, logo) {
  const spec = RCBO_SPECS[model];
  const w = (LAB.x1 - LAB.x0) * PX, h = (LAB.y1 - LAB.y0) * PX;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
  // crop px of the 2× label crop (lab20.png) → label px. (crop x → photo mm: (40 + cx/2)/8)
  const X = cx => ((40 + cx / 2) / 8 - LAB.x0) * PX, Y = cy => ((200 + cy / 2) / 8 - LAB.y0) * PX, S = v => v / 16 * PX;
  const ink = '#1b1c1e';
  g.fillStyle = '#eef0ee'; g.fillRect(0, 0, w, h);
  // faint print texture so it reads as a printed plate, not a flat fill
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(200,205,210,.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const txt = (s, x, y, size, { weight = 500, align = 'left', color = ink, font = 'Arimo', spacing = 0 } = {}) => {
    g.font = `${weight} ${S(size)}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic';
    if (spacing) g.letterSpacing = `${S(spacing)}px`; else g.letterSpacing = '0px';
    g.fillText(s, X(x), Y(y));
  };
  const rbox = (x0, y0, x1, y1, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(X(x0), Y(y0), X(x1) - X(x0), Y(y1) - Y(y0), S(r)); g.fill(); };
  // corner texts
  txt('L IN', 30, 66, 44); txt('N IN', 740, 82, 44, { align: 'right' });
  txt('L OUT', 32, 862, 46); txt('TEST', 388, 864, 46, { align: 'center' }); txt('N OUT', 738, 864, 46, { align: 'right' });
  // logo: official artwork, elephant left of the wordmark, as printed on the product
  if (logo) {
    const lw = logo.width, lh = logo.height;           // 500 × 500: elephant ≈ y 40–310, wordmark ≈ y 365–435
    const eh = 76, ew = eh * (410 - 8) / (310 - 38);   // elephant box on the label, crop px
    g.drawImage(logo, 8 / 500 * lw, 38 / 500 * lh, 402 / 500 * lw, 272 / 500 * lh, X(226), Y(32), S(ew), S(eh));
    const wh = 44, ww = wh * (480 - 18) / (437 - 362);
    g.drawImage(logo, 18 / 500 * lw, 362 / 500 * lh, 462 / 500 * lw, 75 / 500 * lh, X(338), Y(62), S(ww), S(wh));
  }
  // model box
  rbox(35, 160, 235, 228, 8, '#2b2b2c'); txt(model, 135, 214, 54, { align: 'center', color: '#f2f2f0', weight: 500 });
  // ratings column (same on all three models except In)
  const rows = [['In', `${spec.amps}A`], ['IΔn', '30mA'], ['IΔm', '500A'], ['Icn', '2.5kA']];
  rows.forEach(([a, b], i) => { const y = 306 + i * 48.5; txt(a, 38, y, 43); txt(b, 120, y, 43); });
  txt('230V~ 50Hz', 36, 502, 44);
  // right column: ON/OFF arrow, curve, RCBO, poles, AC symbol, IP
  txt('ON', 566, 222, 40, { align: 'center' }); txt(spec.curve, 665, 223, 50, { align: 'center', weight: 700 });
  g.strokeStyle = ink; g.lineWidth = S(4); g.beginPath(); g.moveTo(X(568), Y(258)); g.lineTo(X(568), Y(378)); g.stroke();
  g.fillStyle = ink; for (const [y, d] of [[238, 1], [398, -1]]) { g.beginPath(); g.moveTo(X(568), Y(y)); g.lineTo(X(556), Y(y + d * 28)); g.lineTo(X(580), Y(y + d * 28)); g.closePath(); g.fill(); }
  rbox(593, 250, 738, 306, 8, '#2b2b2c'); txt('RCBO', 665, 297, 50, { align: 'center', color: '#f2f2f0', weight: 500 });
  txt('2P2E', 665, 368, 44, { align: 'center' }); txt('OFF', 568, 444, 40, { align: 'center' });
  g.lineWidth = S(3.5); g.strokeRect(X(627), Y(383), X(708) - X(627), Y(432) - Y(383));
  g.lineWidth = S(4.5); g.beginPath(); g.moveTo(X(640), Y(412)); g.bezierCurveTo(X(652), Y(392), X(664), Y(394), X(668), Y(408)); g.bezierCurveTo(X(672), Y(422), X(684), Y(424), X(696), Y(404)); g.stroke();
  txt('IP20', 668, 482, 44, { align: 'center', weight: 700 });
  // TIS (มอก.) mark as printed, standard number, maker
  g.lineWidth = S(5); g.beginPath(); g.arc(X(150), Y(665), S(46), 0, Math.PI * 2); g.stroke();
  g.lineWidth = S(4.5); g.beginPath(); g.moveTo(X(150), Y(631)); g.lineTo(X(184), Y(665)); g.lineTo(X(150), Y(699)); g.lineTo(X(116), Y(665)); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(X(150), Y(622)); g.lineTo(X(150), Y(708)); g.moveTo(X(107), Y(665)); g.lineTo(X(193), Y(665)); g.stroke();
  g.lineWidth = S(3); g.beginPath(); g.moveTo(X(133), Y(648)); g.lineTo(X(167), Y(682)); g.moveTo(X(167), Y(648)); g.lineTo(X(133), Y(682)); g.stroke();
  txt('มอก.909-2548', 148, 752, 40, { align: 'center', font: '"Noto Sans Thai"', weight: 600 });
  txt('C.H.S', 152, 792, 42, { align: 'center', weight: 700, spacing: 2 });
  // wiring diagram (as printed, line art)
  g.lineWidth = S(3); g.strokeStyle = ink;
  const L = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke(); };
  txt('L IN', 585, 624, 20, { align: 'center' }); txt('N IN', 690, 624, 20, { align: 'center' });
  L([[548, 628], [585, 628], [585, 640]]); L([[690, 628], [690, 640]]);
  L([[585, 640], [600, 668]]); L([[650, 640], [665, 668]]);          // switch contacts
  L([[690, 640], [690, 660]]);
  g.setLineDash([S(6), S(6)]); L([[548, 655], [700, 655]]); g.setLineDash([]);
  for (const x of [605, 655]) { L([[x - 10, 622], [x + 10, 622]]); L([[x - 7, 630], [x + 7, 630]]); L([[x, 612], [x, 640]]); }
  g.strokeRect(X(680), Y(652), S(22), S(22)); L([[702, 663], [716, 663]]);
  txt('T', 522, 682, 30, { align: 'center' }); g.strokeRect(X(515), Y(690), S(16), S(26)); L([[548, 628], [548, 690], [531, 690]]);
  L([[600, 668], [600, 700]]); L([[690, 674], [690, 708]]);
  g.beginPath(); g.ellipse(X(640), Y(740), S(42), S(19), 0, 0, Math.PI * 2); g.stroke();
  g.strokeRect(X(530), Y(718), S(18), S(42)); g.strokeRect(X(683), Y(712), S(18), S(46));
  L([[539, 718], [539, 706], [600, 706], [600, 700]]); L([[539, 760], [539, 778], [720, 778], [720, 740], [701, 740]]);
  L([[600, 700], [600, 790]]); L([[690, 758], [690, 790]]);
  txt('L OUT', 582, 806, 20, { align: 'center' }); txt('N OUT', 692, 806, 20, { align: 'center' });
  // the lever window and TEST frame are real 3D cut-outs: paint their surroundings dark so the edges read like the product
  rbox(258, 118, 505, 500, 10, '#151515'); rbox(285, 655, 480, 812, 10, '#151515');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
  return tex;
}

function textPlane(THREE, text, wmm, hmm, { size = 0.8, color = '#ffffff', weight = 700, bg = null, font = 'Arimo', spacing = 0 } = {}) {
  const k = 60, cv = document.createElement('canvas'); cv.width = Math.round(wmm * k); cv.height = Math.round(hmm * k); const g = cv.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height); }
  g.font = `${weight} ${hmm * k * size}px ${font}`; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = `${spacing * k}px`;
  g.fillText(text, cv.width / 2, cv.height * 0.54);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  return new THREE.Mesh(new THREE.PlaneGeometry(wmm, hmm), new THREE.MeshStandardMaterial({ map: t, transparent: !bg, roughness: 0.5 }));
}

function screw(THREE, M) {
  const g = new THREE.Group();
  const washer = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.6, 40), M.metalDark); washer.rotation.x = Math.PI / 2; g.add(washer);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.7, 1.4, 40), M.metal); head.rotation.x = Math.PI / 2; head.position.z = 1.0; g.add(head);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4.6, 40, 12, 0, Math.PI * 2, 0, 0.42), M.metal); dome.rotation.x = Math.PI / 2; dome.position.z = -0.2; dome.scale.set(1, 0.9, 1); g.add(dome);
  for (const r of [0, Math.PI / 2]) { const s = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.1, 0.9), M.slot); s.rotation.z = r + 0.6; s.position.z = 2.0; g.add(s); }
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}

export function makeRCBO(THREE, { model = 'BRO-20', scale = 0.021, logo = null } = {}) {
  const M = materials(THREE);
  const prod = new THREE.Group(), body = new THREE.Group(); body.scale.setScalar(scale); prod.add(body);
  const parts = { screws: [] };

  // ---- housing: main body + two terminal blocks (front plates with real round openings) ----
  const housing = new THREE.Group(); body.add(housing); parts.housing = housing;
  housing.add(block(THREE, M.housing, 3.5, 19, 54.5, 87, -D, 0, 2.2, 1.2));
  // "LINE" / "LOAD" moulded into the dark bands above and below the label
  const emb = (t, y) => { const p = textPlane(THREE, t, 22, 4.2, { color: '#3b3b3d', weight: 700, spacing: 0.9, size: 0.86 }); p.position.set(0, ly(y), 0.02); housing.add(p); };
  emb('LINE', 23.2); emb('LOAD', 83.4);
  const terminal = (yTop, yBot, holes, top) => {
    const back = block(THREE, M.terminal, 8, yTop, 51, yBot, -D + 2, -5, 2.4, 0.8); housing.add(back);
    const hp = holes.map(([x, y, r, sq]) => sq ? rrectPath(THREE, lx(x - r), ly(y + r), lx(x + r), ly(y - r), 0.8) : circlePath(THREE, lx(x), ly(y), r));
    const plate = block(THREE, M.terminal, 8, yTop, 51, yBot, -5.8, -3.2, 2.4, 0.7, hp); housing.add(plate);
    for (const [x, y, r, sq] of holes) {   // the openings go deep into the block
      const geo = sq ? new THREE.BoxGeometry(r * 2, r * 2, 9) : new THREE.CylinderGeometry(r, r, 9, 40, 1, true);
      const m = new THREE.Mesh(geo, M.hole); if (!sq) m.rotation.x = Math.PI / 2; m.position.set(lx(x), ly(y), -9.5); housing.add(m);
      const bottom = new THREE.Mesh(new THREE.CircleGeometry(r * 1.2, 24), M.cavity); bottom.position.set(lx(x), ly(y), -13.8); housing.add(bottom);
      if (!sq) { const s = screw(THREE, M); s.position.set(lx(x), ly(y), -8.6); s.rotation.z = (x * 7 + y) % 3; housing.add(s); parts.screws.push(s); }
    }
    // the round silver rivet between the screws
    const rv = new THREE.Mesh(new THREE.SphereGeometry(2.3, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.metal); rv.rotation.x = Math.PI / 2;
    rv.position.set(lx(29.1), ly(top ? 16.3 : 88.3), -3.3); rv.scale.set(1, 0.55, 1); rv.castShadow = true; housing.add(rv);
  };
  terminal(1.5, 20.5, [[15.6, 11.6, 6.1], [42.9, 11.6, 6.1], [29, 8.6, 2.4, true]], true);
  terminal(86, 104.5, [[15.6, 94.6, 6.1], [43.1, 94.2, 6.1], [29, 96.8, 2.4, true]], false);

  // ---- label plate with the lever window cut through it ----
  const win = { x0: 21.1, y0: 32.4, x1: 36.6, y1: 56.3 }, tfr = { x0: 22.8, y0: 65.9, x1: 35.0, y1: 75.6 };
  const labTex = drawLabel(THREE, model, logo);
  const ls = rrectShape(THREE, lx(LAB.x0), ly(LAB.y1), lx(LAB.x1), ly(LAB.y0), 1.2);
  ls.holes.push(rrectPath(THREE, lx(win.x0 + 1.2), ly(win.y1 - 1.2), lx(win.x1 - 1.2), ly(win.y0 + 1.2), 0.8));
  const lg = new THREE.ShapeGeometry(ls, 12);
  { const p = lg.attributes.position, uv = lg.attributes.uv;    // map uv to the label rectangle
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - lx(LAB.x0)) / (LAB.x1 - LAB.x0), (p.getY(i) - ly(LAB.y1)) / (LAB.y1 - LAB.y0)); }
  const label = new THREE.Mesh(lg, new THREE.MeshPhysicalMaterial({ map: labTex, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 }));
  label.position.z = 0.35; label.receiveShadow = true; body.add(label); parts.label = label;
  // a thin plate edge under the label so it has thickness
  const edge = block(THREE, new THREE.MeshStandardMaterial({ color: 0xd9dbd8, roughness: 0.6 }), LAB.x0, LAB.y0, LAB.x1, LAB.y1, -0.4, 0.33, 1.2, 0.12,
    [rrectPath(THREE, lx(win.x0 + 1.2), ly(win.y1 - 1.2), lx(win.x1 - 1.2), ly(win.y0 + 1.2), 0.8)]);
  edge.castShadow = false; body.add(edge);
  // raised black frames around the window and the TEST button
  const frame = (r, z1, holeInset) => block(THREE, M.rim, r.x0, r.y0, r.x1, r.y1, 0.2, z1, 1.6, 0.5,
    [rrectPath(THREE, lx(r.x0 + holeInset), ly(r.y1 - holeInset), lx(r.x1 - holeInset), ly(r.y0 + holeInset), 0.8)]);
  body.add(frame(win, 2.2, 1.2)); body.add(frame(tfr, 2.0, 1.25));
  // window cavity (the lever swings into it)
  const cav = new THREE.Mesh(new THREE.BoxGeometry(win.x1 - win.x0 - 2.4, win.y1 - win.y0 - 2.4, 12), M.cavity);
  cav.position.set(lx((win.x0 + win.x1) / 2), ly((win.y0 + win.y1) / 2), -6); body.add(cav);
  const cavB = new THREE.Mesh(new THREE.BoxGeometry(tfr.x1 - tfr.x0 - 2.5, tfr.y1 - tfr.y0 - 2.5, 0.3), M.cavity); cavB.position.set(lx((tfr.x0 + tfr.x1) / 2), ly((tfr.y0 + tfr.y1) / 2), 0.6); body.add(cavB);
  parts.window = cav;

  // ---- lever: its own pivot inside the window ----
  const pivotY = 49, lever = new THREE.Group(); lever.position.set(lx(29), ly(pivotY), -1.5); body.add(lever); parts.lever = lever;
  const lb = (x0, y0, x1, y1, z0, z1, r = 1) => { const m = block(THREE, M.lever, x0, y0, x1, y1, z0, z1, r, 0.6); m.position.x -= lx(29); m.position.y -= ly(pivotY); lever.add(m); return m; };
  lb(23.4, 35.3, 34.4, 45.4, -3, 4.6, 1.4);         // head (prints "OFF")
  lb(24.1, 44.6, 33.7, 60.4, -3, 3.6, 0.9);         // neck
  lb(23.7, 59.8, 34.1, 65.6, -3, 4.4, 1.0);         // grip band at the bottom
  lb(24.1, 44.9, 33.7, 45.6, 3.4, 4.0, 0.2);        // moulded ridge under the head
  const off = textPlane(THREE, 'OFF', 10, 4.6, { color: '#f4f4f2', weight: 700, size: 0.98 });
  off.position.set(0, ly(39.9) - ly(pivotY), 4.62); lever.add(off);

  // ---- TEST button: moves on its own ----
  const test = block(THREE, M.test, 24.6, 67.6, 33.2, 74.2, -1.0, 2.6, 1.0, 0.5); body.add(test); parts.test = test;

  prod.userData = { model, heightW: H * scale, widthW: W * scale, depthW: D * scale, meta: { mm_w: W, mm_h: H }, scale, frontZ: 0.6, parts, three: true };
  prod.setLever = k => { lever.rotation.x = -0.62 * k; };          // 1 ON: the grip swings up and out, the head turns into the window
  prod.setTest = k => { test.position.z = -1.7 * k; };
  prod.setLever(0); prod.setTest(0);
  return prod;
}

// ---------------------------------------------------------------------------------------------------------------
// CHANG BCH-115 Safety Breaker 15A (the ordinary breaker of the story): black housing, white label, RED CHANG logo,
// black lever, NO TEST button. Measured from src/assets/products/front_BCH-115.png (8 px/mm), cross-checked with
// CHANG_Safety_Breaker_15A.svg. Printed texts are only those readable on the product; the part hidden behind the
// lever on the photo ("2P … 220V") is left hidden, nothing is filled in.
const BW = 58, BH = 103.5, BD = 58;
const BLAB = { x0: 6, y0: 25.5, x1: 52, y1: 77.5 };
const bx = x => x - BW / 2, by = y => BH - y;

function recolorLogo(img, sx, sy, sw, sh, color) {   // official artwork, same shape, printed in the product's colour
  const k = 2, cv = document.createElement('canvas'); cv.width = sw * k; cv.height = sh * k; const g = cv.getContext('2d');
  g.drawImage(img, sx / 500 * img.width, sy / 500 * img.height, sw / 500 * img.width, sh / 500 * img.height, 0, 0, cv.width, cv.height);
  const d = g.getImageData(0, 0, cv.width, cv.height), p = d.data, [r, gg, b] = color;
  for (let i = 0; i < p.length; i += 4) { const ink = Math.min(1, Math.max(0, (255 - (p[i] + p[i + 1]) / 2) / 170)); p[i] = r; p[i + 1] = gg; p[i + 2] = b; p[i + 3] = ink * 255; }
  g.putImageData(d, 0, 0); return cv;
}

function drawBCHLabel(THREE, logo) {
  const w = (BLAB.x1 - BLAB.x0) * PX, h = (BLAB.y1 - BLAB.y0) * PX;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
  const X = cx => ((40 + cx / 2) / 8 - BLAB.x0) * PX, Y = cy => ((200 + cy / 2) / 8 - BLAB.y0) * PX, S = v => v / 16 * PX;
  const red = '#d8323a', grey = '#55575a';
  g.fillStyle = '#eeefed'; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(200,205,210,.22)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const txt = (s, x, y, size, { weight = 700, align = 'left', color = grey, font = 'Arimo' } = {}) => {
    g.font = `${weight} ${S(size)}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic'; g.letterSpacing = '0px'; g.fillText(s, X(x), Y(y)); };
  // logo: red square with the official elephant in white, the official wordmark in red (as printed on this product)
  g.fillStyle = red; g.fillRect(X(45), Y(45), X(225) - X(45), Y(182) - Y(45));
  if (logo) {
    const el = recolorLogo(logo, 8, 38, 402, 272, [255, 255, 255]);
    const eh = 112, ew = eh * 402 / 272; g.drawImage(el, X(135) - S(ew) / 2, Y(58), S(ew), S(eh));
    const wm = recolorLogo(logo, 18, 362, 462, 75, [216, 50, 58]);
    g.drawImage(wm, X(250), Y(52), X(700) - X(250), Y(128) - Y(52));
  }
  // model box (red outline)
  g.strokeStyle = red; g.lineWidth = S(5); g.beginPath(); g.roundRect(X(47), Y(199), X(226) - X(47), Y(251) - Y(199), S(5)); g.stroke();
  txt('BCH-115', 137, 239, 33, { align: 'center' });
  txt('Safety', 138, 432, 44, { align: 'center' }); txt('Breaker', 138, 565, 44, { align: 'center' });
  // 15A box
  g.fillStyle = red; g.fillRect(X(563), Y(355), X(692) - X(563), Y(478) - Y(355));
  txt('15', 612, 446, 78, { align: 'center', color: '#fff' }); txt('A', 666, 446, 44, { align: 'center', color: '#fff' });
  // AC symbol box
  g.strokeStyle = grey; g.lineWidth = S(3.5); g.strokeRect(X(590), Y(600), X(676) - X(590), Y(650) - Y(600));
  g.lineWidth = S(4); g.beginPath(); g.moveTo(X(604), Y(630)); g.bezierCurveTo(X(616), Y(610), X(628), Y(612), X(633), Y(625)); g.bezierCurveTo(X(638), Y(638), X(650), Y(640), X(662), Y(620)); g.stroke();
  // bottom lines: "2P" (left of the lever) and "220V" (right); the middle is behind the lever on the product
  txt('2P', 218, 752, 40); txt('220V', 455, 752, 40);
  txt('IC  1.5  KA  50/60  Hz', 390, 812, 40, { align: 'center' });
  // dark under the window frame
  g.fillStyle = '#151515'; g.beginPath(); g.roundRect(X(247), Y(170), X(500) - X(247), Y(665) - Y(170), S(8)); g.fill();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16; return tex;
}

export function makeBCH(THREE, { scale = 0.021, logo = null } = {}) {
  const M = materials(THREE);
  const copper = M.copper || (M.copper = new THREE.MeshStandardMaterial({ color: 0x8a5a3a, metalness: 0.7, roughness: 0.45 }));
  const prod = new THREE.Group(), body = new THREE.Group(); body.scale.setScalar(scale); prod.add(body);
  const parts = { screws: [] };
  // a block in this product's photo coordinates
  const blk = (mat, x0, y0, x1, y1, z0, z1, r = 2, bevel = 0.9, holes = []) => {
    const s = rrectShape(THREE, bx(x0), by(y1), bx(x1), by(y0), r); holes.forEach(h => s.holes.push(h));
    const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0 - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 4, curveSegments: 18 });
    g.translate(0, 0, z0 + bevel); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
  const housing = new THREE.Group(); body.add(housing); parts.housing = housing;
  housing.add(blk(M.housing, 4, 19, 54, 85, -BD, 0, 2.2, 1.2));
  // moulded markings in the dark bands: "L  [elephant] CHANG  N" above, "L … N" below
  const emb = (t, x, y, wmm, hmm) => { const p = textPlane(THREE, t, wmm, hmm, { color: '#3a3a3c', weight: 700, size: 0.86 }); p.position.set(bx(x), by(y), 0.02); housing.add(p); };
  emb('L', 12, 22.4, 4, 4.2); emb('N', 46, 22.4, 4, 4.2); emb('CHANG', 31.5, 22.6, 17, 3.6); emb('L', 12, 80.8, 4, 4.2); emb('N', 46, 80.8, 4, 4.2);
  if (logo) { const el = recolorLogo(logo, 8, 38, 402, 272, [58, 58, 60]); const t = new THREE.CanvasTexture(el); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.8), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5 })); m.position.set(bx(20.5), by(22.4), 0.03); housing.add(m); }
  // terminals: two screw clamps with copper inside, a small round opening between them
  const terminal = (y0, y1, screws, mid) => {
    housing.add(blk(M.terminal, 9, y0, 51, y1, -BD + 2, -5, 2.4, 0.8));
    const hp = [...screws.map(([x, y]) => circlePath(THREE, bx(x), by(y), 5.2)), circlePath(THREE, bx(mid[0]), by(mid[1]), 2.5)];
    housing.add(blk(M.terminal, 9, y0, 51, y1, -5.8, -3.2, 2.4, 0.7, hp));
    // the clamp walls (two raised compartments with a divider), as on the product
    for (const [x0, x1] of [[9.6, 24.2], [33.8, 50.4]]) {
      const wall = blk(M.rim, x0, y0 + 0.6, x1, y1 - 0.6, -3.4, -2.2, 1.6, 0.35, [rrectPath(THREE, bx(x0 + 1.1), by(y1 - 1.7), bx(x1 - 1.1), by(y0 + 1.7), 1.2)]); housing.add(wall); }
    for (const [x, y] of screws) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 9, 40, 1, true), copper); c.rotation.x = Math.PI / 2; c.position.set(bx(x), by(y), -9.5); housing.add(c);
      const s = screw(THREE, M); s.position.set(bx(x), by(y), -8.2); s.rotation.z = (x * 5 + y) % 3; s.scale.setScalar(0.92); housing.add(s); parts.screws.push(s); }
    const h = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 9, 32, 1, true), M.hole); h.rotation.x = Math.PI / 2; h.position.set(bx(mid[0]), by(mid[1]), -9.5); housing.add(h);
    const hb = new THREE.Mesh(new THREE.CircleGeometry(3, 24), M.cavity); hb.position.set(bx(mid[0]), by(mid[1]), -13.8); housing.add(hb);
  };
  terminal(4, 20.5, [[16.8, 15.3], [42.1, 15.6]], [29, 13.3]);
  terminal(83.5, 103, [[17.4, 90.3], [42.9, 90.3]], [29, 93.8]);

  // label with the lever window cut through
  const win = { x0: 20.9, y0: 35.6, x1: 36.25, y1: 66.6 };
  const labTex = drawBCHLabel(THREE, logo);
  const ls = rrectShape(THREE, bx(BLAB.x0), by(BLAB.y1), bx(BLAB.x1), by(BLAB.y0), 1.2);
  const winHole = () => rrectPath(THREE, bx(win.x0 + 1.4), by(win.y1 - 1.4), bx(win.x1 - 1.4), by(win.y0 + 1.4), 0.8);
  ls.holes.push(winHole());
  const lg = new THREE.ShapeGeometry(ls, 12);
  { const p = lg.attributes.position, uv = lg.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - bx(BLAB.x0)) / (BLAB.x1 - BLAB.x0), (p.getY(i) - by(BLAB.y1)) / (BLAB.y1 - BLAB.y0)); }
  const label = new THREE.Mesh(lg, new THREE.MeshPhysicalMaterial({ map: labTex, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 }));
  label.position.z = 0.35; label.receiveShadow = true; body.add(label); parts.label = label;
  const edge = blk(new THREE.MeshStandardMaterial({ color: 0xd9dbd8, roughness: 0.6 }), BLAB.x0, BLAB.y0, BLAB.x1, BLAB.y1, -0.4, 0.33, 1.2, 0.12, [winHole()]); edge.castShadow = false; body.add(edge);
  body.add(blk(M.rim, win.x0, win.y0, win.x1, win.y1, 0.2, 2.4, 1.4, 0.5, [winHole()]));
  const cav = new THREE.Mesh(new THREE.BoxGeometry(win.x1 - win.x0 - 2.8, win.y1 - win.y0 - 2.8, 14), M.cavity);
  cav.position.set(bx((win.x0 + win.x1) / 2), by((win.y0 + win.y1) / 2), -7); body.add(cav); parts.window = cav;

  // lever (no TEST button on this model): head printed OFF at the top of the window, the arm and grip below the pivot
  const pivotY = 53, lever = new THREE.Group(); lever.position.set(bx(28.6), by(pivotY), -2); body.add(lever); parts.lever = lever;
  const lb = (x0, y0, x1, y1, z0, z1, r = 1) => { const m = blk(M.lever, x0, y0, x1, y1, z0, z1, r, 0.6); m.position.x -= bx(28.6); m.position.y -= by(pivotY); lever.add(m); return m; };
  const headMat = M.leverHead || (M.leverHead = new THREE.MeshPhysicalMaterial({ color: 0x3e3d3b, roughness: 0.55, clearcoat: 0.2 }));
  { const m = lb(23.2, 38.2, 33.6, 50.5, -3, 4.2, 1.2); m.material = headMat; }   // head (lighter, matte, as on the product)
  const arm = new THREE.Group(); lever.add(arm); arm.rotation.x = -0.38;   // the arm leans out of the window, as on the product (OFF)
  const ab = (x0, y0, x1, y1, z0, z1, r) => { const m = blk(M.lever, x0, y0, x1, y1, z0, z1, r, 0.6); m.position.x -= bx(28.6); m.position.y -= by(pivotY); arm.add(m); };
  ab(23.6, 50, 33.2, 66, -2.6, 3.2, 1.0); ab(22.4, 64.5, 32.8, 71.8, -2.6, 4.6, 1.4);
  const off = textPlane(THREE, 'OFF', 9, 5.6, { color: '#1c1c1d', weight: 700, size: 0.95 });
  off.position.set(0, by(44.2) - by(pivotY), 4.22); lever.add(off);

  prod.userData = { model: 'BCH-115', heightW: BH * scale, widthW: BW * scale, depthW: BD * scale, meta: { mm_w: BW, mm_h: BH }, scale, frontZ: 0.6, parts, three: true };
  prod.setLever = k => { lever.rotation.x = -0.75 * k; };
  prod.setTest = () => {};
  prod.setLever(0);
  return prod;
}
