// Kampung Statistika Nusantara — Kelas dasar stasiun: meja kontrol, papan catatan, panel Nara, tikar pindah
// © 2026 Andi Indra Jaya, S.Stat., M.Stat. · Institut Teknologi Bacharuddin Jusuf Habibie
'use strict';
// ================= Perangkat stasiun: kelas dasar, konsol tombol, panel info, panel Nara, layang-layang =================
let KITE_MESH = null;
function kiteMesh() {
  if (KITE_MESH) return KITE_MESH;
  const g = new Geo(), T = [0, 0.32, 0], B = [0, -0.42, 0], L = [-0.26, 0.05, 0], Rr = [0.26, 0.05, 0], C = [0, 0.05, 0];
  addTris(g, [T, L, C], 0xc8352b); addTris(g, [T, C, Rr], 0xe8b33a); addTris(g, [L, B, C], 0xf3ead8); addTris(g, [C, B, Rr], 0x1f1712);
  g.rod(T, B, 0.008, 0x8a6a3a, 5); g.rod(L, Rr, 0.008, 0x8a6a3a, 5);
  let p = B; for (let i = 1; i <= 6; i++) { const q = [Math.sin(i * 1.3) * 0.05, -0.42 - i * 0.1, 0]; g.rod(p, q, 0.005, 0xf3ead8, 4); g.box(q[0], q[1], 0, 0.07, 0.025, 0.01, i % 2 ? 0xc8352b : 0xe8b33a); p = q; }
  return (KITE_MESH = GL.mesh(g));
}

class Station {
  constructor(id, title, topic) {
    this.id = id; this.title = title; this.topic = topic; this.angle = STATION_ANG[id];
    this.root = new SceneNode({ pos: stationPos(this.angle), rot: [0, this.angle, 0], name: id });
    this.exhibit = this.root.add(new SceneNode({ name: id + '-exhibit' }));
    this.decor = this.root.add(new SceneNode({ name: id + '-decor' }));
    this.viewLocal = { pos: [0, 0, 3.2], yaw: 0 };
    this.content = CONTENT[id]; this.done = [false, false, false, false];
    this.naraMsg = 'Halo! Aku Nara. Tekan "Petunjuk" jika butuh arahan, atau tanyakan apa saja di panel Nara.';
    this.quiz = null; this.caseNote = ILUS; this.t = 0;
  }
  get missions() { return this.content.missions; }
  worldView(desk) { const a = this.angle, c = Math.cos(a), s = Math.sin(a), V = desk && this.viewDesk ? this.viewDesk : this.viewLocal, l = V.pos;
    return { pos: [this.root.pos[0] + c * l[0] + s * l[2], l[1], this.root.pos[2] - s * l[0] + c * l[2]], yaw: a + (V.yaw || 0), pitch: V.pitch ?? -0.12, eye: V.eye || 0 }; }
  complete(i) { if (this.done[i] || !App.st || App.st[this.id] !== this) return; this.done[i] = true; App.missionDone(this, i); this.refreshNara(); }
  current() { const i = this.done.indexOf(false); return i < 0 ? 4 : i; }
  refreshNara() { this.naraPanel && this.naraPanel.redraw(); App.onStationChanged && App.onStationChanged(this); }
  setMsg(t, speak = true) { this.naraMsg = t; this.refreshNara(); App.naraPush && App.naraPush(this, t, speak); }
  context() { return {}; }
  hint() { return ''; }
  applyCase() { return false; }
  update(dt) { this.t += dt; if (this.kite) { this.kite.pos[1] = this.kiteBase[1] + Math.sin(this.t * 1.6) * 0.05; this.kite.rot[2] = Math.sin(this.t * 1.1) * 0.12 + (App.naraTalking ? Math.sin(this.t * 14) * 0.08 : 0); } }

