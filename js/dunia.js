// Kampung Statistika Nusantara — Dunia kampung: langit, tanah, pepohonan, rumah panggung, gapura
// © 2026 Andi Indra Jaya, S.Stat., M.Stat. · Institut Teknologi Bacharuddin Jusuf Habibie
'use strict';
// ================= Dunia: langit, tanah, gunung, pepohonan tropis, bangunan Nusantara =================
const RING = 18;
const STATION_ANG = { pasar: 0, congklak: -Math.PI / 2, arisan: Math.PI, sawah: Math.PI / 2 };
const stationPos = a => [-Math.sin(a) * RING, 0, -Math.cos(a) * RING];

// segitiga berpermukaan datar (normal per segitiga)
function addTris(g, pts, col, hint) {
  const c = typeof col === 'number' ? hex(col) : col;
  for (let i = 0; i < pts.length; i += 3) {
    const a = pts[i], b = pts[i + 1], d = pts[i + 2];
    const u = V3.sub(b, a), v = V3.sub(d, a);
    let n = V3.norm([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]);
    if (hint && n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] < 0) n = [-n[0], -n[1], -n[2]];
    const base = g.P.length / 3;
    for (const p of [a, b, d]) { g.P.push(...p); g.N.push(...n); g.C.push(...c); g.U.push(0, 0); }
    g.I.push(base, base + 1, base + 2);
  }
}
// papan panjang: kotak dengan sumbu-z dari a ke b
function plank(g, a, b, w, t, col, jit) {
  const d = V3.sub(b, a), L = V3.len(d); if (L < 1e-6) return;
  const yaw = Math.atan2(d[0], d[2]), pitch = -Math.asin(clamp(d[1] / L, -1, 1));
  g.add(PRIM.box, M.trs(_tm, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [pitch, yaw, 0], [w, t, L]), col, jit);
}
// transformasi titik lokal bangunan (yaw + posisi)
function xf(x, z, yaw) { const c = Math.cos(yaw), s = Math.sin(yaw); return (p) => [x + c * p[0] + s * p[2], p[1], z - s * p[0] + c * p[2]]; }

