// Reusable 3D cable samples for the wire series. Each sample is a short length lying along +X with a stepped (telescoped) stripped end at +X,
// so the layers read from outside in: sheath → insulation → copper conductor.
// makeCable(THREE, type, { length, scale }) → THREE.Group  (userData: { type, label, endX, radius })
//
// Geometry follows the construction in the manufacturer sheets cited in projects/wire-series/season-01/EP01/research.md:
//   iec01  60227 IEC 01 (THW): one copper conductor, PVC insulation only, no sheath.   iec01s: same with a stranded conductor.
//   opts.color sets the insulation colour of iec01/iec01s; opts.sheath / opts.print set the VAF sheath colour and sheath print.
//   vaf    VAF: flat, 2 insulated copper conductors side by side under one flat PVC sheath.
//   nyy    NYY (single core): stranded copper, PVC insulation, PVC outer sheath (black).
//   iec53  60227 IEC 53: flexible cord, fine-stranded copper cores, PVC insulation, round PVC sheath.
// No printing, brand names or TIS marks are drawn on any cable (none are verified yet).
// Shop photos (2026-12-15): Thai Yazaki YK 60227 IEC 01 THW, label 450/750V 70°C PVC, colours black/blue/red/green-yellow/grey.
// OPEN POINTS (check against the real products BILLIONSLIGHT sells before the final): VAF/NYY/IEC 53 colours (no photos yet), solid vs stranded
// conductor for IEC 01 and VAF at the sizes shown, core colours of VAF.

const COL = {
  copper: 0xd27a3f, white: 0xf3f1ea, cream: 0xeeeadf, grey: 0xb9bcc0, black: 0x222326,
  brown: 0x6b3f22, blue: 0x3d7fd1, green: 0x2fa34a, yellow: 0xf2c81b,
};

export function makeCable(THREE, type, opts = {}) {
  const { length = 1.6, scale = 0.06 } = opts;
  const g = new THREE.Group(), s = scale;
  const pvc = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4, sheen: 0.3 });
  const cu = new THREE.MeshPhysicalMaterial({ color: COL.copper, metalness: 1, roughness: 0.28 });
  // cylinder along +X from x0 to x1, radius r, centred at (y, z)
  const rod = (r, x0, x1, mat, y = 0, z = 0, seg = 40) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r * s, r * s, (x1 - x0) * s, seg), mat);
    m.rotation.z = Math.PI / 2; m.position.set((x0 + x1) / 2 * s, y * s, z * s); m.castShadow = m.receiveShadow = true; g.add(m); return m;
  };
  // stranded conductor: hex-packed wires of radius rw filling radius R
  const strands = (R, rw, x0, x1, y = 0, z = 0) => {
    const pts = [[0, 0]];
    for (let ring = 1; ring * 2 * rw <= R - rw + 1e-6; ring++) { const n = 6 * ring, rr = ring * 2 * rw; for (let i = 0; i < n; i++) pts.push([rr * Math.cos(i / n * 2 * Math.PI), rr * Math.sin(i / n * 2 * Math.PI)]); }
    for (const [a, b] of pts) rod(rw * 0.98, x0, x1 + 0.02 * Math.abs(a + b), cu, y + a, z + b, 10);
  };
  const L = length / s;                        // body length in cable units
  const label = { iec01: '60227 IEC 01 (THW)', iec01s: '60227 IEC 01 (THW) ตีเกลียว', vaf: 'VAF', nyy: 'NYY', iec53: '60227 IEC 53' }[type];
  let endX = L, radius = 1;

  if (type === 'iec01') {                      // single conductor + insulation, no sheath
    rod(0.62, 0, L, pvc(opts.color ?? COL.blue));              // blue: one of the THW colours stocked at the shop (EP01/assets/reference_photos)
    rod(0.36, 0, L + 1.6, cu);
    endX = L + 1.6; radius = 0.62;
  } else if (type === 'iec01s') {             // same cable with a stranded (non-compacted) conductor — Yazaki datasheet B1 lists both
    rod(0.66, 0, L, pvc(opts.color ?? COL.blue));
    strands(0.4, 0.075, 0, L + 1.6);
    endX = L + 1.6; radius = 0.66;
  } else if (type === 'vaf') {                 // flat sheath over two insulated conductors
    const sh = new THREE.Shape(), w = 1.25, h = 0.62, r = 0.6;
    sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.absarc(w - r, 0, h, -Math.PI / 2, Math.PI / 2); sh.lineTo(-w + r, h); sh.absarc(-w + r, 0, h, Math.PI / 2, Math.PI * 1.5);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: L * s, bevelEnabled: false, curveSegments: 24 });
    geo.scale(s, s, 1); geo.rotateY(Math.PI / 2);        // extrude along +X, width along Z, height along Y
    const m = new THREE.Mesh(geo, pvc(opts.sheath ?? COL.cream)); m.castShadow = m.receiveShadow = true; g.add(m);
    if (opts.print) {                         // sheath print along the flat top: text copied from a real product photo only (opts.print)
      const c = document.createElement('canvas'); c.width = 2048; c.height = 64; const x2 = c.getContext('2d');
      x2.fillStyle = '#2f4fae'; x2.font = '600 40px "Noto Sans Thai", sans-serif'; x2.textBaseline = 'middle';
      const rep = opts.print + '      '; let tx = 40; while (tx < c.width) { x2.fillText(rep, tx, 34); tx += x2.measureText(rep).width; }
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(L * s * 0.96, 0.42 * s), new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: 0.45, clearcoat: 0.25, depthWrite: false }));
      pl.rotation.x = -Math.PI / 2; pl.position.set(L * s * 0.49, h * s + 0.002 * s, 0); g.add(pl);
    }
    for (const [z, c] of [[-0.6, COL.brown], [0.6, COL.blue]]) { rod(0.5, 0, L + 1.2, pvc(c), 0, z); rod(0.3, 0, L + 2.6, cu, 0, z); }
    endX = L + 2.6; radius = 0.62;
  } else if (type === 'nyy') {                 // black outer sheath, insulation, stranded copper
    rod(1.0, 0, L, pvc(COL.black));
    rod(0.74, 0, L + 1.0, pvc(COL.grey));
    strands(0.52, 0.09, 0, L + 2.4);
    endX = L + 2.4; radius = 1.0;
  } else if (type === 'iec53') {               // round flexible cord: sheath + 3 insulated fine-stranded cores
    rod(0.95, 0, L, pvc(COL.white));
    const cores = [[COL.brown, 0], [COL.blue, 1], ['gy', 2]];
    for (const [c, i] of cores) {
      const a = i / 3 * 2 * Math.PI + 0.5, y = 0.43 * Math.cos(a), z = 0.43 * Math.sin(a), len = L + 1.3 + 0.25 * i;
      if (c === 'gy') {                         // green/yellow core: green base with yellow stripes
        rod(0.36, 0, len, pvc(COL.green), y, z);
        for (let k = 0; k < 6; k++) rod(0.365, L + 0.15 + k * 0.22, L + 0.25 + k * 0.22, pvc(COL.yellow), y, z);
      } else rod(0.36, 0, len, pvc(c), y, z);
      strands(0.22, 0.05, 0, len + 1.0, y, z);
    }
    endX = L + 3.0; radius = 0.95;
  }
  g.userData = { type, label, endX: endX * s, radius: radius * s, length: L * s };
  return g;
}

export const CABLE_TYPES = ['iec01', 'vaf', 'nyy', 'iec53'];
