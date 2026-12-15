// SCENE E — correct / incorrect usage demonstration (reusable). A round display base with a cut-away soil block in the middle
// (grass on top, soil layers on the cut faces, an open trench), a red "ผิด" podium on the left and a green "ถูก" podium on the right.
// buildRightWrong(THREE, { unit }) → { root, trench: [x, y, z], left: [x, y, z], right: [x, y, z], standAt: [x, y, z], ground: y }
// Status: DRAFT for client approval.

export function buildRightWrong(THREE, { unit = 1.6 } = {}) {
  const root = new THREE.Group(), u = unit;
  const std = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.75, ...o });
  const box = (w, h, d, mat, x, y, z, parent = root) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const cyl = (rt, rb, h, mat, x, y, z, seg = 64, parent = root) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const soilTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
    const bands = ['#7a5232', '#8d6139', '#a0703f', '#8a5c35', '#6f4a2d']; bands.forEach((b, i) => { g.fillStyle = b; g.fillRect(0, i * 52, 256, 52); });
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '40,25,10' : '200,170,120'},${0.15 + Math.random() * 0.25})`; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const M = { base: std(0x8a5a35, { roughness: 0.5, clearcoat: 0.4 }), floor: std(0xeef1f5, { roughness: 0.6 }), grass: std(0x5fb44a),
    soil: std(0xffffff, { map: soilTex, roughness: 0.95 }), dark: std(0x4a3220, { roughness: 1 }),
    red: std(0xe23a3a, { roughness: 0.4, clearcoat: 0.5 }), green: std(0x22b04b, { roughness: 0.4, clearcoat: 0.5 }), white: std(0xffffff, { roughness: 0.4 }) };

  const R = 2.6 * u;
  cyl(R, R * 1.02, 0.12 * u, M.base, 0, -0.06 * u, 0, 96);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(R * 0.97, 96), M.floor); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.002; fl.receiveShadow = true; root.add(fl);
  // soil block with a trench (two halves leave a gap), grass on top
  const SW = 1.15 * u, SH = 0.45 * u, SD = 1.0 * u, gap = 0.22 * u, half = (SW - gap) / 2;
  for (const s of [-1, 1]) { const x = s * (gap / 2 + half / 2); box(half, SH, SD, M.soil, x, SH / 2, 0); box(half, 0.03 * u, SD, M.grass, x, SH + 0.015 * u, 0); }
  box(gap, SH * 0.45, SD, M.soil, 0, SH * 0.225, 0); box(gap * 0.98, 0.01 * u, SD * 0.98, M.dark, 0, SH * 0.45 + 0.005 * u, 0);   // trench floor
  // podiums with check / cross signs
  const sign = (x, mat, cross) => { cyl(0.12 * u, 0.13 * u, 0.08 * u, M.white, x, 0.04 * u, 0.8 * u); cyl(0.13 * u, 0.13 * u, 0.015 * u, mat, x, 0.09 * u, 0.8 * u);
    const g = new THREE.Group(); g.position.set(x, 0.38 * u, 0.8 * u); g.scale.setScalar(0.6); root.add(g); cyl(0.2 * u, 0.2 * u, 0.04 * u, mat, 0, 0, 0, 48, g).rotation.x = Math.PI / 2;
    if (cross) for (const r of [0.785, -0.785]) { const b = box(0.06 * u, 0.26 * u, 0.02 * u, M.white, 0, 0, 0.025 * u, g); b.rotation.z = r; }
    else { const a = box(0.06 * u, 0.12 * u, 0.02 * u, M.white, -0.06 * u, -0.03 * u, 0.025 * u, g); a.rotation.z = 0.785; const b = box(0.06 * u, 0.24 * u, 0.02 * u, M.white, 0.04 * u, 0.02 * u, 0.025 * u, g); b.rotation.z = -0.6; }
    cyl(0.02 * u, 0.02 * u, 0.4 * u, M.white, 0, -0.2 * u, -0.03 * u, 12, g); return g; };
  const SX = 0.4 * u, signL = sign(-SX, M.red, true), signR = sign(SX, M.green, false);
  return { root, M, ground: SH + 0.03 * u, trench: [0, SH * 0.45, 0], left: [-SX, 0.55 * u, 0.8 * u], right: [SX, 0.55 * u, 0.8 * u],
    signL, signR, standAt: [0.3 * u, 0, -0.72 * u] };
}
