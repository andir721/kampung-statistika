// Kampung Statistika Nusantara — Stasiun 2: Balai Congklak (binomial dan pendekatan normal)
// © 2026 Andi Indra Jaya, S.Stat., M.Stat. · Institut Teknologi Bacharuddin Jusuf Habibie
'use strict';
// ================= Stasiun 2: Balai Congklak — papan Galton, peluang binomial & pendekatan normal =================
const SEED_COLS = [0x7a4a2a, 0x8c5a33, 0xd8c7a6, 0x6b3f22, 0xe6d6b8, 0x9a6a3c].map(hex);
function pendopo(g) {
  g.box(0, -0.12, -0.3, 9, 0.28, 7.6, 0x9c8f7c, null, .04);
  for (let i = -4; i <= 4; i++) g.box(i, 0.021, -0.3, 0.02, 0.004, 7.6, 0x857967);
  for (const [x, z] of [[-3.8, -3.6], [3.8, -3.6], [-3.8, 2.6], [3.8, 2.6]]) { g.cyl(x, 2.0, z, 0.14, 4.0, 0x7a3b22, { seg: 10 }); g.box(x, 0.12, z, 0.42, 0.24, 0.42, 0xd9a441); g.box(x, 3.95, z, 0.36, 0.14, 0.36, 0xd9a441); }
  for (const z of [-3.6, 2.6]) g.box(0, 4.05, z, 7.9, 0.16, 0.2, 0x6a3420); for (const x of [-3.8, 3.8]) g.box(x, 4.05, -0.5, 0.2, 0.16, 6.4, 0x6a3420);
  g.cyl(0, 4.65, -0.5, 1, 1.25, 0x8f3f2a, { seg: 4, top: 0.27, bot: 0.66, r: [0, Math.PI / 4, 0], zs: 0.85, caps: false });
  g.cyl(0, 6.0, -0.5, 1, 1.5, 0x7d3624, { seg: 4, top: 0.0, bot: 0.3, r: [0, Math.PI / 4, 0], zs: 0.85 });
  g.box(0, 5.27, -0.5, 3.0, 0.05, 2.5, 0x5a2a1a);
  g.sph(0, 6.8, -0.5, 0.16, 0.25, 0.16, 0xe8b33a);
  // perangkat bonang (gamelan) di sisi balai
  g.box(4.4, 0.45, -1.2, 0.5, 0.06, 1.6, 0x6a3420); for (const k of [-1, 1]) g.box(4.4 + k * 0.22, 0.22, -1.2, 0.05, 0.44, 1.6, 0x6a3420);
  for (let i = 0; i < 6; i++) { g.sph(4.4, 0.53, -1.85 + i * 0.26, 0.2, 0.1, 0.2, 0xc9a24a); g.sph(4.4, 0.6, -1.85 + i * 0.26, 0.06, 0.05, 0.06, 0xa8832e); }
  // tikar
  g.box(-2.8, 0.025, 1.6, 1.6, 0.01, 1.1, 0xc9b27a); g.box(2.8, 0.025, 1.6, 1.6, 0.01, 1.1, 0xb59b62);
}

