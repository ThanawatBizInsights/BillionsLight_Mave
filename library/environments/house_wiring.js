// Wiring props for SCENE B (the approved miniature house, src/world.js, which is left unchanged).
// Adds, inside the living room: (1) a surface conduit run on the left wall with a cut-away window that shows single-core wires inside,
// and (2) a flat-cable (VAF-style) run fixed to the middle wall with clips, both ending at a wall outlet box.
// addHouseWiring(THREE, world) → { root, conduit: { mid: [x,y,z] }, flat: { mid: [x,y,z] }, setHighlight(which, k) }
// House coordinates (src/world.js): living room x −6…0, z −2.25…1.5, floor FY = 0.42, wall thickness 0.14.
// Educational illustration only: no live work, cables are shown installed and de-energised.

export function addHouseWiring(THREE, world) {
  const root = new THREE.Group(); world.root.add(root);
  const FY = 0.42, std = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.5, ...o });
  const M = { pipe: std(0xf2f2ee, { clearcoat: 0.3 }), glass: std(0xffffff, { transparent: true, opacity: 0.25, roughness: 0.1 }),
    cream: std(0xeeeadf, { clearcoat: 0.25 }), clip: std(0xfafafa), box: std(0xf7f7f4), brown: std(0x6b3f22), blue: std(0x3d7fd1),
    glow: new THREE.MeshBasicMaterial({ color: 0xffb21e, transparent: true, opacity: 0, depthWrite: false }) };
  const seg = (a, b, r, mat, parent = root, segs = 20) => {       // cylinder between two points
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), segs), mat);
    m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, parent = root) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

  // (1) conduit on the left wall (inner face x = −5.93): horizontal at 2.0 m-model, then down to an outlet box
  const cx = -5.93 + 0.06, cy = FY + 2.0, z0 = -1.7, z1 = 0.2, oy = FY + 0.45, R = 0.07;
  const conduit = new THREE.Group(); root.add(conduit);
  seg([cx, cy, z0], [cx, cy, -0.9], R, M.pipe, conduit); seg([cx, cy, -0.3], [cx, cy, z1], R, M.pipe, conduit);   // a gap −0.9…−0.3 = cut-away window
  seg([cx, cy, -0.9], [cx, cy, -0.3], R, M.glass, conduit);
  for (const [dy, dz, c] of [[0.014, 0.012, M.brown], [-0.014, -0.012, M.blue]]) seg([cx, cy + dy * 1.6, -0.95], [cx, cy + dy * 1.6, -0.25 + dz], 0.02, c, conduit, 10);   // single-core wires inside
  seg([cx, cy, z1], [cx, oy + 0.08, z1], R, M.pipe, conduit);
  for (const z of [-1.5, -0.6, 0.0]) box(0.04, 0.18, 0.06, M.clip, cx - 0.02, cy, z, conduit);
  box(0.07, 0.22, 0.22, M.box, cx + 0.0, oy, z1, conduit);
  const glowA = seg([cx, cy, -0.92], [cx, cy, -0.28], R * 2.2, M.glow.clone(), conduit);

  // (2) flat cable on the middle wall (inner face z = −2.18): horizontal at 2.05, then down at x = −0.45 to an outlet box
  const fz = -2.18 + 0.03, fy = FY + 2.05, x0 = -2.7, x1 = -0.45;
  const flat = new THREE.Group(); root.add(flat);
  box(x1 - x0, 0.11, 0.04, M.cream, (x0 + x1) / 2, fy, fz, flat);
  box(0.11, fy - (oy + 0.08), 0.04, M.cream, x1, (fy + oy + 0.08) / 2, fz, flat);
  for (let x = x0 + 0.15; x < x1; x += 0.35) box(0.045, 0.15, 0.06, M.clip, x, fy, fz + 0.015, flat);
  for (let y = fy - 0.3; y > oy + 0.2; y -= 0.35) box(0.15, 0.045, 0.06, M.clip, x1, y, fz + 0.015, flat);
  box(0.22, 0.22, 0.06, M.box, x1, oy, fz + 0.02, flat);
  const glowB = box(x1 - x0 + 0.12, 0.26, 0.004, M.glow.clone(), (x0 + x1) / 2 - 0.0, fy, -2.176, flat);   // halo behind the cable
  (box(0.26, fy - oy + 0.1, 0.004, glowB.material, x1 - (x0 + x1) / 2, (oy - fy) / 2 + 0.03, 0, glowB)); glowB.traverse(o => { o.castShadow = o.receiveShadow = false; });

  const setHighlight = (which, k) => { if (which === 'conduit') glowA.material.opacity = 0.45 * k; else glowB.material.opacity = 0.85 * k; };
  return { root, conduit: { mid: [cx, cy, -0.6], start: [cx, cy, z0], end: [cx, oy, z1] }, flat: { mid: [(x0 + x1) / 2, fy, fz], end: [x1, oy, fz] }, setHighlight };
}
