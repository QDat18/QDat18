const test = require("node:test"), assert = require("node:assert");
const { khoiTao, lui, boHoc, mauHoc, tuChoi, taoNgau } = require("../tools/hoc.js"), M = require("../mang.js"), L = require("../luat.js");
const rnd = taoNgau(5), w = khoiTao(rnd), tap = tuChoi(w, 2, 16, 3).slice(0, 6), lo = tap.map((x, i) => mauHoc(x, i % 8));

test("đạo hàm khớp với cách tính số", () => {
  const g = new Float32Array(w.length); lui(w, g, lo);
  let kiem = 0; const t = M.lay(new Float32Array(w.length)); let cho = 0;
  for (const k in t) { for (let r = 0; r < 6; r++) { const i = cho + Math.floor(rnd() * t[k].length), e = 4e-3, c = w[i]; const f = (d) => { w[i] = c + d; const s = lui(w, new Float32Array(w.length), lo); w[i] = c; return s; }; const so = (f(e) - f(-e)) / (2 * e); assert.ok(Math.abs(so - g[i]) < 3e-3 + 0.05 * Math.abs(so), `${k}[${i - cho}]: ${so} ${g[i]}`); kiem++; } cho += t[k].length; }
  assert.ok(kiem > 60);
});
test("phần học và phần chơi tính mạng ra cùng kết quả", () => {
  const x = tap[3], the = new L.The(); for (const [c, q] of x.quan) the.bay(c, q); the.luot = x.luot;
  const r = M.dung(w)(the, Int16Array.from(x.o)), s = lui(w, new Float32Array(w.length), [{ mau: mauHoc(x, 0).mau, p: r.p, y: r.v }]); assert.ok(Math.abs(s) < 1e-5, String(s));
});
test("học lặp trên một lô thì sai số giảm", () => { const v = Float32Array.from(w), h = boHoc(v), a = h(lo, 3e-3); let b; for (let i = 0; i < 150; i++) b = h(lo, 3e-3); assert.ok(b < a * 0.5, a + " " + b); });
