const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../luat.js");
const S = require("../soi.js");
const ngau = (hat) => () => (hat = (hat * 48271) % 2147483647) / 2147483647;

test("từng viên sỏi luôn khớp với thế cờ, không viên nào nhân đôi", () => {
  const rnd = ngau(21);
  for (let v = 0; v < 300; v++) {
    let s = L.moDau(v % 2);
    const soi = S.tao(s);
    while (!s.het) {
      const ds = L.nuocDi(s), viec = [], moi = L.di(s, ds[Math.floor(rnd() * ds.length)], viec);
      for (const x of viec) S.lam(soi, x);
      s = moi;
      assert.deepEqual(soi.o.map((x) => x.length), s.o);
      assert.deepEqual(soi.quan.map((x) => (x === null ? 0 : 1)), s.quan);
      assert.equal(soi.tay.length, 0);
      const het = [...soi.o.flat(), ...soi.quan.filter((x) => x !== null), ...soi.gio.flat()];
      assert.equal(new Set(het).size, het.length);
    }
  }
});

test("rải lại lấy sỏi từ giỏ của mình, thiếu thì lấy giỏ bên kia", () => {
  const soi = S.tao(L.moDau());
  soi.gio = [[...soi.o[1], ...soi.o[2]], soi.o[7].slice(0, 2)];
  soi.o[1] = []; soi.o[2] = []; soi.o[7] = [];
  const roi = S.lam(soi, { viec: "railai", ben: 1 });
  assert.equal(roi.length, 5);
  assert.deepEqual(soi.gio.map((x) => x.length), [7, 0]);
});