class Congklak extends Station {
  constructor() {
    super('congklak', 'Balai Congklak', 'Peluang, distribusi binomial, dan pendekatan normal');
    this.viewDesk = { pos: [0, 0, 4.8], pitch: 0.07, eye: 0.12 };
    this.rows = 8; this.p = 0.5; this.counts = []; this.N = 0; this.fly = []; this.pending = 0; this.spawnT = 0;
    this.pred = null; this.nSinceP = 0; this.showNorm = false; this.showBin = false; this.presetI = 0; this.label = 'banyak belokan ke kanan';
    this.ctxText = CONTENT.congklak.presets[0].konteks; this.title2 = CONTENT.congklak.presets[0].judul;
    this.W = 3.0; this.topY = 3.15; this.tubeBot = 0.74; this.levelH = 0.03;
    this.build(); this.layout();
  }
  build() {
    const g = new Geo(); srand(202); pendopo(g); this.decor.add(new SceneNode({ mesh: GL.mesh(g) }));
    // papan belakang berukir (motif geometris)
    this.back = makePanel(3.5, 2.95, (ctx, W, H) => {
      const gr = ctx.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#4a2c1b'); gr.addColorStop(1, '#2e1a10'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 60; i++) { ctx.strokeStyle = `rgba(0,0,0,${0.05 + Math.random() * 0.06})`; ctx.lineWidth = 2; ctx.beginPath(); const y = Math.random() * H; ctx.moveTo(0, y); ctx.bezierCurveTo(W * .3, y + 20, W * .6, y - 20, W, y + 10); ctx.stroke(); }
      const b = H * 0.04; tumpal(ctx, 0, 0, W, b); tumpal(ctx, 0, H - b, W, b, true);
      ctx.save(); ctx.translate(0, H); ctx.rotate(-Math.PI / 2); tumpal(ctx, 0, 0, H, b); ctx.restore();
      ctx.save(); ctx.translate(W, 0); ctx.rotate(Math.PI / 2); tumpal(ctx, 0, 0, H, b); ctx.restore();
      txt(ctx, 'PAPAN CONGKLAK GALTON', W / 2, H * 0.1, H * 0.035, PAL.yellow, 800, 'center');
    }, { ppm: 300 });
    this.back.pos = [0, 0.72 + 2.95 / 2 - 0.05, -0.14]; this.back.order = 5; this.exhibit.add(this.back);
    const bg = new Geo(); bg.box(0, this.back.pos[1], -0.18, 3.6, 3.05, 0.06, 0x2a170d);
    // papan congklak (dasar penampung)
    bg.sph(0, 0.62, 0, 3.75, 0.24, 0.55, 0x8a5530, { seg: 24, rings: 8 }); bg.box(0, 0.36, 0, 3.0, 0.5, 0.3, 0x6b3f22);
    for (const k of [-1, 1]) bg.sph(k * 1.72, 0.72, 0, 0.3, 0.05, 0.32, 0x24140b);
    bg.cone(0, this.topY + 0.33, 0, 0.13, 0.22, 0xb08a4a, { r: [Math.PI, 0, 0], seg: 12 }); bg.sph(0, this.topY + 0.56, 0, 0.3, 0.26, 0.24, 0xc4a06a, { seg: 10, rings: 7 });
    this.exhibit.add(new SceneNode({ mesh: GL.mesh(bg) }));
    this.pegNode = this.exhibit.add(new SceneNode({ mesh: GL.mesh(new Geo().box(0, 0, 0, .01, .01, .01, 0), true) }));
    this.curveNode = this.exhibit.add(new SceneNode({ mesh: GL.mesh(new Geo().box(0, 0, 0, .01, .01, .01, 0), true), emis: 0.6, visible: false }));
    this.binNode = this.exhibit.add(new SceneNode({ mesh: GL.mesh(new Geo().box(0, 0, 0, .01, .01, .01, 0), true), emis: 0.5, visible: false }));
    this.tubes = this.exhibit.add(new SceneNode()); this.holes = this.exhibit.add(new SceneNode());
    const sg = new Geo(); sg.add(primSphere(8, 6), M.trs(_tm, [0, 0, 0], [0, 0, 0], [0.042, 0.028, 0.036]), 0xffffff);
    this.seedMesh = GL.instanced(sg, 7000); this.seedNode = this.exhibit.add(new SceneNode({ mesh: this.seedMesh }));
    this.predLabel = makeLabel('Prediksimu', { h: 0.1, bg: PAL.yellow, color: PAL.ink }); this.predLabel.visible = false; this.exhibit.add(this.predLabel);
    const S = (id, label, f, on) => ({ id, label, onClick: f, on });
    this.btn = this.console([0, 0.8, 1.6], [
      [S('d1', 'Jatuhkan 1', () => this.drop(1)), S('d10', 'Jatuhkan 10', () => this.drop(10)), S('d100', 'Jatuhkan 100', () => this.drop(100)), S('d500', '+500 Sekaligus', () => this.instant(500))],
      [S('rm', 'Baris −', () => this.setRows(this.rows - 1)), S('rp', 'Baris +', () => this.setRows(this.rows + 1)), S('pm', 'p −', () => this.setP(this.p - 0.1)), S('pp', 'p +', () => this.setP(this.p + 0.1))],
      [S('norm', 'Kurva Normal', () => { this.showNorm = !this.showNorm; this.btn.norm.setOn(this.showNorm); this.curveDirty = true; }), S('bin', 'Teori Binomial', () => { this.showBin = !this.showBin; this.btn.bin.setOn(this.showBin); this.curveDirty = true; }),
        S('clr', 'Kosongkan', () => this.clear(true)), S('ctx', 'Ganti Cerita', () => this.nextPreset())],
    ], { tilt: -1.0 });
    this.info = this.infoPanel([2.75, 1.68, 0.9], -0.6, 1.45, 1.36, (ctx, W, H) => this.drawInfo(ctx, W, H));
    this.nara([-2.75, 1.68, 0.9], 0.6);
    this.pad([-1.9, 0, 4.3], 'Alun-alun', 'hub'); this.pad([1.9, 0, 4.3], 'Rumah Arisan →', 'arisan');
  }
  get d() { return this.W / (this.rows + 1); }
  get dy() { return Math.min(0.17, 1.45 / this.rows); }
  binX(b) { return (b - this.rows / 2) * this.d; }
  layout() {
    const R = this.rows, d = this.d, dy = this.dy, g = new Geo();
    for (let k = 0; k < R; k++) for (let j = 0; j <= k; j++) { const x = (j - k / 2) * d, y = this.topY - k * dy;
      g.cyl(x, y, -0.03, 0.021, 0.12, 0xd9b36a, { seg: 8, r: [Math.PI / 2, 0, 0] }); g.cyl(x, y, 0.035, 0.03, 0.012, 0xe8c27a, { seg: 8, r: [Math.PI / 2, 0, 0] }); }
    GL.updateMesh(this.pegNode.mesh, g);
    this.tubeTop = this.topY - (R - 1) * dy - 0.13; this.tubeH = this.tubeTop - this.tubeBot;
    this.across = Math.max(1, Math.floor((d * 0.84) / 0.046)); this.perLevel = this.across * 2;
    this.levels = Math.max(4, Math.floor((this.tubeH - 0.02) / this.levelH)); this.cap = this.levels * this.perLevel;
    this.tubes.clear(); this.holes.clear();
    for (let b = 0; b <= R; b++) {
      const t = new SceneNode({ mesh: BOX_MESH, pos: [this.binX(b), this.tubeBot + this.tubeH / 2, 0], scl: [d * 0.9, this.tubeH, 0.11], alpha: 0.07, tint: [0.85, 0.95, 1], depthWrite: false, pick: 'box' });
      t.onClick = () => this.setPred(b); t.onHover = h => { t.alpha = h ? 0.22 : (this.pred === b ? 0.25 : 0.07); };
      this.tubes.add(t);
      this.holes.add(new SceneNode({ mesh: DISC_MESH, pos: [this.binX(b), 0.735, 0], scl: [d * 0.75, 0.02, 0.2], tint: hex(0x24140b) }));
    }
    this.clear(false); this.markPred();
  }
  clear(user) { this.counts = new Array(this.rows + 1).fill(0); this.N = 0; this.fly = []; this.pending = 0; this.nSinceP = 0; this.scaleK = 1; this.rebuildStacks(); this.curveDirty = true; this.info && this.info.redraw(); if (user) Sound.soft(); }
  setRows(r) { r = clamp(r, 4, 12); if (r === this.rows) return; this.rows = r; this.pred = null; this.layout(); App.toast(`Baris pasak = ${r} → ${r + 1} lubang. Papan dikosongkan.`); }
  setP(p) { p = clamp(Math.round(p * 20) / 20, 0.05, 0.95); if (Math.abs(p - this.p) < 1e-9) return; this.p = p; this.clear(false); App.toast(`Peluang belok kanan p = ${fmt(p)}. Papan dikosongkan.`); }
  setPred(b) { this.pred = b; this.markPred(); Sound.click(); if (!this.done[0]) { this.complete(0); this.setMsg(`Prediksimu: lubang dengan ${b} kali belok kanan. Menurut teori, peluangnya ${fmt(Stat.binom(this.rows, b, this.p) * 100, 1)}%. Sekarang uji dengan menjatuhkan biji.`); } this.info.redraw(); }
  markPred() { this.tubes.children.forEach((t, i) => { t.alpha = i === this.pred ? 0.25 : 0.07; t.tint = i === this.pred ? [1, 0.85, 0.4] : [0.8, 0.92, 1]; });
    this.predLabel.visible = this.pred !== null; if (this.pred !== null) this.predLabel.pos = [this.binX(this.pred), this.tubeTop + 0.07, 0.08]; }
  nextPreset() { const P = CONTENT.congklak.presets; this.presetI = (this.presetI + 1) % P.length; this.applyCase(P[this.presetI], true); }
  drop(n) { this.pending += n; Sound.click(); }
  instant(n) { for (let i = 0; i < n; i++) { let r = 0; for (let k = 0; k < this.rows; k++) if (Math.random() < this.p) r++; this.land(r, true); } this.rebuildStacks(); Sound.shake(); }
  land(b, bulk) {
    this.counts[b]++; this.N++; this.nSinceP++;
    const mx = Math.max(...this.counts), k = Math.max(1, Math.ceil(mx / this.cap));
    if (k !== this.scaleK) { this.scaleK = k; if (!bulk) this.rebuildStacks(); }
    else if (!bulk && (this.counts[b] - 1) % k === 0) this.addStack(b, Math.floor((this.counts[b] - 1) / k));
    this.curveDirty = true; this.infoDirty = true;
    if (!bulk) Sound.tick();
    if (this.N >= 200 && !this.done[1]) { this.complete(1); const mb = this.counts.indexOf(mx);
      this.setMsg(`Sudah ${this.N} biji dijatuhkan. Lubang terbanyak adalah lubang ${mb} (${mb} kali belok kanan)${this.pred !== null ? (this.pred === mb ? ', sesuai prediksimu' : `, sedangkan prediksimu lubang ${this.pred}`) : ''}. Rata-rata hasil percobaan ${fmt(this.emp().mean)}, sedangkan rata-rata teori np = ${fmt(this.rows * this.p)}. Sekarang ubah nilai p.`); }
    if (Math.abs(this.p - 0.5) > 1e-9 && this.nSinceP >= 200 && !this.done[2]) { this.complete(2); this.setMsg(`Dengan p = ${fmt(this.p)}, puncak bergeser ke sekitar np = ${fmt(this.rows * this.p)} dan sebarannya menjadi tidak simetris (ekor lebih panjang ke ${this.p > 0.5 ? 'kiri' : 'kanan'}). Mengapa bentuk lonceng muncul? Tuliskan jawabanmu di refleksi.`); }
  }
  stackPos(b, i) {
    const lv = Math.floor(i / this.perLevel), j = i % this.perLevel, col = j % this.across, row = Math.floor(j / this.across);
    const h = ((b * 73856093) ^ (i * 19349663)) >>> 0;
    return [this.binX(b) + (col - (this.across - 1) / 2) * 0.046 + ((h % 100) / 100 - 0.5) * 0.008, this.tubeBot + 0.016 + Math.min(lv, this.levels - 1) * this.levelH, row ? 0.022 : -0.022, h];
  }
  addStack(b, i) { const I = this.seedMesh.inst; if (this.nStack >= I.max - 200) return; const p = this.stackPos(b, i), o = this.nStack * 4, c = this.nStack * 3, col = SEED_COLS[p[3] % SEED_COLS.length];
    I.off[o] = p[0]; I.off[o + 1] = p[1]; I.off[o + 2] = p[2]; I.off[o + 3] = 1; I.col[c] = col[0]; I.col[c + 1] = col[1]; I.col[c + 2] = col[2]; this.nStack++; }
  rebuildStacks() { this.nStack = 0; for (let b = 0; b <= this.rows; b++) { const n = Math.floor((this.counts[b] || 0) / this.scaleK + 1e-9); for (let i = 0; i < n; i++) this.addStack(b, i); } }
  emp() { let s = 0, s2 = 0; this.counts.forEach((c, b) => { s += c * b; s2 += c * b * b; }); const m = this.N ? s / this.N : NaN; return { mean: m, sd: this.N > 1 ? Math.sqrt((s2 - this.N * m * m) / (this.N - 1)) : NaN }; }
  hAt(count) { return (count / this.scaleK) / this.perLevel * this.levelH; }
  rebuildCurves() {
    const g = new Geo(), R = this.rows, p = this.p, N = this.N;
    if (this.showNorm && N > 0) { const mu = R * p, sd = Math.sqrt(R * p * (1 - p)); let prev = null;
      for (let i = 0; i <= 80; i++) { const xb = -0.5 + (R + 1) * i / 80, y = this.tubeBot + Math.min(this.tubeH, this.hAt(N * Stat.normPdf(xb, mu, sd))); const pt = [this.binX(xb), y, 0.075];
        if (prev) plank(g, prev, pt, 0.018, 0.018, 0xe0412f); prev = pt; } }
    GL.updateMesh(this.curveNode.mesh, g); this.curveNode.visible = this.showNorm && N > 0;
    const g2 = new Geo();
    if (this.showBin && N > 0) for (let b = 0; b <= R; b++) { const y = this.tubeBot + Math.min(this.tubeH, this.hAt(N * Stat.binom(R, b, p))); g2.box(this.binX(b), y, 0.07, this.d * 0.8, 0.014, 0.02, 0xf0c040); }
    GL.updateMesh(this.binNode.mesh, g2); this.binNode.visible = this.showBin && N > 0;
    this.curveDirty = false;
  }
  update(dt) {
    super.update(dt);
    if (this.pending > 0) { this.spawnT -= dt; const rate = this.pending > 30 ? 0.035 : 0.09;
      while (this.spawnT <= 0 && this.pending > 0 && this.fly.length < 160) { this.spawnT += rate; this.pending--; this.fly.push({ s: -1, r: 0, k: 0, dir: 0, x: 0, y: this.topY + 0.22, vy: 0, c: SEED_COLS[Math.floor(Math.random() * SEED_COLS.length)] }); } }
    const R = this.rows, d = this.d, dy = this.dy, sp = 13;
    for (let i = this.fly.length - 1; i >= 0; i--) {
      const f = this.fly[i];
      if (f.s < 0) { f.s += dt * 6; if (f.s >= 0) { f.s = 0; f.k = 0; f.dir = Math.random() < this.p ? 1 : 0; } f.x = 0; f.y = lerp(this.topY + 0.22, this.topY + 0.04, Math.min(1, f.s + 1)); continue; }
      if (f.s < R) {
        f.s += dt * sp;
        while (Math.floor(f.s) > f.k && f.k < R) { f.r += f.dir; f.k++; f.dir = f.k < R ? (Math.random() < this.p ? 1 : 0) : 0; }
        if (f.s >= R) { f.s = R; f.x = this.binX(f.r); f.y = this.topY - (R - 1) * dy - 0.06; f.vy = 0; continue; }
        const kk = f.k, t = f.s - kk, x0 = (f.r - kk / 2) * d, x1 = (f.r + f.dir - (kk + 1) / 2) * d, y0 = this.topY - kk * dy + 0.035, y1 = this.topY - (kk + 1) * dy + 0.035;
        f.x = lerp(x0, x1, t); f.y = lerp(y0, y1, t) + Math.sin(Math.PI * t) * 0.045; continue;
      }
      // jatuh bebas ke tumpukan
      f.vy += 9.8 * dt; f.y -= f.vy * dt;
      const tgt = this.tubeBot + 0.016 + this.hAt(this.counts[f.r]);
      if (f.y <= tgt) { this.fly.splice(i, 1); this.land(f.r, false); }
    }
    const I = this.seedMesh.inst; let n = this.nStack;
    for (const f of this.fly) { if (n >= I.max) break; const o = n * 4, c = n * 3; I.off[o] = f.x; I.off[o + 1] = f.y; I.off[o + 2] = 0; I.off[o + 3] = 1; I.col[c] = f.c[0]; I.col[c + 1] = f.c[1]; I.col[c + 2] = f.c[2]; n++; }
    I.n = n; GL.pushInst(this.seedMesh);
    this._ct = (this._ct || 0) - dt; if (this._ct <= 0 && (this.curveDirty || this.infoDirty)) { this._ct = 0.25; if (this.curveDirty) this.rebuildCurves(); if (this.infoDirty) { this.infoDirty = false; this.info.redraw(); } }
  }
  drawInfo(ctx, W, H) {
    const R = this.rows, p = this.p, e = this.emp(), pad = W * 0.06; let y = H * 0.11;
    ctx.font = `800 ${H * 0.046}px ${FONT}`; for (const l of wrapLines(ctx, this.title2, W - pad * 2).slice(0, 2)) { txt(ctx, l, pad, y, H * 0.046, PAL.yellow, 800); y += H * 0.052; }
    ctx.font = `600 ${H * 0.028}px ${FONT}`; for (const l of wrapLines(ctx, this.ctxText, W - pad * 2).slice(0, 3)) { txt(ctx, l, pad, y, H * 0.028, PAL.muted, 600); y += H * 0.036; }
    y += H * 0.03;
    const mx = Math.max(...this.counts); const mb = this.N ? this.counts.indexOf(mx) : null;
    y = drawRows(ctx, W, [['Baris pasak n · lubang', `${R} · ${R + 1}`], ['Peluang ke kanan p', fmt(p)], ['Biji dijatuhkan N', String(this.N)], '-',
      ['Rata-rata percobaan', fmt(e.mean, 3), '#ff9c8f'], ['Teori np', fmt(R * p, 3), PAL.yellow], ['Simp. baku percobaan', fmt(e.sd, 3), '#ff9c8f'], ['Teori √(np(1−p))', fmt(Math.sqrt(R * p * (1 - p)), 3), PAL.yellow], '-',
      ['Lubang terbanyak', mb === null ? '–' : `${mb} (${mx} biji)`], ['Prediksimu', this.pred === null ? 'belum dipilih' : `${this.pred} · teori ${fmt(Stat.binom(R, this.pred, p) * 100, 1)}%`],
      ['Skala tumpukan', this.scaleK > 1 ? `1 biji = ${this.scaleK}` : '1 biji = 1']], y, H * 0.039);
    txt(ctx, `Sumbu lubang: ${this.label} (0 … ${R})`, pad, y, H * 0.028, PAL.cream, 600);
  }
  hint() {
    const R = this.rows, p = this.p;
    if (this.pred === null) return 'Hitung jalurnya. Lubang paling pinggir hanya punya satu jalur (selalu kiri atau selalu kanan). Lubang mana yang dapat dicapai oleh paling banyak kombinasi kiri–kanan? Tunjuk tabungnya sebagai prediksi.';
    if (this.N < 200) return `Dengan sedikit biji, bentuknya masih tidak beraturan. Jatuhkan lebih banyak biji: pola akan muncul setelah banyak percobaan (hukum bilangan besar). Baru ${this.N} biji yang dijatuhkan.`;
    if (Math.abs(p - 0.5) < 1e-9) return `Bentuknya simetris di sekitar np = ${fmt(R * p)}. Sebelum mengubah p, tebak dulu: jika p = 0,7, ke mana puncaknya bergeser, dan ekor mana yang lebih panjang?`;
    return `Dengan p = ${fmt(p)}, teori memberi rata-rata np = ${fmt(R * p)} dan simpangan baku √(np(1−p)) = ${fmt(Math.sqrt(R * p * (1 - p)))}. Bandingkan dengan hasil percobaan pada papan catatan. Nyalakan "Kurva Normal": seberapa cocok bentuknya?`;
  }
  context() { const e = this.emp(); return { stasiun: 'Balai Congklak (papan Galton)', topik: this.topic, konsep: this.content.concept, konteks_cerita: this.ctxText,
    pengaturan: { baris_pasak: this.rows, peluang_kanan: this.p, jumlah_lubang: this.rows + 1 }, hasil: { N: this.N, frekuensi_per_lubang: this.counts, rata_rata_empiris: +(e.mean || 0).toFixed(4), sd_empiris: +(e.sd || 0).toFixed(4) },
    teori: { np: this.rows * this.p, sd: +Math.sqrt(this.rows * this.p * (1 - this.p)).toFixed(4) }, prediksi_lubang: this.pred, misi_selesai: this.done }; }
  applyCase(o, silent) {
    const r = Math.round(Number(o.baris)), p = Number(o.p ?? o.peluang);
    if (!(r >= 4 && r <= 12) || !(p > 0 && p < 1)) return false;
    this.title2 = String(o.judul || 'Kasus baru').slice(0, 80); this.ctxText = String(o.konteks || '').slice(0, 260); this.label = String(o.label || 'banyak belokan ke kanan').slice(0, 48);
    this.rows = r; this.p = clamp(Math.round(p * 20) / 20, 0.05, 0.95); this.pred = null; this.layout();
    if (!silent) Sound.soft(); return true;
  }
}
