const test = require("node:test"), assert = require("node:assert");
const { Doan, thang, taoNgau } = require("../bot.js");
/* Đánh n lượt với một kiểu người chơi; trả về tỉ lệ [bot thắng, hòa, người thắng] ở nửa sau */
function danh(nguoi, n = 400, hat = 1) {
  const r = taoNgau(hat), d = new Doan({ ngau: r }), kq = [0, 0, 0], su = [];
  for (let i = 0; i < n; i++) { const b = d.chon().ra, a = nguoi(su, r); d.ghi(a, b); su.push([a, b]); if (i >= n / 2) kq[1 - thang(b, a)]++; }
  return kq.map((x) => x / (n / 2));
}
test("luật: búa thắng kéo, kéo thắng bao, bao thắng búa", () => {
  assert.equal(thang(0, 1), 1); assert.equal(thang(1, 2), 1); assert.equal(thang(2, 0), 1); assert.equal(thang(0, 2), -1); assert.equal(thang(1, 1), 0);
});
test("luôn ra một kiểu thì bị bắt bài", () => assert.ok(danh(() => 0)[0] > 0.9));
test("ra theo vòng thì bị bắt bài", () => assert.ok(danh((s) => s.length % 3)[0] > 0.85));
test("thua thì đổi, thắng thì giữ: bot thắng nhiều hơn hẳn", () => {
  const k = danh((s, r) => { if (!s.length || r() < 0.2) return Math.floor(r() * 3); const [a, b] = s.at(-1); return thang(a, b) >= 0 ? a : (b + 2) % 3; });
  assert.ok(k[0] > 0.5 && k[0] > k[2] + 0.2, k.join());
});
test("thích búa hơn một chút (50/25/25) thì bot vẫn có lời", () => { const k = danh((s, r) => (r() < 0.5 ? 0 : 1 + Math.floor(r() * 2)), 4000); assert.ok(k[0] > 0.42 && k[0] > k[2], k.join()); });
test("ra hoàn toàn ngẫu nhiên thì bot chỉ thắng khoảng một phần ba", () => { const k = danh((s, r) => Math.floor(r() * 3), 12000, 3); for (const x of k) assert.ok(Math.abs(x - 1 / 3) < 0.03, k.join()); });
test("người cố đọc lại bot (luôn khắc chế nước hay gặp nhất của bot) không ăn đậm được", () => {
  const k = danh((s) => { const c = [0, 0, 0]; for (const [, b] of s.slice(-12)) c[b]++; return (c.indexOf(Math.max(...c)) + 2) % 3; }, 1000); assert.ok(k[2] < 0.45, k.join());
});
test("xác suất dự đoán luôn cộng lại bằng 1", () => { const d = new Doan(); for (let i = 0; i < 50; i++) { const { p, ra } = d.chon(); assert.ok(Math.abs(p[0] + p[1] + p[2] - 1) < 1e-9 && p.every((x) => x >= 0)); d.ghi(i % 2, ra); } });
test("lưu rồi mở lại thì đoán y như cũ; dữ liệu hỏng thì bắt đầu lại", () => {
  const d = new Doan(); for (let i = 0; i < 40; i++) d.ghi(i % 3, (i * 2) % 3);
  assert.deepEqual(Doan.mo(d.luu()).doan().p, d.doan().p);
  for (const x of [null, "", "{", "[[9,1]]", "[1,2]", '{"a":1}']) assert.equal(Doan.mo(x).su.length, 0);
});
