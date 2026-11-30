// Kampung Statistika Nusantara — Aplikasi utama: kamera, input, mode layar/giroskop/Cardboard/VR/AR, antarmuka, Catatan Belajar
// © 2026 Andi Indra Jaya, S.Stat., M.Stat. · Institut Teknologi Bacharuddin Jusuf Habibie
'use strict';
// ================= Aplikasi: kamera, input (layar/giroskop/Cardboard/WebXR VR & AR), HUD, Nara, Lontar =================
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IDS = ['hub', 'pasar', 'congklak', 'arisan', 'sawah'];
const App = {
  st: {}, cur: 'hub', mode: 'desk', player: { pos: [0, 0, 3], yaw: 0, pitch: -0.1 }, eyeH: 1.6, keys: {},
  hover: null, chat: {}, naraTalking: false, t: 0, last: 0, scale: 1, gyroOffset: null, dev: null, fuse: null, rep: null,
  cam: M.create(), proj: M.create(), view: M.create(), xr: null, arMat: M.create(), arPlaced: false, visited: {}, quizStats: { benar: 0, total: 0 }, refl: [],

  init() {
    const cv = $('#gl'); this.cv = cv;
    try { if (!GL.init(cv)) throw new Error('WebGL2 tidak tersedia'); } catch (e) { $('#loadMsg').textContent = 'Perangkat/peramban ini tidak mendukung WebGL2: ' + e.message; return; }
    sharedMeshes(); World.build();
    this.st = { hub: new Hub(), pasar: new Pasar(), congklak: new Congklak(), arisan: new Arisan(), sawah: new Sawah() };
    // penolong: kursor tatapan, sinar kontroler, penanda AR
    this.helpers = new SceneNode({ name: 'helpers' });
    this.reticle = this.helpers.add(new SceneNode({ mesh: GL.mesh(new Geo().add(primCyl(24, .5, .5, false), M.trs(_tm, [0, 0, 0], [Math.PI / 2, 0, 0], [1, 0.08, 1]), 0xffffff)), emis: 1, tint: hex(0xf7efe2), visible: false, noFog: true }));
    this.rays = [0, 1].map(() => this.helpers.add(new SceneNode({ mesh: BOX_MESH, emis: 1, tint: hex(0xe8b33a), alpha: 0.75, depthWrite: false, visible: false, noFog: true })));
    this.dots = [0, 1].map(() => this.helpers.add(new SceneNode({ mesh: GL.mesh(new Geo().sph(0, 0, 0, 1, 1, 1, 0xffffff)), emis: 1, tint: hex(0xf7efe2), visible: false, scl: [.025, .025, .025], noFog: true })));
    this.arRet = this.helpers.add(new SceneNode({ mesh: GL.mesh(new Geo().add(primCyl(32, .5, .5, false), M.trs(_tm, [0, 0, 0], [0, 0, 0], [0.3, 0.01, 0.3]), 0xe8b33a)), emis: 1, visible: false, noFog: true }));
    this.roots = () => [World.sky, World.root, ...IDS.map(id => this.st[id].root), this.helpers];
    this.load(); this.bind(); this.place('hub', true); this.resize(); this.updateHUD();
    addEventListener('resize', () => this.resize());
    requestAnimationFrame(t => this.loop(t));
    if (document.fonts) document.fonts.ready.then(() => ALL_TEX_NODES.forEach(n => n.redraw()));
    this.capabilities(); this.checkXR();
    setTimeout(() => { $('#loader').classList.add('gone'); this.welcome(); }, 350);
    setTimeout(() => $('#hintbar').style.opacity = '0', 20000);
    window.KSN = this; window.KSN_INT = { M, Q, Stat, CONTENT, Pick, updateWorld, IDENT, R }; // untuk pengujian otomatis
  },
  async capabilities() {
    if (!(window.claude && typeof window.claude.use === 'function')) return;
    try { const s = await window.claude.use('sample'); if (s) { AI.claude = s; this.updateProv(); } } catch (e) { }
    try { const t = await window.claude.use('tts'); if (t) Voice.claudeTTS = t; } catch (e) { }
    try { const d = await window.claude.use('dictation'); if (d) Voice.setClaudeDict(d); } catch (e) { }
    this.updateMic();
  },
  async checkXR() {
    this.xrVR = false; this.xrAR = false;
    if (navigator.xr && navigator.xr.isSessionSupported) {
      try { this.xrVR = await navigator.xr.isSessionSupported('immersive-vr'); } catch (e) { }
      try { this.xrAR = await navigator.xr.isSessionSupported('immersive-ar'); } catch (e) { }
    }
    $('#bVR').title = this.xrVR ? 'Masuk VR imersif (WebXR)' : 'WebXR VR tidak terdeteksi: pakai headset VR (mis. Quest) atau mode Cardboard';
  },
  // ---------------- penyimpanan Lontar ----------------
  load() {
    let d = null; try { d = JSON.parse(localStorage.getItem('ksn-v1') || 'null'); } catch (e) { }
    if (!d) return;
    for (const id of IDS.slice(1)) if (d.done && d.done[id]) this.st[id].done = d.done[id].map(Boolean).slice(0, 4).concat([false, false, false, false]).slice(0, 4);
    this.refl = Array.isArray(d.refl) ? d.refl.slice(-60) : []; this.quizStats = d.quiz || this.quizStats;
    if (d.settings) Object.assign(AI.settings, d.settings.ai || {}), Voice.enabled = d.settings.voice ?? true, Sound.ambOn = d.settings.amb ?? true, this.scale = d.settings.scale || 1;
  },
  save() { try { localStorage.setItem('ksn-v1', JSON.stringify({ done: Object.fromEntries(IDS.slice(1).map(id => [id, this.st[id].done])), refl: this.refl, quiz: this.quizStats, settings: { ai: AI.settings, voice: Voice.enabled, amb: Sound.ambOn, scale: this.scale } })); } catch (e) { } },

  // ---------------- input ----------------
  bind() {
    const cv = this.cv; let down = null;
    cv.addEventListener('pointerdown', e => { Sound.init(); cv.focus(); down = { x: e.clientX, y: e.clientY, yaw: this.player.yaw, pitch: this.player.pitch, moved: false, id: e.pointerId };
      try { cv.setPointerCapture(e.pointerId); } catch (_) { }
      const h = this.pickAt(e.clientX, e.clientY); if (h && h.node.repeat) { this.rep = { node: h.node, t: 0.38 }; this.clickNode(h); down.rep = true; } });
    cv.addEventListener('pointermove', e => {
      if (down && down.id === e.pointerId) { const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.hypot(dx, dy) > 6) down.moved = true;
        if (down.moved && !down.rep) { const k = 0.0042 * (this.mode === 'desk' ? 1 : 1.2); if (this.mode === 'desk') { this.player.yaw = down.yaw + dx * k; this.player.pitch = clamp(down.pitch + dy * k, -1.2, 1.1); } else if (this.gyroOffset !== null) { this.gyroOffset += (e.movementX || 0) * 0.005; } } }
      else if (e.pointerType === 'mouse') { const h = this.pickAt(e.clientX, e.clientY); this.setHover(h && h.node); cv.style.cursor = h ? 'pointer' : 'grab'; }
    });
    const up = e => { if (!down || down.id !== e.pointerId) return; if (this.rep) this.rep = null;
      else if (!down.moved) { if (this.mode === 'stereo') this.clickGaze(); else { const h = this.pickAt(e.clientX, e.clientY); if (h) this.clickNode(h); } }
      down = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { down = null; this.rep = null; });
    addEventListener('keydown', e => { if (e.target.closest && e.target.closest('textarea,input,select')) return; this.keys[e.code] = true;
      if (/^Digit[1-5]$/.test(e.code)) this.go(IDS[+e.code.slice(5) - 1]); if (e.code === 'KeyH') this.hint(this.S()); if (e.code === 'KeyP') this.togglePanels(); if (e.code === 'Escape') this.closeModal(); });
    addEventListener('keyup', e => { this.keys[e.code] = false; });
    addEventListener('blur', () => { this.keys = {}; });
    document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => this.go(b.dataset.go)));
    $('#aHint').onclick = () => this.hint(this.S()); $('#aRefl').onclick = () => this.reflectModal(this.S()); $('#aQuiz').onclick = () => this.quiz(this.S()); $('#aCase').onclick = () => this.caseModal(this.S());
    $('#askF').onsubmit = e => { e.preventDefault(); this.ask(); };
    $('#askT').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.ask(); } });
    $('#bMic').onclick = () => this.dictInto($('#askT'), $('#bMic'), () => this.ask());
    $('#bVR').onclick = () => this.enterVR(); $('#bAR').onclick = () => this.enterAR(); $('#bCard').onclick = () => this.enterStereo(); $('#bGyro').onclick = () => this.toggleGyro();
    $('#stereoExit').onclick = () => this.exitStereo();
    $('#bSound').onclick = () => { Sound.init(); Sound.on = !Sound.on; Voice.enabled = Sound.on; if (!Sound.on) Voice.stop(); $('#bSound').setAttribute('aria-pressed', Sound.on); this.save(); };
    $('#bLontar').onclick = () => this.lontarModal(); $('#bSet').onclick = () => this.settingsModal();
    $('#bPanels').onclick = () => this.togglePanels();
    $('#tMisi').onclick = () => { document.body.classList.toggle('show-misi'); document.body.classList.remove('show-nara'); };
    $('#tNara').onclick = () => { document.body.classList.toggle('show-nara'); document.body.classList.remove('show-misi'); };
    document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => document.body.classList.remove('show-' + b.dataset.close));
    $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') this.closeModal(); });
    $('#arExit').onclick = () => this.exitAR(); $('#arPlace').onclick = () => { this.arPlaced = false; if (this.mode === 'arcam') this.placeArCam(); };
    $('#arPrev').onclick = () => this.arSwitch(-1); $('#arNext').onclick = () => this.arSwitch(1);
    addEventListener('deviceorientation', e => { if (e.alpha !== null) this.dev = { a: e.alpha, b: e.beta, g: e.gamma }; });
  },
  S() { return this.st[this.cur]; },
  togglePanels() { const on = document.body.classList.toggle('nopanels'); $('#bPanels').setAttribute('aria-pressed', String(!on)); },
  pickRoots() { Pick.skipAR = this.mode === 'arcam' || !!(this.xr && this.xr.kind === 'ar'); return (this.mode === 'arcam' || (this.xr && this.xr.kind === 'ar')) ? [this.S().exhibit] : IDS.map(id => this.st[id].root); },
  rayFrom(cx, cy) {
    const r = this.cv.getBoundingClientRect(), x = ((cx - r.left) / r.width) * 2 - 1, y = 1 - ((cy - r.top) / r.height) * 2, t = Math.tan(this.fov / 2);
    return { o: [this.cam[12], this.cam[13], this.cam[14]], d: V3.norm(M.dir(this.cam, [x * t * this.aspect, y * t, -1])) };
  },
  pickAt(cx, cy) { const r = this.rayFrom(cx, cy); return Pick.cast(this.pickRoots(), r.o, r.d); },
  setHover(n) { if (this.hover === n) return; if (this.hover && this.hover.onHover) this.hover.onHover(false); this.hover = n; if (n && n.onHover) n.onHover(true); },
  clickNode(h) { Sound.init(); if (h.node.isButton) Sound.click(); try { h.node.onClick(h); } catch (e) { console.error(e); } },
  clickGaze() { const h = this.gazeHit; if (h) this.clickNode(h); this.fuse = null; },

  // ---------------- perpindahan ----------------
  floorAt(x, z) { const s = this.st.sawah, a = -s.angle, dx = x - s.root.pos[0], dz = z - s.root.pos[2]; const lx = Math.cos(a) * dx + Math.sin(a) * dz, lz = -Math.sin(a) * dx + Math.cos(a) * dz;
    return (Math.abs(lx) < 2.4 && lz > 2.35 && lz < 4.45) ? 0.9 : 0; },
  place(id, instant) {
    const v = this.st[id].worldView(!this.xr && this.mode !== 'stereo'); this.cur = id;
    if (instant || this.xr) { this.player.pos = [...v.pos]; this.player.yaw = v.yaw; this.player.pitch = v.pitch; this.eyeX = v.eye; if (this.xr && this.xr.kind === 'vr') this.updateXRRef(); }
    else this.tp = { from: { pos: [...this.player.pos], yaw: this.player.yaw, pitch: this.player.pitch, eye: this.eyeX || 0 }, to: v, t: 0 };
    this.updateHUD();
    if (!this.visited[id]) { this.visited[id] = true; if (id !== 'hub') setTimeout(() => this.greet(id), 900); }
  },
  go(id) {
    if (!this.st[id]) return; Sound.init(); this.setHover(null);
    if (this.mode === 'arcam' || (this.xr && this.xr.kind === 'ar')) { this.cur = id === 'hub' ? 'pasar' : id; this.arPlaced = false; if (this.mode === 'arcam') this.placeArCam(); this.updateHUD(); return; }
    if (this.mode === 'gyro' || this.mode === 'stereo') { const v = this.st[id].worldView(); this.gyroOffset += v.yaw - this.player.yaw; }
    this.place(id, false); Sound.bell(Sound.slendro(4), 1.2, 0.12);
  },
  greet(id) {
    const g = { pasar: 'Selamat datang di Neraca Pasar! Neraca adalah timbangan yang biasa dipakai di pasar tradisional. Di sini setiap keranjang mewakili harga di satu lapak, dan batang neraca akan menunjukkan makna rata-rata yang sebenarnya. Mulailah dengan menebak.',
      congklak: 'Ini Balai Congklak. Biji congklak dijatuhkan melewati pasak. Setiap pasak adalah satu kejadian acak: biji berbelok ke kiri atau ke kanan. Sebelum menjatuhkan biji, tebak dulu lubang mana yang akan paling penuh.',
      arisan: 'Selamat datang di Rumah Arisan! Kocokan arisan yang adil adalah contoh pengambilan sampel acak: setiap anggota memiliki peluang terpilih yang sama. Kita akan melihat apa yang terjadi pada rata-rata sampel.',
      sawah: 'Ini Sawah Subak. Subak adalah sistem irigasi Bali yang diakui UNESCO sejak 2012; air dibagi secara adil melalui musyawarah. Di sawah miring ini, setiap rumpun padi mewakili data dari satu petak. Atur garis bambu agar petak-petak air (kuadrat residu) sekecil mungkin.' }[id];
    if (g) this.naraPush(this.st[id], g, true);
  },

  // ---------------- loop ----------------
  resize() { const dpr = Math.min(devicePixelRatio || 1, 2) * this.scale; this.cv.width = Math.round(innerWidth * dpr); this.cv.height = Math.round(innerHeight * dpr); },
  loop(now) {
    requestAnimationFrame(t => this.loop(t));
    if (this.xr) return;
    const dt = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0.016); this.last = now;
    this.tick(dt); this.drawScreen();
  },
  tick(dt) {
    this.t += dt; const p = this.player;
    if (this.tp) { const T = this.tp; T.t += dt / 1.0; const u = ease(Math.min(1, T.t));
      p.pos = [lerp(T.from.pos[0], T.to.pos[0], u), lerp(T.from.pos[1], T.to.pos[1], u), lerp(T.from.pos[2], T.to.pos[2], u)];
      let dy = T.to.yaw - T.from.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.yaw = T.from.yaw + dy * u; p.pitch = lerp(T.from.pitch, T.to.pitch, u); this.eyeX = lerp(T.from.eye, T.to.eye, u); if (T.t >= 1) this.tp = null; }
    if (!this.xr && this.mode !== 'arcam') {
      const k = this.keys, sp = (k.ShiftLeft ? 5 : 2.6) * dt; let fx = 0, fz = 0;
      if (k.KeyW || k.ArrowUp) fz -= 1; if (k.KeyS || k.ArrowDown) fz += 1; if (k.KeyA) fx -= 1; if (k.KeyD) fx += 1;
      if (k.ArrowLeft || k.KeyQ) p.yaw += 1.6 * dt; if (k.ArrowRight || k.KeyE) p.yaw -= 1.6 * dt;
      if (fx || fz) { const c = Math.cos(p.yaw), s = Math.sin(p.yaw); p.pos[0] += (c * fx + s * fz) * sp; p.pos[2] += (-s * fx + c * fz) * sp; p.pos[1] = this.floorAt(p.pos[0], p.pos[2]); this.tp = null; this.eyeX = Math.max(0, (this.eyeX || 0) - dt);
        const near = IDS.slice(1).map(id => [id, V3.dist(this.st[id].root.pos, [p.pos[0], 0, p.pos[2]])]).sort((a, b) => a[1] - b[1])[0];
        const nid = near[1] < 9 ? near[0] : 'hub'; if (nid !== this.cur) { this.cur = nid; this.updateHUD(); if (!this.visited[nid] && nid !== 'hub') { this.visited[nid] = true; this.greet(nid); } } }
    }
    if (this.rep) { this.rep.t -= dt; if (this.rep.t <= 0) { this.rep.t = 0.07; try { this.rep.node.onClick({}); } catch (e) { } } }
    for (const id of IDS) this.st[id].update(dt);
    for (const n of ALL_TEX_NODES) if (n.press > 0) { n.press -= dt; n.pos[2] = n.press > 0 ? (n._z0 ?? (n._z0 = n.pos[2])) - 0.01 : (n._z0 ?? n.pos[2]); }
    World.flame.scl[1] = 1 + Math.sin(this.t * 13) * 0.08 + Math.sin(this.t * 7.3) * 0.05;
    Sound.ambient(dt);
  },
  camera(out) {
    const p = this.player, eye = [p.pos[0], p.pos[1] + this.eyeH + (this.mode === 'desk' || this.mode === 'gyro' ? (this.eyeX || 0) : 0), p.pos[2]];
    if (this.mode === 'desk' && this.aspect && this.aspect < 1 && !this.xr) { const back = clamp((1 - this.aspect) * 2.6, 0, 2.2); eye[0] += Math.sin(p.yaw) * back; eye[2] += Math.cos(p.yaw) * back; eye[1] += back * 0.25; }
    if (this.mode === 'desk' || !this.dev) { M.trs(out, eye, [p.pitch, p.yaw, 0], [1, 1, 1]); return out; }
    const d = this.dev, orient = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    let q = Q.euler(d.b * DEG, d.a * DEG, -d.g * DEG); q = Q.mul(q, [-Math.SQRT1_2, 0, 0, Math.SQRT1_2]); q = Q.mul(q, Q.axis(0, 0, 1, -orient * DEG));
    if (this.gyroOffset === null) { const m = Q.mat(M.create(), q, [0, 0, 0]), f = M.dir(m, [0, 0, -1]); this.gyroOffset = p.yaw - Math.atan2(-f[0], -f[2]); }
    Q.mat(out, Q.mul(Q.axis(0, 1, 0, this.gyroOffset), q), eye); return out;
  },
  updateRoots(camPos) {
    World.sky.pos = [camPos[0], 0, camPos[2]]; updateWorld(World.sky, IDENT); updateWorld(World.root, IDENT);
    for (const id of IDS) updateWorld(this.st[id].root, IDENT); updateWorld(this.helpers, IDENT);
  },
  drawScreen() {
    const gl = GL.gl, W = this.cv.width, H = this.cv.height; gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const ar = this.mode === 'arcam'; gl.clearColor(ar ? 0 : 0.95, ar ? 0 : 0.8, ar ? 0 : 0.66, ar ? 0 : 1); gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.camera(this.cam); const cp = [this.cam[12], this.cam[13], this.cam[14]];
    if (this.mode === 'stereo') {
      this.fov = 80 * DEG; this.aspect = (W / 2) / H; M.persp(this.proj, this.fov, this.aspect, 0.05, 1500);
      this.gaze(this.cam, dtSafe(this));
      const eyeM = M.create(), off = M.create();
      for (const [i, sx] of [[0, -0.032], [1, 0.032]]) { gl.viewport(i * W / 2, 0, W / 2, H); M.trs(off, [sx, 0, 0], [0, 0, 0], [1, 1, 1]); M.mul(eyeM, this.cam, off); M.invert(this.view, eyeM);
        this.renderWorld(this.proj, this.view, [eyeM[12], eyeM[13], eyeM[14]]); }
      return;
    }
    this.aspect = W / H; this.fov = (this.aspect < 1 ? 78 : 64) * DEG; M.persp(this.proj, this.fov, this.aspect, 0.05, 1500); M.invert(this.view, this.cam);
    if (ar) { this.renderAR(this.proj, this.view, cp); return; }
    this.reticle.visible = false; this.renderWorld(this.proj, this.view, cp);
  },
  renderWorld(proj, view, cp) { this.updateRoots(cp); R.render(this.roots(), proj, view, cp); },
  renderAR(proj, view, cp) { const ex = this.S().exhibit; updateWorld(ex, this.arMat); updateWorld(this.helpers, IDENT); R.render([ex, this.helpers], proj, view, cp, { fog: false, ar: true }); },
  // tatapan + sekering (gaze fuse) untuk Cardboard / XR tanpa kontroler
  gaze(camM, dt) {
    const o = [camM[12], camM[13], camM[14]], d = V3.norm(M.dir(camM, [0, 0, -1]));
    const roots = this.pickRoots(); updateWorld(this.helpers, IDENT); for (const r of roots) updateWorld(r, r === this.S().exhibit && this.xr && this.xr.kind === 'ar' ? this.arMat : IDENT);
    const h = Pick.cast(roots, o, d); this.gazeHit = h; this.setHover(h && h.node);
    const dist = h ? Math.min(h.t * V3.len(d), 6) * 0.97 : 2.2;
    if (h) { if (!this.fuse || this.fuse.node !== h.node) this.fuse = { node: h.node, t: 0 }; this.fuse.t += dt; if (this.fuse.t > 1.5) { this.clickNode(h); this.fuse = { node: h.node, t: -1.2 }; } } else this.fuse = null;
    const prog = this.fuse ? clamp(this.fuse.t / 1.5, 0, 1) : 0, s = 0.022 * dist * (1 + prog * 1.2);
    this.reticle.visible = true; this.reticle.pos = [o[0] + d[0] * dist, o[1] + d[1] * dist, o[2] + d[2] * dist];
    const yaw = Math.atan2(-d[0], -d[2]), pitch = Math.asin(clamp(d[1], -1, 1)); this.reticle.rot = [pitch, yaw, 0]; this.reticle.scl = [s, s, s];
    this.reticle.tint = prog > 0 ? hex(0xe8b33a) : hex(0xf7efe2);
  },

  // ---------------- mode giroskop & Cardboard ----------------
  async askMotion() {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      try { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') { this.toast('Izin sensor gerak ditolak.'); return false; } } catch (e) { this.toast('Sensor gerak tidak bisa diaktifkan di sini.'); return false; }
    }
    await new Promise(r => setTimeout(r, 400));
    if (!this.dev) { this.toast('Sensor giroskop tidak terdeteksi (atau diblokir di bingkai ini). Gunakan seret untuk melihat.'); return false; }
    return true;
  },
  async toggleGyro() {
    Sound.init();
    if (this.mode === 'gyro') { this.mode = 'desk'; $('#bGyro').setAttribute('aria-pressed', 'false'); return; }
    if (!(await this.askMotion())) return; this.gyroOffset = null; this.mode = 'gyro'; $('#bGyro').setAttribute('aria-pressed', 'true'); this.toast('Gerakkan ponsel untuk melihat sekeliling. Ketuk objek untuk berinteraksi.');
  },
  async enterStereo() {
    Sound.init();
    try { await document.documentElement.requestFullscreen(); } catch (e) { }
    try { await screen.orientation.lock('landscape'); } catch (e) { }
    const ok = await this.askMotion(); this.gyroOffset = null; this.mode = 'stereo'; document.body.classList.add('stereo'); this.closeModal();
    this.toast(ok ? 'Masukkan ponsel ke Cardboard. Tatap tombol 1,5 detik atau ketuk layar untuk memilih.' : 'Mode layar terbelah aktif tanpa giroskop.');
  },
  exitStereo() { this.mode = 'desk'; document.body.classList.remove('stereo'); this.reticle.visible = false; try { if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); } catch (e) { } },

  // ---------------- WebXR VR ----------------
  async enterVR() {
    Sound.init(); this.closeModal();
    if (!navigator.xr) { this.toast('Peramban ini belum mendukung WebXR. Buka di peramban headset VR (mis. Meta Quest Browser) atau gunakan mode Cardboard.'); return; }
    try { const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'] }); await this.startXR(s, 'vr'); }
    catch (e) { this.toast('VR imersif tidak dapat dimulai di sini (' + (e.name || e.message) + '). Jika dibuka di dalam bingkai pratinjau, buka tautan GitHub Pages di peramban headset; atau pakai mode Cardboard.'); }
  },
  async startXR(session, kind) {
    const gl = GL.gl; try { await gl.makeXRCompatible(); } catch (e) { }
    session.updateRenderState({ baseLayer: new XRWebGLLayer(session, gl, { antialias: true, alpha: kind === 'ar' }), depthNear: 0.05, depthFar: 1500 });
    let ref, floor = true; try { ref = await session.requestReferenceSpace('local-floor'); } catch (e) { ref = await session.requestReferenceSpace('local'); floor = false; }
    this.xr = { session, kind, base: ref, ref, floor, last: 0, turnCD: 0, hit: null };
    if (kind === 'vr') this.updateXRRef(); else document.body.classList.add('immersive-ar');
    session.addEventListener('end', () => this.onXREnd());
    session.addEventListener('select', e => this.onXRSelect(e));
    session.addEventListener('selectstart', e => this.onXRSelect(e, 'start'));
    session.addEventListener('selectend', () => { this.rep = null; });
    if (kind === 'ar') { try { const vs = await session.requestReferenceSpace('viewer'); this.xr.hit = await session.requestHitTestSource({ space: vs }); } catch (e) { } this.arPlaced = false; if (this.cur === 'hub') this.cur = 'pasar'; this.updateHUD(); }
    session.requestAnimationFrame((t, f) => this.xrFrame(t, f));
    this.toast(kind === 'vr' ? 'Selamat datang di VR! Tunjuk objek, lalu tekan pelatuk. Gunakan stik untuk berputar.' : 'AR aktif: arahkan kamera ke permukaan datar, lalu ketuk untuk menaruh diorama.');
  },
  updateXRRef() { const p = this.player, X = this.xr; if (!X || X.kind !== 'vr') return; const q = Q.axis(0, 1, 0, p.yaw);
    const t = new XRRigidTransform({ x: p.pos[0], y: p.pos[1] + (X.floor ? 0 : this.eyeH), z: p.pos[2] }, { x: q[0], y: q[1], z: q[2], w: q[3] }); X.ref = X.base.getOffsetReferenceSpace(t.inverse); },
  onXREnd() { document.body.classList.remove('immersive-ar'); this.xr = null; this.rays.forEach(r => r.visible = false); this.dots.forEach(r => r.visible = false); this.reticle.visible = false; this.arRet.visible = false; this.last = 0; this.updateHUD(); },
  xrRay(frame, src) { const pose = frame.getPose(src.targetRaySpace, this.xr.ref); if (!pose) return null; const m = pose.transform.matrix; return { o: [m[12], m[13], m[14]], d: V3.norm([-m[8], -m[9], -m[10]]), m }; },
  onXRSelect(e, phase) {
    const X = this.xr; if (!X) return; const r = this.xrRay(e.frame, e.inputSource); if (!r) return;
    if (X.kind === 'ar' && !this.arPlaced) { if (phase !== 'start' && this.arHitM) this.placeAR(this.arHitM, e.frame); return; }
    const h = Pick.cast(this.pickRoots(), r.o, r.d);
    if (phase === 'start') { if (h && h.node.repeat) { this.rep = { node: h.node, t: 0.38 }; this.clickNode(h); this.repSel = true; } return; }
    if (this.repSel) { this.repSel = false; return; }
    if (h) this.clickNode(h);
  },
  placeAR(hitM, frame) {
    const vp = frame.getViewerPose(this.xr.ref); const c = vp ? vp.transform.position : { x: 0, z: 0 };
    const px = hitM[12], py = hitM[13], pz = hitM[14], yaw = Math.atan2(c.x - px, c.z - pz);
    const sc = 0.14, A = M.trs(M.create(), [px, py, pz], [0, yaw, 0], [sc, sc, sc]), B = M.trs(M.create(), [0, 0, -0.6], [0, 0, 0], [1, 1, 1]);
    M.mul(this.arMat, A, B); this.arPlaced = true; this.arRet.visible = false; Sound.success(); $('#arTip').textContent = 'Ketuk tombol kayu pada diorama untuk berinteraksi.';
  },
  xrFrame(t, frame) {
    const X = this.xr; if (!X) return; const s = frame.session; s.requestAnimationFrame((tt, ff) => this.xrFrame(tt, ff));
    const dt = Math.min(0.05, X.last ? (t - X.last) / 1000 : 0.016); X.last = t; this.tick(dt);
    const pose = frame.getViewerPose(X.ref); if (!pose) return;
    const gl = GL.gl, layer = s.renderState.baseLayer; gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
    if (X.kind === 'ar') gl.clearColor(0, 0, 0, 0); else gl.clearColor(0.95, 0.8, 0.66, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // AR: uji tumbukan permukaan
    if (X.kind === 'ar' && !this.arPlaced && X.hit) { const res = frame.getHitTestResults(X.hit); if (res.length) { const hp = res[0].getPose(X.ref); if (hp) { this.arHitM = hp.transform.matrix; this.arRet.visible = true; this.arRet.pos = [this.arHitM[12], this.arHitM[13], this.arHitM[14]]; } } else this.arRet.visible = false; }
    // sinar kontroler
    let i = 0, tracked = false; this.rays.forEach(r => r.visible = false); this.dots.forEach(r => r.visible = false);
    if (X.kind === 'ar') updateWorld(this.S().exhibit, this.arMat); else for (const id of IDS) updateWorld(this.st[id].root, IDENT);
    let hovered = null;
    for (const src of s.inputSources) {
      if (src.targetRayMode !== 'tracked-pointer' || i > 1) continue; tracked = true; const r = this.xrRay(frame, src); if (!r) continue;
      const h = Pick.cast(this.pickRoots(), r.o, r.d); const L = h ? h.t : 4; if (h && !hovered) hovered = h.node;
      const ray = this.rays[i], dot = this.dots[i]; ray.visible = true; ray.pos = [r.o[0] + r.d[0] * L / 2, r.o[1] + r.d[1] * L / 2, r.o[2] + r.d[2] * L / 2];
      ray.rot = [Math.asin(clamp(r.d[1], -1, 1)), Math.atan2(-r.d[0], -r.d[2]), 0]; ray.scl = [0.004, 0.004, L];
      if (h) { dot.visible = true; dot.pos = [r.o[0] + r.d[0] * L, r.o[1] + r.d[1] * L, r.o[2] + r.d[2] * L]; }
      const gp = src.gamepad; if (gp && gp.axes && X.kind === 'vr') { const ax = gp.axes.length > 2 ? gp.axes[2] : gp.axes[0]; X.turnCD -= dt;
        if (Math.abs(ax) < 0.3) X.armed = true; if (Math.abs(ax) > 0.7 && X.armed !== false && X.turnCD <= 0) { this.player.yaw -= Math.sign(ax) * 30 * DEG; this.updateXRRef(); X.turnCD = 0.25; X.armed = false; Sound.tok(500, 0.08); } }
      i++;
    }
    if (tracked) { this.setHover(hovered); this.reticle.visible = false; }
    else if (X.kind === 'vr') { const m = pose.transform.matrix; this.gaze(m, dt); }
    for (const view of pose.views) {
      const vp = layer.getViewport(view); gl.viewport(vp.x, vp.y, vp.width, vp.height);
      const p = view.transform.position, cp = [p.x, p.y, p.z];
      if (X.kind === 'ar') this.renderAR(view.projectionMatrix, view.transform.inverse.matrix, cp); else this.renderWorld(view.projectionMatrix, view.transform.inverse.matrix, cp);
    }
  },
  // ---------------- AR ----------------
  async enterAR() {
    Sound.init(); this.closeModal();
    if (this.xrAR) { try { const s = await navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test'], optionalFeatures: ['dom-overlay', 'local-floor'], domOverlay: { root: $('#xrOverlay') } }); await this.startXR(s, 'ar'); return; } catch (e) { } }
    // cadangan: kamera + giroskop (AR penanda-bebas sederhana)
    try {
      const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      const v = $('#arVideo'); v.srcObject = st; await v.play().catch(() => { });
      this.arStream = st; this.mode = 'arcam'; document.body.classList.add('arcam'); if (this.cur === 'hub') this.cur = 'pasar';
      await this.askMotion().catch(() => { }); this.gyroOffset = null; this.placeArCam(); this.updateHUD();
      $('#arTip').textContent = 'Diorama ditaruh di depanmu. Gerakkan ponsel untuk melihatnya, ketuk tombol untuk berinteraksi.';
    } catch (e) { this.toast('Kamera tidak dapat dibuka di sini (' + (e.name || 'diblokir') + '). Buka versi GitHub Pages di ponsel Android/iOS agar mode AR berfungsi.'); }
  },
  placeArCam() { this.camera(this.cam); const c = this.cam, f = V3.norm([-c[8], 0, -c[10]]); const p = [c[12] + f[0] * 1.1, c[13] - 0.55, c[14] + f[2] * 1.1], yaw = Math.atan2(-f[0], -f[2]);
    const A = M.trs(M.create(), p, [0, yaw, 0], [0.15, 0.15, 0.15]), B = M.trs(M.create(), [0, 0, -0.6], [0, 0, 0], [1, 1, 1]); M.mul(this.arMat, A, B); this.arPlaced = true; },
  arSwitch(k) { const L = IDS.slice(1); const i = (L.indexOf(this.cur) + k + L.length) % L.length; this.go(L[i]); },
  exitAR() { if (this.xr && this.xr.kind === 'ar') { this.xr.session.end(); return; } if (this.arStream) this.arStream.getTracks().forEach(t => t.stop()); this.arStream = null; this.mode = 'desk'; document.body.classList.remove('arcam'); this.place(this.cur, true); },

  // ---------------- HUD ----------------
  providerLabel() { return 'AI: ' + AI.label(); },
  updateProv() { const b = $('#prov'); const l = AI.label(); b.textContent = l === 'luring' ? 'luring' : l; b.className = 'badge' + (l === 'luring' ? ' off' : ''); IDS.slice(1).forEach(id => this.st[id].naraPanel && this.st[id].naraPanel.redraw()); },
  updateMic() { $('#bMic').style.display = Voice.canDictate() ? '' : 'none'; },
  updateHUD() {
    const s = this.S(), hub = s.id === 'hub';
    $('#stChip').innerHTML = `${esc(s.title)} <span>· ${esc(s.topic)}</span>`;
    $('#mTitle').textContent = s.title; $('#mTopic').textContent = s.topic;
    document.querySelectorAll('[data-go]').forEach(b => b.classList.toggle('gold', b.dataset.go === this.cur));
    const L = $('#mList');
    if (hub) { L.innerHTML = IDS.slice(1).map(id => { const n = this.st[id].done.filter(Boolean).length; return `<li class="${n === 4 ? 'done' : ''}"><span class="dot">${n === 4 ? '✓' : n}</span><span><b>${esc(STATION_LABEL[id])}</b> — ${esc(STATION_TOPIC[id])} (${n}/4)</span></li>`; }).join('');
      $('#mConcept').textContent = 'Pilih stasiun melalui tikar pindah, tombol di bawah papan, atau tombol di bagian bawah layar. Setiap stasiun memakai alur Prediksi → Amati → Jelaskan.';
      const all = IDS.slice(1).reduce((a, id) => a + this.st[id].done.filter(Boolean).length, 0); $('#mProg').style.width = (all / 16 * 100) + '%'; }
    else { const cur = s.current(); L.innerHTML = s.missions.map((m, i) => `<li class="${s.done[i] ? 'done' : (i === cur ? 'cur' : '')}"><span class="dot">${s.done[i] ? '✓' : i + 1}</span><span>${esc(m)}</span></li>`).join('');
      $('#mConcept').textContent = s.content.concept; $('#mProg').style.width = (s.done.filter(Boolean).length / 4 * 100) + '%'; }
    ['#aRefl', '#aQuiz', '#aCase'].forEach(q => $(q).disabled = hub);
    const chips = hub ? ['Dari mana sebaiknya aku mulai?', 'Apa itu statistika dalam kehidupan sehari-hari?'] : ['Beri petunjuk', 'Jelaskan konsep stasiun ini', 'Kenapa hasilnya begitu?', 'Hubungkan dengan budaya lokal', 'Soal latihan'];
    $('#chips').innerHTML = chips.map(c => `<button type="button">${esc(c)}</button>`).join('');
    $('#chips').querySelectorAll('button').forEach(b => b.onclick = () => { if (b.textContent === 'Beri petunjuk') this.hint(s); else if (b.textContent === 'Soal latihan') this.quiz(s); else { $('#askT').value = b.textContent; this.ask(); } });
    this.renderLog(); this.updateProv();
  },
  onStationChanged(st) { if (this.st[this.cur] && st.id === this.cur) this.updateHUD(); },
  renderLog() {
    const L = this.chat[this.cur] || [], log = $('#log');
    log.innerHTML = (L.length ? '' : `<div class="msg sys">Nara siap membantu di ${esc(this.S().title)}. Tanyakan apa saja tentang simulasi ini.</div>`) +
      L.map(m => m.sys ? `<div class="msg sys">${esc(m.t)}</div>` : `<div class="msg ${m.u ? 'u' : 'n'}">${m.u ? '' : '<span class="who">Nara</span>'}${esc(m.t)}</div>`).join('');
    log.scrollTop = log.scrollHeight;
  },
  naraPush(st, text, speak) {
    if (/…$/.test(text)) return;
    const L = this.chat[st.id] = this.chat[st.id] || []; if (L.length && L[L.length - 1].t === text) return;
    L.push({ u: false, t: text }); if (L.length > 60) L.shift();
    if (st.id === this.cur) { this.renderLog(); if (speak && Voice.enabled && Sound.on) this.say(text); }
  },
  say(text) { this.naraTalking = true; Promise.resolve(Voice.speak(text)).finally(() => { setTimeout(() => this.naraTalking = false, 400); }); setTimeout(() => this.naraTalking = false, Math.min(14000, 60 * text.length)); },
  async ask() {
    const ta = $('#askT'), q = ta.value.trim(); if (!q) return; ta.value = ''; const st = this.S();
    const L = this.chat[st.id] = this.chat[st.id] || []; L.push({ u: true, t: q }); L.push({ sys: true, t: 'Nara sedang berpikir…' }); this.renderLog();
    const hist = L.filter(m => !m.sys); const r = await AI.tutor(st, q, hist.slice(0, -1).map(m => ({ u: m.u, t: m.t })));
    const i = L.findIndex(m => m.sys && m.t === 'Nara sedang berpikir…'); if (i >= 0) L.splice(i, 1);
    if (st.setMsg) st.setMsg(r.text, true); else this.naraPush(st, r.text, true);
  },
  async hint(st) {
    if (!st) return; Sound.soft();
    if (AI.active() === 'offline' || st.id === 'hub') { st.setMsg(st.hint()); return; }
    st.setMsg('Nara sedang menyiapkan petunjuk…', false);
    const r = await AI.tutor(st, 'Beri aku satu petunjuk untuk misi yang sedang kukerjakan, berdasarkan keadaan simulasi sekarang.', (this.chat[st.id] || []).filter(m => !m.sys));
    st.setMsg(r.text);
  },
  toast(t, good) { const d = document.createElement('div'); d.className = 'toast' + (good ? ' good' : ''); d.textContent = t; $('#toasts').appendChild(d); setTimeout(() => d.remove(), 4200); while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove(); },
  missionDone(st, i) {
    Sound.success(); this.toast(`Misi ${i + 1} selesai — ${st.title}`, true); this.save(); this.st.hub.refreshNara();
    if (st.done.every(Boolean)) { setTimeout(() => { Sound.gong(0.5); this.toast(`Lencana "${BADGES[st.id]}" terbuka! Lihat di Catatan Belajar.`, true); }, 900); }
  },

  // ---------------- modal ----------------
  modal(html, onMount) { $('#mBody').innerHTML = html; $('#modal').classList.remove('hidden'); onMount && onMount($('#mBody')); const f = $('#mBody').querySelector('[autofocus],button.primary,button.gold'); f && f.focus(); },
  closeModal() { $('#modal').classList.add('hidden'); },
  welcome() {
    this.modal(`<h1>Kampung Statistika Nusantara</h1>
      <p>Media belajar Statistika yang imersif. Rata-rata diuji dengan <b>neraca</b> di pasar, peluang dengan biji <b>congklak</b>, pengambilan sampel dengan kocokan <b>arisan</b>, dan regresi di petak-petak <b>sawah subak</b>. Nara, pemandu AI, menemanimu dengan petunjuk, kasus lokal, latihan soal, dan umpan balik refleksi.</p>
      <div class="grid3">
        <div class="card"><b>Jelajah di layar</b><span>Laptop atau ponsel. Seret untuk melihat, klik untuk berinteraksi.</span><button class="btn primary" id="wGo">Mulai menjelajah</button></div>
        <div class="card"><b>Masuk VR</b><span>Headset WebXR (mis. Quest) atau Cardboard dengan ponsel.</span><button class="btn" id="wVR">Headset VR</button><button class="btn" id="wCard">Cardboard</button></div>
        <div class="card"><b>Mode AR</b><span>Taruh diorama stasiun di meja lewat kamera ponsel.</span><button class="btn" id="wAR">Coba AR</button></div>
      </div>
      <p class="small">AI aktif: <b>${esc(AI.label())}</b>. ${AI.active() === 'offline' ? 'Tanpa koneksi AI, Nara tetap bekerja dengan basis pengetahuan luring. Untuk versi GitHub Pages, isi kunci Gemini di Pengaturan.' : ''} Data harga, panen, dan iuran di dalam media ini adalah data ilustratif.</p>
      <p class="small" style="border-top:1px solid var(--line);padding-top:8px;margin-top:10px">Dikembangkan oleh <b>Andi Indra Jaya, S.Stat., M.Stat.</b> · Institut Teknologi Bacharuddin Jusuf Habibie · Mata kuliah Statistika · 2026</p>`,
      b => { b.querySelector('#wGo').onclick = () => { Sound.init(); this.closeModal(); this.toast('Selamat datang! Pilih stasiun melalui tikar atau tombol di bagian bawah.'); this.naraPush(this.st.hub, this.st.hub.hint(), true); };
        b.querySelector('#wVR').onclick = () => this.enterVR(); b.querySelector('#wCard').onclick = () => this.enterStereo(); b.querySelector('#wAR').onclick = () => this.enterAR(); });
  },
  settingsModal() {
    const s = AI.settings;
    this.modal(`<h1>Pengaturan</h1>
      <h3>AI generatif untuk Nara</h3>
      <label class="f" for="sMode">Penyedia</label><select id="sMode"><option value="auto">Otomatis (Claude di claude.ai → Gemini → luring)</option><option value="claude">Claude (hanya di claude.ai)</option><option value="gemini">Google Gemini (kunci API sendiri)</option><option value="offline">Luring (tanpa internet)</option></select>
      <label class="f" for="sKey">Kunci API Gemini</label><input type="password" id="sKey" autocomplete="off" placeholder="Tempel kunci dari Google AI Studio" value="${esc(s.key)}">
      <label class="f" for="sModel">Model Gemini</label><input type="text" id="sModel" value="${esc(s.model)}">
      <p class="small">Kunci hanya disimpan di peramban perangkat ini (localStorage) dan dikirim langsung ke Google. Untuk pemakaian di kelas, sebaiknya gunakan kunci khusus dengan kuota terbatas.</p>
      <h3>Suara & tampilan</h3>
      <label class="f"><input type="checkbox" id="sVoice" ${Voice.enabled ? 'checked' : ''}> Nara membacakan pesannya</label>
      <label class="f"><input type="checkbox" id="sAmb" ${Sound.ambOn ? 'checked' : ''}> Suasana gamelan lembut</label>
      <label class="f" for="sQ">Kualitas render</label><select id="sQ"><option value="0.6">Hemat (perangkat lama)</option><option value="1">Normal</option><option value="1.25">Tajam</option></select>
      <div class="row"><button class="btn primary" id="sSave">Simpan</button><button class="btn" id="sReset">Hapus kemajuan</button></div>`,
      b => { b.querySelector('#sMode').value = s.mode; b.querySelector('#sQ').value = String(this.scale);
        b.querySelector('#sSave').onclick = () => { s.mode = b.querySelector('#sMode').value; s.key = b.querySelector('#sKey').value.trim(); s.model = b.querySelector('#sModel').value.trim() || 'gemini-flash-latest';
          Voice.enabled = b.querySelector('#sVoice').checked; Sound.ambOn = b.querySelector('#sAmb').checked; this.scale = +b.querySelector('#sQ').value; this.resize(); this.save(); this.updateProv(); this.closeModal(); this.toast('Pengaturan disimpan. AI: ' + AI.label()); };
        b.querySelector('#sReset').onclick = () => { const btn = b.querySelector('#sReset'); if (btn.dataset.sure) { IDS.slice(1).forEach(id => this.st[id].done = [false, false, false, false]); this.refl = []; this.quizStats = { benar: 0, total: 0 }; this.save(); this.updateHUD(); this.st.hub.refreshNara(); IDS.slice(1).forEach(id => this.st[id].refreshNara()); this.closeModal(); this.toast('Kemajuan dihapus.'); } else { btn.dataset.sure = 1; btn.textContent = 'Yakin? Klik lagi'; } }; });
  },
  lontarModal() {
    const rows = IDS.slice(1).map(id => { const st = this.st[id], n = st.done.filter(Boolean).length; return `<div class="leaf"><b>${esc(BADGES[id])}</b> ${n === 4 ? '· terbuka' : `· ${n}/4 misi`}<small>${esc(STATION_LABEL[id])} — ${esc(STATION_TOPIC[id])}</small></div>`; }).join('');
    const refl = this.refl.slice().reverse().map(r => `<div class="card"><b>${esc(STATION_LABEL[r.st] || r.st)} · skor ${r.skor}/4 ${r.ai ? '(dinilai AI)' : '(penilaian luring)'}</b><span>${esc(new Date(r.time).toLocaleString('id-ID'))}</span><p>${esc(r.text)}</p><p class="small">${esc(r.fb)}</p></div>`).join('') || '<p class="small">Belum ada refleksi. Tulis refleksi di setiap stasiun.</p>';
    this.modal(`<h1>Catatan Belajar</h1><p>Halaman ini mencatat kemajuan, lencana, dan refleksimu, seperti naskah lontar yang menyimpan pengetahuan.</p><div class="lontar">${rows}</div>
      <h3>Latihan soal</h3><p>${this.quizStats.benar} benar dari ${this.quizStats.total} soal.</p><h3>Refleksi</h3><div class="lontar">${refl}</div>
      <div class="row"><button class="btn gold" id="lCopy">Salin ringkasan</button><button class="btn" id="lClose">Tutup</button></div>`,
      b => { b.querySelector('#lClose').onclick = () => this.closeModal();
        b.querySelector('#lCopy').onclick = async () => { const t = 'Catatan Belajar — Kampung Statistika Nusantara\n' + IDS.slice(1).map(id => `${STATION_LABEL[id]}: ${this.st[id].done.filter(Boolean).length}/4 misi`).join('\n') + `\nSoal: ${this.quizStats.benar}/${this.quizStats.total}\n\n` + this.refl.map(r => `[${STATION_LABEL[r.st]}] skor ${r.skor}/4\n${r.text}\nUmpan balik: ${r.fb}`).join('\n\n');
          try { await navigator.clipboard.writeText(t); this.toast('Ringkasan disalin.'); } catch (e) { this.toast('Tidak bisa menyalin otomatis di sini.'); } }; });
  },
  async quiz(st) {
    if (!st || st.id === 'hub') return; Sound.soft();
    if (!this.xr && this.mode !== 'stereo') this.modal('<h1>Latihan soal</h1><p>Nara sedang menyusun soal…</p>');
    const q = await AI.makeQuiz(st); st.quiz = { ...q, answered: false, pick: null }; st.setQuizButtons(true); st.refreshNara();
    if (this.xr || this.mode === 'stereo') return;
    const render = () => this.modal(`<h1>Latihan soal</h1><p class="small">${q.ai ? 'Disusun AI dari keadaan simulasimu' : 'Bank soal luring'} · ${esc(st.title)}</p><p><b>${esc(q.q)}</b></p>
      <div class="opts">${q.o.map((o, i) => `<button class="btn${st.quiz.answered ? (i === q.a ? ' ok' : (i === st.quiz.pick ? ' bad' : '')) : ''}" data-i="${i}">${'ABCD'[i]}. ${esc(o)}</button>`).join('')}</div>
      ${st.quiz.answered ? `<p><b>${st.quiz.pick === q.a ? 'Tepat!' : 'Belum tepat.'}</b> ${esc(q.e)}</p><div class="row"><button class="btn gold" id="qNext">Soal lain</button><button class="btn" id="qClose">Tutup</button></div>` : ''}`,
      b => { b.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { if (!st.quiz.answered) { this.answerQuiz(st, +x.dataset.i); render(); } });
        const n = b.querySelector('#qNext'); if (n) n.onclick = () => this.quiz(st); const c = b.querySelector('#qClose'); if (c) c.onclick = () => { this.closeModal(); st.quiz = null; st.setQuizButtons(false); st.refreshNara(); }; });
    render();
  },
  answerQuiz(st, i) {
    const q = st.quiz; if (!q) return;
    if (q.answered) { st.quiz = null; st.setQuizButtons(false); st.refreshNara(); return; }
    if (i >= q.o.length) return;
    q.answered = true; q.pick = i; const ok = i === q.a;
    if (q.refl) { if (ok) { this.refl.push({ st: st.id, text: '(VR) ' + q.o[i], skor: 3, fb: 'Memilih penjelasan terbaik di VR. ' + q.e, ai: false, time: Date.now() }); st.complete(3); } }
    else { this.quizStats.total++; if (ok) this.quizStats.benar++; }
    ok ? Sound.success() : Sound.error(); this.save(); st.refreshNara();
    if (this.xr || this.mode === 'stereo') this.say((ok ? 'Tepat! ' : 'Belum tepat. ') + q.e);
  },
  vrReflect(st) {
    if (!(this.xr || this.mode === 'stereo')) { this.reflectModal(st); return; }
    const R = st.content.reflection; const order = [0, 1, 2].sort(() => Math.random() - 0.5);
    st.quiz = { q: 'Refleksi: ' + R.prompt + ' Pilih penjelasan terbaik.', o: order.map(i => R.choices[i]).concat(['Belum yakin, beri petunjuk']), a: order.indexOf(R.best), e: 'Penjelasan terbaik: ' + R.choices[R.best], refl: true, answered: false, pick: null };
    st.setQuizButtons(true); st.refreshNara();
  },
  reflectModal(st) {
    if (!st || st.id === 'hub') return; const R = st.content.reflection;
    this.modal(`<h1>Refleksi</h1><p class="small">${esc(st.title)} · dinilai ${AI.active() === 'offline' ? 'dengan rubrik luring' : 'oleh AI (' + esc(AI.label()) + ')'}</p><p><b>${esc(R.prompt)}</b></p>
      <textarea id="rT" rows="5" style="width:100%" placeholder="Tulis dengan kata-katamu sendiri. Sertakan angka dari simulasi sebagai bukti."></textarea>
      <div class="row"><button class="btn primary" id="rGo">Kirim ke Nara</button>${Voice.canDictate() ? '<button class="btn" id="rMic">Dikte</button>' : ''}<button class="btn" id="rClose">Tutup</button></div><div id="rOut"></div>`,
      b => { const ta = b.querySelector('#rT'); ta.focus(); b.querySelector('#rClose').onclick = () => this.closeModal();
        const m = b.querySelector('#rMic'); if (m) m.onclick = () => this.dictInto(ta, m);
        b.querySelector('#rGo').onclick = async () => { const txt0 = ta.value.trim(); if (txt0.split(/\s+/).length < 5) { this.toast('Tulis minimal satu-dua kalimat dulu.'); return; }
          b.querySelector('#rOut').innerHTML = '<p>Nara sedang membaca refleksimu…</p>'; const r = await AI.evalReflection(st, txt0);
          const fb = `${r.kekuatan} ${r.perbaikan} ${r.lanjut}`.trim();
          b.querySelector('#rOut').innerHTML = `<h3>Skor ${r.skor}/4</h3><div class="score">${[1, 2, 3, 4].map(k => `<i class="${k <= r.skor ? 'on' : ''}"></i>`).join('')}</div><p><b>Kekuatan:</b> ${esc(r.kekuatan)}</p><p><b>Perbaikan:</b> ${esc(r.perbaikan)}</p><p><b>Pertanyaan lanjut:</b> ${esc(r.lanjut)}</p>`;
          this.refl.push({ st: st.id, text: txt0, skor: r.skor, fb, ai: r.ai, time: Date.now() }); if (txt0.split(/\s+/).length >= 8) st.complete(3); this.save(); Sound.success();
          this.naraPush(st, `Refleksimu mendapat skor ${r.skor}/4. ${r.perbaikan}`, true); }; });
  },
  caseModal(st) {
    if (!st || st.id === 'hub') return;
    const regs = ['Makassar', 'Toraja', 'Bali', 'Lombok', 'Kupang', 'Banjarmasin', 'Yogyakarta', 'Padang'];
    this.modal(`<h1>Kasus lokal buatan AI</h1><p>Nara akan membuat data ilustratif baru untuk ${esc(st.title)} dengan latar daerah atau tradisi pilihanmu, lalu memuatnya ke simulasi 3D.</p>
      <label class="f" for="cT">Daerah atau konteks</label><input type="text" id="cT" placeholder="mis. harga ikan di Pasar Paotere, panen kopi Toraja">
      <div class="chips" style="padding:8px 0">${regs.map(r => `<button type="button">${r}</button>`).join('')}</div>
      <div class="row"><button class="btn primary" id="cGo">Buat kasus</button><button class="btn" id="cClose">Tutup</button></div><p class="small">${AI.active() === 'offline' ? 'Mode luring: Nara akan memuat kasus contoh yang sudah disiapkan.' : 'Data buatan AI diberi label "data ilustratif AI" dan diperiksa sebelum dimuat.'}</p>`,
      b => { b.querySelectorAll('.chips button').forEach(x => x.onclick = () => { b.querySelector('#cT').value = x.textContent; });
        b.querySelector('#cClose').onclick = () => this.closeModal();
        b.querySelector('#cGo').onclick = async () => { const place = b.querySelector('#cT').value.trim(); this.lastPlace = place; b.querySelector('#cGo').disabled = true; b.querySelector('#cGo').textContent = 'Membuat…'; await this.genCase(st, place); this.closeModal(); }; });
  },
  async genCase(st, place) {
    if (!st || st.id === 'hub') return; Sound.soft(); if (this.xr || this.mode === 'stereo') st.setMsg('Nara sedang membuat kasus lokal…', false);
    const r = await AI.genCase(st, place ?? this.lastPlace ?? ''); st.caseNote = r.ai ? 'data ilustratif AI' : ILUS; st.info && st.info.redraw();
    st.setMsg(`Kasus baru: ${r.judul}. ${r.cerita}`); this.toast('Kasus dimuat: ' + r.judul, true);
  },
  dictInto(ta, btn, after) {
    if (!Voice.canDictate()) { this.toast('Dikte suara tidak tersedia di peramban ini.'); return; }
    if (this._stopDict) { this._stopDict(); this._stopDict = null; return; }
    btn.setAttribute('aria-pressed', 'true'); const base = ta.value ? ta.value + ' ' : '';
    this._stopDict = Voice.dictate(t => { ta.value = (base + t).trim(); }, p => { ta.value = base + p; }, () => { btn.setAttribute('aria-pressed', 'false'); this._stopDict = null; after && ta.value.trim() && after(); });
  },
};
function dtSafe(app) { const n = performance.now(), d = app._gz ? (n - app._gz) / 1000 : 0.016; app._gz = n; return Math.min(0.1, d); }
addEventListener('DOMContentLoaded', () => App.init());