// atap pelana dengan ujung bubungan melengkung naik (khas rumah panggung Nusantara)
function saddleRoof(g, T, cy, len, wid, h, curve, col, over = 0.5) {
  const nu = 10, L = len + over * 2;
  const P = (u, v, side) => { const k = (2 * u / L); const ridge = cy + h + curve * k * k * k * k; const eave = cy + curve * 0.35 * k * k;
    return T([u, lerp(ridge, eave, v), side * v * (wid / 2 + over)]); };
  for (const side of [-1, 1]) for (let i = 0; i < nu; i++) {
    const u0 = -L / 2 + L * i / nu, u1 = -L / 2 + L * (i + 1) / nu;
    const a = P(u0, 0, side), b = P(u1, 0, side), c = P(u1, 1, side), d = P(u0, 1, side);
    addTris(g, [a, b, c, a, c, d], col, [0, 1, 0]);
  }
  return P;
}
function rumahPanggung(g, x, z, yaw, opt = {}) {
  const T = xf(x, z, yaw), W = opt.w || 5, D = opt.d || 4, stilt = opt.stilt || 1.7, wallH = 2.1, curve = opt.curve ?? 0.9;
  const wood = opt.wood || 0x7a4e2f, dark = 0x4a2e1c;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const p = T([-W / 2 + 0.2 + i * (W - 0.4) / 2, 0, -D / 2 + 0.2 + j * (D - 0.4) / 2]); g.cyl(p[0], stilt / 2, p[2], 0.11, stilt, dark, { seg: 8, jit: 0.15 }); }
  const fl = T([0, 0, 0]); g.box(fl[0], stilt + 0.08, fl[2], W + 0.3, 0.16, D + 0.3, 0x5e3b24, [0, yaw, 0]);
  g.box(fl[0], stilt + 0.16 + wallH / 2, fl[2], W, wallH, D, wood, [0, yaw, 0], 0.05);
  // jendela dan pintu
  for (const k of [-1, 1]) { const p = T([k * W * 0.28, 0, D / 2 + 0.01]); g.box(p[0], stilt + 1.25, p[2], 0.7, 0.6, 0.04, 0x2a1a10, [0, yaw, 0]); }
  const dp = T([0, 0, D / 2 + 0.01]); g.box(dp[0], stilt + 0.95, dp[2], 0.75, 1.55, 0.05, 0x3a2416, [0, yaw, 0]);
  // tangga
  for (let s = 0; s < 6; s++) { const p = T([0, 0, D / 2 + 0.35 + s * 0.22]); g.box(p[0], stilt - s * 0.28, p[2], 0.9, 0.05, 0.22, 0x6b4428, [0, yaw, 0]); }
  // dinding segitiga (tadah angin) depan-belakang
  const top = stilt + 0.16 + wallH;
  for (const k of [-1, 1]) addTris(g, [T([-W / 2, top, k * D / 2]), T([W / 2, top, k * D / 2]), T([0, top + 1.5, k * D / 2 * 0.98])], 0x8c5a35);
  // atap: bubungan sejajar sumbu-z lokal → putar 90°
  const T2 = p => T([p[2], p[1], p[0]]);
  saddleRoof(g, T2, top - 0.1, D, W, 1.65, curve, opt.roof || 0x3b2d25);
  // ornamen silang di ujung bubungan
  for (const k of [-1, 1]) { const b = T([0, top + 1.5 + curve, k * (D / 2 + 0.45)]); g.box(b[0], b[1] + 0.25, b[2], 0.06, 0.7, 0.06, 0xd9a441, [0, yaw, 0.5]); g.box(b[0], b[1] + 0.25, b[2], 0.06, 0.7, 0.06, 0xd9a441, [0, yaw, -0.5]); }
}
function kelapa(g, x, z, s = 1) {
  const h = rr(5.5, 8) * s, lean = rr(0, TAU), lx = Math.sin(lean), lz = Math.cos(lean), seg = 7; let prev = [x, 0, z];
  for (let i = 1; i <= seg; i++) { const t = i / seg, off = t * t * 1.1 * s; const p = [x + lx * off, h * t, z + lz * off]; g.rod(prev, p, (0.2 - 0.07 * t) * s, 0x8b6c4c, 7); prev = p; }
  const top = prev, n = 8, a0 = rnd() * TAU;
  for (let i = 0; i < n; i++) {
    const a = a0 + i / n * TAU, ca = Math.cos(a), sa = Math.sin(a), col = rnd() < 0.5 ? 0x4e8a2c : 0x5f9a33;
    const p1 = [top[0] + ca * 1.1 * s, top[1] + 0.35 * s, top[2] + sa * 1.1 * s], p2 = [p1[0] + ca * 1.1 * s, p1[1] - 0.2 * s, p1[2] + sa * 1.1 * s], p3 = [p2[0] + ca * 0.9 * s, p2[1] - 0.75 * s, p2[2] + sa * 0.9 * s];
    plank(g, top, p1, 0.6 * s, 0.03, col); plank(g, p1, p2, 0.55 * s, 0.03, col); plank(g, p2, p3, 0.32 * s, 0.03, col);
  }
  for (let i = 0; i < 3; i++) { const a = rnd() * TAU; g.sph(top[0] + Math.cos(a) * 0.22, top[1] - 0.25, top[2] + Math.sin(a) * 0.22, 0.26, 0.3, 0.26, 0x6d7d2a, { seg: 8, rings: 6 }); }
}
function pisang(g, x, z) {
  const h = rr(1.4, 2); g.cyl(x, h / 2, z, 0.12, h, 0x7d9a3e, { seg: 8 });
  for (let i = 0; i < 6; i++) { const a = rnd() * TAU, ca = Math.cos(a), sa = Math.sin(a); const top = [x, h, z];
    const p1 = [x + ca * 0.6, h + 0.55, z + sa * 0.6], p2 = [x + ca * 1.3, h + 0.2, z + sa * 1.3];
    plank(g, top, p1, 0.45, 0.02, 0x76b33c); plank(g, p1, p2, 0.42, 0.02, 0x6aa634); }
}
function semak(g, x, z, s = 1) { for (let i = 0; i < 4; i++) g.sph(x + rr(-.5, .5) * s, rr(0.25, 0.55) * s, z + rr(-.5, .5) * s, rr(.7, 1.1) * s, rr(.55, .8) * s, rr(.7, 1.1) * s, rnd() < .5 ? 0x3f7a2e : 0x4c8a34, { seg: 9, rings: 6, jit: 0.2 }); }
function bambu(g, x, z) {
  for (let i = 0; i < 8; i++) { const bx = x + rr(-.5, .5), bz = z + rr(-.5, .5), h = rr(4.5, 7.5), lx = rr(-.5, .5), lz = rr(-.5, .5);
    g.rod([bx, 0, bz], [bx + lx, h, bz + lz], 0.045, rnd() < .5 ? 0x9fb24a : 0xc0ae58, 6);
    for (let k = 0; k < 3; k++) { const t = rr(.55, .95); g.sph(bx + lx * t + rr(-.4, .4), h * t, bz + lz * t + rr(-.4, .4), 0.9, 0.35, 0.9, 0x5f9a3a, { seg: 7, rings: 5 }); } }
}
function beringin(g, x, z) {
  g.cyl(x, 2.2, z, 0.7, 4.4, 0x6a5440, { seg: 12, jit: .1 });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.rod([x + Math.cos(a) * 2.2, 0, z + Math.sin(a) * 2.2], [x + Math.cos(a) * 0.4, 3.6, z + Math.sin(a) * 0.4], 0.06, 0x7a6450, 5); }
  for (let i = 0; i < 16; i++) { const a = rnd() * TAU, r = rr(0, 3.2); g.sph(x + Math.cos(a) * r, rr(5, 7.5), z + Math.sin(a) * r, rr(3, 4.5), rr(2.2, 3), rr(3, 4.5), rnd() < .5 ? 0x2f5f2a : 0x3b6e2f, { seg: 10, rings: 7, jit: .25 }); }
}
function obor(g, x, z) { g.cyl(x, 0.9, z, 0.035, 1.8, 0xb39a5a, { seg: 6 }); g.cyl(x, 1.86, z, 0.06, 0.14, 0x5a3a20, { seg: 8 }); }
function gapura(g, x, z, yaw) {
  const T = xf(x, z, yaw);
  for (const k of [-1, 1]) { const p = T([k * 1.8, 0, 0]);
    g.box(p[0], 1.4, p[2], 0.6, 2.8, 0.6, 0xa4553a, [0, yaw, 0], .08); g.box(p[0], 2.9, p[2], 0.8, 0.2, 0.8, 0x8d4630, [0, yaw, 0]);
    g.box(p[0], 3.15, p[2], 0.55, 0.3, 0.55, 0xa4553a, [0, yaw, 0]); g.box(p[0], 3.4, p[2], 0.3, 0.2, 0.3, 0xe0b04a, [0, yaw, 0]); }
  const c = T([0, 0, 0]); g.box(c[0], 3.05, c[2], 3.6, 0.22, 0.3, 0x5c3a24, [0, yaw, 0]);
}

