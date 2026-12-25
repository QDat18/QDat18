const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../luat.js");
const B = require("../bot.js");
const M = require("../mang.js");
const H = require("../tools/hoc.js");
const ngau = (hat) => () => (hat = (hat * 48271) % 2147483647) / 2147483647;

const ngauNhienThe = (rnd, n) => {
  let s = L.moDau();
  for (let k = 0; k < n && !s.het; k++) { const ds = L.nuocDi(s); s = L.di(s, ds[Math.floor(rnd() * ds.length)]); }
  return s;
};
const xoay = (s) => ({ ...s, o: s.o.map((_, i) => s.o[(i + 6) % 12]), quan: [s.quan[1], s.quan[0]], diem: [s.diem[1], s.diem[0]], luot: 1 - s.luot });

test("mạng nhìn từ bên sắp đi: xoay bàn đổi vai thì giá trị không đổi", () => {
  const rnd = ngau(3), m = M.dung(H.khoiTao(rnd));
  for (let v = 0; v < 50; v++) { const s = ngauNhienThe(rnd, v % 12); if (!s.het) assert.ok(Math.abs(m(s) - m(xoay(s))) < 1e-6); }
});

test("giá trị luôn nằm trong (-1, 1)", () => {
  const rnd = ngau(4), m = M.dung(H.khoiTao(rnd));
  for (let v = 0; v < 50; v++) { const s = ngauNhienThe(rnd, v % 20), g = m(s); assert.ok(g > -1 && g < 1); }
});

test("đóng gói rồi mở ra gần như giữ nguyên mạng", () => {
  const rnd = ngau(5), w = H.khoiTao(rnd), a = M.dung(w), b = M.dung(M.mo(M.goi(w)));
  for (let v = 0; v < 50; v++) { const s = ngauNhienThe(rnd, v % 12); assert.ok(Math.abs(a(s) - b(s)) < 2e-3); }
});

test("đạo hàm tính tay khớp đạo hàm số", () => {
  const rnd = ngau(6), w = H.khoiTao(rnd).map((x) => x), s = ngauNhienThe(rnd, 5);
  const mau = { x: M.dacTrung(s), y: 0.8 };
  const w64 = Float64Array.from(w), g = new Float64Array(w.length);
  H.lui(w64, mau, g);
  let soKhac0 = 0;
  for (let k = 0; k < 400; k++) {
    const i = Math.floor(rnd() * w.length), e = 1e-5, cu = w64[i];
    w64[i] = cu + e; const a = H.lui(w64, mau, null);
    w64[i] = cu - e; const b = H.lui(w64, mau, null);
    w64[i] = cu;
    if (g[i]) soKhac0++;
    assert.ok(Math.abs((a - b) / (2 * e) - g[i]) < 1e-5);
  }
  assert.ok(soKhac0 > 20);
});

test("học được: sai số giảm rõ trên một tập nhỏ", () => {
  const rnd = ngau(7), w = H.khoiTao(rnd), ds = [];
  while (ds.length < 200) { const s = ngauNhienThe(rnd, ds.length % 10); if (!s.het) ds.push({ x: M.dacTrung(s), y: s.diem[s.luot] >= s.diem[1 - s.luot] ? 0.95 : 0.05 }); }
  const hoc = H.boHoc(w), dau = hoc.vong(ds, 3e-3, rnd);
  let cuoi; for (let k = 0; k < 30; k++) cuoi = hoc.vong(ds, 3e-3, rnd);
  assert.ok(cuoi < dau * 0.6, `${dau} → ${cuoi}`);
});

test("tìm kiếm dùng mạng: khớp vét cạn, và thấy thắng thì lấy", () => {
  const rnd = ngau(8), m = M.dung(H.khoiTao(rnd));
  const vet = (s, d) => {
    if (s.het) return B.ketCuoc(s, s.luot);
    if (d === 0) return m(s);
    return Math.max(...L.nuocDi(s).map((n) => -vet(L.di(s, n), d - 1)));
  };
  for (let v = 0; v < 15; v++) { const s = ngauNhienThe(rnd, v); if (!s.het) assert.ok(Math.abs(B.tim(s, { sau: 3, mang: m, ngauNhien: rnd }).giaTri - vet(s, 3)) < 1e-9); }
  const s = { o: [0, 1, 0, 0, 3, 0, 5, 1, 0, 2, 0, 0], quan: [0, 1], diem: [10, 10], luot: 0, luotThu: 0, het: false };
  const r = B.tim(s, { sau: 2, mang: m, ngauNhien: rnd });
  assert.deepEqual(r.nuoc, { o: 1, chieu: 1 });
  assert.ok(r.giaTri >= 1);
});

test("soi gương đầu vào bằng đầu vào của thế cờ soi gương", () => {
  const rnd = ngau(9);
  for (let v = 0; v < 30; v++) {
    const s = ngauNhienThe(rnd, v);
    const g = { ...s, o: s.o.map((_, i) => s.o[(18 - i) % 12]), quan: [s.quan[1], s.quan[0]] };
    assert.deepEqual(H.soiGuong(M.dacTrung(s)), M.dacTrung(g));
  }
});
