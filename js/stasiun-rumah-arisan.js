// Kampung Statistika Nusantara — Stasiun 3: Rumah Arisan (sampel acak dan Teorema Limit Pusat)
// © 2026 Andi Indra Jaya, S.Stat., M.Stat. · Institut Teknologi Bacharuddin Jusuf Habibie
'use strict';
// ================= Stasiun 3: Rumah Arisan — sampling acak & Teorema Limit Pusat =================
class Arisan extends Station {
  constructor() {
    super('arisan', 'Rumah Arisan', 'Sampel acak dan Teorema Limit Pusat');
    this.viewDesk = { pos: [0, 0, 4.9], pitch: -0.09 };
    this.n = 1; this.unfair = false; this.showNorm = true; this.showSE = false; this.presetI = 0;
    this.means = []; this.queue = 0; this.anim = null; this.flash = []; this.last = null;
    this.stats = { n1: 0, n25: 0, unfair: 0 };
    this.build(); this.loadPop(CONTENT.arisan.presets[0]);
  }
  board(x, rotY, draw) {
    const grp = this.exhibit.add(new SceneNode({ pos: [x, 1.75, -0.2], rot: [0, rotY, 0] }));
    const p = makePanel(2.3, 1.75, (ctx, W, H) => { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a2719'); g.addColorStop(1, '#22170f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const b = H * 0.04; tumpal(ctx, 0, 0, W, b); draw(ctx, W, H); }, { ppm: 420 });
    p.order = 5; grp.add(p); const fg = new Geo(); fg.box(0, 0, -0.025, 2.38, 1.83, 0.04, 0x2a170d); for (const k of [-1, 1]) fg.box(k * 0.9, -0.875 - 0.85 / 2 - 0.02, -0.05, 0.07, 0.9, 0.07, 0x3a2416);
    grp.add(new SceneNode({ mesh: GL.mesh(fg) })); grp.panel = p; return grp;
  }
  build() {
    const g = new Geo(); srand(303);
    rumahPanggung(g, 0, -6.2, 0, { w: 6, d: 4.4, curve: 1.0 });
    g.box(0, 0.5, 0.25, 1.25, 0.04, 0.65, 0x8a5a36); for (const [x, z] of [[-0.55, 0], [0.55, 0], [-0.55, 0.5], [0.55, 0.5]]) g.cyl(x, 0.25, z, 0.03, 0.5, 0x5e3b24, { seg: 6 });
    g.box(0, 1.08, 0.25, 1.25, 0.04, 0.65, 0x8a5a36); g.box(0, 0.8, 0.25, 0.08, 0.56, 0.08, 0x5e3b24);
    g.box(0.32, 1.12, 0.25, 0.46, 0.03, 0.32, 0xc9a85a); // baki
    for (const [x, z] of [[-3.4, 1.4], [3.4, 1.4]]) { g.box(x, 0.22, z, 1.5, 0.06, 0.6, 0xb08a4a); } // balai-balai bambu
    this.decor.add(new SceneNode({ mesh: GL.mesh(g) }));
    // papan populasi & papan sebaran sampling
    this.popB = this.board(-1.72, 0.32, (ctx, W, H) => this.drawBoard(ctx, W, H, true));
    this.smpB = this.board(1.72, -0.32, (ctx, W, H) => this.drawBoard(ctx, W, H, false));
    const slipG = new Geo(); slipG.add(primCyl(8, .5, .5, true), M.trs(_tm, [0, 0, 0], [0, 0, Math.PI / 2], [0.042, 0.085, 0.042]), 0xffffff);
    this.slipMesh = GL.instanced(slipG, 200); this.popB.add(new SceneNode({ mesh: this.slipMesh }));
    const coinG = new Geo(); coinG.add(primCyl(14, .5, .5, true), M.trs(_tm, [0, 0, 0], [0, 0, 0], [0.05, 0.013, 0.05]), 0xffffff);
    this.coinMesh = GL.instanced(coinG, 3000); this.smpB.add(new SceneNode({ mesh: this.coinMesh }));
    this.muPop = this.popB.add(new SceneNode({ mesh: BOX_MESH, tint: hex(0xe0412f), emis: 0.5 })); this.muSmp = this.smpB.add(new SceneNode({ mesh: BOX_MESH, tint: hex(0xe0412f), emis: 0.5 }));
    this.seBand = this.smpB.add(new SceneNode({ mesh: QUAD_MESH, tint: [0.4, 0.33, 0.1], alpha: 0.35, depthWrite: false }));
    this.normNode = this.smpB.add(new SceneNode({ mesh: GL.mesh(new Geo().box(0, 0, 0, .01, .01, .01, 0), true), emis: 0.6 }));
    // gelas arisan
    this.jar = this.exhibit.add(new SceneNode({ pos: [-0.3, 1.1, 0.25] }));
    const jg = new Geo(); jg.cyl(0, 0.33, 0, 0.15, 0.03, 0xc9a85a, { seg: 18 }); jg.cyl(0, 0.008, 0, 0.15, 0.016, 0xb08a4a, { seg: 18 }); this.jar.add(new SceneNode({ mesh: GL.mesh(jg) }));
    this.jar.add(new SceneNode({ mesh: GL.mesh(new Geo().cyl(0, 0.165, 0, 0.145, 0.3, 0xdfeef5, { seg: 18 })), alpha: 0.22, depthWrite: false }));
    const inG = new Geo(); inG.add(primCyl(6, .5, .5, true), M.trs(_tm, [0, 0, 0], [0, 0, Math.PI / 2], [0.03, 0.06, 0.03]), 0xffffff);
    this.inJar = GL.instanced(inG, 80); this.jar.add(new SceneNode({ mesh: this.inJar }));
    this.trayMesh = GL.instanced(inG, 40); this.tray = this.exhibit.add(new SceneNode({ mesh: this.trayMesh, pos: [0.32, 1.145, 0.25] }));
    this.flyMesh = GL.instanced(coinG, 40); this.flyNode = this.exhibit.add(new SceneNode({ mesh: this.flyMesh }));
    this.meanLabel = makeLabel('x̄ = –', { h: 0.12, bg: PAL.red }); this.meanLabel.pos = [0.32, 1.42, 0.25]; this.exhibit.add(this.meanLabel);
    const S = (id, label, f, on) => ({ id, label, onClick: f, on });
    this.btn = this.console([0, 0.9, 1.6], [
      [S('n1', 'n = 1', () => this.setN(1), true), S('n5', 'n = 5', () => this.setN(5)), S('n10', 'n = 10', () => this.setN(10)), S('n25', 'n = 25', () => this.setN(25))],
      [S('k1', 'Kocok 1×', () => this.shake(1)), S('k10', 'Kocok 10×', () => this.shake(10)), S('k100', 'Kocok 100×', () => this.fast(100)), S('reset', 'Ulang', () => this.clear(true))],
      [S('unfair', 'Arisan Tidak Adil', () => this.toggleUnfair()), S('norm', 'Kurva Normal', () => { this.showNorm = !this.showNorm; this.btn.norm.setOn(this.showNorm); this.refresh(); }, true),
        S('se', 'Galat Baku ±σ/√n', () => { this.showSE = !this.showSE; this.btn.se.setOn(this.showSE); this.refresh(); }), S('pop', 'Ganti Populasi', () => this.nextPreset())],
    ], { tilt: -0.85 });
    this.info = this.infoPanel([2.7, 1.68, 1.4], -0.78, 1.4, 1.36, (ctx, W, H) => this.drawInfo(ctx, W, H));
    this.nara([-2.7, 1.68, 1.4], 0.78);
    this.pad([-1.9, 0, 4.3], 'Alun-alun', 'hub'); this.pad([1.9, 0, 4.3], 'Sawah Subak →', 'sawah');
  }
  // pemetaan nilai → koordinat papan (lokal)
  bx(v) { return -1.05 + 2.1 * (v - this.lo) / (this.hi - this.lo); }
  loadPop(ds) {
    this.ds = ds; this.pop = ds.populasi.map(Number);
    const mx = Math.max(...this.pop); this.lo = 0; const st = niceStep(mx * 1.08, 9); this.hi = Math.ceil(mx * 1.08 / st) * st;
    this.binP = niceStep(this.hi - this.lo, 18); this.binS = this.binP / 2;
    this.mu = Stat.mean(this.pop); this.sigma = Stat.sdP(this.pop);
    const sx = this.pop.reduce((a, v) => a + v, 0), sx2 = this.pop.reduce((a, v) => a + v * v, 0); this.muUnfair = sx2 / sx;
    // posisi gulungan populasi (diagram titik)
    const cnt = {}; this.slots = this.pop.map(v => { const b = Math.floor((v - this.lo) / this.binP + 1e-9); const k = cnt[b] = (cnt[b] || 0) + 1; return [this.bx(this.lo + (b + 0.5) * this.binP), -0.6 + (k - 1) * 0.05, 0.03]; });
    const p95 = Stat.sorted(this.pop)[Math.floor(this.pop.length * 0.95)] || mx; this.slipCol = this.pop.map(v => { const t = clamp((v - this.lo) / (p95 - this.lo || 1), 0, 1); return [lerp(0.98, 0.85, t), lerp(0.88, 0.3, t), lerp(0.55, 0.22, t)]; });
    srand(9); const J = this.inJar.inst; J.n = Math.min(70, this.pop.length); this.jarSeed = [];
    for (let i = 0; i < J.n; i++) { const a = rnd() * TAU, r = rnd() * 0.1; this.jarSeed.push([Math.cos(a) * r, 0.03 + rnd() * 0.12, Math.sin(a) * r]); J.col.set(this.slipCol[i % this.pop.length], i * 3); }
    this.clear(false);
  }
  clear(user) { this.means = []; this.cntS = {}; this.queue = 0; this.anim = null; this.last = null; this.trayMesh.inst.n = 0; this.flyMesh.inst.n = 0; this.meanLabel.set('x̄ = –'); this.refresh(); if (user) Sound.soft(); }
  setN(n) { if (n === this.n) return; this.n = n; ['n1', 'n5', 'n10', 'n25'].forEach(k => this.btn[k].setOn(k === 'n' + n)); this.clear(false); App.toast(`Ukuran sampel n = ${n}. Sebaran rata-rata sampel dikosongkan.`); }
  toggleUnfair() { this.unfair = !this.unfair; this.btn.unfair.setOn(this.unfair); this.clear(false);
    this.setMsg(this.unfair ? 'Arisan sekarang TIDAK ADIL: anggota dengan iuran besar memasukkan lebih banyak gulungan, sehingga peluang terpilihnya sebanding dengan besar iuran. Kocok, lalu perhatikan pusat sebaran.' : 'Kocokan kembali adil: setiap anggota memiliki satu gulungan dan peluang terpilih yang sama.'); }
  nextPreset() { const P = CONTENT.arisan.presets; this.presetI = (this.presetI + 1) % P.length; this.loadPop(P[this.presetI]); this.caseNote = ILUS; App.toast('Populasi diganti: ' + P[this.presetI].judul); }
  drawOne() {
    const N = this.pop.length, idx = [];
    if (!this.unfair) for (let i = 0; i < this.n; i++) idx.push(Math.floor(Math.random() * N));
    else { const tot = Stat.sum(this.pop); for (let i = 0; i < this.n; i++) { let r = Math.random() * tot, j = 0; while (j < N - 1 && (r -= this.pop[j]) > 0) j++; idx.push(j); } }
    return { idx, mean: Stat.mean(idx.map(i => this.pop[i])) };
  }
  record(s) {
    this.means.push(s.mean); const b = Math.floor((s.mean - this.lo) / this.binS + 1e-9); this.cntS[b] = (this.cntS[b] || 0) + 1; this.last = s;
    if (this.n === 1 && !this.unfair) this.stats.n1 = this.means.length; if (this.n >= 25 && !this.unfair) this.stats.n25 = this.means.length; if (this.unfair) this.stats.unfair = this.means.length;
    this.checkMissions();
  }
  checkMissions() {
    const e = this.emp();
    if (!this.done[0] && this.stats.n1 >= 30) { this.complete(0); this.setMsg(`Dengan n = 1, sebaran rata-rata sampel mirip populasinya yang menceng ke kanan. Simpangan baku x̄ = ${fmt(e.sd)}, hampir sama dengan σ = ${fmt(this.sigma)}. Sekarang ubah n menjadi 25.`); }
    if (!this.done[1] && this.stats.n25 >= 50) { this.complete(1); this.setMsg(`Dengan n = ${this.n}, sebaran x̄ hampir simetris seperti lonceng dan jauh lebih sempit. Simpangan baku x̄ = ${fmt(e.sd)}, mendekati teori σ/√n = ${fmt(this.sigma / Math.sqrt(this.n))}. Inilah inti Teorema Limit Pusat.`); }
    if (!this.done[2] && this.stats.unfair >= 50) { this.complete(2); this.setMsg(`Pusat sebaran bergeser ke ${fmt(e.mean)}, jauh dari μ = ${fmt(this.mu)}. Inilah yang disebut bias. Coba perbesar n: bias tetap ada, hanya sebarannya yang menyempit.`); }
  }
  shake(k) { if (this.anim) { this.queue += k; return; } this.queue += k - 1; this.startAnim(); Sound.shake(); }
  startAnim() {
    const s = this.drawOne(), quick = this.queue > 0;
    this.anim = { s, t: 0, dur: quick ? [0.18, 0.28, 0.32] : [0.45, 0.6, 0.6], phase: 0 };
    this.flash = s.idx.map(i => ({ i, t: 1.2 }));
  }
  fast(k) { for (let i = 0; i < k; i++) this.record(this.drawOne()); const s = this.last; this.flash = s.idx.map(i => ({ i, t: 1.0 })); this.showTray(s); this.refresh(); Sound.shake(); Sound.soft(); }
  showTray(s) { const T = this.trayMesh.inst; T.n = Math.min(s.idx.length, 40);
    for (let j = 0; j < T.n; j++) { const c = j % 5, r = Math.floor(j / 5); T.off.set([-0.16 + c * 0.08, 0.012 + Math.floor(r / 3) * 0.03, -0.1 + (r % 3) * 0.08, 1], j * 4); T.col.set(this.slipCol[s.idx[j]], j * 3); }
    GL.pushInst(this.trayMesh); this.meanLabel.set(`x̄ = ${fmt(s.mean)}`); }
  emp() { const m = Stat.mean(this.means); return { mean: m, sd: this.means.length > 1 ? Stat.sdS(this.means) : NaN }; }
  scaleK() { const mx = Math.max(0, ...Object.values(this.cntS)); return Math.max(1, Math.ceil(mx / 60)); }
  refresh() {
    const C = this.coinMesh.inst, k = this.scaleK(); C.n = 0;
    for (const [b, c] of Object.entries(this.cntS)) { const nb = Math.floor(c / k + 1e-9), x = this.bx(this.lo + (+b + 0.5) * this.binS);
      for (let i = 0; i < nb && C.n < C.max; i++) { C.off.set([x, -0.6 + i * 0.0175, 0.035, 1], C.n * 4); const t = 0.9 + ((+b * 31 + i * 7) % 10) / 50; C.col.set([0.88 * t, 0.66 * t, 0.26 * t], C.n * 3); C.n++; } }
    GL.pushInst(this.coinMesh); this.kS = k;
    this.muPop.pos = [this.bx(this.mu), -0.1, 0.02]; this.muPop.scl = [0.012, 1.15, 0.012];
    this.muSmp.pos = [this.bx(this.mu), -0.1, 0.02]; this.muSmp.scl = [0.012, 1.15, 0.012];
    const se = this.sigma / Math.sqrt(this.n); this.seBand.visible = this.showSE; this.seBand.pos = [this.bx(this.mu), -0.1, 0.012]; this.seBand.scl = [Math.max(0.01, this.bx(this.mu + se) - this.bx(this.mu - se)), 1.15, 1];
    const g = new Geo(), M_ = this.means.length;
    if (this.showNorm && M_ > 0 && !this.unfair) { let prev = null; for (let i = 0; i <= 90; i++) { const v = this.lo + (this.hi - this.lo) * i / 90; const cnt = M_ * this.binS * Stat.normPdf(v, this.mu, se); const y = -0.6 + Math.min(1.05, cnt / k * 0.0175);
      const pt = [this.bx(v), y, 0.07]; if (prev) plank(g, prev, pt, 0.014, 0.014, 0xe0412f); prev = pt; } }
    GL.updateMesh(this.normNode.mesh, g);
    this.popB.panel.redraw(); this.smpB.panel.redraw(); this.info && this.info.redraw();
  }
  update(dt) {
    super.update(dt);
    // gulungan populasi (+ sorotan yang terambil)
    const S = this.slipMesh.inst; S.n = this.pop.length;
    const fl = {}; for (const f of this.flash) { f.t -= dt; fl[f.i] = Math.max(fl[f.i] || 0, f.t); } this.flash = this.flash.filter(f => f.t > 0);
    for (let i = 0; i < S.n; i++) { const p = this.slots[i], h = clamp(fl[i] || 0, 0, 1); S.off.set([p[0], p[1] + h * 0.02, p[2] + h * 0.06, 1 + h * 0.5], i * 4); const c = this.slipCol[i]; S.col.set(h > 0 ? [1, 1, 0.75] : c, i * 3); }
    GL.pushInst(this.slipMesh);
    // isi gelas bergoyang saat dikocok
    const J = this.inJar.inst, shaking = this.anim && this.anim.phase === 0;
    this.jar.rot[2] = shaking ? Math.sin(this.t * 40) * 0.12 : this.jar.rot[2] * 0.85;
    for (let i = 0; i < J.n; i++) { const b = this.jarSeed[i], w = shaking ? 0.02 : 0; J.off.set([b[0] + Math.sin(this.t * 31 + i) * w, b[1] + Math.cos(this.t * 27 + i * 2) * w, b[2], 1], i * 4); }
    GL.pushInst(this.inJar);
    // animasi: kocok → gulungan ke baki → koin x̄ terbang ke papan sampling
    const A = this.anim; this.flyMesh.inst.n = 0;
    if (A) {
      A.t += dt;
      if (A.phase === 0 && A.t > A.dur[0]) { A.phase = 1; A.t = 0; this.showTray(A.s); Sound.click(); }
      else if (A.phase === 1 && A.t > A.dur[1]) { A.phase = 2; A.t = 0; }
      else if (A.phase === 2) {
        const u = ease(Math.min(1, A.t / A.dur[2]));
        // posisi tujuan koin di papan sampling (koordinat exhibit)
        const b = Math.floor((A.s.mean - this.lo) / this.binS + 1e-9), cnt = (this.cntS[b] || 0), k = this.scaleK();
        const local = [this.bx(this.lo + (b + 0.5) * this.binS), -0.6 + Math.floor(cnt / k) * 0.0175, 0.035];
        updateWorld(this.root, IDENT); const wp = M.pt(this.smpB.world, local); M.invert(_inv, this.exhibit.world); const ep = M.pt(_inv, wp);
        const st = [0.32, 1.42, 0.25], p = [lerp(st[0], ep[0], u), lerp(st[1], ep[1], u) + Math.sin(Math.PI * u) * 0.35, lerp(st[2], ep[2], u)];
        const F = this.flyMesh.inst; F.off.set([p[0], p[1], p[2], 1.3], 0); F.col.set([1, 0.82, 0.3], 0); F.n = 1;
        if (A.t >= A.dur[2]) { this.record(A.s); this.refresh(); Sound.tok(1200, 0.12); this.anim = null; if (this.queue > 0) { this.queue--; this.startAnim(); Sound.shake(); } }
      }
    }
    GL.pushInst(this.flyMesh);
  }
  drawBoard(ctx, W, H, pop) {
    if (!this.pop) return;
    const pad = W * 0.04, k = this.kS || 1, yA = (0.875 + 0.64) / 1.75 * H;
    if (pop) { txt(ctx, `Populasi: ${this.pop.length} anggota`, pad, H * 0.11, H * 0.05, PAL.yellow, 800); txt(ctx, `μ = ${fmt(this.mu)}   σ = ${fmt(this.sigma)}   (${this.ds.satuan})`, pad, H * 0.17, H * 0.036, PAL.cream, 600); }
    else { txt(ctx, `Sebaran rata-rata sampel (n = ${this.n})`, pad, H * 0.11, H * 0.05, PAL.yellow, 800);
      txt(ctx, `${this.means.length} sampel · ${this.unfair ? 'TIDAK ADIL' : 'adil, dengan pengembalian'}${k > 1 ? ` · 1 koin = ${k} sampel` : ''}`, pad, H * 0.17, H * 0.036, this.unfair ? '#ff9c8f' : PAL.cream, 600); }
    drawAxis(ctx, W, H * 0.1, this.lo, this.hi, { x0: W * (0.1 / 2.3), x1: W * (2.2 / 2.3), y: yA, fs: H * 0.034, ticks: 9, color: PAL.cream });
    txt(ctx, this.ds.satuan, W - pad, H * 0.965, H * 0.03, PAL.muted, 600, 'right');
    const xm = (this.bx(this.mu) + 1.15) / 2.3 * W; txt(ctx, 'μ', xm + H * 0.012, H * 0.26, H * 0.042, '#ff9c8f', 800);
  }
  drawInfo(ctx, W, H) {
    if (!this.pop) return;
    const e = this.emp(), pad = W * 0.06; let y = H * 0.11;
    ctx.font = `800 ${H * 0.044}px ${FONT}`; for (const l of wrapLines(ctx, this.ds.judul, W - pad * 2).slice(0, 2)) { txt(ctx, l, pad, y, H * 0.044, PAL.yellow, 800); y += H * 0.05; }
    txt(ctx, `${this.ds.satuan} · ${this.caseNote}`, pad, y, H * 0.029, PAL.muted, 600); y += H * 0.065;
    const se = this.sigma / Math.sqrt(this.n);
    y = drawRows(ctx, W, [['Populasi N · μ · σ', `${this.pop.length} · ${fmt(this.mu)} · ${fmt(this.sigma)}`], ['Ukuran sampel n', String(this.n)], ['Banyak sampel', String(this.means.length)], '-',
      ['Rata-rata semua x̄', fmt(e.mean), '#ff9c8f'], ['Simpangan baku x̄', fmt(e.sd), '#ff9c8f'], ['Teori σ/√n', fmt(se), PAL.yellow], ['Selisih pusat − μ', fmt(e.mean - this.mu), Math.abs(e.mean - this.mu) > se ? '#ff9c8f' : PAL.white], '-',
      ['x̄ terakhir', this.last ? fmt(this.last.mean) : '–'], ['Kocokan', this.unfair ? 'Tidak adil (bias)' : 'Adil (acak sederhana)', this.unfair ? '#ff9c8f' : PAL.green]], y, H * 0.04);
    if (this.last) { ctx.font = `600 ${H * 0.027}px ${FONT}`; for (const l of wrapLines(ctx, 'Sampel terakhir: ' + this.last.idx.slice(0, 12).map(i => fmt(this.pop[i])).join(', ') + (this.last.idx.length > 12 ? ', …' : ''), W - pad * 2).slice(0, 2)) { txt(ctx, l, pad, y, H * 0.027, PAL.cream, 600); y += H * 0.035; } }
  }
  hint() {
    const e = this.emp();
    if (!this.done[0]) return this.n !== 1 ? 'Pilih n = 1 dulu, lalu kocok minimal 30 kali. Menurutmu, akan mirip apa sebaran x̄ jika setiap sampel hanya berisi satu gulungan?' : `Baru ${this.means.length} kocokan. Kocok sampai 30 kali, lalu bandingkan bentuk papan kanan dengan papan populasi.`;
    if (!this.done[1]) return `Sebelum memperbesar n, tebak dulu: jika n = 25, apakah sebaran x̄ makin lebar atau makin sempit? Menurut teori, σ/√n = ${fmt(this.sigma)}/√25 = ${fmt(this.sigma / 5)}. Pilih n = 25, lalu tekan "Kocok 100×" agar cepat.`;
    if (!this.done[2]) return 'Kocokan yang adil berarti setiap anggota memiliki peluang terpilih yang sama. Nyalakan "Arisan Tidak Adil", lalu kocok 100×. Apakah pusat sebaran masih berada di garis merah μ?';
    return `Pusat sebaran sekarang ${fmt(e.mean)}, sedangkan μ = ${fmt(this.mu)}. Hubungkan tiga temuanmu: bentuk (n kecil dan n besar), lebar (σ/√n), dan bias (kocokan tidak adil). Tuliskan di refleksi.`;
  }
  context() { const e = this.emp(); return { stasiun: 'Rumah Arisan', topik: this.topic, konsep: this.content.concept, populasi: { judul: this.ds.judul, satuan: this.ds.satuan, N: this.pop.length, mu: +this.mu.toFixed(4), sigma: +this.sigma.toFixed(4), bentuk: 'menceng kanan' },
    pengaturan: { n: this.n, adil: !this.unfair, dengan_pengembalian: true }, hasil: { banyak_sampel: this.means.length, rata_rata_xbar: +(e.mean || 0).toFixed(4), sd_xbar: +(e.sd || 0).toFixed(4), teori_se: +(this.sigma / Math.sqrt(this.n)).toFixed(4) }, misi_selesai: this.done }; }
  applyCase(o) { const v = (o.populasi || o.nilai || []).map(Number).filter(x => isFinite(x) && x >= 0 && x < 1e7); if (v.length < 20) return false;
    this.loadPop({ judul: String(o.judul || 'Populasi baru').slice(0, 80), satuan: String(o.satuan || '').slice(0, 24), populasi: v.slice(0, 80) }); return true; }
}