const World = {
  root: new SceneNode({ name: 'world' }), sky: null, flames: [],
  build() {
    srand(2024);
    // --- langit (kubah gradasi senja tropis) ---
    const sg = new Geo(); sg.add(primSphere(32, 16), M.trs(_tm, [0, 0, 0], [0, 0, 0], [900, 900, 900]), 0xffffff);
    const top = hex(0x5d9fd0), hor = hex(0xf4c9a0), low = hex(0xe9b98e);
    for (let i = 0; i < sg.P.length; i += 3) { const y = sg.P[i + 1] / 450; const t = Math.pow(clamp(y, 0, 1), 0.55); const c = y < 0 ? low : [lerp(hor[0], top[0], t), lerp(hor[1], top[1], t), lerp(hor[2], top[2], t)]; sg.C[i] = c[0]; sg.C[i + 1] = c[1]; sg.C[i + 2] = c[2]; }
    this.sky = new SceneNode({ mesh: GL.mesh(sg), emis: 1, noFog: true, name: 'sky' });
    const sd = V3.norm([-0.85, 0.16, -0.5]); const sun = new Geo().sph(sd[0] * 380, sd[1] * 380, sd[2] * 380, 30, 30, 30, 0xfff1c9);
    this.sky.add(new SceneNode({ mesh: GL.mesh(sun), emis: 1, noFog: true }));
    // awan
    const cg = new Geo();
    for (let i = 0; i < 14; i++) { const a = rnd() * TAU, r = rr(160, 300), y = rr(55, 95), x = Math.cos(a) * r, z = Math.sin(a) * r;
      for (let k = 0; k < 5; k++) cg.sph(x + rr(-20, 20), y + rr(-3, 4), z + rr(-12, 12), rr(25, 45), rr(9, 15), rr(18, 30), 0xfff6ea, { seg: 10, rings: 6 }); }
    this.sky.add(new SceneNode({ mesh: GL.mesh(cg), emis: 0.75, noFog: true }));

    // --- tanah ---
    const N = 90, S = 200, gg = new Geo();
    const pts = Object.values(STATION_ANG).map(stationPos);
    const dSeg = (x, z, b) => { const L2 = b[0] * b[0] + b[2] * b[2]; const t = clamp((x * b[0] + z * b[2]) / L2, 0, 1); return Math.hypot(x - b[0] * t, z - b[2] * t); };
    const grassA = hex(0x6e9a3c), grassB = hex(0x8aa84a), soil = hex(0xb08a5a), brick = hex(0xb4644a), brick2 = hex(0x9d533d), earth = hex(0xa9875c);
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const x = -S / 2 + S * i / N, z = -S / 2 + S * j / N; const d = Math.hypot(x, z);
      const y = d > 40 ? Math.pow((d - 40) / 60, 2) * 6 * (0.6 + 0.4 * Math.sin(x * 0.08) * Math.cos(z * 0.07)) : 0;
      gg.P.push(x, y - 0.002, z); gg.N.push(0, 1, 0); gg.U.push(0, 0);
      let c = rnd() < 0.5 ? grassA : grassB; const nn = 0.92 + rnd() * 0.12; c = c.map(v => v * nn);
      let minPath = 99; for (const p of pts) minPath = Math.min(minPath, dSeg(x, z, p));
      if (minPath < 1.6) c = soil;
      for (const p of pts) if (Math.hypot(x - p[0], z - p[2]) < 8.5) c = earth.map(v => v * (0.95 + rnd() * 0.08));
      if (d < 8.5) c = ((Math.floor(x / 1.1) + Math.floor(z / 1.1)) % 2) ? brick : brick2;
      gg.C.push(...c);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; gg.I.push(a, c, b, b, c, d); }
    this.root.add(new SceneNode({ mesh: GL.mesh(gg), name: 'ground' }));

    // --- gunung (siluet gunung api Nusantara) ---
    const mg = new Geo();
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + rr(-.1, .1), r = rr(150, 230), h = rr(35, 85) * (i % 5 === 0 ? 1.6 : 1);
      mg.cyl(Math.cos(a) * r, h / 2 - 2, Math.sin(a) * r, rr(45, 80), h, rnd() < .5 ? 0x5f7f5a : 0x6b8a63, { seg: 9, top: 0.06, caps: false, jit: .1 }); }
    this.root.add(new SceneNode({ mesh: GL.mesh(mg), name: 'mountains' }));

    // --- vegetasi & rumah penduduk ---
    const vg = new Geo();
    const ok = (x, z) => { if (Math.hypot(x, z) < 10) return false; for (const p of pts) { if (Math.hypot(x - p[0], z - p[2]) < 10) return false; if (dSeg(x, z, p) < 3) return false; } return true; };
    let placed = 0, tries = 0;
    while (placed < 70 && tries < 2000) { tries++; const a = rnd() * TAU, r = rr(10, 60), x = Math.cos(a) * r, z = Math.sin(a) * r; if (!ok(x, z)) continue; placed++;
      const k = rnd(); if (k < 0.45) kelapa(vg, x, z, rr(.85, 1.15)); else if (k < 0.65) pisang(vg, x, z); else if (k < 0.85) semak(vg, x, z, rr(.8, 1.4)); else bambu(vg, x, z); }
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU + rr(-.15, .15), r = rr(26, 36), x = Math.cos(a) * r, z = Math.sin(a) * r; if (!ok(x, z)) continue; rumahPanggung(vg, x, z, Math.atan2(-x, -z) + Math.PI, { curve: rr(.4, 1.1) }); }
    beringin(vg, -6.5, -3.5);
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; obor(vg, Math.cos(a) * 8, Math.sin(a) * 8); this.flames.push([Math.cos(a) * 8, 2.0, Math.sin(a) * 8]); }
    for (const [id, a] of Object.entries(STATION_ANG)) { const p = stationPos(a), gp = [p[0] + Math.sin(a) * 6.4, 0, p[2] + Math.cos(a) * 6.4]; gapura(vg, gp[0], gp[2], a); }
    this.root.add(new SceneNode({ mesh: GL.mesh(vg), name: 'veg' }));
    // nyala obor
    const fg = new Geo(); for (const f of this.flames) fg.cone(f[0], f[1], f[2], 0.07, 0.24, 0xffa23a, { seg: 7 });
    this.flame = this.root.add(new SceneNode({ mesh: GL.mesh(fg), emis: 1 }));
    // label gapura
    for (const [id, a] of Object.entries(STATION_ANG)) { const p = stationPos(a);
      const lbl = makeLabel(STATION_LABEL[id], { h: 0.34, bg: 'rgba(44,30,22,0.95)', color: PAL.yellow, lod: 60 });
      lbl.pos = [p[0] + Math.sin(a) * 6.6, 3.05, p[2] + Math.cos(a) * 6.6]; lbl.rot = [0, a, 0]; this.root.add(lbl);
      const lbl2 = makeLabel(STATION_LABEL[id], { h: 0.34, bg: 'rgba(44,30,22,0.95)', color: PAL.yellow, lod: 60 });
      lbl2.pos = [p[0] + Math.sin(a) * 6.2, 3.05, p[2] + Math.cos(a) * 6.2]; lbl2.rot = [0, a + Math.PI, 0]; this.root.add(lbl2); }
  },
};
const STATION_LABEL = { pasar: 'Neraca Pasar', congklak: 'Balai Congklak', arisan: 'Rumah Arisan', sawah: 'Sawah Subak' };
