const test = require("node:test"), assert = require("node:assert");
const { The, N, loai } = require("../luat.js"), B = require("../bot.js"), M = require("../mang.js");
const o = (x, y) => y * N + x, ten = (c) => [c % N, Math.floor(c / N)].join();
function bay(dong, luot = 1) { const t = new The(); dong.forEach((d, y) => [...d].forEach((k, x) => { if (k !== ".") t.bay(o(x, y), k === "x" ? 1 : 2); })); t.luot = luot; return t; }
const mang = M.dung(Float32Array.from({ length: M.SO_TRONG_SO }, (_, i) => Math.sin(i * 12.9898) * 0.1));
const chon = (t, muc) => B.chon(t, muc, { mang, han: 150, luotTim: 120 }).o;

for (const muc of ["vua", "kho", "hoc"]) {
  test(muc + ": có nước thắng thì đánh ngay", () => {
    const t = bay(["", "", "...oooo", "", "..xxxx"]); assert.ok(["1,4", "6,4"].includes(ten(chon(t, muc))));
  });
  test(muc + ": địch sắp thắng thì chặn", () => {
    const t = bay(["", "", "xoooo", "", "..xxx"]), c = chon(t, muc); t.dat(c); assert.ok(![...t.ungVien()].some((e) => t.thangTai(e, 2)));
  });
  test(muc + ": không coi năm quân bị chặn hai đầu là thắng", () => {
    const t = bay(["", "", "", "...oxxxx.o", "", "..oooo"]), c = chon(t, muc); assert.ok(["1,5", "6,5"].includes(ten(c)));
  });
}
for (const muc of ["kho", "hoc"]) test(muc + ": có tam mở thì đánh thành tứ không đỡ được", () => {
  const t = bay(["", "", "", "....xxx", "", ".oo", "..o"]), c = chon(t, muc); assert.ok(["3,3", "7,3"].includes(ten(c)));
});
test("chuỗi tứ: tìm được đường thắng bằng cách ép liên tiếp, và đường đó thắng thật", () => {
  const t = bay(["", ".oxxx", ".....x", ".....x", "", "", "..o.o.o"]); assert.ok(!B.chienThuat(t, t.ungVien()));
  const c = B.epTu(t, 6); assert.ok(c >= 0); t.dat(c); assert.ok([...t.ungVien()].some((e) => t.thangTai(e, 1)));
});
test("không ép được thì trả về -1 và không làm đổi thế cờ", () => {
  const t = bay(["", "", "...x.o"]), a = JSON.stringify(t.ma); assert.equal(B.epTu(t, 6), -1); assert.equal(JSON.stringify(t.ma), a);
});
test("mọi mức chỉ đi nước hợp lệ tới hết ván, kể cả bàn trống", () => {
  for (const muc of ["de", "vua", "kho", "hoc"]) { const t = new The(); let n = 0; while (!t.het) { t.dat(B.chon(t, n++ % 2 ? muc : "vua", { mang, han: 5, luotTim: 12 }).o); } assert.ok(t.het); }
});
test("bot trả lại thế cờ nguyên vẹn", () => {
  const t = bay(["", "...xo", "...ox"]), a = JSON.stringify([t.ma, t.o, t.luot]); for (const m of ["de", "vua", "kho", "hoc"]) chon(t, m); assert.equal(JSON.stringify([t.ma, t.o, t.luot]), a);
});
test("mạng: xác suất cộng lại bằng 1, giá trị trong khoảng, gói rồi mở vẫn gần như cũ", () => {
  const t = bay(["", "...xo"]), r = mang(t, t.ungVien()); assert.ok(Math.abs(r.p.reduce((a, b) => a + b) - 1) < 1e-5); assert.ok(Math.abs(r.v) <= 1);
  const w = Float32Array.from({ length: 500 }, (_, i) => Math.cos(i)), x = M.mo(M.goi(w)); assert.ok(w.every((v, i) => Math.abs(v - x[i]) < 1e-4));
});
