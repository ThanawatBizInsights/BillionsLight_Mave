// SCENE F — BILLIONSLIGHT closing counter (reusable). A shop-counter corner on a round display base: navy counter with an orange stripe,
// back wall with the official BILLIONSLIGHT logo sign (file drawn unchanged), shelves of generic product boxes and cable reels (no brands).
// buildCounter(THREE, { unit, logoImage }) → { root, counterTop: [x, y, z], standAt: [x, y, z], sign: [x, y, z] }
// Status: DRAFT for client approval.

export function buildCounter(THREE, { unit = 1.6, logoImage } = {}) {
  const root = new THREE.Group(), u = unit;
  const std = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.6, ...o });
  const box = (w, h, d, mat, x, y, z, parent = root) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const cyl = (rt, rb, h, mat, x, y, z, seg = 48, parent = root) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const M = { base: std(0x8a5a35, { roughness: 0.5, clearcoat: 0.4 }), floor: std(0xe9e4da, { roughness: 0.5 }), wall: std(0xf4f1ea),
    navy: std(0x1d3470, { roughness: 0.45, clearcoat: 0.3 }), orange: std(0xf8662c, { roughness: 0.45 }), top: std(0xf7f7f4, { roughness: 0.3, clearcoat: 0.6 }),
    wood: std(0xc08a55, { roughness: 0.55 }), white: std(0xffffff, { roughness: 0.5 }) };
  const R = 2.6 * u;
  cyl(R, R * 1.02, 0.12 * u, M.base, 0, -0.06 * u, 0, 96);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(R * 0.97, 96), M.floor); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.002; fl.receiveShadow = true; root.add(fl);
  // back wall + logo sign
  const WZ = -1.3 * u, WH = 2.0 * u;
  box(3.8 * u, WH, 0.08 * u, M.wall, 0, WH / 2, WZ);
  box(3.8 * u, 0.1 * u, 0.1 * u, M.navy, 0, WH - 0.05 * u, WZ + 0.05 * u);
  let sign = [0, 1.6 * u, WZ + 0.06 * u];
  if (logoImage) {
    const t = new THREE.Texture(logoImage); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; t.anisotropy = 8;
    const ar = logoImage.width / logoImage.height, lw = 1.0 * u, lh = lw / ar;
    box(lw + 0.1 * u, lh + 0.1 * u, 0.04 * u, M.white, 0, 1.4 * u, WZ + 0.05 * u);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); pic.position.set(0, 1.4 * u, WZ + 0.075 * u); root.add(pic);
  }
  // shelves left and right with generic boxes and cable reels
  for (const s of [-1, 1]) {
    const x = s * 1.35 * u;
    for (const y of [0.55, 0.95]) { box(0.8 * u, 0.03 * u, 0.3 * u, M.wood, x, y * u, WZ + 0.18 * u);
      for (let i = 0; i < 3; i++) { const c = [0xf8662c, 0x1d3470, 0xffffff][(i + (y > 0.6 ? 1 : 0)) % 3];
        if (y > 0.6) { const g = new THREE.Group(); g.position.set(x + (i - 1) * 0.25 * u, (y + 0.1) * u, WZ + 0.18 * u); root.add(g);
          cyl(0.09 * u, 0.09 * u, 0.012 * u, M.wood, 0, 0, 0.04 * u, 32, g).rotation.x = Math.PI / 2; cyl(0.09 * u, 0.09 * u, 0.012 * u, M.wood, 0, 0, -0.04 * u, 32, g).rotation.x = Math.PI / 2;
          cyl(0.07 * u, 0.07 * u, 0.07 * u, std([0xf3f1ea, 0x222326, 0x3d7fd1][i], { roughness: 0.45, clearcoat: 0.3 }), 0, 0, 0, 32, g).rotation.x = Math.PI / 2; }
        else box(0.18 * u, 0.2 * u, 0.2 * u, std(c, { roughness: 0.5 }), x + (i - 1) * 0.25 * u, (y + 0.115) * u, WZ + 0.18 * u); } }
  }
  // counter
  const CW = 2.0 * u, CH = 0.42 * u, CD = 0.55 * u, CZ = 0.1 * u;
  box(CW, CH, CD, M.navy, 0, CH / 2, CZ);
  box(CW + 0.01 * u, 0.06 * u, CD + 0.01 * u, M.orange, 0, CH * 0.55, CZ);
  box(CW + 0.08 * u, 0.04 * u, CD + 0.08 * u, M.top, 0, CH + 0.02 * u, CZ);
  return { root, M, counterTop: [0, CH + 0.04 * u, CZ], standAt: [0.0, 0, CZ - CD / 2 - 0.3 * u], sign };
}
