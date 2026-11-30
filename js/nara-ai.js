// Kampung Statistika Nusantara — Nara: tutor AI (Claude/Gemini/luring), pembuat kasus, penilai refleksi, pembuat soal
// © 2026 Andi Indra Jaya, S.Stat., M.Stat. · Institut Teknologi Bacharuddin Jusuf Habibie
'use strict';
// ================= GenAI: Nara (tutor Sokratik, generator kasus lokal, penilai refleksi, pembuat soal) =================
const AI = {
  claude: null, provider: 'offline', settings: { mode: 'auto', key: '', model: 'gemini-flash-latest' }, busy: false,
  label() { const p = this.active(); return p === 'claude' ? 'Claude' : p === 'gemini' ? 'Gemini' : 'luring'; },
  active() {
    const m = this.settings.mode;
    if (m === 'offline') return 'offline';
    if ((m === 'auto' || m === 'claude') && this.claude) return 'claude';
    if ((m === 'auto' || m === 'gemini') && this.settings.key) return 'gemini';
    return 'offline';
  },
  async raw(system, user, json) {
    const p = this.active();
    if (p === 'claude') {
      const r = await this.claude([{ role: 'user', content: system + '\n\n' + user }], { modelTier: 'quick', cache: false });
      return r && r.text || '';
    }
    if (p === 'gemini') {
      const call = async (model) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.settings.key },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: user }] }],
          generationConfig: { temperature: json ? 0.6 : 0.7, maxOutputTokens: 2048, ...(json ? { responseMimeType: 'application/json' } : {}) } }) });
      let res = await call(this.settings.model || 'gemini-flash-latest');
      if (res.status === 404) res = await call('gemini-2.5-flash');
      if (!res.ok) throw new Error('Gemini ' + res.status);
      const j = await res.json(); return (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts || []).map(x => x.text || '').join('');
    }
    throw new Error('offline');
  },
  parseJSON(t) { if (!t) return null; const s = t.replace(/```json|```/g, ''); const a = s.indexOf('{'), b = s.lastIndexOf('}'); if (a < 0 || b <= a) return null; try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; } },
  SYS: 'Kamu adalah Nara, pemandu belajar Statistika berbentuk layang-layang di "Kampung Statistika Nusantara", media VR/AR untuk mahasiswa. Gunakan bahasa Indonesia baku yang mudah dipahami mahasiswa tingkat awal namun tetap akademis: kalimat pendek dan jelas, istilah teknis dijelaskan singkat saat pertama kali dipakai, nada hangat. Gunakan analogi kearifan lokal Nusantara (pasar, neraca, congklak, arisan, subak) bila cocok, tanpa stereotip. Semua angka dan rumus harus akurat; gunakan angka dari KONTEKS dan jangan mengarang data simulasi. Tanpa markdown.',
  async tutor(st, q, hist) {
    const ctx = JSON.stringify({ ...st.context(), petunjuk_sistem: st.hint() });
    const h = hist.slice(-8).map(m => (m.u ? 'Mahasiswa: ' : 'Nara: ') + m.t).join('\n');
    const sys = this.SYS + ' Metode Sokratik: beri satu petunjuk konkret yang merujuk keadaan simulasi saat ini, lalu tutup dengan satu pertanyaan pemantik. Maksimal 90 kata. Jangan langsung memberi jawaban akhir tugas misi kecuali mahasiswa sudah mencoba dan memintanya secara eksplisit. Jika pertanyaan di luar statistika, arahkan kembali dengan sopan.';
    try { const t = await this.raw(sys, `KONTEKS STASIUN (JSON):\n${ctx}\n\nRIWAYAT:\n${h || '-'}\n\nPESAN MAHASISWA: ${q}`); if (t && t.trim()) return { text: t.trim(), ai: true }; } catch (e) { this.lastErr = e; }
    return { text: this.offlineTutor(st, q), ai: false };
  },
  offlineTutor(st, q) {
    const s = (q || '').toLowerCase();
    if (!s.trim() || /petunjuk|bantu|bingung|hint|langkah|selanjutnya|harus apa/.test(s)) return st.hint();
    const hits = GLOSS.filter(([re]) => re.test(q)).slice(0, 2).map(g => g[1]);
    if (hits.length) return hits.join(' ') + ' Coba buktikan di simulasi: ' + st.hint();
    return 'Aku sedang dalam mode luring, jadi jawabanku terbatas pada materi stasiun ini. ' + st.hint();
  },
  SCHEMA: {
    pasar: '{"judul": string, "tempat": string, "satuan": string, "item": "lapak"|"kios"|"warung", "nilai": [7-12 angka positif realistis], "cerita": string (≤2 kalimat)}',
    congklak: '{"judul": string, "konteks": string (≤2 kalimat: jelaskan arti tiap baris pasak sebagai satu percobaan bebas dan arti belok kanan), "baris": bilangan bulat 4-12, "p": angka 0.05-0.95, "label": string (arti nomor lubang), "cerita": string}',
    arisan: '{"judul": string, "satuan": string, "populasi": [30-60 angka ≥0, sebaran menceng kanan yang realistis], "cerita": string}',
    sawah: '{"judul": string, "tempat": string, "label_x": string, "satuan_x": string, "label_y": string, "satuan_y": string, "data": [[x,y], … 8-14 pasang, hubungan kira-kira linear dengan derau wajar], "cerita": string}',
  },
  async genCase(st, place) {
    const sys = this.SYS + ' Tugasmu membuat DATA ILUSTRATIF (bukan data resmi) untuk latihan statistika yang berlatar kearifan lokal daerah yang diminta. Nilai harus masuk akal untuk konteksnya. Balas HANYA JSON valid sesuai skema.';
    const user = `Stasiun: ${st.title} (${st.topic}). Daerah/konteks yang diminta mahasiswa: "${place || 'bebas, pilih daerah di Indonesia'}".\nSkema JSON: ${this.SCHEMA[st.id]}`;
    try { const o = this.parseJSON(await this.raw(sys, user, true)); if (o && st.applyCase(o)) return { ok: true, ai: true, cerita: String(o.cerita || '').slice(0, 300), judul: o.judul }; } catch (e) { this.lastErr = e; }
    // cadangan luring: kasus prasetel berikutnya
    const P = CONTENT[st.id].presets; st._pi = ((st._pi ?? 0) + 1) % P.length; st.applyCase(P[st._pi]);
    return { ok: true, ai: false, judul: P[st._pi].judul, cerita: 'Mode luring: aku memuat kasus contoh yang sudah disiapkan. Hubungkan AI di Pengaturan agar aku bisa membuat kasus dari daerahmu.' };
  },
  async evalReflection(st, answer) {
    const R = st.content.reflection;
    const sys = this.SYS + ' Kamu menilai refleksi mahasiswa dengan rubrik 1–4: 4 = konsep benar, memakai bukti angka dari simulasi, dan mengaitkan dengan konteks; 3 = konsep benar dengan sedikit kekurangan; 2 = sebagian benar atau ada miskonsepsi; 1 = belum menjawab. Balas HANYA JSON: {"skor": 1-4, "kekuatan": string, "perbaikan": string, "pertanyaan_lanjut": string}. Tiap string maksimal 2 kalimat.';
    const user = `PERTANYAAN REFLEKSI: ${R.prompt}\nJAWABAN ACUAN (rahasia, jangan dikutip utuh): ${R.choices[R.best]}\nKONTEKS SIMULASI: ${JSON.stringify(st.context())}\nJAWABAN MAHASISWA: ${answer}`;
    try { const o = this.parseJSON(await this.raw(sys, user, true)); if (o && o.skor) return { skor: clamp(Math.round(+o.skor), 1, 4), kekuatan: String(o.kekuatan || ''), perbaikan: String(o.perbaikan || ''), lanjut: String(o.pertanyaan_lanjut || ''), ai: true }; } catch (e) { this.lastErr = e; }
    return this.offlineEval(st, answer);
  },
  offlineEval(st, answer) {
    const R = st.content.reflection, a = ' ' + answer.toLowerCase() + ' ';
    const hit = R.keys.map(g => g.some(k => a.includes(k.toLowerCase())));
    const m = hit.filter(Boolean).length, words = answer.trim().split(/\s+/).filter(Boolean).length;
    let skor = clamp(1 + Math.round(3 * m / R.keys.length), 1, 4); if (words < 12) skor = Math.min(skor, 2);
    const miss = R.keys.filter((g, i) => !hit[i]).map(g => g[0]).slice(0, 3);
    return { skor, kekuatan: m ? `Kamu sudah menyinggung ${R.keys.filter((g, i) => hit[i]).map(g => g[0]).slice(0, 3).join(', ')}.` : 'Kamu sudah mulai menulis — itu langkah pertama.',
      perbaikan: miss.length ? `Perkuat jawabanmu dengan konsep: ${miss.join(', ')}.${/\d/.test(answer) ? '' : ' Sertakan juga angka dari simulasi sebagai bukti.'}` : (/\d/.test(answer) ? 'Jawabanmu sudah memakai bukti angka. Kaitkan juga temuan ini dengan konteks lokal di stasiun ini.' : 'Tambahkan angka dari simulasi sebagai bukti dan kaitkan dengan konteks lokal.'),
      lanjut: 'Bandingkan dengan pernyataan ini: ' + R.choices[R.best], ai: false };
  },
  async makeQuiz(st) {
    const sys = this.SYS + ' Buat SATU soal pilihan ganda tingkat analisis (bukan hafalan) berdasarkan keadaan simulasi, dengan konteks lokal. Pastikan tepat satu jawaban benar dan pengecoh masuk akal. Balas HANYA JSON: {"q": string, "o": [4 string], "a": indeks 0-3, "e": string pembahasan ≤2 kalimat}.';
    try { const o = this.parseJSON(await this.raw(sys, 'KONTEKS: ' + JSON.stringify(st.context()), true));
      if (o && typeof o.q === 'string' && Array.isArray(o.o) && o.o.length === 4 && o.a >= 0 && o.a <= 3) return { q: o.q.slice(0, 400), o: o.o.map(x => String(x).slice(0, 160)), a: Math.round(o.a), e: String(o.e || '').slice(0, 400), ai: true }; } catch (e) { this.lastErr = e; }
    const B = st.content.quiz; st._qi = ((st._qi ?? -1) + 1) % B.length; const b = B[st._qi]; return { q: b.q, o: b.o, a: b.a, e: b.e, ai: false };
  },
};
