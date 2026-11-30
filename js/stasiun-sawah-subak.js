// Kampung Statistika Nusantara — Stasiun 4: Sawah Subak (korelasi dan regresi linear)
// © 2026 Andi Indra Jaya, S.Stat., M.Stat. · Institut Teknologi Bacharuddin Jusuf Habibie
'use strict';
// ================= Stasiun 4: Sawah Subak — korelasi & regresi linear (kuadrat terkecil) =================
const PHI = -0.96; // kemiringan bidang sawah (≈ 55° dari vertikal)
function riceMesh() {
  const g = new Geo(); srand(404);
  for (let i = 0; i < 9; i++) { const a = rnd() * TAU, r = rnd() * 0.03, h = rr(0.18, 0.3), lx = Math.cos(a) * rr(0.02, 0.07), lz = Math.sin(a) * rr(0.02, 0.07);
    g.rod([Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * r + lx, h, Math.sin(a) * r + lz], 0.006, rnd() < .5 ? 0x6fa83a : 0x82b84a, 4);
    if (i % 3 === 0) g.sph(Math.cos(a) * r + lx * 1.1, h + 0.015, Math.sin(a) * r + lz * 1.1, 0.025, 0.05, 0.025, 0xd9b44a, { seg: 6, rings: 4 }); }
  return GL.mesh(g);
}
function petakTex() {
  const ct = new CanvasTex(128, 128), c = ct.ctx;
  c.fillStyle = 'rgba(90,170,200,0.42)'; c.fillRect(0, 0, 128, 128);
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(10, 30 + i * 22); c.quadraticCurveTo(64, 22 + i * 22, 118, 30 + i * 22); c.stroke(); }
  c.strokeStyle = 'rgba(122,84,46,0.95)'; c.lineWidth = 10; c.strokeRect(5, 5, 118, 118);
  return ct.upload();
}
class Sawah extends Station {
  constructor() {
    super('sawah', 'Sawah Subak', 'Korelasi dan regresi linear');
    this.viewDesk = { pos: [0, 0.9, 4.35], pitch: -0.33, eye: 0.45 };
    this.viewLocal = { pos: [0, 0.9, 3.45], yaw: 0 };
    this.show = { sq: true, res: true, ols: false, ctr: false }; this.pred = null; this.presetI = 0;
    this.build(); this.load(CONTENT.sawah.presets[0]);
  }
  build() {
    const g = new Geo(); srand(505);
    // anjungan bambu pengamatan
    g.box(0, 0.86, 3.4, 4.8, 0.08, 2.1, 0xc2a35e, null, .05); for (let i = -11; i <= 11; i++) g.box(i * 0.21, 0.905, 3.4, 0.012, 0.01, 2.1, 0xa08447);
    for (const [x, z] of [[-2.3, 2.45], [2.3, 2.45], [-2.3, 4.35], [2.3, 4.35], [0, 2.45], [0, 4.35]]) g.cyl(x, 0.43, z, 0.06, 0.86, 0x9c8140, { seg: 7 });
    g.rod([-2.35, 1.85, 2.42], [2.35, 1.85, 2.42], 0.035, 0xc9a85a, 8); g.rod([-2.35, 1.4, 2.42], [2.35, 1.4, 2.42], 0.025, 0xc9a85a, 8);
    for (const x of [-2.35, -1.2, 1.2, 2.35]) g.rod([x, 0.9, 2.42], [x, 1.87, 2.42], 0.03, 0xb59a50, 6);
    for (let s = 0; s < 4; s++) g.box(0, 0.68 - s * 0.22, 4.65 + s * 0.28, 1.0, 0.05, 0.28, 0xa08447);
    // lereng di bawah bidang sawah
    const c0 = [0, 1.55, -1.2], up = [0, Math.cos(PHI), Math.sin(PHI)], W = 2.6;
    const at = (x, ly) => [x, c0[1] + up[1] * ly, c0[2] + up[2] * ly];
    const bl = at(-W, -1.7), br = at(W, -1.7), tl = at(-W, 1.7), tr = at(W, 1.7);
    const gb = (p) => [p[0], 0, p[2]];
    addTris(g, [gb(bl), gb(br), br, gb(bl), br, bl], 0x6b4a2c, [0, 0, 1]); addTris(g, [bl, tl, gb(tl), bl, gb(tl), gb(bl)], 0x5e4026, [-1, 0, 0]); addTris(g, [br, gb(br), gb(tr), br, gb(tr), tr], 0x5e4026, [1, 0, 0]);
    g.box(0, 0.12, (bl[2] + tl[2]) / 2, 5.4, 0.24, Math.abs(bl[2] - tl[2]) + 0.2, 0x5a3e24);
    // terasering di belakang
    for (let i = 0; i < 9; i++) { const z = -3.2 - i * 1.6, y = 1.6 + i * 0.55, w = 16 + i * 3;
      g.box(0, y / 2, z, w, y, 1.62, 0x6b4a2c); g.box(0, y + 0.01, z, w - 0.2, 0.03, 1.4, i % 2 ? 0x8fc0b8 : 0x7fb37a); g.box(0, y + 0.06, z + 0.75, w, 0.1, 0.12, 0x5f9a3a);
      for (let k = 0; k < 26; k++) g.cone(rr(-w / 2 + 1, w / 2 - 1), y + 0.12, z + rr(-0.5, 0.5), 0.09, 0.26, 0x6fae3a, { seg: 5 }); }
    for (let i = 0; i < 8; i++) kelapa(g, (i % 2 ? 1 : -1) * rr(8, 11), -3 - i * 1.6, 0.9);
    // pondok & orang-orangan sawah
    g.box(5.2, 1.2, -1.2, 1.6, 0.08, 1.4, 0x8a6a3a); for (const [x, z] of [[4.5, -1.8], [5.9, -1.8], [4.5, -0.6], [5.9, -0.6]]) g.cyl(x, 0.6, z, 0.05, 1.2, 0x7a5a32, { seg: 6 });
    saddleRoof(g, p => [5.2 + p[0], p[1], -1.2 + p[2]], 2.2, 1.6, 1.4, 0.7, 0.25, 0xa88b52, 0.2);
    g.rod([-4.6, 0, -1.0], [-4.6, 1.7, -1.0], 0.03, 0x8a6a3a); g.rod([-5.1, 1.3, -1.0], [-4.1, 1.3, -1.0], 0.025, 0x8a6a3a); g.sph(-4.6, 1.75, -1.0, 0.2, 0.2, 0.2, 0xd8c08a); g.cone(-4.6, 1.95, -1.0, 0.32, 0.18, 0xc9a85a, { seg: 12 }); g.box(-4.6, 1.15, -1.0, 0.4, 0.5, 0.12, 0xc8352b);
    this.decor.add(new SceneNode({ mesh: GL.mesh(g) }));
    // bidang data (sawah miring)
    this.plot = this.exhibit.add(new SceneNode({ pos: c0, rot: [PHI, 0, 0] }));
    this.plotTex = makePanel(5.2, 3.4, (ctx, W, H) => this.drawPlot(ctx, W, H), { ppm: 300 }); this.plotTex.order = 5; this.plot.add(this.plotTex);
    this.petak = petakTex(); this.rice = riceMesh();
    const lg = new Geo(); lg.add(primCyl(10, .5, .5, true), M.trs(_tm, [0, 0, 0], [0, 0, Math.PI / 2], [0.06, 1, 0.06]), 0xc9a85a);
    for (let i = 0; i < 12; i++) lg.add(primCyl(10, .5, .5, true), M.trs(_tm, [-0.48 + i * 0.087, 0, 0], [0, 0, Math.PI / 2], [0.068, 0.012, 0.068]), 0x8a7a3a);
    this.lineMesh = GL.mesh(lg);
    this.dyn = this.plot.add(new SceneNode());
    this.line = this.plot.add(new SceneNode({ mesh: this.lineMesh })); this.olsLine = this.plot.add(new SceneNode({ mesh: this.lineMesh, tint: [1.25, 1.0, 0.35], emis: 0.3, visible: false }));
    this.ctr = this.plot.add(new SceneNode({ visible: false })); const cg = new Geo(); cg.rod([0, 0, 0], [0, 0.42, 0], 0.012, 0x5a3a20); cg.box(0.07, 0.36, 0, 0.14, 0.08, 0.005, 0xc8352b); cg.box(0.07, 0.36, 0.004, 0.14, 0.04, 0.005, 0xf3ead8);
    this.ctr.add(new SceneNode({ mesh: GL.mesh(cg), rot: [-PHI, 0, 0] })); this.ctrLabel = makeLabel('(x̄, ȳ)', { h: 0.1 }); this.ctrLabel.pos = [0, 0.12, 0.42]; this.ctrLabel.rot = [-PHI, 0, 0]; this.ctr.add(this.ctrLabel);
    const S = (id, label, f, on, repeat) => ({ id, label, onClick: f, on, repeat });
    this.btn = this.console([0, 1.75, 2.62], [
      [S('up', 'Naik ↑', () => this.shift(1), 0, 1), S('dn', 'Turun ↓', () => this.shift(-1), 0, 1), S('ccw', 'Putar ↺', () => this.rotate(1), 0, 1), S('cw', 'Putar ↻', () => this.rotate(-1), 0, 1)],
      [S('sq', 'Petak Kuadrat', () => this.tog('sq'), true), S('res', 'Residu', () => this.tog('res'), true), S('ols', 'Garis Terbaik', () => this.tog('ols')), S('ctr', 'Titik Pusat', () => this.tog('ctr'))],
      [S('pos', 'Prediksi: Positif', () => this.setPred(1)), S('neg', 'Prediksi: Negatif', () => this.setPred(-1)), S('data', 'Ganti Data', () => this.nextPreset()), S('rst', 'Ulang Garis', () => this.resetLine())],
    ], { tilt: -0.95, bw: 0.4, bh: 0.135 });
    for (const [id, b] of Object.entries(this.btn)) b.repeat = ['up', 'dn', 'ccw', 'cw'].includes(id);
    this.info = this.infoPanel([3.7, 1.95, -0.3], -0.72, 1.75, 1.62, (ctx, W, H) => this.drawInfo(ctx, W, H));
    this.nara([-3.7, 1.95, -0.3], 0.72, 1.2);
    this.pad([-1.55, 0.9, 4.05], 'Alun-alun', 'hub'); this.pad([1.55, 0.9, 4.05], 'Neraca Pasar →', 'pasar');
  }
  mx(x) { return -2.35 + 4.7 * (x - this.xlo) / (this.xhi - this.xlo); }
  my(y) { return -1.45 + 2.9 * (y - this.ylo) / (this.yhi - this.ylo); }
  load(ds) {
    this.ds = ds; this.x = ds.x.map(Number); this.y = ds.y.map(Number);
    const ext = (a) => { const mn = Math.min(...a), mx = Math.max(...a), sp = mx - mn || 1, st = niceStep(sp * 1.2, 6); return [Math.floor((mn - 0.08 * sp) / st) * st, Math.ceil((mx + 0.08 * sp) / st) * st]; };
    [this.xlo, this.xhi] = ext(this.x); [this.ylo, this.yhi] = ext(this.y);
    this.o = Stat.ols(this.x, this.y); this.pred = null; this.btn.pos.setOn(false); this.btn.neg.setOn(false);
    this.show.ols = false; this.btn.ols.setOn(false); this.olsLine.visible = false;
    this.plot.children.filter(c => c.isPoint).forEach(c => this.plot.remove(c));
    this.x.forEach((x, i) => { const pn = new SceneNode({ pos: [this.mx(x), this.my(this.y[i]), 0], name: 'pt' }); pn.isPoint = true;
      pn.add(new SceneNode({ mesh: this.rice, rot: [-PHI, 0, 0], scl: [1.1, 1.1, 1.1] })); pn.add(new SceneNode({ mesh: DISC_MESH, rot: [Math.PI / 2, 0, 0], scl: [0.075, 0.012, 0.075], tint: [1, 0.97, 0.88], emis: 0.3 }));
      const hit = new SceneNode({ mesh: null, scl: [0.16, 0.16, 0.2], pick: 'box' }); hit.onClick = () => App.toast(`Petak ${i + 1}: ${this.ds.lx} ${fmt(x)} ${this.ds.ux}, ${this.ds.ly} ${fmt(this.y[i])} ${this.ds.uy}`); pn.add(hit);
      this.plot.add(pn); });
    this.plotTex.redraw(); this.resetLine();
  }
  resetLine() { this.b1 = 0; this.b0 = (this.ylo + this.yhi) / 2; this.layoutLine(); }
  xp() { return (this.xlo + this.xhi) / 2; }
  shift(dir) { this.b0 += dir * (this.yhi - this.ylo) / 50; this.layoutLine(); }
  rotate(dir) { const yp = this.b0 + this.b1 * this.xp(); this.b1 += dir * ((this.yhi - this.ylo) / (this.xhi - this.xlo)) / 40; this.b0 = yp - this.b1 * this.xp(); this.layoutLine(); }
  tog(k) {
    if (k === 'ols' && !this.show.ols && !this.done[1]) { App.toast('Coba atur garismu sendiri dulu sampai SSE paling banyak 110% dari minimum.'); Sound.error(); return; }
    this.show[k] = !this.show[k]; this.btn[k].setOn(this.show[k]);
    if (k === 'ols' && this.show.ols) { this.complete(2); this.setMsg(`Garis terbaik (OLS): ŷ = ${fmt(this.o.b0, 3)} + ${fmt(this.o.b1, 4)}x. Garis ini melewati titik pusat (x̄; ȳ) = (${fmt(this.o.xbar)}; ${fmt(this.o.ybar)}). Korelasi r = ${fmt(this.o.r, 3)} dan R² = ${fmt(this.o.r2, 3)}. Jelaskan arti b₁ dalam konteks sawah di refleksimu.`); }
    this.layoutLine();
  }
  setPred(s) { this.pred = s; this.btn.pos.setOn(s > 0); this.btn.neg.setOn(s < 0); Sound.click();
    if (!this.done[0]) { this.complete(0); this.setMsg(`Prediksimu: hubungan ${s > 0 ? 'positif' : 'negatif'}. Sekarang uji dengan mengatur garis bambu. Cari kemiringan yang membuat petak-petak air paling kecil.`); }
    this.info.redraw(); }
  nextPreset() { const P = CONTENT.sawah.presets; this.presetI = (this.presetI + 1) % P.length; this.caseNote = ILUS; this.load(P[this.presetI]); App.toast('Data diganti: ' + P[this.presetI].judul); }
  placeLine(node, b0, b1) {
    // potong garis pada rentang bidang
    let xa = this.xlo, xb = this.xhi; const yL = this.ylo + (this.yhi - this.ylo) * (0.05 / 2.9), yH = this.yhi - (this.yhi - this.ylo) * (0.05 / 2.9);
    if (Math.abs(b1) > 1e-12) { const x1 = (yL - b0) / b1, x2 = (yH - b0) / b1; const lo = Math.min(x1, x2), hi = Math.max(x1, x2); xa = Math.max(xa, lo); xb = Math.min(xb, hi); }
    if (xb <= xa) { node.visible = false; return; }
    const p = [this.mx(xa), this.my(b0 + b1 * xa)], q = [this.mx(xb), this.my(b0 + b1 * xb)];
    node.pos = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0.04]; node.rot = [0, 0, Math.atan2(q[1] - p[1], q[0] - p[0])]; node.scl = [Math.hypot(q[0] - p[0], q[1] - p[1]), 1, 1];
  }
  layoutLine() {
    this.line.visible = true; this.placeLine(this.line, this.b0, this.b1);
    this.olsLine.visible = this.show.ols; if (this.show.ols) this.placeLine(this.olsLine, this.o.b0, this.o.b1);
    this.ctr.visible = this.show.ctr; this.ctr.pos = [this.mx(this.o.xbar), this.my(this.o.ybar), 0.01];
    this.dyn.clear();
    this.x.forEach((x, i) => {
      const yh = this.b0 + this.b1 * x, a = this.my(this.y[i]), b = this.my(yh), s = Math.abs(a - b), px = this.mx(x);
      if (this.show.res && s > 0.004) this.dyn.add(new SceneNode({ mesh: BOX_MESH, pos: [px, (a + b) / 2, 0.02], scl: [0.014, s, 0.014], tint: hex(0xf3ead8), emis: 0.4 }));
      if (this.show.sq && s > 0.004) { const dir = px < 0 ? 1 : -1; this.dyn.add(new SceneNode({ mesh: QUAD_MESH, tex: this.petak, pos: [px + dir * s / 2, (a + b) / 2, 0.006 + i * 0.0004], scl: [s, s, 1], depthWrite: false })); }
    });
    this.sse = Stat.sse(this.x, this.y, this.b0, this.b1); this.ratio = this.sse / this.o.sse;
    if (this.ratio <= 1.1 && !this.done[1]) { this.complete(1); Sound.success(); this.setMsg(`Hebat! SSE garismu ${fmt(this.sse, 3)}, hanya ${fmt((this.ratio - 1) * 100, 1)}% di atas minimum ${fmt(this.o.sse, 3)}. ${this.pred ? (Math.sign(this.o.r) === this.pred ? 'Prediksi arahmu tepat.' : 'Ternyata arah hubungan berbeda dari prediksimu.') : ''} Sekarang tampilkan "Garis Terbaik".`); }
    this.info && this.info.redraw();
  }
  drawPlot(ctx, W, H) {
    if (!this.ds) return;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7fb4b0'); g.addColorStop(1, '#5d9a8e'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const X = x => (this.mx(x) + 2.6) / 5.2 * W, Y = y => (1.7 - this.my(y)) / 3.4 * H;
    const sx = niceStep(this.xhi - this.xlo, 7), sy = niceStep(this.yhi - this.ylo, 6);
    ctx.strokeStyle = 'rgba(122,84,46,0.85)'; ctx.lineWidth = 7;
    for (let v = Math.ceil(this.xlo / sx) * sx; v <= this.xhi + 1e-9; v += sx) { ctx.beginPath(); ctx.moveTo(X(v), Y(this.ylo)); ctx.lineTo(X(v), Y(this.yhi)); ctx.stroke(); }
    for (let v = Math.ceil(this.ylo / sy) * sy; v <= this.yhi + 1e-9; v += sy) { ctx.beginPath(); ctx.moveTo(X(this.xlo), Y(v)); ctx.lineTo(X(this.xhi), Y(v)); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2; for (let i = 0; i < 40; i++) { const y = Math.random() * H, x = Math.random() * W; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40, y); ctx.stroke(); }
    ctx.fillStyle = '#f7efe2'; ctx.font = `700 ${H * 0.032}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (let v = Math.ceil(this.xlo / sx) * sx; v <= this.xhi + 1e-9; v += sx) ctx.fillText(fmt(v), X(v), Y(this.ylo) + 8);
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; for (let v = Math.ceil(this.ylo / sy) * sy; v <= this.yhi + 1e-9; v += sy) ctx.fillText(fmt(v), X(this.xlo) - 10, Y(v));
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.font = `700 ${H * 0.034}px ${FONT}`; ctx.fillText(`${this.ds.lx} (${this.ds.ux}) →`, W / 2, H - 6);
    ctx.save(); ctx.translate(W * 0.022, H / 2); ctx.rotate(-Math.PI / 2); ctx.textBaseline = 'top'; ctx.fillText(`${this.ds.ly} (${this.ds.uy}) →`, 0, 0); ctx.restore();
  }
  drawInfo(ctx, W, H) {
    if (!this.o || this.sse === undefined) return;
    const o = this.o, pad = W * 0.06; let y = H * 0.11;
    ctx.font = `800 ${H * 0.044}px ${FONT}`; for (const l of wrapLines(ctx, this.ds.judul, W - pad * 2).slice(0, 2)) { txt(ctx, l, pad, y, H * 0.044, PAL.yellow, 800); y += H * 0.05; }
    txt(ctx, `${this.ds.tempat || ''} · n = ${this.x.length} petak · ${this.caseNote}`, pad, y, H * 0.029, PAL.muted, 600); y += H * 0.065;
    const sgn = v => (v >= 0 ? '+ ' : '− ') + fmt(Math.abs(v), 4);
    y = drawRows(ctx, W, [['Garismu', `ŷ = ${fmt(this.b0, 3)} ${sgn(this.b1)}x`], ['SSE garismu (luas petak)', fmt(this.sse, 3), '#9fd3e0'], ['SSE minimum (OLS)', fmt(o.sse, 3), PAL.yellow],
      ['Rasio terhadap minimum', `${fmt(this.ratio * 100, 1)}%`, this.ratio <= 1.1 ? PAL.green : PAL.white], '-',
      ['Korelasi r', this.pred === null ? 'terbuka setelah prediksi' : fmt(o.r, 3)], ['R²', this.show.ols ? fmt(o.r2, 3) : '–'], ['Kemiringan b₁ (OLS)', this.show.ols ? fmt(o.b1, 4) : '–'], ['Intersep b₀ (OLS)', this.show.ols ? fmt(o.b0, 3) : '–'],
      ['Titik pusat (x̄, ȳ)', `${fmt(o.xbar, 2)}; ${fmt(o.ybar, 2)}`]], y, H * 0.039);
    // meter SSE
    const bw = W - pad * 2, r = Math.min(this.ratio, 3) / 3; ctx.fillStyle = 'rgba(247,239,226,0.12)'; ctx.fillRect(pad, y, bw, H * 0.035);
    ctx.fillStyle = this.ratio <= 1.1 ? PAL.green : '#5aaac8'; ctx.fillRect(pad, y, bw * r, H * 0.035); ctx.fillStyle = PAL.yellow; ctx.fillRect(pad + bw / 3 - 2, y - 4, 4, H * 0.035 + 8);
    txt(ctx, 'garis kuning = SSE minimum · batang biru = SSE garismu', pad, y + H * 0.07, H * 0.026, PAL.muted, 600);
  }
  hint() {
    const e = this.x.map((x, i) => this.y[i] - (this.b0 + this.b1 * x)), me = Stat.mean(e), xb = Stat.mean(this.x);
    const cov = this.x.reduce((s, x, i) => s + (x - xb) * (e[i] - me), 0);
    if (this.pred === null) return 'Perhatikan sebaran rumpun padi: ketika x makin besar, apakah y cenderung naik atau turun? Pilih "Prediksi: Positif" atau "Prediksi: Negatif" dulu.';
    if (this.ratio > 1.1) {
      const be = cov / (this.x.length * Stat.varP(this.x)), trend = Math.abs(be) * (this.xhi - this.xlo) / 2;
      if (trend > Math.abs(me)) return be > 0 ? 'Titik di sebelah kanan cenderung berada di atas garis, sedangkan titik di kiri berada di bawahnya. Artinya garismu terlalu landai. Tekan "Putar ↺".' : 'Titik di sebelah kanan cenderung berada di bawah garis, sedangkan titik di kiri berada di atasnya. Artinya garismu terlalu curam. Tekan "Putar ↻".';
      if (me > 0) return `Sebagian besar rumpun padi berada di atas garis (rata-rata residu ${fmt(me, 3)}). Naikkan garis.`;
      return `Sebagian besar rumpun padi berada di bawah garis (rata-rata residu ${fmt(me, 3)}). Turunkan garis.`;
    }
    if (!this.show.ols) return 'Garismu sudah hampir optimal. Tampilkan "Garis Terbaik" dan "Titik Pusat". Apakah garis terbaik melewati titik (x̄, ȳ)?';
    return `b₁ = ${fmt(this.o.b1, 4)} ${this.ds.uy} per ${this.ds.ux}. Apa arti angka ini bagi petani subak? Apakah air satu-satunya penyebab? Bagaimana jika x jauh di luar rentang data (ekstrapolasi)?`;
  }
  context() { const o = this.o; return { stasiun: 'Sawah Subak', topik: this.topic, konsep: this.content.concept, data: { judul: this.ds.judul, tempat: this.ds.tempat, x: { nama: this.ds.lx, satuan: this.ds.ux, nilai: this.x }, y: { nama: this.ds.ly, satuan: this.ds.uy, nilai: this.y } },
    garis_mahasiswa: { b0: +this.b0.toFixed(4), b1: +this.b1.toFixed(5), sse: +this.sse.toFixed(4), rasio_thd_min: +this.ratio.toFixed(3) }, ols: { b0: +o.b0.toFixed(4), b1: +o.b1.toFixed(5), r: +o.r.toFixed(4), r2: +o.r2.toFixed(4), sse_min: +o.sse.toFixed(4), terlihat_oleh_mahasiswa: this.show.ols },
    prediksi_arah: this.pred === null ? null : (this.pred > 0 ? 'positif' : 'negatif'), misi_selesai: this.done }; }
  applyCase(o) {
    let xs = [], ys = [];
    if (Array.isArray(o.data)) for (const p of o.data) { const a = Array.isArray(p) ? p : [p.x, p.y]; if (isFinite(+a[0]) && isFinite(+a[1])) { xs.push(+a[0]); ys.push(+a[1]); } }
    else if (Array.isArray(o.x) && Array.isArray(o.y)) { const n = Math.min(o.x.length, o.y.length); for (let i = 0; i < n; i++) if (isFinite(+o.x[i]) && isFinite(+o.y[i])) { xs.push(+o.x[i]); ys.push(+o.y[i]); } }
    if (xs.length < 6 || Stat.varP(xs) === 0 || Stat.varP(ys) === 0) return false;
    this.load({ judul: String(o.judul || 'Kasus baru').slice(0, 80), tempat: String(o.tempat || '').slice(0, 60), lx: String(o.label_x || o.lx || 'x').slice(0, 30), ux: String(o.satuan_x || o.ux || '').slice(0, 20), ly: String(o.label_y || o.ly || 'y').slice(0, 30), uy: String(o.satuan_y || o.uy || '').slice(0, 20), x: xs.slice(0, 20), y: ys.slice(0, 20) });
    return true;
  }
}
