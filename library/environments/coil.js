// A generic coil of building wire (shape after the shop photos, EP01/assets/reference_photos/IMG_7921):
// wire wound in tight turns, a plain label band round the outside (colour via `band`; EP02 uses plain white). No text or logo is drawn on the band —
// the brand is named with an on-screen label instead (no logo artwork is redrawn).
// makeCoil(THREE, { R, H, wire, color }) → THREE.Group lying flat (axis = +Y); userData: { R, H, top }
export function makeCoil(THREE, { R = 0.5, H = 0.32, wire = 0.025, color = 0x3d7fd1, band = 0x8fd14f } = {}) {
  const g = new THREE.Group();
  const pvc = new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.35 });
  const ri = R * 0.55;                                     // hole radius
  const layers = Math.floor(H / (2 * wire)), rings = Math.floor((R - ri) / (2 * wire));
  // outer and inner visible turns as tori, the body between them as a solid ring (cheap, reads the same at this size)
  for (let i = 0; i < layers; i++) {
    const y = wire + i * 2 * wire;
    for (const r of [R - wire, ri + wire]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, wire, 10, 96), pvc); t.rotation.x = Math.PI / 2; t.position.y = y; t.castShadow = t.receiveShadow = true; g.add(t); }
  }
  for (let j = 1; j < rings - 1; j++) { const t = new THREE.Mesh(new THREE.TorusGeometry(ri + wire + j * 2 * wire, wire, 8, 96), pvc); t.rotation.x = Math.PI / 2; t.position.y = H - wire; g.add(t); }
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R - wire, R - wire, H - 2 * wire, 64, 1, true), pvc); body.position.y = H / 2; g.add(body);
  const bandM = new THREE.MeshPhysicalMaterial({ color: band, roughness: 0.55, side: THREE.DoubleSide });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.004, R + 0.004, H * 0.62, 96, 1, true, -0.9, 1.8), bandM); b.position.y = H * 0.5; g.add(b);
  g.userData = { R, H, top: H };
  return g;
}
