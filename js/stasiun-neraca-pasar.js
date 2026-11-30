// Kampung Statistika Nusantara — Stasiun 1: Neraca Pasar (ukuran pemusatan dan penyebaran)
// © 2026 Andi Indra Jaya, S.Stat., M.Stat. · Institut Teknologi Bacharuddin Jusuf Habibie
'use strict';
// ================= Stasiun 1: Neraca Pasar — ukuran pemusatan & penyebaran =================
function lapak(g, x, z, yaw, k = 0) {
  const T = xf(x, z, yaw), Wd = 2.0, Dp = 0.9;
  const tc = T([0, 0, 0]); g.box(tc[0], 0.82, tc[2], Wd, 0.07, Dp, 0x8a5a36, [0, yaw, 0], .05); g.box(tc[0], 0.42, tc[2], Wd * 0.92, 0.7, Dp * 0.85, 0x6b4428, [0, yaw, 0]);
  for (const [px, pz, h] of [[-Wd / 2, -Dp / 2, 2.35], [Wd / 2, -Dp / 2, 2.35], [-Wd / 2, Dp / 2 + 0.4, 2.0], [Wd / 2, Dp / 2 + 0.4, 2.0]]) { const p = T([px, 0, pz]); g.cyl(p[0], h / 2, p[2], 0.035, h, 0xbfa062, { seg: 6 }); }
  const cols = k % 2 ? [0x2f6fb3, 0xf2ece0] : [0xc8352b, 0xf2ece0];
  for (let i = 0; i < 6; i++) { const a = T([-Wd / 2 + (i + 0.5) * Wd / 6 - Wd / 12, 2.36, -Dp / 2]), b = T([-Wd / 2 + (i + 0.5) * Wd / 6 - Wd / 12, 2.0, Dp / 2 + 0.45]);
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; const L = V3.dist(a, b);
    g.box(m[0], m[1], m[2], Wd / 6 + 0.005, 0.02, L, cols[i % 2], [Math.atan2(0.36, Dp + 0.45), yaw, 0]); }
  // dagangan
  const goods = [0xc8352b, 0xe0452e, 0x6a3b8a, 0xe8b33a, 0x7fb342, 0xd9662b];
  for (let i = 0; i < 4; i++) { const p = T([-0.7 + i * 0.47, 0, 0.05]); g.cyl(p[0], 0.92, p[2], 0.17, 0.12, 0xb8925a, { seg: 12 });
    const gc = goods[(i + k) % goods.length]; for (let j = 0; j < 7; j++) g.sph(p[0] + rr(-.1, .1), 0.99 + rr(0, .05), p[2] + rr(-.1, .1), 0.09, 0.07, 0.09, gc, { seg: 7, rings: 5 }); }
  for (let i = 0; i < 2; i++) { const p = T([-0.5 + i * 1.0, 0, Dp / 2 + 0.25]); g.sph(p[0], 0.28, p[2], 0.5, 0.56, 0.42, 0xc2a57a, { seg: 9, rings: 7 }); }
}
function basketMesh(kind) {
  const g = new Geo();
  g.cyl(0, 0.05, 0, 0.075, 0.1, 0xb8925a, { seg: 12, top: 0.5, bot: 0.4 }); g.cyl(0, 0.1, 0, 0.078, 0.014, 0x8a6a3a, { seg: 12 }); g.cyl(0, 0.03, 0, 0.068, 0.012, 0x8a6a3a, { seg: 12 });
  if (kind === 'ikan') { g.sph(0, 0.115, -0.02, 0.13, 0.035, 0.05, 0x9fb6c8, { r: [0, 0.4, 0] }); g.sph(0, 0.125, 0.025, 0.12, 0.035, 0.048, 0xb7c9d6, { r: [0, -0.5, 0] }); }
  else if (kind === 'beras') g.sph(0, 0.1, 0, 0.13, 0.07, 0.13, 0xf4efe3);
  else { srand(77); for (let i = 0; i < 9; i++) { const a = rnd() * TAU, r = rnd() * 0.045; g.rod([Math.cos(a) * r, 0.1, Math.sin(a) * r], [Math.cos(a) * r + rr(-.05, .05), 0.13 + rr(0, .03), Math.sin(a) * r + rr(-.05, .05)], 0.009, i % 3 ? 0xd2321f : 0xe8692a, 5); } }
  return GL.mesh(g);
}

