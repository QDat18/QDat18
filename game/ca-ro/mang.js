/* Mạng nơ-ron của Tí trong ca rô.
   Mỗi ô ứng viên nhìn 4 đường. Mỗi đường (5 ô về hai phía) đi qua một mạng nhỏ dùng chung, ra 24 số, rồi cộng 4 đường lại.
   Từ đó tính điểm của từng nước, và gộp mọi ô để đoán ai sẽ thắng. Hình của đường hay lặp lại nên kết quả được nhớ, tính rất nhanh. */
(function (goc) {
  "use strict";
  const L = typeof require !== "undefined" ? require("./luat.js") : goc.Luat;
  const V = 30, H = 96, D = 24, P = 24, G = 48, K = 32; // V: 10 ô x (mình, địch, mép)
  const co = { W1: V * H, b1: H, W2: H * D, bc: D, Pc: D * P, Pg: G * P, bp: P, vp: P, Vg: G * K, bv: K, vv: K, v0: 1 };
  const cho = {}; let SO_TRONG_SO = 0;
  for (const k in co) { cho[k] = SO_TRONG_SO; SO_TRONG_SO += co[k]; }

  /* Các đầu vào bật lên của một mẫu */
  const nhoVao = new Map();
  function vao(mau) {
    let r = nhoVao.get(mau);
    if (!r) { const d = L.giaiMa(mau), ds = []; for (let i = 0; i < 11; i++) if (i !== 5 && d[i]) ds.push((i > 5 ? i - 1 : i) * 3 + d[i] - 1); nhoVao.set(mau, (r = Uint8Array.from(ds))); }
    return r;
  }
  const lay = (w) => { const r = {}; for (const k in co) r[k] = w.subarray(cho[k], cho[k] + co[k]); return r; };

  function nhung(t, mau, e, i, h) { // e[i..i+D] = kết quả của một mẫu; h: lớp giữa
    h.set(t.b1);
    for (const v of vao(mau)) for (let j = 0, k = v * H; j < H; j++) h[j] += t.W1[k + j];
    for (let j = 0; j < H; j++) if (h[j] > 0) { const a = h[j]; for (let d = 0, k = j * D; d < D; d++) e[i + d] += a * t.W2[k + d]; }
  }

  /* Trả về hàm (the, cacO) -> { p: xác suất từng ô, v: từ -1 (thua) tới 1 (thắng) nhìn từ bên sắp đi } */
  function dung(w) {
    const t = lay(w), E = new Float32Array(L.SO_MAU * D), co = new Uint8Array(L.SO_MAU), h = new Float32Array(H), g = new Float32Array(G), nen = new Float32Array(P);
    return function (the, cacO) {
      const n = cacO.length, ma = the.ma[the.luot - 1], c = new Float32Array(n * D), p = new Float32Array(n);
      g.fill(0);
      for (let i = 0; i < n; i++) {
        const k = i * D;
        for (let d = 0; d < D; d++) c[k + d] = t.bc[d];
        for (let hg = 0; hg < 4; hg++) { const m = ma[cacO[i] * 4 + hg], e = m * D; if (!co[m]) { co[m] = 1; nhung(t, m, E, e, h); } for (let d = 0; d < D; d++) c[k + d] += E[e + d]; }
        for (let d = 0; d < D; d++) { if (c[k + d] < 0) c[k + d] = 0; const a = c[k + d]; g[d] += a / n; if (a > g[D + d]) g[D + d] = a; }
      }
      nen.set(t.bp);
      for (let j = 0; j < G; j++) if (g[j]) for (let q = 0, k = j * P; q < P; q++) nen[q] += g[j] * t.Pg[k + q];
      let to = -Infinity;
      for (let i = 0; i < n; i++) {
        let z = 0;
        for (let q = 0; q < P; q++) { let a = nen[q]; for (let d = 0, k = i * D; d < D; d++) a += c[k + d] * t.Pc[d * P + q]; if (a > 0) z += a * t.vp[q]; }
        p[i] = z; if (z > to) to = z;
      }
      let tong = 0; for (let i = 0; i < n; i++) tong += p[i] = Math.exp(p[i] - to);
      for (let i = 0; i < n; i++) p[i] /= tong;
      let v = t.v0[0];
      for (let q = 0; q < K; q++) { let a = t.bv[q]; for (let j = 0; j < G; j++) a += g[j] * t.Vg[j * K + q]; if (a > 0) v += a * t.vv[q]; }
      return { p, v: Math.tanh(v) };
    };
  }

  function goi(w) {
    let to = 0; for (const v of w) to = Math.max(to, Math.abs(v));
    let s = ""; for (const b of new Uint8Array(Int16Array.from(w, (v) => Math.round((v / to) * 32767)).buffer)) s += String.fromCharCode(b);
    return { to, so: btoa(s) };
  }
  function mo({ to, so }) { const s = atob(so); return Float32Array.from(new Int16Array(Uint8Array.from(s, (k) => k.charCodeAt(0)).buffer), (v) => (v / 32767) * to); }

  const api = { dung, goi, mo, vao, lay, co, SO_TRONG_SO, V, H, D, P, G, K };
  if (typeof module !== "undefined") module.exports = api;
  else goc.Mang = api;
})(typeof self !== "undefined" ? self : this);
