// Kampung Statistika Nusantara — Sintesis bunyi gamelan, narasi (TTS), dan dikte suara
// © 2026 Andi Indra Jaya, S.Stat., M.Stat. · Institut Teknologi Bacharuddin Jusuf Habibie
'use strict';
// ================= Audio: sintesis bunyi bernuansa gamelan (laras slendro) =================
const Sound = {
  ctx: null, master: null, on: true, ambOn: true, _ambT: 0, _lastTick: 0,
  // laras slendro ~240 sen per langkah (pendekatan)
  slendro(i) { return 262 * Math.pow(2, (i * 240) / 1200); },
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { this.ctx = new AC(); } catch (e) { return; }
    this.master = this.ctx.createGain(); this.master.gain.value = 0.55;
    const comp = this.ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3;
    this.master.connect(comp); comp.connect(this.ctx.destination);
    // gema ruang sederhana
    this.rev = this.ctx.createConvolver(); const len = this.ctx.sampleRate * 1.6, buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    this.rev.buffer = buf; this.revGain = this.ctx.createGain(); this.revGain.gain.value = 0.22; this.rev.connect(this.revGain); this.revGain.connect(this.master);
  },
  _out(g) { g.connect(this.master); if (this.rev) g.connect(this.rev); },
  // bunyi logam bonang/saron: parsial tak harmonis + peluruhan
  bell(freq, dur = 1.2, vol = 0.25, when = 0) {
    if (!this.on || !this.ctx) return; const c = this.ctx, t = c.currentTime + when;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    this._out(g);
    for (const [r, a] of [[1, 1], [2.76, 0.32], [5.4, 0.12], [1.006, 0.5]]) {
      const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.value = freq * r; og.gain.value = a;
      o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 0.05);
    }
  },
  gong(vol = 0.5) {
    if (!this.on || !this.ctx) return; const c = this.ctx, t = c.currentTime;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 4.5); this._out(g);
    for (const [f, a] of [[65.4, 1], [66.2, 0.7], [131, 0.25], [196.7, 0.12]]) { const o = c.createOscillator(), og = c.createGain(); o.frequency.value = f; og.gain.value = a; o.connect(og); og.connect(g); o.start(t); o.stop(t + 4.6); }
  },
  // ketukan kayu (klik tombol / biji jatuh)
  tok(freq = 900, vol = 0.18, dur = 0.07) {
    if (!this.on || !this.ctx) return; const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = 'triangle'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 0.55, t + dur);
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 2;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); this._out(g); o.start(t); o.stop(t + dur + 0.02);
  },
  tick() { const now = performance.now(); if (now - this._lastTick < 55) return; this._lastTick = now; this.tok(1400 + Math.random() * 500, 0.06, 0.04); },
  click() { this.tok(700, 0.16, 0.06); },
  shake() { // gemerisik kertas dalam gelas
    if (!this.on || !this.ctx) return; const c = this.ctx, t = c.currentTime, len = c.sampleRate * 0.35;
    const b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (0.5 + 0.5 * Math.sin(i / len * 40)) * (1 - i / len);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'highpass'; f.frequency.value = 2500; g.gain.value = 0.25;
    s.connect(f); f.connect(g); this._out(g); s.start(t);
  },
  success() { [0, 2, 4, 5].forEach((k, i) => this.bell(this.slendro(k + 5), 1.4, 0.18, i * 0.14)); },
  soft() { this.bell(this.slendro(7), 0.9, 0.09); },
  error() { this.bell(this.slendro(1), 0.6, 0.12); this.bell(this.slendro(0), 0.8, 0.1, 0.12); },
  // suasana: bunyi gamelan jauh yang jarang + gong tiap ±18 detik
  ambient(dt) {
    if (!this.on || !this.ambOn || !this.ctx) return;
    this._ambT -= dt;
    if (this._ambT <= 0) {
      this._ambT = 2.2 + Math.random() * 3.2;
      const k = [0, 1, 2, 3, 4, 5, 6, 7][Math.floor(Math.random() * 8)];
      this.bell(this.slendro(k), 2.2, 0.025 + Math.random() * 0.02);
      if (Math.random() < 0.12) this.gong(0.12);
    }
  },
};

// ================= Suara Nara (TTS) & dikte =================
const Voice = {
  enabled: true, claudeTTS: null, claudeDict: null, speaking: false,
  async speak(text) {
    if (!this.enabled || !text) return;
    const clean = String(text).replace(/[*_#`>]/g, '').slice(0, 1900);
    if (this.claudeTTS) {
      try { await this.claudeTTS.speak(clean, { voice: 'airy', rate: 1.02, language: this._noLang ? undefined : 'id' }); return; }
      catch (e) { const c = e && e.code; if (c === 'not_granted') this.claudeTTS = null; else if (c === 'viewer_stopped' || c === 'busy' || c === 'rate_limited') return;
        else if (!this._noLang) { this._noLang = true; try { await this.claudeTTS.speak(clean, { voice: 'airy', rate: 1.02 }); return; } catch (e2) { } } }
    }
    if (!('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(clean); u.lang = 'id-ID'; u.rate = 1.0; u.pitch = 1.05;
      const v = speechSynthesis.getVoices().find(v => /id(-|_)ID|Indonesia/i.test(v.lang + ' ' + v.name)); if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { }
  },
  stop() { try { this.claudeTTS && this.claudeTTS.stop(); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } },
  setClaudeDict(d) {
    this.claudeDict = d; this._acc = ''; this._cb = null;
    try {
      d.onFinal(({ text }) => { this._acc += (this._acc ? ' ' : '') + text; this._cb && this._cb.partial && this._cb.partial(this._acc); });
      d.onPartial(({ text }) => { this._cb && this._cb.partial && this._cb.partial((this._acc ? this._acc + ' ' : '') + text); });
      d.onState(({ state }) => { if (state === 'idle' && this._cb) { const cb = this._cb; this._cb = null; cb.text(this._acc); cb.end && cb.end(); } });
    } catch (e) { this.claudeDict = null; }
  },
  canDictate() { return !!(this.claudeDict || window.SpeechRecognition || window.webkitSpeechRecognition); },
  // mulai dikte; onText(teks akhir), onPartial(teks sementara), onEnd()
  dictate(onText, onPartial, onEnd) {
    if (this.claudeDict) {
      this._acc = ''; this._cb = { text: onText, partial: onPartial, end: onEnd };
      let p; try { p = this.claudeDict.start(); } catch (e) { p = Promise.reject(e); }
      Promise.resolve(p).catch(() => { const cb = this._cb; this._cb = null; cb && cb.end && cb.end(); });
      return () => { try { this.claudeDict.stop(); } catch (e) { } };
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) { onEnd && onEnd(); return null; }
    const r = new SR(); r.lang = 'id-ID'; r.interimResults = true; r.continuous = false; let fin = '';
    r.onresult = e => { let tmp = ''; for (let i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) fin += e.results[i][0].transcript; else tmp += e.results[i][0].transcript; } onPartial && onPartial(fin + tmp); };
    r.onend = () => { onText(fin); onEnd && onEnd(); }; r.onerror = () => { };
    try { r.start(); } catch (e) { onEnd && onEnd(); }
    return () => { try { r.stop(); } catch (e) { } };
  },
};
