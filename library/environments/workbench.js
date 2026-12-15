// SCENE C — electrician demonstration workbench (reusable). A miniature workshop corner on a round display base:
// tiled floor, pegboard back wall with tools, a shelf of cable reels, a wooden workbench with a cutting mat, a desk lamp,
// and a small framed official BILLIONSLIGHT logo (drawn as-is).
// buildWorkbench(THREE, { unit, logoImage }) → { root, benchTop: [x, y, z], benchW, benchD, standAt: [x, y, z], M }
// unit = the uncle's standing height in world units, so the set always fits the approved mascot.
// Status: DRAFT for client approval.

export function buildWorkbench(THREE, { unit = 1.6, logoImage } = {}) {
  const root = new THREE.Group(), u = unit;
  const std = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.7, ...o });
  const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const box = (w, h, d, mat, x, y, z, parent = root) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const cyl = (rt, rb, h, mat, x, y, z, seg = 32, parent = root) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

  // textures
  const tiles = canvasTex(512, 512, (g, w) => { g.fillStyle = '#d9dde3'; g.fillRect(0, 0, w, w); g.strokeStyle = '#b9bfc8'; g.lineWidth = 6;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, w); g.stroke(); g.beginPath(); g.moveTo(0, i * w / 4); g.lineTo(w, i * w / 4); g.stroke(); } }, [3, 3]);
  const peg = canvasTex(512, 512, (g, w) => { g.fillStyle = '#c8a06e'; g.fillRect(0, 0, w, w); g.fillStyle = '#6e5233';
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(32 + i * 64, 32 + j * 64, 7, 0, 7); g.fill(); } }, [3, 2]);
  const wood = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#b97a45'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(90,50,20,${0.08 + Math.random() * 0.12})`; g.lineWidth = 1 + Math.random() * 3; const y = Math.random() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 6, w * .6, y - 6, w, y + 3); g.stroke(); } });
  const mat = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#2f7d5b'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5;
    for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
  const M = {
    base: std(0x8a5a35, { roughness: 0.5, clearcoat: 0.4 }), floor: std(0xffffff, { map: tiles, roughness: 0.55 }),
    wall: std(0xf1ece2), peg: std(0xffffff, { map: peg, roughness: 0.8 }), wood: std(0xffffff, { map: wood, roughness: 0.55, clearcoat: 0.2 }),
    steel: std(0x3f4a5c, { metalness: 0.6, roughness: 0.35 }), mat: std(0xffffff, { map: mat, roughness: 0.8 }),
    navy: std(0x1d3470, { roughness: 0.5 }), orange: std(0xf8662c, { roughness: 0.45 }), chrome: std(0xcfd4da, { metalness: 1, roughness: 0.25 }),
    red: std(0xd6262b, { roughness: 0.45 }), yellow: std(0xffc21e, { roughness: 0.45 }), black: std(0x222326, { roughness: 0.5 }),
  };

  // diorama base: a round wooden plinth with a tiled floor inset
  const R = 2.6 * u;
  cyl(R, R * 1.02, 0.12 * u, M.base, 0, -0.06 * u, 0, 96);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(R * 0.97, 96), M.floor); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.002; fl.receiveShadow = true; root.add(fl);
  // back wall (pegboard) and side wall, L-shaped corner
  const WH = 1.9 * u, WZ = -1.25 * u;
  box(3.6 * u, WH, 0.08 * u, M.wall, 0, WH / 2, WZ - 0.06 * u);
  const pb = box(2.6 * u, 1.0 * u, 0.03 * u, M.peg, 0.1 * u, 1.18 * u, WZ);
  box(0.08 * u, WH, 1.6 * u, M.wall, -1.8 * u, WH / 2, WZ + 0.74 * u);
  // tools on the pegboard (simple, generic shapes; no brands)
  const tools = new THREE.Group(); tools.position.set(0, 0, WZ + 0.03 * u); root.add(tools);
  // pliers
  for (const [x, c] of [[-0.9, M.red], [-0.65, M.yellow]]) {
    for (const s of [-1, 1]) { const h = box(0.03 * u, 0.32 * u, 0.02 * u, c, x * u + s * 0.03 * u, 1.05 * u, 0, tools); h.rotation.z = s * 0.12; }
    box(0.05 * u, 0.12 * u, 0.025 * u, M.chrome, x * u, 1.27 * u, 0, tools);
  }
  // screwdrivers
  for (const [x, c] of [[-0.35, M.orange], [-0.22, M.navy], [-0.09, M.orange]]) { cyl(0.025 * u, 0.025 * u, 0.13 * u, c, x * u, 1.36 * u, 0, 16, tools); cyl(0.008 * u, 0.008 * u, 0.2 * u, M.chrome, x * u, 1.2 * u, 0, 8, tools); }
  // tape measure + wire stripper
  cyl(0.09 * u, 0.09 * u, 0.05 * u, M.yellow, 0.3 * u, 1.2 * u, 0.02 * u, 32, tools).rotation.x = Math.PI / 2;
  // cable reels on a shelf (coloured coils; no printing)
  box(1.0 * u, 0.04 * u, 0.3 * u, M.wood, 0.95 * u, 1.48 * u, WZ + 0.15 * u);
  for (const [x, c] of [[0.6, 0xf3f1ea], [0.85, 0x222326], [1.1, 0x3d7fd1], [1.32, 0x6b3f22]]) {
    const reel = new THREE.Group(); reel.position.set(x * u, 1.6 * u, WZ + 0.15 * u); root.add(reel);
    for (const s of [-1, 1]) cyl(0.11 * u, 0.11 * u, 0.012 * u, M.wood, 0, 0, s * 0.045 * u, 32, reel).rotation.x = Math.PI / 2;
    cyl(0.085 * u, 0.085 * u, 0.08 * u, std(c, { roughness: 0.45, clearcoat: 0.3 }), 0, 0, 0, 32, reel).rotation.x = Math.PI / 2;
  }
  // framed official logo on the side wall (the file is drawn unchanged)
  if (logoImage) {
    const t = new THREE.Texture(logoImage); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; t.anisotropy = 8;
    const ar = logoImage.width / logoImage.height, lw = 0.75 * u, lh = lw / ar;
    const frame = box(lw + 0.06 * u, lh + 0.06 * u, 0.03 * u, M.navy, -1.75 * u, 1.35 * u, WZ + 0.9 * u); frame.rotation.y = Math.PI / 2;
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }));
    pic.position.set(-1.73 * u, 1.35 * u, WZ + 0.9 * u); pic.rotation.y = Math.PI / 2; root.add(pic);
  }
  // workbench: wooden top, steel frame, lower shelf
  const BW = 2.2 * u, BD = 0.85 * u, BH = 0.4 * u, BZ = -0.35 * u, BX = 0.2 * u, top = 0.06 * u;
  box(BW, top, BD, M.wood, BX, BH - top / 2, BZ);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.05 * u, BH - top, 0.05 * u, M.steel, BX + sx * (BW / 2 - 0.08 * u), (BH - top) / 2, BZ + sz * (BD / 2 - 0.08 * u));
  box(BW - 0.12 * u, 0.03 * u, BD - 0.12 * u, M.steel, BX, 0.12 * u, BZ);
  box(BW * 0.82, 0.006 * u, BD * 0.78, M.mat, BX + 0.05 * u, BH + 0.003 * u, BZ + 0.03 * u);          // cutting mat
  // toolbox under the bench
  box(0.5 * u, 0.2 * u, 0.28 * u, M.red, BX - 0.6 * u, 0.24 * u, BZ); box(0.3 * u, 0.03 * u, 0.04 * u, M.black, BX - 0.6 * u, 0.36 * u, BZ);
  // desk lamp (left end of the bench)
  const lamp = new THREE.Group(); lamp.position.set(BX - BW / 2 + 0.2 * u, BH, BZ - 0.25 * u); root.add(lamp);
  cyl(0.09 * u, 0.1 * u, 0.03 * u, M.navy, 0, 0.015 * u, 0, 32, lamp);
  const a1 = cyl(0.015 * u, 0.015 * u, 0.5 * u, M.navy, 0.06 * u, 0.25 * u, 0, 12, lamp); a1.rotation.z = -0.25;
  const head = cyl(0.04 * u, 0.12 * u, 0.13 * u, M.orange, 0.2 * u, 0.48 * u, 0.04 * u, 32, lamp); head.rotation.z = 0.9;
  const bulb = new THREE.PointLight(0xffd9a0, 0.6, 2.5 * u); bulb.position.set(0.25 * u, 0.42 * u, 0.06 * u); lamp.add(bulb);

  return { root, M, benchTop: [BX, BH + 0.006 * u, BZ + 0.03 * u], benchW: BW, benchD: BD, standAt: [BX + 0.15 * u, 0, BZ - BD / 2 - 0.2 * u] };
}
