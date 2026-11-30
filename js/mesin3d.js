// Kampung Statistika Nusantara — Mesin 3D WebGL2 + WebXR: matematika, geometri, scene graph, pemilihan objek, panel teks 3D
// © 2026 Andi Indra Jaya, S.Stat., M.Stat. · Institut Teknologi Bacharuddin Jusuf Habibie
'use strict';
// ================= NusaGL: mesin 3D mini (WebGL2 + WebXR) tanpa dependensi =================
const TAU = Math.PI * 2, DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function hex(c) { return [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]; }
let _seed = 12345;
function srand(s) { _seed = s >>> 0; }
function rnd() { _seed = (_seed * 1664525 + 1013904223) >>> 0; return _seed / 4294967296; }
function rr(a, b) { return a + (b - a) * rnd(); }

// ---------- mat4 (column-major) ----------
const M = {
  create() { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
  ident(o) { o.fill(0); o[0] = o[5] = o[10] = o[15] = 1; return o; },
  mul(o, a, b) {
    const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3], a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7],
      a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11], a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
    for (let c = 0; c < 4; c++) {
      const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
      o[c * 4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      o[c * 4 + 1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      o[c * 4 + 2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      o[c * 4 + 3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    }
    return o;
  },
  invert(o, a) {
    const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3], a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7],
      a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11], a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
    const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10,
      b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12,
      b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30,
      b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
    let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
    if (!det) return M.ident(o);
    det = 1 / det;
    o[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det; o[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
    o[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det; o[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
    o[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det; o[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
    o[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det; o[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
    o[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det; o[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
    o[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det; o[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
    o[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det; o[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
    o[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det; o[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
    return o;
  },
  persp(o, fovy, asp, n, f) {
    const t = 1 / Math.tan(fovy / 2); o.fill(0);
    o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o;
  },
  // T * Ry * Rx * Rz * S
  trs(o, p, r, s) {
    const cx = Math.cos(r[0]), sx = Math.sin(r[0]), cy = Math.cos(r[1]), sy = Math.sin(r[1]), cz = Math.cos(r[2]), sz = Math.sin(r[2]);
    o[0] = (cy * cz + sy * sx * sz) * s[0]; o[1] = (cx * sz) * s[0]; o[2] = (-sy * cz + cy * sx * sz) * s[0]; o[3] = 0;
    o[4] = (-cy * sz + sy * sx * cz) * s[1]; o[5] = (cx * cz) * s[1]; o[6] = (sy * sz + cy * sx * cz) * s[1]; o[7] = 0;
    o[8] = (sy * cx) * s[2]; o[9] = (-sx) * s[2]; o[10] = (cy * cx) * s[2]; o[11] = 0;
    o[12] = p[0]; o[13] = p[1]; o[14] = p[2]; o[15] = 1; return o;
  },
  pt(m, v, out = [0, 0, 0]) { const x = v[0], y = v[1], z = v[2];
    out[0] = m[0] * x + m[4] * y + m[8] * z + m[12]; out[1] = m[1] * x + m[5] * y + m[9] * z + m[13]; out[2] = m[2] * x + m[6] * y + m[10] * z + m[14]; return out; },
  dir(m, v, out = [0, 0, 0]) { const x = v[0], y = v[1], z = v[2];
    out[0] = m[0] * x + m[4] * y + m[8] * z; out[1] = m[1] * x + m[5] * y + m[9] * z; out[2] = m[2] * x + m[6] * y + m[10] * z; return out; },
};
const Q = {
  euler(x, y, z) { // urutan YXZ
    const c1 = Math.cos(x / 2), c2 = Math.cos(y / 2), c3 = Math.cos(z / 2), s1 = Math.sin(x / 2), s2 = Math.sin(y / 2), s3 = Math.sin(z / 2);
    return [s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 - s1 * s2 * c3, c1 * c2 * c3 + s1 * s2 * s3];
  },
  mul(a, b) { const [ax, ay, az, aw] = a, [bx, by, bz, bw] = b;
    return [ax * bw + aw * bx + ay * bz - az * by, ay * bw + aw * by + az * bx - ax * bz, az * bw + aw * bz + ax * by - ay * bx, aw * bw - ax * bx - ay * by - az * bz]; },
  axis(ax, ay, az, a) { const s = Math.sin(a / 2); return [ax * s, ay * s, az * s, Math.cos(a / 2)]; },
  mat(o, q, p) { const [x, y, z, w] = q, x2 = x + x, y2 = y + y, z2 = z + z, xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2;
    o[0] = 1 - (yy + zz); o[1] = xy + wz; o[2] = xz - wy; o[3] = 0; o[4] = xy - wz; o[5] = 1 - (xx + zz); o[6] = yz + wx; o[7] = 0;
    o[8] = xz + wy; o[9] = yz - wx; o[10] = 1 - (xx + yy); o[11] = 0; o[12] = p[0]; o[13] = p[1]; o[14] = p[2]; o[15] = 1; return o; },
};
const V3 = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
};

// ---------- primitif geometri (ukuran satuan) ----------
const PRIM = {};
(function buildPrims() {
  // kotak 1x1x1
  const P = [], N = [], U = [], I = [];
  const faces = [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]],
    [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
  for (const [n, u, v] of faces) {
    const b = P.length / 3;
    for (const [su, sv, tu, tv] of [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]]) {
      P.push(n[0] * .5 + u[0] * .5 * su + v[0] * .5 * sv, n[1] * .5 + u[1] * .5 * su + v[1] * .5 * sv, n[2] * .5 + u[2] * .5 * su + v[2] * .5 * sv);
      N.push(...n); U.push(tu, tv);
    }
    I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  PRIM.box = { P, N, U, I };
  PRIM.quad = { P: [-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], N: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], U: [0, 0, 1, 0, 1, 1, 0, 1], I: [0, 1, 2, 0, 2, 3] };
  PRIM.plane = { P: [-.5, 0, .5, .5, 0, .5, .5, 0, -.5, -.5, 0, -.5], N: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], U: [0, 0, 1, 0, 1, 1, 0, 1], I: [0, 1, 2, 0, 2, 3] };
})();
const _primCache = {};
function primCyl(seg = 14, rt = 0.5, rb = 0.5, caps = true) {
  const key = `c${seg}_${rt}_${rb}_${caps}`; if (_primCache[key]) return _primCache[key];
  const P = [], N = [], U = [], I = [];
  const slope = (rb - rt);
  for (let i = 0; i <= seg; i++) {
    const a = i / seg * TAU, x = Math.cos(a), z = Math.sin(a);
    const n = V3.norm([x, slope, z]);
    P.push(x * rb, -.5, z * rb, x * rt, .5, z * rt); N.push(...n, ...n); U.push(i / seg, 0, i / seg, 1);
  }
  for (let i = 0; i < seg; i++) { const b0 = 2 * i, t0 = b0 + 1, b1 = b0 + 2, t1 = b0 + 3; I.push(b0, t0, b1, t0, t1, b1); }
  if (caps) {
    if (rt > 0) { const c = P.length / 3; P.push(0, .5, 0); N.push(0, 1, 0); U.push(.5, .5);
      for (let i = 0; i <= seg; i++) { const a = i / seg * TAU; P.push(Math.cos(a) * rt, .5, Math.sin(a) * rt); N.push(0, 1, 0); U.push(.5 + Math.cos(a) * .5, .5 + Math.sin(a) * .5); }
      for (let i = 0; i < seg; i++) I.push(c, c + 2 + i, c + 1 + i); }
    if (rb > 0) { const c = P.length / 3; P.push(0, -.5, 0); N.push(0, -1, 0); U.push(.5, .5);
      for (let i = 0; i <= seg; i++) { const a = i / seg * TAU; P.push(Math.cos(a) * rb, -.5, Math.sin(a) * rb); N.push(0, -1, 0); U.push(.5 + Math.cos(a) * .5, .5 + Math.sin(a) * .5); }
      for (let i = 0; i < seg; i++) I.push(c, c + 1 + i, c + 2 + i); }
  }
  return (_primCache[key] = { P, N, U, I });
}
function primSphere(seg = 14, rings = 9) {
  const key = `s${seg}_${rings}`; if (_primCache[key]) return _primCache[key];
  const P = [], N = [], U = [], I = [];
  for (let r = 0; r <= rings; r++) { const lat = r / rings * Math.PI;
    for (let c = 0; c <= seg; c++) { const lon = c / seg * TAU;
      const x = Math.cos(lon) * Math.sin(lat), y = Math.cos(lat), z = Math.sin(lon) * Math.sin(lat);
      P.push(x * .5, y * .5, z * .5); N.push(x, y, z); U.push(c / seg, 1 - r / rings); } }
  for (let r = 0; r < rings; r++) for (let c = 0; c < seg; c++) { const a = r * (seg + 1) + c, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  return (_primCache[key] = { P, N, U, I });
}

// ---------- pembangun geometri gabungan ----------
const _tm = M.create(), _ti = M.create();
class Geo {
  constructor() { this.P = []; this.N = []; this.C = []; this.U = []; this.I = []; }
  add(prim, m, col, jit = 0) {
    const base = this.P.length / 3; M.invert(_ti, m);
    const c = typeof col === 'number' ? hex(col) : col;
    const k = jit ? 1 + (rnd() - 0.5) * jit : 1;
    for (let i = 0; i < prim.P.length; i += 3) {
      const x = prim.P[i], y = prim.P[i + 1], z = prim.P[i + 2];
      this.P.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]);
      const nx = prim.N[i], ny = prim.N[i + 1], nz = prim.N[i + 2];
      const tx = _ti[0] * nx + _ti[1] * ny + _ti[2] * nz, ty = _ti[4] * nx + _ti[5] * ny + _ti[6] * nz, tz = _ti[8] * nx + _ti[9] * ny + _ti[10] * nz;
      const l = Math.hypot(tx, ty, tz) || 1; this.N.push(tx / l, ty / l, tz / l);
      this.C.push(c[0] * k, c[1] * k, c[2] * k);
    }
    for (let i = 0; i < prim.U.length; i++) this.U.push(prim.U[i]);
    for (const idx of prim.I) this.I.push(base + idx);
    return this;
  }
  _m(p, r, s) { return M.trs(_tm, p, r || [0, 0, 0], s); }
  box(x, y, z, sx, sy, sz, col, r, jit) { return this.add(PRIM.box, this._m([x, y, z], r, [sx, sy, sz]), col, jit); }
  cyl(x, y, z, rad, h, col, opt = {}) { return this.add(primCyl(opt.seg || 14, opt.top ?? 0.5, opt.bot ?? 0.5, opt.caps ?? true), this._m([x, y, z], opt.r, [rad * 2, h, rad * 2 * (opt.zs || 1)]), col, opt.jit); }
  cone(x, y, z, rad, h, col, opt = {}) { return this.cyl(x, y, z, rad, h, col, { ...opt, top: 0 }); }
  sph(x, y, z, sx, sy, sz, col, opt = {}) { return this.add(primSphere(opt.seg || 12, opt.rings || 8), this._m([x, y, z], opt.r, [sx, sy, sz]), col, opt.jit); }
  quad(x, y, z, sx, sy, col, r) { return this.add(PRIM.quad, this._m([x, y, z], r, [sx, sy, 1]), col); }
  // batang silinder dari titik a ke titik b
  rod(a, b, rad, col, seg = 8) {
    const d = V3.sub(b, a), L = V3.len(d); if (L < 1e-6) return this;
    const yaw = Math.atan2(d[0], d[2]), pitch = Math.acos(clamp(d[1] / L, -1, 1));
    // silinder sumbu-y: putar agar sumbu y searah d (Ry(yaw)*Rx(pitch))
    const m = M.trs(_tm, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [pitch, yaw, 0], [rad * 2, L, rad * 2]);
    return this.add(primCyl(seg, .5, .5, false), m, col);
  }
}

// ---------- WebGL ----------
const VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aCol;
layout(location=3) in vec4 aInst; layout(location=4) in vec3 aInstCol; layout(location=5) in vec2 aUV;
uniform mat4 uP, uV, uM; uniform float uInst;
out vec3 vN; out vec3 vC; out vec3 vW; out vec2 vUV;
void main(){
  vec3 p = aPos; vec3 c = aCol;
  if(uInst > 0.5){ p = p * aInst.w + aInst.xyz; c = c * aInstCol; }
  vec4 w = uM * vec4(p, 1.0);
  vW = w.xyz; vN = mat3(uM) * aNor; vC = c; vUV = aUV;
  gl_Position = uP * uV * w;
}`;
const FS = `#version 300 es
precision highp float;
in vec3 vN; in vec3 vC; in vec3 vW; in vec2 vUV;
uniform vec3 uTint; uniform float uEmis, uAlpha, uUseTex, uFogOn;
uniform vec3 uSunDir, uSunCol, uSky, uGround, uFogCol, uCam; uniform vec2 uFog;
uniform sampler2D uTex;
out vec4 o;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
void main(){
  vec3 V = normalize(uCam - vW);
  float dist = length(uCam - vW);
  float f = uFogOn > 0.5 ? clamp((dist - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0) : 0.0;
  if(uUseTex > 0.5){
    vec4 t = texture(uTex, vUV);
    vec3 c = t.rgb * uTint;
    c = mix(c, uFogCol * t.a, f * f * 0.85);
    o = vec4(c, t.a) * uAlpha; return;
  }
  vec3 n = normalize(vN);
  if(dot(n, V) < -0.25) n = -n;
  vec3 base = lin(vC * uTint);
  float d = max(dot(n, uSunDir), 0.0);
  vec3 amb = mix(lin(uGround), lin(uSky), n.y * 0.5 + 0.5);
  vec3 col = base * (amb * 0.85 + lin(uSunCol) * d * 1.05);
  float rim = pow(1.0 - max(dot(n, V), 0.0), 3.0) * 0.12;
  col += rim * lin(uSky);
  col = mix(col, base, uEmis);
  col = mix(col, lin(uFogCol), f * f);
  col = pow(col, vec3(1.0 / 2.2));
  o = vec4(col * uAlpha, uAlpha);
}`;

const GL = {
  gl: null, prog: null, U: {}, white: null,
  init(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, xrCompatible: true, preserveDrawingBuffer: false });
    if (!gl) return false;
    this.gl = gl;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    this.prog = p; gl.useProgram(p);
    for (const n of ['uP', 'uV', 'uM', 'uInst', 'uTint', 'uEmis', 'uAlpha', 'uUseTex', 'uFogOn', 'uSunDir', 'uSunCol', 'uSky', 'uGround', 'uFogCol', 'uCam', 'uFog', 'uTex']) this.U[n] = gl.getUniformLocation(p, n);
    gl.uniform1i(this.U.uTex, 0);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    this.white = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.white);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
    return true;
  },
  mesh(geo, dynamic = false) {
    const gl = this.gl, vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const mk = (data, loc, size) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); return b; };
    const C = geo.C.length ? geo.C : new Array(geo.P.length).fill(1);
    const U = geo.U.length ? geo.U : new Array(geo.P.length / 3 * 2).fill(0);
    const bufs = { P: mk(geo.P, 0, 3), N: mk(geo.N, 1, 3), C: mk(C, 2, 3), U: mk(U, 5, 2) };
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(geo.I), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, count: geo.I.length, bufs, ib, inst: null };
  },
  updateMesh(mesh, geo) {
    const gl = this.gl; gl.bindVertexArray(mesh.vao);
    const up = (b, d) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW); };
    up(mesh.bufs.P, geo.P); up(mesh.bufs.N, geo.N); up(mesh.bufs.C, geo.C.length ? geo.C : new Array(geo.P.length).fill(1));
    up(mesh.bufs.U, geo.U.length ? geo.U : new Array(geo.P.length / 3 * 2).fill(0));
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(geo.I), gl.DYNAMIC_DRAW);
    mesh.count = geo.I.length; gl.bindVertexArray(null);
  },
  instanced(geo, max) {
    const gl = this.gl, mesh = this.mesh(geo);
    gl.bindVertexArray(mesh.vao);
    const ob = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ob); gl.bufferData(gl.ARRAY_BUFFER, max * 16, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(3, 1);
    const cb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.bufferData(gl.ARRAY_BUFFER, max * 12, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 3, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(4, 1);
    gl.bindVertexArray(null);
    mesh.inst = { ob, cb, max, n: 0, off: new Float32Array(max * 4), col: new Float32Array(max * 3) };
    return mesh;
  },
  pushInst(mesh) { const gl = this.gl, I = mesh.inst; if (!I.n) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, I.ob); gl.bufferSubData(gl.ARRAY_BUFFER, 0, I.off.subarray(0, I.n * 4));
    gl.bindBuffer(gl.ARRAY_BUFFER, I.cb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, I.col.subarray(0, I.n * 3)); },
  texture(canvas) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const ext = gl.getExtension('EXT_texture_filter_anisotropic'); if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return t;
  },
  retexture(t, canvas) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); gl.generateMipmap(gl.TEXTURE_2D); },
};

// ---------- scene graph ----------
let _nid = 0;
class SceneNode {
  constructor(o = {}) {
    this.id = ++_nid; this.name = o.name || '';
    this.pos = o.pos || [0, 0, 0]; this.rot = o.rot || [0, 0, 0]; this.scl = o.scl || [1, 1, 1];
    this.mesh = o.mesh || null; this.tex = o.tex || null; this.tint = o.tint || [1, 1, 1];
    this.alpha = o.alpha ?? 1; this.emis = o.emis ?? 0; this.visible = o.visible ?? true;
    this.depthWrite = o.depthWrite ?? true; this.noFog = !!o.noFog; this.lod = o.lod || 0; this.order = o.order || 0;
    this.pick = o.pick || null; this.onClick = o.onClick || null; this.onHover = o.onHover || null;
    this.children = []; this.parent = null; this.local = M.create(); this.world = M.create();
  }
  add(...ns) { for (const n of ns) { n.parent = this; this.children.push(n); } return ns[0]; }
  remove(n) { const i = this.children.indexOf(n); if (i >= 0) this.children.splice(i, 1); n.parent = null; }
  clear() { this.children.forEach(c => c.parent = null); this.children = []; }
}
function updateWorld(node, parentM) {
  M.trs(node.local, node.pos, node.rot, node.scl);
  M.mul(node.world, parentM, node.local);
  for (const c of node.children) updateWorld(c, node.world);
}
const IDENT = M.create();

// ---------- renderer ----------
const R = {
  env: { sunDir: V3.norm([-0.4, 0.78, 0.48]), sunCol: [1.0, 0.92, 0.78], sky: [0.62, 0.78, 0.92], ground: [0.42, 0.36, 0.26], fogCol: [0.93, 0.80, 0.66], fog: [38, 230] },
  _opq: [], _trn: [], _mvp: M.create(),
  collect(node, cam, arMode) {
    if (!node.visible || (this._ar && node.arHide)) return;
    if (node.mesh) {
      if (node.lod && V3.dist(cam, [node.world[12], node.world[13], node.world[14]]) > node.lod) { /* sembunyikan detail jauh */ }
      else if (node.tex || node.alpha < 1) this._trn.push(node); else this._opq.push(node);
    }
    for (const c of node.children) this.collect(c, cam, arMode);
  },
  stats: { calls: 0, tris: 0 },
  drawNode(n) {
    const gl = GL.gl, U = GL.U; this.stats.calls++; this.stats.tris += n.mesh.count / 3 * (n.mesh.inst ? n.mesh.inst.n : 1);
    gl.uniformMatrix4fv(U.uM, false, n.world);
    gl.uniform3fv(U.uTint, n.tint); gl.uniform1f(U.uEmis, n.emis); gl.uniform1f(U.uAlpha, n.alpha);
    gl.uniform1f(U.uFogOn, n.noFog ? 0 : this._fogOn);
    if (n.tex) { gl.uniform1f(U.uUseTex, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, n.tex); }
    else gl.uniform1f(U.uUseTex, 0);
    gl.bindVertexArray(n.mesh.vao);
    if (n.mesh.inst) { if (!n.mesh.inst.n) return; gl.uniform1f(U.uInst, 1); gl.drawElementsInstanced(gl.TRIANGLES, n.mesh.count, gl.UNSIGNED_INT, 0, n.mesh.inst.n); }
    else { gl.uniform1f(U.uInst, 0); gl.vertexAttrib4f(3, 0, 0, 0, 1); gl.vertexAttrib3f(4, 1, 1, 1); gl.drawElements(gl.TRIANGLES, n.mesh.count, gl.UNSIGNED_INT, 0); }
  },
  // roots: [{node, parent}]
  render(roots, proj, view, camPos, opts = {}) {
    const gl = GL.gl, U = GL.U;
    gl.useProgram(GL.prog);
    gl.uniformMatrix4fv(U.uP, false, proj); gl.uniformMatrix4fv(U.uV, false, view);
    const e = this.env; this._fogOn = opts.fog === false ? 0 : 1; this._ar = !!opts.ar;
    gl.uniform3fv(U.uSunDir, e.sunDir); gl.uniform3fv(U.uSunCol, e.sunCol); gl.uniform3fv(U.uSky, e.sky); gl.uniform3fv(U.uGround, e.ground);
    gl.uniform3fv(U.uFogCol, e.fogCol); gl.uniform2fv(U.uFog, e.fog); gl.uniform3fv(U.uCam, camPos);
    this._opq.length = 0; this._trn.length = 0; if (!opts.keepStats) this.stats = { calls: 0, tris: 0 };
    for (const r of roots) this.collect(r, camPos);
    gl.depthMask(true);
    for (const n of this._opq) this.drawNode(n);
    const cp = camPos;
    this._trn.sort((a, b) => (b.order - a.order) || (V3.dist(cp, [b.world[12], b.world[13], b.world[14]]) - V3.dist(cp, [a.world[12], a.world[13], a.world[14]])));
    for (const n of this._trn) { gl.depthMask(n.depthWrite); this.drawNode(n); }
    gl.depthMask(true); gl.bindVertexArray(null);
  },
};

// ---------- picking (ray casting) ----------
const _inv = M.create();
const Pick = {
  test(node, ro, rd) {
    M.invert(_inv, node.world);
    const o = M.pt(_inv, ro), d = M.dir(_inv, rd);
    const p = node.pick;
    if (p === 'quad') { if (Math.abs(d[2]) < 1e-7) return null; const t = -o[2] / d[2]; if (t <= 0) return null;
      const x = o[0] + d[0] * t, y = o[1] + d[1] * t; if (Math.abs(x) <= 0.5 && Math.abs(y) <= 0.5) return { t, u: x + 0.5, v: y + 0.5 }; return null; }
    if (p === 'disc') { if (Math.abs(d[1]) < 1e-7) return null; const t = -o[1] / d[1]; if (t <= 0) return null;
      const x = o[0] + d[0] * t, z = o[2] + d[2] * t; if (x * x + z * z <= 0.25) return { t, u: x + .5, v: z + .5 }; return null; }
    // kotak satuan
    let tmin = -Infinity, tmax = Infinity;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(d[i]) < 1e-9) { if (o[i] < -0.5 || o[i] > 0.5) return null; continue; }
      let t1 = (-0.5 - o[i]) / d[i], t2 = (0.5 - o[i]) / d[i]; if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); if (tmin > tmax) return null;
    }
    if (tmax < 0) return null; const t = tmin > 0 ? tmin : tmax;
    return { t, u: o[0] + d[0] * t + 0.5, v: o[1] + d[1] * t + 0.5 };
  },
  cast(roots, ro, rd) {
    let best = null;
    const walk = n => { if (!n.visible || (this.skipAR && n.arHide)) return;
      if (n.pick && n.onClick) { const h = this.test(n, ro, rd); if (h && (!best || h.t < best.t)) best = { ...h, node: n }; }
      for (const c of n.children) walk(c); };
    for (const r of roots) walk(r);
    return best;
  },
};

// ---------- tekstur kanvas & teks ----------
const FONT = '"Plus Jakarta Sans","Inter","Segoe UI",system-ui,sans-serif';
const PAL = { black: '#1b1310', wood: '#2c1e16', wood2: '#3b2a1f', red: '#c8352b', yellow: '#e8b33a', white: '#f7efe2', cream: '#efe2c9', blue: '#4f8fd0', green: '#79b04a', ink: '#1b1310', muted: '#c9b9a2' };
function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function wrapLines(ctx, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    const words = para.split(/\s+/); let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
    out.push(line);
  }
  return out;
}
// motif tumpal: deretan segitiga (tekstil Nusantara) dalam 4 warna ukiran Toraja
function tumpal(ctx, x, y, w, h, flip = false) {
  ctx.save(); ctx.fillStyle = PAL.black; ctx.fillRect(x, y, w, h);
  const n = Math.max(4, Math.round(w / (h * 0.9))); const tw = w / n;
  for (let i = 0; i < n; i++) {
    ctx.beginPath(); const x0 = x + i * tw;
    if (!flip) { ctx.moveTo(x0 + tw * 0.08, y + h); ctx.lineTo(x0 + tw / 2, y + h * 0.12); ctx.lineTo(x0 + tw * 0.92, y + h); }
    else { ctx.moveTo(x0 + tw * 0.08, y); ctx.lineTo(x0 + tw / 2, y + h * 0.88); ctx.lineTo(x0 + tw * 0.92, y); }
    ctx.closePath(); ctx.fillStyle = i % 2 ? PAL.yellow : PAL.red; ctx.fill();
    ctx.lineWidth = Math.max(1, h * 0.06); ctx.strokeStyle = PAL.white; ctx.stroke();
  }
  ctx.restore();
}
class CanvasTex {
  constructor(w, h) { this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h; this.ctx = this.cv.getContext('2d'); this.tex = null; }
  upload() { if (!this.tex) this.tex = GL.texture(this.cv); else GL.retexture(this.tex, this.cv); return this.tex; }
}
let QUAD_MESH = null, BOX_MESH = null, DISC_MESH = null;
function sharedMeshes() {
  if (QUAD_MESH) return;
  QUAD_MESH = GL.mesh(new Geo().add(PRIM.quad, M.create(), 0xffffff));
  BOX_MESH = GL.mesh(new Geo().add(PRIM.box, M.create(), 0xffffff));
  DISC_MESH = GL.mesh(new Geo().add(primCyl(24, .5, .5, true), M.create(), 0xffffff));
}
const ALL_TEX_NODES = [];
// panel 3D bertekstur kanvas, digambar ulang lewat fungsi draw(ctx,W,H)
function makePanel(w, h, draw, opt = {}) {
  sharedMeshes();
  const ppm = opt.ppm || 440;
  const ct = new CanvasTex(Math.min(2048, Math.round(w * ppm)), Math.min(2048, Math.round(h * ppm)));
  const n = new SceneNode({ mesh: QUAD_MESH, scl: [w, h, 1], pos: opt.pos, rot: opt.rot, pick: opt.onClick ? 'quad' : null, onClick: opt.onClick, order: opt.order || 0, lod: opt.lod || 0 });
  n.ct = ct; n.draw = draw;
  n.redraw = () => { ct.ctx.clearRect(0, 0, ct.cv.width, ct.cv.height); n.draw(ct.ctx, ct.cv.width, ct.cv.height, n); n.tex = ct.upload(); };
  n.redraw(); ALL_TEX_NODES.push(n);
  return n;
}
// tombol 3D
function makeButton(label, onClick, opt = {}) {
  const w = opt.w || 0.44, h = opt.h || 0.15;
  const b = makePanel(w, h, (ctx, W, H, node) => {
    const on = node.state && node.state.on, hov = node.state && node.state.hover, dis = node.state && node.state.disabled;
    ctx.clearRect(0, 0, W, H);
    roundRect(ctx, 3, 3, W - 6, H - 6, H * 0.22);
    ctx.fillStyle = on ? PAL.yellow : (hov ? PAL.red : PAL.wood2); ctx.fill();
    ctx.lineWidth = Math.max(3, H * 0.05); ctx.strokeStyle = on ? PAL.white : (hov ? PAL.yellow : '#7b5b3f'); ctx.stroke();
    ctx.fillStyle = on ? PAL.ink : (dis ? '#8c7a66' : PAL.white);
    const txt = typeof node.label === 'function' ? node.label() : node.label;
    let fs = H * 0.36; ctx.font = `700 ${fs}px ${FONT}`;
    while (ctx.measureText(txt).width > W * 0.88 && fs > 10) { fs -= 1; ctx.font = `700 ${fs}px ${FONT}`; }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, H / 2 + fs * 0.04);
  }, { ppm: opt.ppm || 600, pos: opt.pos, rot: opt.rot, onClick: () => { if (b.state.disabled) return; b.press = 0.12; onClick && onClick(b); }, lod: 16 });
  b.label = label; b.state = { on: false, hover: false, disabled: false }; b.isButton = true; b.press = 0;
  b.onHover = h => { if (b.state.hover !== h) { b.state.hover = h; b.redraw(); } };
  b.setOn = v => { if (b.state.on !== !!v) { b.state.on = !!v; b.redraw(); } };
  b.setLabel = l => { b.label = l; b.redraw(); };
  b.redraw();
  return b;
}
// teks melayang (label)
function makeLabel(text, opt = {}) {
  const h = opt.h || 0.12, fsz = 64; const tmp = document.createElement('canvas').getContext('2d');
  tmp.font = `${opt.weight || 700} ${fsz}px ${FONT}`; const tw = tmp.measureText(text).width + fsz * 0.8;
  const w = h * tw / (fsz * 1.5);
  const n = makePanel(w, h, (ctx, W, H, node) => {
    const t = node.text; ctx.font = `${opt.weight || 700} ${H / 1.5}px ${FONT}`;
    if (opt.bg !== false) { roundRect(ctx, 2, 2, W - 4, H - 4, H * 0.25); ctx.fillStyle = opt.bg || 'rgba(27,19,16,0.82)'; ctx.fill(); }
    ctx.fillStyle = opt.color || PAL.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, W / 2, H / 2 + 2);
  }, { ppm: (fsz * 1.5) / h, pos: opt.pos, rot: opt.rot, lod: opt.lod ?? 18 });
  n.text = text; n.redraw();
  if (opt.twoSided) { const bk = new SceneNode({ mesh: QUAD_MESH, tex: n.tex, pos: [0, 0, -0.004], rot: [0, Math.PI, 0], lod: n.lod }); n.add(bk); }
  n.set = t => { if (t !== n.text) { n.text = t; n.redraw(); } };
  return n;
}
function blobShadowTex() {
  const ct = new CanvasTex(128, 128), g = ct.ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, 'rgba(20,12,6,0.55)'); g.addColorStop(1, 'rgba(20,12,6,0)'); ct.ctx.fillStyle = g; ct.ctx.fillRect(0, 0, 128, 128);
  return ct.upload();
}