  // ---------- konsol tombol (meja lapak kayu) ----------
  console(pos, rows, opt = {}) {
    const tilt = opt.tilt ?? -0.75, bw = opt.bw || 0.44, bh = opt.bh || 0.15, gx = 0.035, gy = 0.04;
    const cols = Math.max(...rows.map(r => r.length));
    const W = cols * bw + (cols - 1) * gx + 0.18, H = rows.length * bh + (rows.length - 1) * gy + 0.16;
    const node = this.exhibit.add(new SceneNode({ pos, rot: [tilt, opt.yaw || 0, 0] }));
    const g = new Geo(); g.box(0, 0, -0.03, W, H, 0.05, 0x4a3020); g.box(0, H / 2 + 0.01, -0.01, W + 0.04, 0.03, 0.08, 0xc8352b); g.box(0, -H / 2 - 0.01, -0.01, W + 0.04, 0.03, 0.08, 0xe8b33a);
    node.add(new SceneNode({ mesh: GL.mesh(g) }));
    const tg = new Geo(), base = pos[1] - Math.cos(tilt) * H / 2;
    tg.box(pos[0], base / 2, pos[2] - 0.12, W * 0.9, base, 0.32, 0x6b4428, [0, opt.yaw || 0, 0], .05);
    tg.box(pos[0], base, pos[2] - 0.12, W * 0.96, 0.05, 0.42, 0x8a5a36, [0, opt.yaw || 0, 0]);
    this.exhibit.add(new SceneNode({ mesh: GL.mesh(tg) }));
    const btn = {};
    rows.forEach((row, ri) => row.forEach((d, ci) => {
      if (!d) return;
      const x = -W / 2 + 0.09 + bw / 2 + ci * (bw + gx) + (cols - row.length) * (bw + gx) / 2, y = H / 2 - 0.08 - bh / 2 - ri * (bh + gy);
      const b = makeButton(d.label, d.onClick, { w: bw, h: bh, pos: [x, y, 0.003] }); b.tip = d.tip || '';
      if (d.on) b.setOn(true); node.add(b); btn[d.id] = b;
    }));
    return btn;
  }
  // ---------- panel informasi ----------
  infoPanel(pos, rotY, w, h, draw) {
    const p = makePanel(w, h, (ctx, W, H) => { drawFrame(ctx, W, H); draw(ctx, W, H); }, { pos, rot: [0, rotY, 0], ppm: 520 });
    this.exhibit.add(p); const g = new Geo(); g.box(0, 0, -0.03, w + 0.08, h + 0.08, 0.04, 0x3a2416);
    p.add(new SceneNode({ mesh: GL.mesh(g), scl: [1 / w, 1 / h, 1] }));
    const legs = new Geo(); for (const k of [-1, 1]) { const c = Math.cos(rotY), s = Math.sin(rotY), lx = k * w * 0.42; legs.box(pos[0] + c * lx, (pos[1] - h / 2) / 2, pos[2] - s * lx - 0.05, 0.06, pos[1] - h / 2, 0.06, 0x3a2416, [0, rotY, 0]); }
    this.exhibit.add(new SceneNode({ mesh: GL.mesh(legs) }));
    return p;
  }
  // ---------- panel Nara (misi + pesan tutor + kuis) ----------
  nara(pos, rotY, sc = 1) {
    const w = 1.5 * sc, h = 1.32 * sc;
    this.naraPanel = this.infoPanel(pos, rotY, w, h, (ctx, W, H) => drawNara(ctx, W, H, this));
    const c = Math.cos(rotY), s = Math.sin(rotY), P = (lx, y) => [pos[0] + c * lx, y, pos[2] - s * lx + 0.02];
    const defs = [['Petunjuk', () => App.hint(this)], ['Latihan', () => App.quiz(this)], ['Kasus Lokal', () => App.genCase(this)], ['Refleksi', () => App.vrReflect(this)]];
    this.naraBtns = defs.map(([l, f], i) => { const b = makeButton(l, () => { if (this.quiz) App.answerQuiz(this, i); else f(); }, { w: 0.34 * sc, h: 0.13 * sc, pos: P((-0.555 + i * 0.37) * sc, pos[1] - h / 2 - 0.12 * sc), rot: [-0.25, rotY, 0] }); this.exhibit.add(b); return b; });
    this.naraDefaultLabels = defs.map(d => d[0]);
    this.kite = this.exhibit.add(new SceneNode({ mesh: kiteMesh(), pos: P(-w / 2 - 0.12, pos[1] + h / 2 + 0.1), rot: [0, rotY, 0.1], scl: [0.5, 0.5, 0.5] }));
    this.kiteBase = [...this.kite.pos];
  }
  setQuizButtons(on) {
    if (!this.naraBtns) return;
    this.naraBtns.forEach((b, i) => b.setLabel(on ? 'ABCD'[i] : this.naraDefaultLabels[i]));
  }
  // ---------- tikar teleport ----------
  pad(localPos, label, target) {
    const n = new SceneNode({ mesh: DISC_MESH, pos: localPos, scl: [1.0, 0.04, 1.0], tint: hex(0xd8c38a), pick: 'box', onClick: () => App.go(target) });
    n.onHover = h => { n.tint = h ? hex(0xf5d27a) : hex(0xd8c38a); };
    const ring = new SceneNode({ mesh: DISC_MESH, pos: [0, -0.3, 0], scl: [1.12, 0.5, 1.12], tint: hex(0x7d5a32) }); n.add(ring);
    const lb = makeLabel(label, { h: 0.16, bg: 'rgba(44,30,22,0.92)', color: PAL.white, twoSided: true }); lb.pos = [localPos[0], localPos[1] + 0.45, localPos[2]];
    lb.rot = [0, Math.atan2(localPos[0] - this.viewLocal.pos[0], localPos[2] - this.viewLocal.pos[2]) + Math.PI, 0];
    n.arHide = lb.arHide = true; this.exhibit.add(n, lb); return n;
  }
}

