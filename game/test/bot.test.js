const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../luat.js");
const B = require("../bot.js");
const the = (o, them = {}) => ({ o, quan: [1, 1], diem: [0, 0], luot: 0, luotThu: 0, het: false, ...them });
const ngau = (hat) => () => (hat = (hat * 48271) % 2147483647) / 2147483647;

// Tìm kiếm vét cạn, không cắt nhánh, để đối chiếu
function vetCan(s, sau) {
  if (sau === 0 || s.het) return B.luongGia(s, s.luot);
  let hay = -Infinity;
  for (const n of L.nuocDi(s)) hay = Math.max(hay, -vetCan(L.di(s, n), sau - 1));
  return hay;
}

test("cả bốn mức đều đi đúng luật tới hết ván", () => {
  for (const muc of ["de", "vua", "kho", "hoc"]) {
    let s = L.moDau();
    const rnd = ngau(5);
    while (!s.het) {
      const { nuoc } = B.chon(s, muc, { ngauNhien: rnd, han: 5 });
      assert.ok(L.nuocDi(s).some((n) => n.o === nuoc.o && n.chieu === nuoc.chieu));
      s = L.di(s, nuoc);
    }
    assert.equal(L.tong(s), 70);
  }
});

test("alpha-beta cho cùng giá trị với vét cạn", () => {
  const rnd = ngau(11);
  for (let v = 0; v < 25; v++) {
    let s = L.moDau();
    for (let k = 0; k < v && !s.het; k++) { const ds = L.nuocDi(s); s = L.di(s, ds[Math.floor(rnd() * ds.length)]); }
    if (s.het) continue;
    const kq = B.tim(s, { sau: 3, ngauNhien: rnd });
    assert.equal(kq.giaTri, vetCan(s, 3));
    assert.equal(-vetCan(L.di(s, kq.nuoc), 2), kq.giaTri);
  }
});

test("thấy nước ăn quan kết thúc ván thì ăn", () => {
  const s = the([0, 1, 0, 0, 3, 0, 5, 1, 0, 2, 0, 0], { quan: [0, 1], diem: [10, 10] });
  assert.deepEqual(B.chon(s, "kho", { han: 50, ngauNhien: ngau(3) }).nuoc, { o: 1, chieu: 1 });
});

test("mức khó tôn trọng hạn giờ và báo số liệu thật", () => {
  const t = performance.now();
  const kq = B.chon(L.moDau(), "kho", { han: 100, ngauNhien: ngau(3) });
  assert.ok(performance.now() - t < 200);
  assert.ok(kq.sau >= 3 && kq.soThe > 1000);
});

test("hai bot vừa đấu nhau không bao giờ lặp mãi", () => {
  const rnd = ngau(1);
  for (let v = 0; v < 1500; v++) {
    let s = L.moDau(v % 2), n = 0;
    while (!s.het) {
      s = L.di(s, B.chon(s, "vua", { ngauNhien: rnd }).nuoc);
      assert.ok(++n <= 100, `ván ${v} quá 100 lượt`);
    }
  }
});
