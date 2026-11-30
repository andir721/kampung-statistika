// Kampung Statistika Nusantara — Fungsi statistika murni (rata-rata, median, binomial, OLS, dll.)
// © 2026 Andi Indra Jaya, S.Stat., M.Stat. · Institut Teknologi Bacharuddin Jusuf Habibie
'use strict';
// ================= Statistika: fungsi murni (dipakai simulasi & diuji terhadap NumPy) =================
const Stat = {
  sum: a => a.reduce((s, x) => s + x, 0),
  mean: a => a.length ? Stat.sum(a) / a.length : NaN,
  sorted: a => [...a].sort((x, y) => x - y),
  median(a) { if (!a.length) return NaN; const s = Stat.sorted(a), n = s.length, h = Math.floor(n / 2); return n % 2 ? s[h] : (s[h - 1] + s[h]) / 2; },
  // modus: semua nilai berfrekuensi tertinggi; [] jika semua nilai muncul sekali
  modes(a) {
    const f = new Map(); for (const x of a) f.set(x, (f.get(x) || 0) + 1);
    let mx = 0; for (const v of f.values()) mx = Math.max(mx, v);
    if (mx <= 1) return [];
    return [...f.entries()].filter(([, v]) => v === mx).map(([k]) => k).sort((x, y) => x - y);
  },
  freqMax(a) { const f = new Map(); let mx = 0; for (const x of a) { const v = (f.get(x) || 0) + 1; f.set(x, v); mx = Math.max(mx, v); } return mx; },
  range: a => Math.max(...a) - Math.min(...a),
  varS(a) { const n = a.length; if (n < 2) return NaN; const m = Stat.mean(a); return a.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1); },
  sdS: a => Math.sqrt(Stat.varS(a)),
  varP(a) { const m = Stat.mean(a); return a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length; },
  sdP: a => Math.sqrt(Stat.varP(a)),
  lnFact(n) { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; },
  comb(n, k) { return Math.round(Math.exp(Stat.lnFact(n) - Stat.lnFact(k) - Stat.lnFact(n - k))); },
  binom(n, k, p) { if (p <= 0) return k === 0 ? 1 : 0; if (p >= 1) return k === n ? 1 : 0; return Math.exp(Stat.lnFact(n) - Stat.lnFact(k) - Stat.lnFact(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p)); },
  normPdf: (x, mu, sd) => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * Math.sqrt(TAU)),
  ols(xs, ys) {
    const n = xs.length, xb = Stat.mean(xs), yb = Stat.mean(ys);
    let sxx = 0, sxy = 0, syy = 0; for (let i = 0; i < n; i++) { const dx = xs[i] - xb, dy = ys[i] - yb; sxx += dx * dx; sxy += dx * dy; syy += dy * dy; }
    const b1 = sxy / sxx, b0 = yb - b1 * xb, r = sxy / Math.sqrt(sxx * syy);
    let sse = 0; for (let i = 0; i < n; i++) sse += (ys[i] - (b0 + b1 * xs[i])) ** 2;
    return { n, xbar: xb, ybar: yb, sxx, sxy, syy, b1, b0, r, r2: r * r, sse };
  },
  sse(xs, ys, b0, b1) { let s = 0; for (let i = 0; i < xs.length; i++) s += (ys[i] - (b0 + b1 * xs[i])) ** 2; return s; },
};
// format angka gaya Indonesia (koma desimal)
function fmt(x, d = 2) {
  if (x === undefined || x === null || !isFinite(x)) return '–';
  return Number(x).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: d });
}
function fmtF(x, d = 2) { if (!isFinite(x)) return '–'; return Number(x).toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d }); }
function niceStep(range, target = 8) {
  const raw = range / target, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
  return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
}
