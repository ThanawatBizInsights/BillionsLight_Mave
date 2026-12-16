// SCENE W — surface wiring on an indoor wall (reusable, first used in EP03 สาย VAF).
// Upper run: a flat sheathed cable laid against the wall and held by plain white cable clips (เดินเกาะผนัง · ตีกิ๊บ).
// Lower run: a plain white PVC cable trunking (รางเดินสาย) whose cover is fitted on the left half only, so the cable inside shows.
// Both runs end in plain white boxes on the right. No brand, logo or print on the clips, trunking or boxes.
// The cables themselves come from makeCable (pass the cable maker in, so the episode chooses the type and print).
// buildWallRun(THREE, { unit, cable: (len) => THREE.Group }) → { root, clipRun: [x,y,z], trunk: [x,y,z], trunkOpen: [x,y,z], standAt, M }
// Status: DRAFT for client approval.

export function buildWallRun(THREE, { unit = 1.6, cable } = {}) {
  const root = new THREE.Group(), u = unit;
  const std = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.6, ...o });
  const box = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; root.add(m); return m; };
  const M = { wall: std(0xbfd0df, { roughness: 0.85 }), floor: std(0xc98a4e, { roughness: 0.5, clearcoat: 0.3 }), skirt: std(0xe9dcc4),
    white: std(0xfbfbf8, { roughness: 0.4, clearcoat: 0.3 }), nail: std(0x9aa0a6, { metalness: 0.8, roughness: 0.35 }) };
  const WW = 2.4 * u, WH = 1.5 * u, L = 1.5 * u, X0 = -0.8 * u;
  box(WW, WH, 0.05 * u, M.wall, 0, WH / 2, -0.025 * u);
  box(WW, 0.02 * u, 1.6 * u, M.floor, 0, -0.01 * u, 0.8 * u);
  box(WW, 0.07 * u, 0.015 * u, M.skirt, 0, 0.035 * u, 0.0075 * u);

  // lay a cable flat against the wall along +X: broad face (and its print) toward the camera
  const lay = (y) => { const c = cable(L); c.rotation.x = Math.PI / 2; c.position.set(X0, y, c.userData.radius); root.add(c); return c; };

  // upper run with clips every 0.25 u
  const YC = 0.84 * u, c1 = lay(YC), t1 = c1.userData.radius * 2, wd = c1.userData.radius * 4.2;
  for (let x = X0 + 0.15 * u; x < X0 + L - 0.1 * u; x += 0.25 * u) {
    box(0.03 * u, wd * 1.25, t1 + 0.008 * u, M.white, x, YC, (t1 + 0.008 * u) / 2);
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.006 * u, 0.006 * u, 0.004 * u, 16), M.nail); n.rotation.x = Math.PI / 2; n.position.set(x, YC + wd * 0.5, t1 + 0.01 * u); root.add(n);
  }

  // lower run in a U-profile trunking, cover on the left half
  const YT = 0.56 * u, TW = 0.11 * u, TD = 0.055 * u, wall = 0.005 * u;
  box(L, TW, wall, M.white, X0 + L / 2, YT, wall / 2);
  for (const s of [-1, 1]) box(L, wall, TD, M.white, X0 + L / 2, YT + s * (TW / 2 - wall / 2), TD / 2);
  const c2 = lay(YT); c2.position.z = wall + c2.userData.radius;
  const cover = box(L * 0.5, TW + 0.006 * u, wall, M.white, X0 + L * 0.25, YT, TD + wall / 2);

  // end boxes (switch / socket position), plain white
  for (const y of [YC, YT]) { box(0.16 * u, 0.2 * u, 0.06 * u, M.white, X0 + L + 0.04 * u, y, 0.03 * u); box(0.12 * u, 0.16 * u, 0.006 * u, std(0xf0f0ec), X0 + L + 0.04 * u, y, 0.063 * u); }

  return { root, M, cover, cables: [c1, c2], clipRun: [X0 + L * 0.45, YC, t1], trunk: [X0 + L * 0.25, YT + TW / 2, TD], trunkOpen: [X0 + L * 0.62, YT, TD * 0.6],
    standAt: [-1.15 * u, 0, 0.45 * u] };
}
