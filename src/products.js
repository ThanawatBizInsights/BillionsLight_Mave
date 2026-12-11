// CHANG breakers as 3D objects: the real product photograph (straightened, cut out along the housing) is the
// front face; the black housing gives it depth. Sizes are in mm × scale, origin at the bottom centre, front = +z.
// loadBreakers(THREE) → { make(model, { scale }) → Group }   models: BRO-16, BRO-20, BRO-32, BCH-115

const MODELS = ['BRO-16', 'BRO-20', 'BRO-32', 'BCH-115'];
const DEPTH = { RCBO: 64, BCH: 58 };            // housing depth in mm (approximate, not shown head-on)

export async function loadBreakers(THREE, base = 'assets/products/') {
  const tl = new THREE.TextureLoader();
  const data = {};
  await Promise.all(MODELS.map(async m => {
    const [tex, meta] = await Promise.all([tl.loadAsync(`${base}front_${m}.png`), fetch(`${base}front_${m}.json`).then(r => r.json())]);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
    data[m] = { tex, meta };
  }));
  const plastic = new THREE.MeshPhysicalMaterial({ color: 0x141416, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 });

  function rrect(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  }

  function make(model, { scale = 0.021 } = {}) {
    const { tex, meta } = data[model];
    const W = meta.mm_w, H = meta.mm_h, D = model.startsWith('BCH') ? DEPTH.BCH : DEPTH.RCBO;
    const g = new THREE.Group(), body = new THREE.Group(); body.scale.setScalar(scale); g.add(body);
    // housing blocks (same outline as the photo cut-out)
    for (const [x0, y0, x1, y1, r] of meta.boxes) {
      const w = x1 - x0, h = y1 - y0, isCap = h > 50;
      const geo = new THREE.ExtrudeGeometry(rrect(w, h, Math.min(r * 2, 3)), { depth: isCap ? D : D - 10, bevelEnabled: true, bevelThickness: 1.2, bevelSize: 1.2, bevelSegments: 3, curveSegments: 6 });
      const m = new THREE.Mesh(geo, plastic);
      m.position.set((x0 + x1) / 2 - W / 2, H - (y0 + y1) / 2, -D);
      m.castShadow = m.receiveShadow = true; body.add(m);
    }
    // front: the photograph
    const front = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({
      map: tex, alphaTest: 0.5, roughness: 0.55, metalness: 0, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.18 }));
    front.position.set(0, H / 2, 1.3); front.receiveShadow = true; front.castShadow = true; body.add(front);
    g.userData = { model, heightW: H * scale, widthW: W * scale, depthW: D * scale, front, meta, scale };
    return g;
  }
  return { make, data };
}
