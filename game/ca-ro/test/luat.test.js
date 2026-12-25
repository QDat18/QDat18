const test = require("node:test"), assert = require("node:assert");
const { The, N, loai, mauTu } = require("../luat.js");
const o = (x, y) => y * N + x;
/* Bày thế: mỗi dòng là một hàng, x là quân 1, o là quân 2 */
function bay(dong, luot = 1) {
  const t = new The();
  dong.forEach((d, y) => [...d].forEach((k, x) => { if (k !== ".") t.bay(o(x, y), k === "x" ? 1 : 2); }));
  t.luot = luot;
  return t;
}
const L = (s) => loai(mauTu(s)); // chuỗi 11 ký tự, * là ô định đánh, # là ngoài bàn

test("năm quân liền ở cả bốn hướng đều thắng", () => {
  for (const [dx, dy, x0, y0] of [[1, 0, 0, 0], [0, 1, 10, 6], [1, 1, 6, 6], [1, -1, 0, 4]]) {
    const t = new The();
    for (let k = 0; k < 5; k++) { t.luot = 1; assert.equal(t.thang, 0); t.dat(o(x0 + k * dx, y0 + k * dy)); }
    assert.equal(t.thang, 1);
  }
});
test("bị chặn hai đầu thì chưa thắng, chặn một đầu hoặc sát mép vẫn thắng", () => {
  let t = bay(["oxxxx.o"]); t.dat(o(5, 0)); assert.equal(t.thang, 0);
  t = bay(["oxxxx.."]); t.dat(o(5, 0)); assert.equal(t.thang, 1);
  t = bay(["xxxx.o"]); t.dat(o(4, 0)); assert.equal(t.thang, 1);
});
test("sáu quân cũng thắng", () => { const t = bay([".xxx.xx"]); t.dat(o(4, 0)); assert.equal(t.thang, 1); });
test("lùi trả lại y nguyên thế cũ", () => {
  const t = bay(["..xo", ".x.o"]), truoc = JSON.stringify([t.o, t.ma, t.luot, t.thang, t.soQuan]);
  t.dat(o(5, 5)); t.dat(o(4, 4)); t.lui(); t.lui();
  assert.equal(JSON.stringify([t.o, t.ma, t.luot, t.thang, t.soQuan]), truoc);
});
test("mã mẫu cập nhật dần giống tính lại từ đầu", () => {
  const t = new The(); let h = 7;
  for (let i = 0; i < 60 && !t.thang; i++) { h = (h * 48271) % 2147483647; const ds = t.ungVien(); t.dat(ds[h % ds.length]); }
  const u = new The(); t.o.forEach((q, c) => { if (q) u.bay(c, q); });
  assert.deepEqual(t.ma, u.ma);
});
test("ứng viên: bàn trống chỉ có tâm, sau đó là ô gần quân", () => {
  const t = new The(); assert.deepEqual([...t.ungVien()], [o(5, 5)]);
  t.dat(o(0, 0)); assert.equal(t.ungVien().length, 8);
});
test("không cho đánh vào ô có quân hoặc sau khi hết ván", () => {
  const t = bay(["xxxx"]); assert.throws(() => t.dat(0));
  t.dat(4); assert.throws(() => t.dat(50));
});
test("bàn đầy mà không ai thắng là hòa", () => {
  const t = new The(); for (let c = 0; c < N * N; c++) if (c !== 60) t.bay(c, ((c % N) + 2 * Math.floor(c / N)) % 4 < 2 ? 1 : 2);
  t.dat(60); assert.equal(t.thang, 0); assert.equal(t.het, true); assert.equal(t.ungVien().length, 0);
});
test("xếp loại mẫu", () => {
  assert.equal(L(".xxxx*....."), 5);
  assert.notEqual(L("oxxxx*o...."), 5);
  assert.equal(L("...xx*x...."), 4);           // _XXXX_ hai đầu thoáng
  assert.equal(L("..oxx*x...."), 3);           // bị chặn một đầu
  assert.equal(L("..o.x*xx.o."), 3);           // hai đầu thoáng nhưng sát quân địch: đỡ được
  assert.equal(L("....x*x...."), 2);           // tam mở
  assert.equal(L("...ox*x...."), 1);
  assert.equal(L("....o*o...."), 0);
  assert.equal(L(".....*....."), 0);
});