// ---------- gaya gambar panel ----------
function drawFrame(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f2118'); g.addColorStop(1, '#1d1410');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const band = Math.round(H * 0.045); tumpal(ctx, 0, 0, W, band); tumpal(ctx, 0, H - band, W, band, true);
  ctx.strokeStyle = 'rgba(232,179,58,0.45)'; ctx.lineWidth = 3; ctx.strokeRect(6, band + 4, W - 12, H - band * 2 - 8);
}
function txt(ctx, s, x, y, size, color = PAL.white, weight = 600, align = 'left') {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y);
}
function drawRows(ctx, W, rows, y0, size, labelW = 0.52) {
  let y = y0;
  for (const r of rows) {
    if (r === '-') { ctx.strokeStyle = 'rgba(247,239,226,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W * 0.06, y - size * 0.45); ctx.lineTo(W * 0.94, y - size * 0.45); ctx.stroke(); y += size * 0.6; continue; }
    txt(ctx, r[0], W * 0.06, y, size * 0.92, PAL.muted, 600);
    let fs = size; ctx.font = `700 ${fs}px ${FONT}`; while (ctx.measureText(r[1]).width > W * (0.9 - labelW) && fs > 12) { fs -= 1; ctx.font = `700 ${fs}px ${FONT}`; }
    txt(ctx, r[1], W * 0.94, y, fs, r[2] || PAL.white, 700, 'right'); y += size * 1.38;
  }
  return y;
}
function drawNara(ctx, W, H, st) {
  const band = H * 0.045, pad = W * 0.06; let y = band + H * 0.085;
  txt(ctx, 'Nara · pemandu AI', pad, y, H * 0.052, PAL.yellow, 800);
  txt(ctx, App.providerLabel(), W - pad, y, H * 0.032, PAL.muted, 600, 'right');
  y += H * 0.05;
  if (st.quiz) {
    const q = st.quiz; ctx.font = `700 ${H * 0.04}px ${FONT}`;
    const ql = wrapLines(ctx, q.q, W - pad * 2).slice(0, 5); for (const l of ql) { y += H * 0.052; txt(ctx, l, pad, y, H * 0.04, PAL.white, 700); }
    y += H * 0.02;
    q.o.forEach((o, i) => { ctx.font = `600 ${H * 0.034}px ${FONT}`; const ls = wrapLines(ctx, 'ABCD'[i] + '. ' + o, W - pad * 2.2).slice(0, 2);
      const col = q.answered ? (i === q.a ? PAL.green : (i === q.pick ? '#ff8a7a' : PAL.muted)) : PAL.cream;
      ls.forEach((l, k) => { y += H * 0.045; txt(ctx, l, pad + (k ? W * 0.04 : 0), y, H * 0.034, col, i === q.a && q.answered ? 800 : 600); }); });
    if (q.answered) { y += H * 0.02; ctx.font = `600 ${H * 0.031}px ${FONT}`; for (const l of wrapLines(ctx, (q.pick === q.a ? 'Tepat! ' : 'Belum tepat. ') + q.e, W - pad * 2).slice(0, 4)) { y += H * 0.042; txt(ctx, l, pad, y, H * 0.031, PAL.yellow, 600); } }
    else { y += H * 0.06; txt(ctx, 'Pilih A/B/C/D di tombol bawah panel.', pad, y, H * 0.03, PAL.muted, 600); }
    return;
  }
  const cur = st.current();
  st.missions.forEach((m, i) => {
    const done = st.done[i], isCur = i === cur; ctx.font = `600 ${H * 0.032}px ${FONT}`;
    const ls = wrapLines(ctx, m, W - pad * 2 - W * 0.07).slice(0, 2);
    y += H * 0.05;
    ctx.beginPath(); ctx.arc(pad + H * 0.016, y - H * 0.012, H * 0.017, 0, TAU); ctx.fillStyle = done ? PAL.green : (isCur ? PAL.yellow : 'rgba(247,239,226,0.25)'); ctx.fill();
    if (done) { ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(pad + H * 0.007, y - H * 0.012); ctx.lineTo(pad + H * 0.014, y - H * 0.004); ctx.lineTo(pad + H * 0.027, y - H * 0.022); ctx.stroke(); }
    ls.forEach((l, k) => { if (k) y += H * 0.04; txt(ctx, l, pad + W * 0.07, y, H * 0.032, done ? PAL.muted : (isCur ? PAL.white : '#b9a891'), isCur ? 700 : 600); });
  });
  y += H * 0.04; ctx.strokeStyle = 'rgba(232,179,58,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
  ctx.font = `600 ${H * 0.036}px ${FONT}`;
  const lines = wrapLines(ctx, st.naraMsg, W - pad * 2); const maxL = Math.floor((H - band - y - H * 0.03) / (H * 0.05));
  const shown = lines.slice(0, maxL); if (lines.length > maxL && shown.length) shown[shown.length - 1] += ' …';
  for (const l of shown) { y += H * 0.05; txt(ctx, l, pad, y, H * 0.036, PAL.cream, 600); }
}
// sumbu bernomor pada kanvas
function drawAxis(ctx, W, H, lo, hi, opt = {}) {
  const x0 = opt.x0 ?? W * 0.02, x1 = opt.x1 ?? W * 0.98, y = opt.y ?? H * 0.35, step = opt.step || niceStep(hi - lo, opt.ticks || 8);
  ctx.strokeStyle = opt.color || PAL.white; ctx.fillStyle = opt.color || PAL.white; ctx.lineWidth = Math.max(2, H * 0.04);
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  const fs = opt.fs || H * 0.42; ctx.font = `700 ${fs}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  const first = Math.ceil(lo / step - 1e-9) * step;
  for (let v = first; v <= hi + 1e-9; v += step) { const x = x0 + (v - lo) / (hi - lo) * (x1 - x0);
    ctx.beginPath(); ctx.moveTo(x, y - H * 0.12); ctx.lineTo(x, y + H * 0.12); ctx.stroke(); ctx.fillText(fmt(v, 2), x, y + H * 0.16); }
  if (opt.minor) { ctx.lineWidth = Math.max(1, H * 0.02); const ms = step / 5; for (let v = Math.ceil(lo / ms) * ms; v <= hi + 1e-9; v += ms) { const x = x0 + (v - lo) / (hi - lo) * (x1 - x0); ctx.beginPath(); ctx.moveTo(x, y - H * 0.06); ctx.lineTo(x, y + H * 0.06); ctx.stroke(); } }
}
