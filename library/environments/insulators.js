// Open wiring on spool insulators (ลูกถ้วยฉนวน), reusable: white porcelain-style spools on short stand-offs fixed to a wall,
// with a single insulated wire laid over them. Educational illustration only (installed and de-energised, no live work).
// makeInsulatorRun(THREE, { a, b, n, normal, wire, color, size }) → THREE.Group;  a/b = wall-surface points [x,y,z] of the first and last spool,
// normal = wall normal (unit [x,y,z], pointing into the room). userData: { mid }
export function makeInsulatorRun(THREE, { a, b, n = 4, normal = [1, 0, 0], color = 0x3d7fd1, size = 0.05, wire = 0.012 } = {}) {
  const g = new THREE.Group(), N = new THREE.Vector3(...normal).normalize(), A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const por = new THREE.MeshPhysicalMaterial({ color: 0xfbfbf8, roughness: 0.18, clearcoat: 0.8 });
  const pvc = new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.3 });
  const up = new THREE.Vector3(0, 1, 0), s = size;
  const along = (m, dir) => m.quaternion.setFromUnitVectors(up, dir.clone().normalize());
  const off = N.clone().multiplyScalar(s * 1.1);               // spool centre distance from the wall
  for (let i = 0; i < n; i++) {
    const p = A.clone().lerp(B, n > 1 ? i / (n - 1) : 0);
    const spool = new THREE.Group(); spool.position.copy(p).add(off); g.add(spool);
    // spool: two flanges and a waisted body (lathe), axis along the wall normal
    const prof = [[0.55, -0.5], [0.55, -0.38], [0.34, -0.3], [0.3, 0], [0.34, 0.3], [0.55, 0.38], [0.55, 0.5], [0.12, 0.5]].map(([r, y]) => new THREE.Vector2(r * s, y * s));
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), por); along(body, N); body.castShadow = true; spool.add(body);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(0.55 * s, 32), por); cap.position.copy(N.clone().multiplyScalar(0.5 * s)); cap.lookAt(cap.position.clone().add(N)); spool.add(cap);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * s, 0.62 * s, 0.12 * s, 32), por); along(base, N); base.position.copy(N.clone().multiplyScalar(-0.56 * s)); spool.add(base);
  }
  // the wire rests on top of the spool waists, running from a little before the first to a little after the last spool
  const dir = B.clone().sub(A).normalize(), lift = new THREE.Vector3(0, 0.3 * s + wire, 0);
  const w0 = A.clone().add(off).add(lift).addScaledVector(dir, -0.15), w1 = B.clone().add(off).add(lift).addScaledVector(dir, 0.15);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(wire, wire, w0.distanceTo(w1), 16), pvc); w.position.copy(w0).add(w1).multiplyScalar(0.5); along(w, w1.clone().sub(w0)); w.castShadow = true; g.add(w);
  g.userData = { mid: A.clone().lerp(B, 0.5).add(off).add(lift).toArray() };
  return g;
}
