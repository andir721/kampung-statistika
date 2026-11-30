// Kampung Statistika Nusantara — Alun-alun Data: papan sambutan, Catatan Belajar, tikar pindah
// © 2026 Andi Indra Jaya, S.Stat., M.Stat. · Institut Teknologi Bacharuddin Jusuf Habibie
'use strict';
// ================= Alun-alun Data (hub): papan selamat datang, Lontar Belajar, tikar teleport =================
const BADGES = { pasar: 'Penimbang Jujur', congklak: 'Penabur Biji', arisan: 'Pengocok Adil', sawah: 'Pengatur Air Subak' };
class Hub {
  constructor() {
    this.id = 'hub'; this.title = 'Alun-alun Data'; this.topic = 'Peta belajar dan catatan kemajuan'; this.t = 0;
    this.root = new SceneNode({ name: 'hub' }); this.exhibit = this.root;
    this.viewLocal = { pos: [0, 0, 3], yaw: 0 };
    this.welcome = makePanel(3.0, 1.8, (ctx, W, H) => this.drawWelcome(ctx, W, H), { pos: [0, 1.85, -0.7], ppm: 420 });
    this.root.add(this.welcome);
    const fg = new Geo(); fg.box(0, 1.85, -0.74, 3.12, 1.92, 0.05, 0x3a2416); for (const k of [-1, 1]) fg.box(k * 1.3, 0.47, -0.76, 0.1, 0.95, 0.1, 0x3a2416);
    this.root.add(new SceneNode({ mesh: GL.mesh(fg) }));
    this.lontar = makePanel(1.7, 1.6, (ctx, W, H) => this.drawLontar(ctx, W, H), { pos: [-2.7, 1.7, 0.5], rot: [0, 0.75, 0], ppm: 440 }); this.root.add(this.lontar);
    this.howto = makePanel(1.7, 1.6, (ctx, W, H) => this.drawHow(ctx, W, H), { pos: [2.7, 1.7, 0.5], rot: [0, -0.75, 0], ppm: 440 }); this.root.add(this.howto);
    const lg = new Geo(); for (const [x, z, r] of [[-2.7, 0.5, 0.75], [2.7, 0.5, -0.75]]) { lg.box(x, 1.7, z, 1.78, 1.68, 0.04, 0x3a2416, [0, r, 0]); for (const k of [-1, 1]) lg.box(x + Math.cos(r) * k * 0.7, 0.45, z - Math.sin(r) * k * 0.7 - 0.03, 0.07, 0.9, 0.07, 0x3a2416, [0, r, 0]); }
    this.root.add(new SceneNode({ mesh: GL.mesh(lg) }));
    this.kite = this.root.add(new SceneNode({ mesh: kiteMesh(), pos: [1.75, 2.75, -0.5], scl: [1.2, 1.2, 1.2] })); this.kiteBase = [...this.kite.pos];
    // tombol stasiun di bawah papan (ramah VR)
    const ids = ['pasar', 'congklak', 'arisan', 'sawah'];
    ids.forEach((id, i) => { const b = makeButton(STATION_LABEL[id], () => App.go(id), { w: 0.62, h: 0.16, pos: [-1.0 + i * 0.667, 0.82, -0.62], rot: [-0.3, 0, 0] }); this.root.add(b); });
    // tikar teleport ke arah tiap stasiun
    for (const id of ids) { const p = stationPos(STATION_ANG[id]), v = this.viewLocal.pos, d = V3.norm([p[0] - v[0], 0, p[2] - v[2]]);
      const dd = id === 'pasar' ? 1.8 : 2.3, pp = [v[0] + d[0] * dd, 0, v[2] + d[2] * dd];
      const n = new SceneNode({ mesh: DISC_MESH, pos: pp, scl: [1.0, 0.04, 1.0], tint: hex(0xd8c38a), pick: 'box', onClick: () => App.go(id) }); n.onHover = h => { n.tint = h ? hex(0xf5d27a) : hex(0xd8c38a); };
      const lb = makeLabel(STATION_LABEL[id], { h: 0.17, twoSided: true }); lb.pos = [pp[0], 0.45, pp[2]]; lb.rot = [0, Math.atan2(pp[0] - v[0], pp[2] - v[2]) + Math.PI, 0];
      this.root.add(n, lb); }
  }
  worldView(desk) { return desk ? { pos: [0, 0, 4.4], yaw: 0, pitch: -0.04, eye: 0 } : { pos: [...this.viewLocal.pos], yaw: 0, pitch: -0.1, eye: 0 }; }
  update(dt) { this.t += dt; this.kite.pos[1] = this.kiteBase[1] + Math.sin(this.t * 1.4) * 0.07; this.kite.rot[2] = Math.sin(this.t) * 0.15; }
  refreshNara() { this.lontar.redraw(); this.welcome.redraw(); }
  setMsg(t, speak = true) { App.naraPush && App.naraPush(this, t, speak); }
  next() { return ['pasar', 'congklak', 'arisan', 'sawah'].find(id => App.st[id].current() < 4); }
  hint() { const n = this.next(); return n ? `Mulailah dari ${STATION_LABEL[n]} (${STATION_TOPIC[n]}). Tunjuk tikarnya atau tekan tombolnya di bawah papan. Di sana, tebak dulu sebelum mencoba; tebakan yang meleset justru menjadi bahan belajar yang baik.` : 'Semua lencana sudah terbuka! Buka Catatan Belajar untuk meninjau refleksimu, atau coba "Kasus Lokal" di setiap stasiun dengan data dari daerahmu.'; }
  context() { return { stasiun: 'Alun-alun Data (peta)', kemajuan: Object.fromEntries(['pasar', 'congklak', 'arisan', 'sawah'].map(id => [id, App.st[id].done.filter(Boolean).length + '/4'])), stasiun_tersedia: STATION_TOPIC }; }
  drawWelcome(ctx, W, H) {
    drawFrame(ctx, W, H); const pad = W * 0.05;
    txt(ctx, 'Kampung Statistika Nusantara', pad, H * 0.16, H * 0.085, PAL.yellow, 800);
    txt(ctx, 'Statistika lewat pasar, congklak, arisan, dan subak — dengan VR, AR, dan Nara si pemandu AI.', pad, H * 0.24, H * 0.034, PAL.cream, 600);
    const ids = ['pasar', 'congklak', 'arisan', 'sawah'], cw = (W - pad * 2 - W * 0.03 * 3) / 4;
    ids.forEach((id, i) => { const x = pad + i * (cw + W * 0.03), y = H * 0.31, ch = H * 0.48; const st = App.st && App.st[id]; const done = st ? st.done.filter(Boolean).length : 0;
      roundRect(ctx, x, y, cw, ch, H * 0.03); ctx.fillStyle = 'rgba(247,239,226,0.07)'; ctx.fill(); ctx.strokeStyle = done === 4 ? PAL.green : 'rgba(232,179,58,0.5)'; ctx.lineWidth = 3; ctx.stroke();
      txt(ctx, ['1', '2', '3', '4'][i], x + cw * 0.08, y + ch * 0.2, H * 0.07, PAL.red, 800);
      txt(ctx, STATION_LABEL[id], x + cw * 0.08, y + ch * 0.36, H * 0.042, PAL.white, 800);
      ctx.font = `600 ${H * 0.03}px ${FONT}`; wrapLines(ctx, STATION_TOPIC[id], cw * 0.86).slice(0, 3).forEach((l, k) => txt(ctx, l, x + cw * 0.08, y + ch * (0.5 + k * 0.1), H * 0.03, PAL.muted, 600));
      ctx.fillStyle = 'rgba(247,239,226,0.15)'; ctx.fillRect(x + cw * 0.08, y + ch * 0.86, cw * 0.84, H * 0.018); ctx.fillStyle = done === 4 ? PAL.green : PAL.yellow; ctx.fillRect(x + cw * 0.08, y + ch * 0.86, cw * 0.84 * done / 4, H * 0.018);
      txt(ctx, `${done}/4 misi`, x + cw * 0.92, y + ch * 0.82, H * 0.028, PAL.cream, 700, 'right'); });
    txt(ctx, 'Alur di setiap stasiun: Prediksi → Amati → Jelaskan. Tunjuk tikar atau tombol untuk berpindah.', pad, H * 0.88, H * 0.033, PAL.cream, 600);
  }
  drawLontar(ctx, W, H) {
    ctx.fillStyle = '#2a1c13'; ctx.fillRect(0, 0, W, H);
    txt(ctx, 'Catatan Belajar', W * 0.07, H * 0.11, H * 0.07, PAL.yellow, 800);
    txt(ctx, 'kemajuan dan lencana', W * 0.07, H * 0.17, H * 0.035, PAL.muted, 600);
    const ids = ['pasar', 'congklak', 'arisan', 'sawah'];
    ids.forEach((id, i) => { const y = H * (0.23 + i * 0.18), h = H * 0.145; const st = App.st && App.st[id]; const done = st ? st.done.filter(Boolean).length : 0;
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#e6cf9a'); g.addColorStop(1, '#c9ab6c'); roundRect(ctx, W * 0.05, y, W * 0.9, h, h * 0.45); ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.arc(W * 0.5, y + h / 2, h * 0.08, 0, TAU); ctx.fillStyle = '#5a3a20'; ctx.fill();
      txt(ctx, BADGES[id], W * 0.1, y + h * 0.46, H * 0.042, '#3a2416', 800); txt(ctx, STATION_LABEL[id], W * 0.1, y + h * 0.8, H * 0.03, '#5a3a20', 600);
      txt(ctx, done === 4 ? 'TERBUKA' : `${done}/4`, W * 0.9, y + h * 0.62, H * 0.04, done === 4 ? PAL.red : '#5a3a20', 800, 'right'); });
  }
  drawHow(ctx, W, H) {
    drawFrame(ctx, W, H); const pad = W * 0.07; let y = H * 0.15;
    txt(ctx, 'Cara bermain', pad, y, H * 0.065, PAL.yellow, 800); y += H * 0.06;
    const L = ['Layar: seret untuk melihat sekeliling, klik tombol kayu, dan tekan WASD untuk berjalan.', 'VR: tunjuk dengan kontroler lalu tekan pelatuk; tanpa kontroler, tatap tombol selama 1,5 detik.', 'AR: taruh diorama stasiun di atas meja, lalu ketuk tombolnya.', 'Nara (AI) memberi petunjuk, kasus lokal, latihan soal, dan menilai refleksimu.'];
    ctx.font = `600 ${H * 0.036}px ${FONT}`;
    for (const s of L) { const ls = wrapLines(ctx, s, W - pad * 2.4); ctx.beginPath(); ctx.arc(pad + H * 0.012, y + H * 0.035, H * 0.012, 0, TAU); ctx.fillStyle = PAL.red; ctx.fill();
      ls.forEach(l => { y += H * 0.05; txt(ctx, l, pad + W * 0.06, y, H * 0.036, PAL.cream, 600); }); y += H * 0.03; }
  }
}
const STATION_TOPIC = { pasar: 'Rata-rata, median, modus, simpangan baku', congklak: 'Peluang, binomial, pendekatan normal', arisan: 'Sampling acak, bias, Teorema Limit Pusat', sawah: 'Korelasi, regresi linear, kuadrat terkecil' };