class Pasar extends Station {
  constructor() {
    super('pasar', 'Neraca Pasar', 'Ukuran pemusatan dan penyebaran');
    this.viewDesk = { pos: [0, 0, 4.7], pitch: -0.13 };
    this.c = 0; this.locked = true; this.theta = 0; this.omega = 0; this.prop = 1;
    this.outlier = false; this.show = { mean: false, median: false, mode: false, dev: false };
    this.balanced = false; this.needRebal = false; this.predC = null;
    this.meshes = { cabai: basketMesh('cabai'), ikan: basketMesh('ikan'), beras: basketMesh('beras') };
    this.build(); this.load(CONTENT.pasar.presets[0]);
  }
  X(v) { return -2.0 + 4.0 * (v - this.lo) / (this.hi - this.lo); }
  build() {
    const g = new Geo(); srand(101);
    for (const k of [-1, 1]) { g.rod([k * 2.35, 0, 0], [k * 2.35, 2.78, 0], 0.055, 0xc9a85a, 8); g.rod([k * 2.35, 0, -0.5], [k * 2.35, 1.6, 0], 0.03, 0xb59a50, 6); g.rod([k * 2.35, 0, 0.5], [k * 2.35, 1.6, 0], 0.03, 0xb59a50, 6); }
    g.rod([-2.5, 2.68, 0], [2.5, 2.68, 0], 0.045, 0xc9a85a, 8);
    lapak(g, -3.2, -3.0, 0.25, 0); lapak(g, 0, -3.6, 0, 1); lapak(g, 3.2, -3.0, -0.25, 2); lapak(g, -5.4, 0.2, 1.2, 3); lapak(g, 5.4, 0.2, -1.2, 4);
    for (let i = 0; i < 6; i++) g.box(rr(-4, 4), 0.15, rr(-1.8, -1.2), 0.4, 0.3, 0.3, 0x9a6b3e, [0, rr(0, 1), 0], .1);
    this.decor.add(new SceneNode({ mesh: GL.mesh(g) }));
    // bagian bergerak
    sharedMeshes();
    this.hook = this.exhibit.add(new SceneNode({ mesh: BOX_MESH, scl: [0.12, 0.09, 0.12], tint: hex(0xd9a441) }));
    this.rope = this.exhibit.add(new SceneNode({ mesh: BOX_MESH, scl: [0.018, 1, 0.018], tint: hex(0xe9dcc0) }));
    this.PY = 1.72; this.pivot = this.exhibit.add(new SceneNode({ pos: [0, this.PY, 0] }));
    this.body = this.pivot.add(new SceneNode());
    const bg = new Geo(); bg.box(0, 0, 0, 4.3, 0.07, 0.08, 0x7a4a28, null, 0); bg.sph(-2.17, 0, 0, 0.09, 0.09, 0.09, 0xd9a441); bg.sph(2.17, 0, 0, 0.09, 0.09, 0.09, 0xd9a441);
    this.beam = this.body.add(new SceneNode({ mesh: GL.mesh(bg) }));
    this.beamPick = this.body.add(new SceneNode({ mesh: null, scl: [4.3, 0.28, 0.14], pos: [0, -0.08, 0], pick: 'box', onClick: h => this.clickBeam(h) }));
    this.strip = makePanel(4.2, 0.17, (ctx, W, H) => { ctx.fillStyle = 'rgba(30,20,14,0.92)'; ctx.fillRect(0, 0, W, H); drawAxis(ctx, W, H, this.lo, this.hi, { x0: W * (0.1 / 4.2), x1: W * (4.1 / 4.2), y: H * 0.28, fs: H * 0.44, minor: true, color: PAL.cream }); }, { ppm: 480 });
    this.strip.pos = [0, -0.13, 0.045]; this.body.add(this.strip);
    this.items = this.body.add(new SceneNode()); this.ladder = this.body.add(new SceneNode()); this.marks = this.body.add(new SceneNode());
    this.props = []; for (const k of [-1, 1]) { const p = this.exhibit.add(new SceneNode({ mesh: BOX_MESH, tint: hex(0x5e3b24) })); p.k = k; this.props.push(p); }
    this.balLabel = makeLabel('SEIMBANG', { h: 0.17, bg: PAL.green, color: PAL.ink }); this.balLabel.pos = [0, 2.95, 0.05]; this.balLabel.visible = false; this.exhibit.add(this.balLabel);
    this.lMean = makeLabel('x̄', { h: 0.11, bg: PAL.red }); this.lMed = makeLabel('Me', { h: 0.11, bg: PAL.yellow, color: PAL.ink }); this.lMode = makeLabel('Mo', { h: 0.1, bg: PAL.white, color: PAL.ink });
    this.cMean = new SceneNode({ mesh: GL.mesh(new Geo().cone(0, 0, 0, 0.05, 0.11, 0xc8352b)) }); this.cMed = new SceneNode({ mesh: GL.mesh(new Geo().cone(0, 0, 0, 0.05, 0.11, 0xe8b33a)) });
    this.marks.add(this.lMean, this.lMed, this.lMode, this.cMean, this.cMed);

    const S = (id, label, f, on) => ({ id, label, onClick: f, on });
    this.btn = this.console([0, 0.92, 1.45], [
      [S('ll', '◀◀ Geser', () => this.setC(this.c - this.coarse)), S('l', '◀ Sedikit', () => this.setC(this.c - this.fine)), S('r', 'Sedikit ▶', () => this.setC(this.c + this.fine)), S('rr', 'Geser ▶▶', () => this.setC(this.c + this.coarse))],
      [S('lock', 'Lepas Penyangga', () => this.toggleLock()), S('nakal', 'Sisipkan Pencilan', () => this.toggleOutlier()), S('add', '+ Lapak', () => this.addItem()), S('del', '− Lapak', () => this.delItem())],
      [S('mean', 'Rata-rata', () => this.toggleShow('mean')), S('median', 'Median', () => this.toggleShow('median')), S('mode', 'Modus', () => this.toggleShow('mode')), S('dev', 'Simpangan', () => this.toggleShow('dev'))],
    ], { tilt: -0.85 });
    this.info = this.infoPanel([2.6, 1.68, 0.9], -0.6, 1.45, 1.36, (ctx, W, H) => this.drawInfo(ctx, W, H));
    this.nara([-2.6, 1.68, 0.9], 0.6);
    this.pad([-1.9, 0, 4.3], 'Alun-alun', 'hub'); this.pad([1.9, 0, 4.3], 'Balai Congklak →', 'congklak');
  }
  load(ds) {
    this.ds = ds; this.base = ds.nilai.map(Number); this.outlier = false; this.locked = true; this.theta = 0; this.omega = 0; this.prop = 1;
    this.btn && this.btn.nakal.setOn(false); this.btn && this.btn.lock.setLabel('Lepas Penyangga');
    const k = /ikan/i.test(ds.judul) ? 'ikan' : /beras|gabah|padi/i.test(ds.judul) ? 'beras' : 'cabai'; this.kind = k;
    this.recompute(true);
    this.setC((this.lo + this.hi) / 2);
  }
  values() {
    const v = this.base.slice(); if (this.outlier) { const mx = Math.max(...v), i = v.indexOf(mx); v[i] = this.round(Math.max(mx * 1.6, Stat.median(this.base) * 2.2)); } return v;
  }
  round(v) { const f = this.fine || 1; return +(Math.round(v / f) * f).toFixed(4); }
  recompute(rescale = true) {
    const v = this.vals = this.values();
    const mn = Math.min(...v), mx = Math.max(...v); let span = mx - mn || Math.max(1, mx * 0.2);
    const tick = niceStep(span * 1.3, 8);
    if (rescale || mx > this.hi || mn < this.lo) { this.lo = Math.floor((mn - 0.15 * span) / tick) * tick; this.hi = Math.ceil((mx + 0.15 * span) / tick) * tick; if (this.lo < 0 && mn >= 0) this.lo = 0; }
    this.fine = niceStep(this.hi - this.lo, 40); this.coarse = this.fine * 5;
    this.st = { n: v.length, sum: Stat.sum(v), mean: Stat.mean(v), median: Stat.median(v), modes: Stat.modes(v), range: Stat.range(v), s: Stat.sdS(v), s2: Stat.varS(v) };
    this.balanced = false;
    this.rebuildItems(); this.strip.redraw(); this.layoutMarks(); this.info && this.info.redraw();
  }
  rebuildItems() {
    this.items.clear(); this.ladder.clear();
    const count = {}, mesh = this.meshes[this.kind], mx = Math.max(...this.vals);
    this.vals.forEach((v, i) => {
      const k = count[v] = (count[v] || 0) + 1;
      const nakal = this.outlier && v === mx && i === this.vals.indexOf(mx);
      const n = new SceneNode({ mesh, pos: [this.X(v), 0.035 + (k - 1) * 0.118, 0], tint: nakal ? [1.5, 0.6, 0.5] : [1, 1, 1], pick: 'box', scl: [1, 1, 1] });
      n.onClick = () => App.toast(`${this.ds.item || 'Lapak'} ${i + 1}: ${fmt(v)} ${this.ds.satuan}${nakal ? ' (pencilan)' : ''}`);
      this.items.add(n); n.stack = k;
    });
    // tangga simpangan (xᵢ − x̄)
    if (this.show.dev) {
      const m = this.st.mean, xm = this.X(m), sorted = Stat.sorted(this.vals), top = 0.05 + (Stat.freqMax(this.vals)) * 0.118 + 0.06;
      this.ladder.add(new SceneNode({ mesh: BOX_MESH, pos: [xm, top + sorted.length * 0.02, 0], scl: [0.012, sorted.length * 0.04 + 0.04, 0.012], tint: [1, 1, 1] }));
      if (!this.devLabel) this.devLabel = makeLabel('simpangan xᵢ − x̄  (biru: negatif · merah: positif)', { h: 0.075 });
      this.devLabel.pos = [xm, top + sorted.length * 0.04 + 0.09, 0.02]; this.ladder.add(this.devLabel);
      sorted.forEach((v, j) => { const x = this.X(v), w = Math.abs(x - xm); if (w < 0.004) return;
        this.ladder.add(new SceneNode({ mesh: BOX_MESH, pos: [(x + xm) / 2, top + 0.02 + j * 0.04, 0], scl: [w, 0.024, 0.024], tint: v > m ? hex(0xd9483a) : hex(0x4f8fd0) })); });
    }
  }
  layoutMarks() {
    const s = this.st, y = -0.3;
    this.cMean.pos = [this.X(s.mean), y + 0.07, 0.07]; this.lMean.pos = [this.X(s.mean), y - 0.04, 0.08]; this.lMean.set(`x̄ = ${fmt(s.mean)}`);
    this.cMed.pos = [this.X(s.median), y + 0.07, 0.11]; this.lMed.pos = [this.X(s.median), y - 0.18, 0.1]; this.lMed.set(`Me = ${fmt(s.median)}`);
    const mo = s.modes; this.lMode.set(mo.length ? `Mo = ${mo.map(v => fmt(v)).join('; ')}` : 'tidak ada modus');
    const mf = Stat.freqMax(this.vals); this.lMode.pos = [mo.length ? this.X(mo[0]) : 0, 0.06 + mf * 0.118 + (this.show.dev ? this.vals.length * 0.04 + 0.2 : 0.05), 0.05];
    this.cMean.visible = this.lMean.visible = this.show.mean; this.cMed.visible = this.lMed.visible = this.show.median; this.lMode.visible = this.show.mode;
  }
  setC(v, fromClick) {
    if (!isFinite(v)) return; this.c = clamp(this.round(v), this.lo, this.hi);
    const x = this.X(this.c); this.hook.pos = [x, 2.68, 0]; this.pivot.pos = [x, this.PY, 0]; this.body.pos = [-x, 0, 0];
    this.balanced = false; this.info && this.info.redraw(); fromClick && Sound.click();
  }
  clickBeam(h) { this.setC(this.lo + ((h.u - 0.5) * 4.3 + 2.0) / 4.0 * (this.hi - this.lo), true); }
  toggleLock() {
    this.locked = !this.locked; this.btn.lock.setLabel(this.locked ? 'Lepas Penyangga' : 'Pasang Penyangga');
    if (!this.locked) { this.prop = 1; if (this.predC === null) this.predC = this.c; this.complete(0); }
    else { this.theta = 0; this.omega = 0; this.prop = 1; }
    this.info.redraw();
  }
  toggleOutlier() { this.outlier = !this.outlier; this.btn.nakal.setOn(this.outlier); this.needRebal = this.outlier; this.recompute(false); Sound.soft();
    this.setMsg(this.outlier ? `Satu pedagang menaikkan harganya menjadi ${fmt(Math.max(...this.vals))} ${this.ds.satuan}. Nilai ini adalah pencilan. Perhatikan ke arah mana batang miring. Rata-rata sekarang ${fmt(this.st.mean)}, sedangkan median ${fmt(this.st.median)}.` : 'Pencilan sudah dihapus; harga kembali seperti semula.'); }
  toggleShow(k) { this.show[k] = !this.show[k]; this.btn[k].setOn(this.show[k]); this.rebuildItems(); this.layoutMarks(); }
  addItem() { if (this.base.length >= 14) return App.toast('Maksimal 14 lapak.'); const m = Stat.median(this.base), s = Stat.sdS(this.base) || m * 0.05; this.base.push(this.round(m + (rnd() * 2 - 1) * s * 1.2)); this.recompute(false); }
  delItem() { if (this.base.length <= 3) return App.toast('Minimal 3 lapak.'); this.base.pop(); this.recompute(false); }
  update(dt) {
    super.update(dt);
    const target = this.locked ? 0 : -clamp((this.X(this.st.mean) - this.X(this.c)) * 0.5, -0.2, 0.2);
    for (let i = 0; i < 2; i++) { const h = Math.min(dt, 0.05) / 2; this.omega += ((target - this.theta) * 26 - this.omega * 5.2) * h; this.theta += this.omega * h; }
    this.pivot.rot[2] = this.theta;
    this.prop = this.locked ? 1 : Math.max(0, this.prop - dt * 2.5);
    for (const p of this.props) { const hgt = (this.PY - 0.05) * this.prop + 0.001; p.pos = [p.k * 1.9, hgt / 2, 0]; p.scl = [0.06, hgt, 0.06]; p.visible = this.prop > 0.01; }
    const top = 2.66, bot = this.PY + 0.04; this.rope.pos = [this.X(this.c), (top + bot) / 2, 0]; this.rope.scl[1] = top - bot;
    const tol = this.fine * 0.5 + 1e-9, bal = !this.locked && Math.abs(this.st.mean - this.c) <= tol && Math.abs(this.omega) < 0.06;
    if (bal && !this.balanced) {
      this.balanced = true; Sound.gong(0.35); this.info.redraw();
      if (!this.done[1]) { this.complete(1); this.setMsg(`Seimbang! Titik gantung berada di ${fmt(this.c)}, sama dengan rata-rata x̄ = ${fmt(this.st.mean)}. Prediksi awalmu ${fmt(this.predC)}. Pada titik ini jumlah selisih Σ(xᵢ − c) bernilai nol; karena itu rata-rata disebut titik seimbang. Sekarang tekan "Sisipkan Pencilan".`); }
      if (this.outlier && this.needRebal) { this.needRebal = false; this.complete(2); this.setMsg(`Dengan adanya pencilan, titik seimbang pindah ke ${fmt(this.st.mean)}, sedangkan median tetap ${fmt(this.st.median)}. Ukuran mana yang lebih mewakili harga umum? Tuliskan jawabanmu di refleksi.`); }
    } else if (!bal && this.balanced && Math.abs(this.st.mean - this.c) > tol) { this.balanced = false; this.info.redraw(); }
    this.balLabel.visible = this.balanced; this.balLabel.pos[0] = this.X(this.c);
  }
  drawInfo(ctx, W, H) {
    if (!this.st) return;
    const s = this.st, pad = W * 0.06; let y = H * 0.11;
    ctx.font = `800 ${H * 0.046}px ${FONT}`; for (const l of wrapLines(ctx, this.ds.judul, W - pad * 2).slice(0, 2)) { txt(ctx, l, pad, y, H * 0.046, PAL.yellow, 800); y += H * 0.052; }
    txt(ctx, `${this.ds.tempat || ''} · ${this.ds.satuan} · ${this.caseNote}`, pad, y, H * 0.029, PAL.muted, 600); y += H * 0.07;
    const mom = this.vals.reduce((a, v) => a + (v - this.c), 0);
    const status = this.locked ? 'Ditahan penyangga' : this.balanced ? 'Seimbang' : (s.mean > this.c ? 'Miring ke kanan' : 'Miring ke kiri');
    y = drawRows(ctx, W, [['Banyak data n', String(s.n)], ['Rata-rata x̄', fmt(s.mean), '#ff9c8f'], ['Median', fmt(s.median), PAL.yellow],
      ['Modus', s.modes.length ? s.modes.map(v => fmt(v)).join('; ') : 'tidak ada'], ['Jangkauan', fmt(s.range)], ['Simpangan baku s', fmt(s.s)], ['Varians s²', fmt(s.s2)], '-',
      ['Titik gantung c', fmt(this.c)], ['Jumlah selisih Σ(xᵢ − c)', fmt(mom), Math.abs(mom) < 1e-9 ? PAL.green : PAL.white], ['Status batang', status, this.balanced ? PAL.green : PAL.white]], y, H * 0.04);
    ctx.font = `600 ${H * 0.028}px ${FONT}`;
    for (const l of wrapLines(ctx, 'Data terurut: ' + Stat.sorted(this.vals).map(v => fmt(v)).join(', '), W - pad * 2).slice(0, 2)) { txt(ctx, l, pad, y, H * 0.028, PAL.cream, 600); y += H * 0.036; }
  }
  hint() {
    const s = this.st;
    if (this.locked) return 'Anggap setiap keranjang sebagai beban yang sama berat. Pada harga berapa titik gantung harus dipasang agar beban di kiri dan kanan seimbang? Pasang titik gantung pada tebakanmu, lalu tekan "Lepas Penyangga".';
    if (!this.balanced) return s.mean > this.c ? `Batang miring ke kanan karena keranjang di sebelah kanan titik gantung lebih berpengaruh (Σ(xᵢ − c) = ${fmt(this.vals.reduce((a, v) => a + v - this.c, 0))} > 0). Geser titik gantung ke kanan sedikit demi sedikit.` : `Batang miring ke kiri karena Σ(xᵢ − c) = ${fmt(this.vals.reduce((a, v) => a + v - this.c, 0))} < 0. Geser titik gantung ke kiri.`;
    if (!this.outlier) return `Batang sudah datar di ${fmt(this.c)}. Bandingkan dengan nilai x̄ pada papan catatan. Sekarang tekan "Sisipkan Pencilan". Menurutmu, titik seimbang akan bergeser jauh atau sedikit? Bagaimana dengan median?`;
    return `Dengan pencilan, x̄ = ${fmt(s.mean)}, sedangkan median = ${fmt(s.median)}. Nyalakan tombol "Rata-rata" dan "Median" untuk melihat posisinya. Ukuran mana yang lebih mewakili harga di sebagian besar lapak?`;
  }
  context() {
    const s = this.st; return { stasiun: 'Neraca Pasar', topik: this.topic, konsep: this.content.concept, data: { judul: this.ds.judul, tempat: this.ds.tempat, satuan: this.ds.satuan, nilai: this.vals },
      statistik: { n: s.n, rata_rata: +s.mean.toFixed(4), median: s.median, modus: s.modes, jangkauan: s.range, simpangan_baku: +s.s.toFixed(4), varians: +s.s2.toFixed(4) },
      keadaan: { titik_gantung: this.c, ditahan_penyangga: this.locked, seimbang: this.balanced, ada_pencilan: this.outlier, prediksi_awal: this.predC }, misi_selesai: this.done };
  }
  applyCase(o) {
    const v = (o.nilai || []).map(Number).filter(x => isFinite(x) && x > 0 && x < 1e7);
    if (v.length < 4) return false;
    this.load({ judul: String(o.judul || 'Kasus baru').slice(0, 80), tempat: String(o.tempat || '').slice(0, 60), satuan: String(o.satuan || '').slice(0, 24), item: String(o.item || 'Lapak').slice(0, 16), nilai: v.slice(0, 14) });
    return true;
  }
}
