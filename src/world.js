// The miniature world: a diorama of a modern Thai house on a wooden tabletop (model scale ≈ 1:21, units = model metres).
// Rooms are open-topped (dollhouse) so the camera can look in from above; walls facing the camera can be cut down per shot.
// buildWorld(THREE) → { root, roof, walls, setCut(names), spots, appliances, pedestals, lights }

export function buildWorld(THREE) {
  const root = new THREE.Group();
  const std = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.7, ...o });
  const canvasTex = (w, h, draw, repeat = [1, 1]) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; return t;
  };
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  // ---------- textures ----------
  const woodTex = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#7a4a2a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const y = rnd() * h; g.strokeStyle = `rgba(${40 + rnd() * 40},${20 + rnd() * 20},10,${0.08 + rnd() * 0.18})`; g.lineWidth = 1 + rnd() * 5; g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 64) g.lineTo(x, y + Math.sin(x / 160 + i) * 6 + (rnd() - .5) * 3); g.stroke(); }
    for (let x = 0; x < w; x += 256) { g.fillStyle = 'rgba(20,10,5,.35)'; g.fillRect(x, 0, 3, h); }
  }, [6, 6]);
  const floorWood = canvasTex(512, 512, (g, w, h) => {
    for (let y = 0; y < h; y += 32) for (let x = -((y / 32) % 2) * 96; x < w; x += 192) { const v = 150 + rnd() * 40; g.fillStyle = `rgb(${v + 50},${v + 5},${v - 50})`; g.fillRect(x, y, 190, 30); }
  }, [3, 3]);
  const tile = (a, b, n = 8) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = b; g.fillRect(0, 0, w, h); const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = a; g.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3); } }, [3, 3]);
  const grassTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#5c9a45'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = rnd(); g.fillStyle = v < .5 ? 'rgba(45,105,35,.5)' : 'rgba(140,190,95,.35)'; g.fillRect(rnd() * w, rnd() * h, 2, 3); } }, [8, 8]);

  const M = {
    table: std(0xffffff, { map: woodTex, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25 }),
    base: std(0xf3f1ec, { roughness: 0.5 }), baseEdge: std(0x1d3470, { roughness: 0.5 }), stripe: std(0xf8662c, { roughness: 0.5 }),
    grass: std(0xffffff, { map: grassTex, roughness: 0.95 }), path: std(0xd9d3c7, { roughness: 0.85 }),
    wall: std(0xeee8dc, { roughness: 0.85 }), wallIn: std(0xe9e3d6, { roughness: 0.9 }), cut: std(0xe2dccf, { roughness: 0.9 }),
    floor: std(0xffffff, { map: floorWood, roughness: 0.55, clearcoat: 0.3 }), tileW: std(0xffffff, { map: tile('#d3dde4', '#aab8c2'), roughness: 0.3, clearcoat: 0.5 }),
    tileB: std(0xffffff, { map: tile('#bcd7ea', '#9fb9cc', 10), roughness: 0.3, clearcoat: 0.6 }), tileK: std(0xffffff, { map: tile('#e9e4da', '#cfc6b6', 6), roughness: 0.4 }),
    roof: std(0x5d6470, { roughness: 0.75 }), wood: std(0xa86a3c, { roughness: 0.55, clearcoat: 0.3 }), woodDark: std(0x6d4426, { roughness: 0.55 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x9ccfe8, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.45, clearcoat: 1 }),
    frame: std(0x2c2f36, { roughness: 0.4, metalness: 0.4 }), white: std(0xf9f9f7, { roughness: 0.35, clearcoat: 0.6 }), steel: std(0xc5cad0, { metalness: 0.85, roughness: 0.3 }),
    black: std(0x17181b, { roughness: 0.25, clearcoat: 1 }), screen: std(0x10141c, { roughness: 0.15, emissive: 0x2a6fd6, emissiveIntensity: 0.0 }),
    sofa: std(0x6f86a8, { roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xb7c8e6) }), cushion: std(0xf8662c, { roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xffc4a0) }),
    rug: std(0xe8ddc8, { roughness: 1 }), leaf: std(0x3f9a3a, { roughness: 0.8 }), leaf2: std(0x6cbf3e, { roughness: 0.8 }), trunk: std(0x7a5232, { roughness: 0.9 }),
    counter: std(0xf2efe8, { roughness: 0.35, clearcoat: 0.5 }), cabinet: std(0x2f4d8a, { roughness: 0.6 }), fridge: std(0xdfe3e7, { metalness: 0.6, roughness: 0.35 }),
    lampShade: std(0xfff3d6, { roughness: 0.8, emissive: 0xffc070, emissiveIntensity: 0.6, transparent: true, opacity: 0.95 }),
    db: std(0xe9ecef, { roughness: 0.4 }), pedestal: std(0xf7f7f5, { roughness: 0.25, clearcoat: 1 }), pedTop: std(0x1d3470, { roughness: 0.35, clearcoat: 0.8 }),
    glow: new THREE.MeshBasicMaterial({ color: 0xffa060 }), glowBlue: new THREE.MeshBasicMaterial({ color: 0x8fb3ff }),
  };
  const box = (w, h, d, mat, x = 0, y = 0, z = 0, parent = root, r = [0, 0, 0]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.set(...r);
    m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  const cyl = (rt, rb, h, mat, x, y, z, parent = root, seg = 32) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const sph = (r, mat, x, y, z, parent = root, s = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat); m.position.set(x, y, z); m.scale.set(...s); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const grp = (x = 0, y = 0, z = 0, parent = root, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };

  // ---------- tabletop + diorama base ----------
  const table = box(90, 1, 90, M.table, 0, -0.5, 0); table.castShadow = false;
  const BY = 0.32;                              // top of the base = ground level of the model
  box(17, 0.26, 15, M.base, 0, 0.13, -1.5);
  box(17.06, 0.05, 15.06, M.stripe, 0, 0.05, -1.5); box(17.1, 0.03, 15.1, M.baseEdge, 0, 0.015, -1.5);
  const lawn = box(16.6, 0.06, 14.6, M.grass, 0, BY - 0.03, -1.5); lawn.castShadow = false;

  // garden path + stepping stones to the door, driveway
  box(1.4, 0.03, 5.2, M.path, -1.2, BY + 0.015, 3.6);
  for (let i = 0; i < 5; i++) cyl(0.32, 0.32, 0.04, M.path, 3.4 + (i % 2) * 0.35, BY + 0.02, 2.4 + i * 0.85);

  // trees, bushes, flowers
  const tree = (x, z, s = 1) => { const g = grp(x, BY, z); cyl(0.09 * s, 0.13 * s, 1.6 * s, M.trunk, 0, 0.8 * s, 0, g, 10);
    sph(0.75 * s, M.leaf, 0, 1.95 * s, 0, g); sph(0.55 * s, M.leaf2, 0.35 * s, 2.3 * s, 0.2 * s, g); sph(0.5 * s, M.leaf, -0.35 * s, 2.2 * s, -0.15 * s, g); return g; };
  tree(-7, 4.4, 1.1); tree(7.1, 4.6, 0.95); tree(-7.3, -7.2, 1.2); tree(7.2, -7.4, 1.0);
  for (const [x, z] of [[-4.5, 2.3], [-3.3, 2.3], [0.6, 2.25], [1.8, 2.25], [5.6, 2.3], [-6.8, 0.5], [6.9, 0.2]]) {
    sph(0.38, M.leaf2, x, BY + 0.28, z, root, [1.2, 0.8, 1]);
    for (let k = 0; k < 4; k++) sph(0.06, std([0xf8662c, 0xffd23f, 0xff5c8a][k % 3]), x + (rnd() - .5) * .6, BY + 0.5, z + (rnd() - .5) * .4, root);
  }
  // little fence along the front edge
  for (let x = -8; x <= 8.01; x += 0.5) box(0.06, 0.45, 0.06, M.white, x, BY + 0.22, 5.65);
  box(16.1, 0.05, 0.05, M.white, 0, BY + 0.36, 5.65); box(16.1, 0.05, 0.05, M.white, 0, BY + 0.16, 5.65);

  // ---------- house ----------
  // footprint x[-6, 6], z[-6, 1.5]; front row z[-2.25, 1.5] (living | kitchen), back row z[-6, -2.25] (utility | bathroom | laundry)
  const H = 2.6, T = 0.14, FY = BY + 0.1;
  box(12.4, 0.1, 7.9, M.base, 0, BY + 0.05, -2.25);                 // slab
  const floors = { living: [-6, 0, -2.25, 1.5, M.floor], kitchen: [0, 6, -2.25, 1.5, M.tileK], utility: [-6, -2, -6, -2.25, M.tileW], laundry: [2, 6, -6, -2.25, M.tileW], bath: [-2, 2, -6, -2.25, M.tileB] };
  for (const [x0, x1, z0, z1, mat] of Object.values(floors)) { const f = box(x1 - x0 - 0.02, 0.02, z1 - z0 - 0.02, mat, (x0 + x1) / 2, FY + 0.01, (z0 + z1) / 2); f.castShadow = false; }

  // walls: named segments so a shot can cut the ones facing the camera
  const walls = {};
  const wall = (name, x0, z0, x1, z1, mat = M.wall, h = H) => {
    const len = Math.hypot(x1 - x0, z1 - z0), g = grp((x0 + x1) / 2, FY, (z0 + z1) / 2, root, -Math.atan2(z1 - z0, x1 - x0));
    const m = box(len + T, h, T, mat, 0, h / 2, 0, g); const cap = box(len + T + 0.01, 0.02, T + 0.01, M.cut, 0, h + 0.01, 0, g);
    walls[name] = { g, m, cap, h }; return g;
  };
  wall('back', -6, -6, 6, -6); wall('left', -6, -6, -6, 1.5); wall('right', 6, -6, 6, 1.5);
  wall('mid', -6, -2.25, 6, -2.25, M.wallIn);
  wall('div1', -2, -6, -2, -2.25, M.wallIn); wall('div2', 2, -6, 2, -2.25, M.wallIn); wall('div3', 0, -2.25, 0, 1.5, M.wallIn);
  wall('front', -6, 1.5, 6, 1.5);
  // exterior details on the full front wall: windows, door, wood cladding strip
  const fr = walls.front.g;
  for (const x of [-4.3, -2.6, 2.4, 4.4]) { box(1.3, 1.2, 0.05, M.glass, x, 1.45, T / 2 + 0.01, fr); box(1.4, 0.07, 0.08, M.frame, x, 2.07, T / 2 + 0.02, fr); box(1.4, 0.07, 0.08, M.frame, x, 0.84, T / 2 + 0.02, fr); }
  box(1.0, 2.1, 0.05, M.wood, -1.2, 1.05, T / 2 + 0.02, fr); sph(0.04, M.steel, -0.85, 1.05, T / 2 + 0.06, fr);
  box(3.2, 2.6, 0.04, M.wood, 0.4 + 0.0, 1.3, T / 2 + 0.02, fr).scale.x = 0.25;
  // roof: flat modern slab with a wood fascia and a raised clerestory box
  const roof = grp(0, FY + H, -2.25);
  box(13.2, 0.22, 8.7, M.roof, 0, 0.11, 0, roof); box(13.24, 0.26, 0.06, M.wood, 0, 0.12, 4.36, roof);
  box(5, 0.9, 3.4, M.wall, -2.5, 0.66, -1.4, roof); box(5.02, 0.12, 3.5, M.roof, -2.5, 1.16, -1.4, roof);
  for (let i = 0; i < 6; i++) box(0.7, 0.4, 0.04, M.glass, -4.4 + i * 0.78, 0.66, 0.32, roof);
  for (let i = 0; i < 5; i++) box(0.9, 0.05, 1.5, M.black, 2 + (i % 3) * 1.1, 0.27, -2 + Math.floor(i / 3) * 1.8, roof, [-0.15, 0, 0]);   // solar panels

  // ---------- rooms ----------
  const appliances = {};
  // living room (x -6…0)
  const L = grp(-3, FY, -0.4);
  box(5.4, 0.01, 2.6, M.rug, 0, 0.02, 0.2, L).castShadow = false;
  const tvUnit = box(2.4, 0.45, 0.45, M.wood, -0.5, 0.23, -1.55, L);
  const tv = grp(-0.5, 0.46, -1.6, L); box(1.7, 1.0, 0.06, M.black, 0, 0.62, 0, tv); appliances.tv = box(1.6, 0.9, 0.02, M.screen, 0, 0.62, 0.035, tv); box(0.3, 0.12, 0.2, M.black, 0, 0.06, 0, tv);
  const sofa = grp(0.2, 0, 1.05, L); box(2.6, 0.42, 0.9, M.sofa, 0, 0.21, 0, sofa); box(2.6, 0.55, 0.25, M.sofa, 0, 0.6, 0.35, sofa);
  box(0.25, 0.6, 0.9, M.sofa, -1.3, 0.3, 0, sofa); box(0.25, 0.6, 0.9, M.sofa, 1.3, 0.3, 0, sofa);
  box(0.5, 0.4, 0.14, M.cushion, -0.7, 0.62, 0.17, sofa, [-0.2, 0, 0.1]); box(0.5, 0.4, 0.14, M.cushion, 0.75, 0.62, 0.17, sofa, [-0.2, 0, -0.1]);
  box(1.1, 0.06, 0.6, M.wood, 0.1, 0.4, -0.05, L); for (const [x, z] of [[-0.4, -0.25], [0.6, -0.25], [-0.4, 0.15], [0.6, 0.15]]) box(0.05, 0.38, 0.05, M.woodDark, x, 0.19, z, L);
  // standing fan
  const fan = appliances.fan = grp(-2.25, 0, -0.75, L, 0.45); cyl(0.25, 0.28, 0.05, M.white, 0, 0.03, 0, fan); cyl(0.03, 0.03, 1.1, M.white, 0, 0.6, 0, fan);
  const fh = grp(0, 1.2, 0.05, fan); cyl(0.32, 0.32, 0.08, M.glowBlue, 0, 0, 0, fh).rotation.x = Math.PI / 2; fh.children[0].material = std(0x9cc8f0, { transparent: true, opacity: 0.55 });
  sph(0.1, M.white, 0, 0, -0.08, fh); for (let i = 0; i < 3; i++) { const b = box(0.1, 0.26, 0.01, M.white, 0, 0.13, 0.02, grp(0, 0, 0.0, fh)); b.parent.rotation.z = i * 2.094; }
  // desk + computer + lamp
  const desk = grp(1.6, 0, -1.3, L); box(1.3, 0.05, 0.6, M.wood, 0, 0.75, 0, desk); for (const x of [-0.6, 0.6]) box(0.05, 0.75, 0.55, M.woodDark, x, 0.375, 0, desk);
  box(0.75, 0.45, 0.04, M.black, -0.1, 1.06, -0.1, desk); appliances.monitor = box(0.7, 0.4, 0.01, M.screen, -0.1, 1.06, -0.075, desk); box(0.08, 0.2, 0.08, M.black, -0.1, 0.85, -0.12, desk);
  box(0.5, 0.02, 0.17, M.white, -0.1, 0.785, 0.13, desk); appliances.computer = desk;
  const lamp = appliances.lamp = grp(-2.0, 0, 1.0, L); cyl(0.18, 0.2, 0.04, M.black, 0, 0.02, 0, lamp); cyl(0.02, 0.02, 1.4, M.black, 0, 0.72, 0, lamp); cyl(0.22, 0.3, 0.35, M.lampShade, 0, 1.45, 0, lamp, 24);
  // kitchen (x 0…6)
  const K = grp(3, FY, -0.4);
  box(5.6, 0.85, 0.65, M.cabinet, 0, 0.425, -1.45, K); box(5.65, 0.05, 0.7, M.counter, 0, 0.87, -1.45, K);
  appliances.upper = box(5.6, 0.7, 0.35, M.cabinet, 0, 2.0, -1.62, K);
  const cook = appliances.cooktop = grp(-0.7, 0.9, -1.45, K); box(0.75, 0.02, 0.5, M.black, 0, 0.0, 0, cook);
  for (const [x, z] of [[-0.18, -0.11], [0.18, -0.11], [-0.18, 0.11], [0.18, 0.11]]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.008, 6, 32), M.glow); r.rotation.x = Math.PI / 2; r.position.set(x, 0.012, z); cook.add(r); r.visible = false; cook.userData.rings = (cook.userData.rings || []).concat(r); }
  const mw = appliances.microwave = grp(1.3, 0.9, -1.48, K); box(0.62, 0.36, 0.42, M.white, 0, 0.18, 0, mw); box(0.4, 0.26, 0.01, M.black, -0.07, 0.18, 0.215, mw); box(0.12, 0.26, 0.01, M.frame, 0.22, 0.18, 0.215, mw);
  appliances.mwLight = box(0.38, 0.24, 0.005, M.glow, -0.07, 0.18, 0.22, mw); appliances.mwLight.visible = false;
  box(0.5, 0.06, 0.4, M.steel, 0.4, 0.88, -1.45, K);                                      // sink
  const fridge = grp(2.4, 0, -1.4, K); box(0.8, 1.9, 0.7, M.fridge, 0, 0.95, 0, fridge); box(0.02, 0.5, 0.03, M.frame, -0.32, 1.2, 0.36, fridge);
  const dt = appliances.dining = grp(-0.3, 0, 0.5, K); box(1.6, 0.05, 0.9, M.wood, 0, 0.75, 0, dt); cyl(0.08, 0.12, 0.72, M.woodDark, 0, 0.36, 0, dt);
  for (const x of [-0.5, 0.5]) for (const s of [-1, 1]) { const c = grp(x, 0, s * 0.7, dt, s > 0 ? Math.PI : 0); box(0.42, 0.04, 0.42, M.cushion, 0, 0.45, 0, c); box(0.42, 0.45, 0.04, M.wood, 0, 0.7, -0.2, c); for (const [a, b] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) box(0.03, 0.45, 0.03, M.woodDark, a, 0.22, b, c); }
  // laundry (x 2…6, back)
  const LA = grp(4, FY, -4.1);
  const wm = appliances.washer = grp(-0.9, 0, -1.3, LA);
  box(0.8, 1.0, 0.75, M.white, 0, 0.5, 0, wm); box(0.8, 0.14, 0.02, M.counter, 0, 0.9, 0.38, wm);
  const door = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 12, 40), M.steel); door.position.set(0, 0.45, 0.39); wm.add(door);
  const dg = new THREE.Mesh(new THREE.CircleGeometry(0.22, 40), std(0x3f6f9a, { roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.4 })); dg.position.set(0, 0.45, 0.385); wm.add(dg);
  sph(0.03, M.black, 0.28, 0.9, 0.4, wm);
  // drum behind the door glass: laundry tumbles while the machine runs (story.js stops it when the RCBO trips)
  { const dr = appliances.drum = new THREE.Group(); dr.position.set(0, 0.45, 0.36); wm.add(dr);
    const back = new THREE.Mesh(new THREE.CircleGeometry(0.21, 32), std(0x9aa3ad, { metalness: 0.6, roughness: 0.4 })); back.position.z = -0.02; dr.add(back);
    [[0xf8662c, 0.1, 0.05, 0.07], [0x3fa9f5, -0.09, 0.08, 0.06], [0xffd23f, 0.02, -0.11, 0.075], [0xffffff, -0.1, -0.06, 0.05], [0x7bd36a, 0.11, -0.07, 0.05]].forEach(([c, x, y, r]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), std(c, { roughness: 0.9 })); m.scale.z = 0.5; m.position.set(x, y, 0); dr.add(m); }); }
  // generic rating sticker on the washer front (illustrative, no brand)
  { const t = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#333'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
      g.fillStyle = '#222'; g.font = 'bold 30px sans-serif'; g.fillText('220V~ 50Hz', 18, 52); g.fillText('2000 W', 18, 96); g.fillStyle = '#c00'; g.fillRect(18, 116, 120, 14); }, [1, 1]);
    const st = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.125), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); st.position.set(0.22, 0.12, 0.381); wm.add(st); appliances.sticker = st; }
  // the appliance earth wire (green-yellow) runs into the wall socket: shown, never touched by anyone
  const ew = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.38, 0.15, -0.2), new THREE.Vector3(0.55, 0.05, -0.3), new THREE.Vector3(0.7, 0.3, -0.38), new THREE.Vector3(0.75, 0.55, -0.4)]), 24, 0.015, 6), std(0x46a83a));
  wm.add(ew); box(0.16, 0.22, 0.04, M.white, 0.75, 0.6, -0.4, wm);
  const shelf = grp(1.0, 0, -1.55, LA); box(1.4, 0.04, 0.35, M.wood, 0, 1.4, 0, shelf); for (let i = 0; i < 4; i++) box(0.16, 0.26, 0.12, std([0xf8662c, 0x3fa9f5, 0xffd23f, 0x7bd36a][i]), -0.5 + i * 0.32, 1.55, 0, shelf);
  cyl(0.28, 0.22, 0.5, std(0xd9c7a3, { roughness: 1 }), 1.1, 0.25, -0.2, LA, 16);
  // bathroom (x -2…2, back)
  const B = grp(0, FY, -4.1);
  const wh = appliances.heater = grp(0.9, 1.25, -1.78, B); box(0.95, 1.7, 0.02, M.tileB, 0, -0.15, -0.08, wh); box(0.45, 0.7, 0.14, M.white, 0, 0, 0, wh); box(0.3, 0.12, 0.01, M.black, 0, 0.17, 0.075, wh); box(0.45, 0.06, 0.145, std(0x2f6fd6), 0, -0.25, 0, wh);
  appliances.heaterLed = box(0.08, 0.04, 0.005, M.glow, -0.06, 0.17, 0.08, wh); appliances.heaterLed.visible = false;
  cyl(0.02, 0.02, 0.9, M.steel, 1.3, 1.0, -1.72, B); cyl(0.12, 0.12, 0.03, M.steel, 1.3, 1.95, -1.6, B);
  box(1.6, 0.06, 1.3, M.tileB, 1.0, 0.03, -1.2, B); box(0.04, 2.0, 1.3, M.glass, 0.2, 1.0, -1.2, B);
  const toilet = grp(-1.2, 0, -1.5, B); box(0.4, 0.45, 0.5, M.white, 0, 0.22, 0.1, toilet); box(0.42, 0.45, 0.18, M.white, 0, 0.6, -0.2, toilet);
  const vanity = grp(-1.0, 0, 0.9, B, Math.PI); box(0.9, 0.8, 0.45, M.wood, 0, 0.4, 0, vanity); box(0.6, 0.06, 0.38, M.white, 0, 0.83, 0, vanity);
  // utility / electrical room (x -6…-2, back): wall-mounted consumer unit + workbench
  const U = grp(-4, FY, -4.1);
  const dbx = appliances.db = grp(-0.6, 1.55, -1.78, U); box(1.0, 0.7, 0.16, M.db, 0, 0, 0, dbx); box(0.92, 0.22, 0.02, M.black, 0, 0.0, 0.085, dbx);
  box(0.92, 0.1, 0.01, std(0x1d3470), 0, 0.27, 0.085, dbx);
  const bench = grp(0.8, 0, -1.3, U); box(1.8, 0.08, 0.8, M.wood, 0, 0.85, 0, bench); for (const [x, z] of [[-0.8, -0.3], [0.8, -0.3], [-0.8, 0.3], [0.8, 0.3]]) box(0.07, 0.85, 0.07, M.woodDark, x, 0.42, z, bench);
  box(1.6, 0.05, 0.6, M.wood, 0, 0.25, 0, bench); box(1.8, 0.9, 0.04, std(0xbfa57d, { roughness: 1 }), 0, 1.4, -0.38, bench);
  for (let i = 0; i < 6; i++) box(0.04, 0.3, 0.02, i % 2 ? M.cushion : M.steel, -0.7 + i * 0.28, 1.45, -0.34, bench);
  // indoor lamp glow (warm)
  const lights = [];
  for (const [x, z, c] of [[-4.4, 0.5, 0xffc27a], [3, -0.6, 0xffd9a0], [4, -4.1, 0xfff0d0], [0, -4.1, 0xe6f1ff], [-4, -4.1, 0xfff0d0]]) {
    const pl = new THREE.PointLight(c, 3, 6, 1.6); pl.position.set(x, FY + 2.2, z); root.add(pl); lights.push(pl);
  }

  // ---------- product pedestals in the garden (premium round stages) ----------
  const pedestals = {};
  const pedestal = (name, x, z, r = 1.1) => {
    const g = grp(x, BY, z); cyl(r, r * 1.06, 0.28, M.pedestal, 0, 0.14, 0, g, 64); cyl(r * 0.96, r * 0.96, 0.03, M.pedTop, 0, 0.295, 0, g, 64);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.97, 0.02, 8, 96), new THREE.MeshBasicMaterial({ color: 0xff8a3c })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.31; g.add(ring);
    const turn = grp(0, 0.31, 0, g); pedestals[name] = { g, turn, ring, top: 0.31 }; return g;
  };
  pedestal('hero', 4.3, 3.9, 1.25); pedestal('lineup', -4.0, 3.9, 1.9);
  for (const p of Object.values(pedestals)) p.g.visible = false;

  // ---------- spots (where actors stand) ----------
  const spots = { ground: BY, floor: FY + 0.02 };

  function setCut(cuts = {}) {           // { wallName: heightOr0 } ; others full height
    for (const [n, w] of Object.entries(walls)) { const h = cuts[n] ?? w.h; w.g.visible = h > 0.01; w.m.scale.y = Math.max(0.01, h / w.h); w.m.position.y = h / 2; w.cap.position.y = h + 0.01;
      if (n === 'front') w.g.children.slice(2).forEach(c => c.visible = h >= w.h - 0.01); }
  }
  setCut();
  return { root, roof, walls, setCut, spots, appliances, pedestals, lights, M, groups: { L, K, LA, B, U } };
}
