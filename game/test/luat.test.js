const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../luat.js");

// the(o, {quan, diem, luot, luotThu}): dựng một thế cờ bất kỳ
const the = (o, them = {}) => ({ o, quan: [1, 1], diem: [0, 0], luot: 0, luotThu: 0, het: false, ...them });

test("thế mở đầu: 5 dân mỗi ô, 2 quan, tổng 70", () => {
  const s = L.moDau();
  assert.deepEqual(s.o, [0, 5, 5, 5, 5, 5, 0, 5, 5, 5, 5, 5]);
  assert.equal(L.tong(s), 70);
  assert.equal(L.nuocDi(s).length, 10);
});

test("nước đầu từ ô 1 sang phải: rải, bốc tiếp ở ô 7, ăn ô 2 được 6", () => {
  const s = L.di(L.moDau(), { o: 1, chieu: 1 });
  assert.deepEqual(s.o, [1, 0, 0, 6, 6, 6, 1, 0, 6, 6, 6, 6]);
  assert.deepEqual(s.diem, [6, 0]);
  assert.equal(s.luot, 1);
});

test("rải ngược chiều đối xứng với rải xuôi", () => {
  const s = L.di(L.moDau(), { o: 5, chieu: -1 });
  assert.deepEqual(s.diem, [6, 0]);
  assert.deepEqual(s.o, [1, 6, 6, 6, 0, 0, 1, 6, 6, 6, 6, 0]);
});

test("ăn liên tiếp qua từng ô trống, gồm cả quan đủ 5 dân", () => {
  const s = L.di(the([7, 1, 0, 0, 3, 0, 5, 0, 2, 0, 0, 1]), { o: 1, chieu: 1 });
  assert.deepEqual(s.diem, [3 + 15 + 2, 0]);
  assert.deepEqual(s.quan, [1, 0]);
  assert.deepEqual(s.o, [7, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1]);
});

test("quan non (dưới 5 dân) chưa được ăn", () => {
  const s = L.di(the([7, 1, 0, 0, 3, 0, 4, 0, 2, 0, 0, 1]), { o: 1, chieu: 1 });
  assert.deepEqual(s.diem, [3, 0]);
  assert.deepEqual(s.quan, [1, 1]);
  assert.equal(s.o[6], 4);
});

test("ô quan đã mất quan thì ít dân vẫn ăn được", () => {
  const s = L.di(the([7, 0, 0, 1, 0, 0, 2, 3, 0, 0, 0, 0], { quan: [1, 0] }), { o: 3, chieu: 1 });
  assert.deepEqual(s.diem, [2, 0]);
});

test("ô kế là ô quan có quân thì mất lượt, không bốc quan", () => {
  const s = L.di(the([0, 0, 0, 0, 1, 0, 6, 3, 0, 0, 0, 0]), { o: 4, chieu: 1 });
  assert.deepEqual(s.o, [0, 0, 0, 0, 0, 1, 6, 3, 0, 0, 0, 0]);
  assert.deepEqual(s.diem, [0, 0]);
});

test("ô kế là ô quan chỉ còn mỗi quan cũng mất lượt", () => {
  const s = L.di(the([0, 0, 0, 0, 1, 0, 0, 3, 0, 0, 0, 0]), { o: 4, chieu: 1 });
  assert.deepEqual(s.diem, [0, 0]);
  assert.equal(s.o[7], 3);
});

test("hai ô trống liền nhau thì mất lượt", () => {
  const s = L.di(the([0, 1, 0, 0, 0, 4, 0, 3, 0, 0, 0, 0]), { o: 1, chieu: 1 });
  assert.deepEqual(s.diem, [0, 0]);
  assert.equal(s.o[5], 4);
});

test("tới lượt mà nhà trống thì bỏ 5 dân ra rải lại", () => {
  const s = L.di(the([6, 0, 1, 0, 0, 4, 6, 0, 0, 0, 0, 0], { diem: [20, 12] }), { o: 2, chieu: 1 });
  assert.equal(s.luot, 1);
  assert.deepEqual(s.o.slice(7), [1, 1, 1, 1, 1]);
  assert.deepEqual(s.diem, [24, 7]);
});

test("không đủ 5 dân thì vay, điểm âm", () => {
  const s = L.di(the([6, 0, 1, 0, 0, 0, 6, 0, 0, 0, 0, 0], { diem: [20, 2] }), { o: 2, chieu: 1 });
  assert.equal(s.diem[1], -3);
});

test("hết hai quan: dân bên nào về bên đó, không rải lại nữa", () => {
  const s = L.di(the([0, 1, 0, 0, 3, 0, 5, 1, 0, 2, 0, 0], { quan: [0, 1], diem: [10, 10] }), { o: 1, chieu: 1 });
  // rải vào ô 2, ăn ô 4 (3), ăn quan phải (15), ô 7 có quân nên dừng
  assert.equal(s.het, true);
  assert.deepEqual(s.diem, [10 + 3 + 15 + 1, 10 + 3]);
  assert.deepEqual(s.o, Array(12).fill(0));
  assert.deepEqual(L.nuocDi(s), []);
});

test("đủ 100 lượt thì dừng, dân bên nào về bên đó, ô quan không tính cho ai", () => {
  const s = L.di(the([6, 1, 0, 0, 0, 0, 6, 0, 0, 1, 0, 0], { luotThu: 99 }), { o: 1, chieu: 1 });
  assert.equal(s.het, true);
  assert.deepEqual(s.diem, [1, 1]);
  assert.equal(s.o[0] + s.o[6], 12);
});

test("chưa đủ 100 lượt thì đi tiếp", () => {
  const s = L.di(the([6, 1, 0, 0, 0, 0, 6, 0, 0, 1, 0, 0], { luotThu: 98 }), { o: 1, chieu: 1 });
  assert.equal(s.het, false);
  assert.equal(s.luotThu, 99);
});

test("chỉ được đi ô có quân bên mình", () => {
  assert.throws(() => L.di(L.moDau(), { o: 7, chieu: 1 }));
  assert.throws(() => L.di(L.moDau(), { o: 0, chieu: 1 }));
  assert.throws(() => L.di(the([0, 0, 5, 0, 0, 0, 0, 1, 0, 0, 0, 0]), { o: 1, chieu: 1 }));
  assert.throws(() => L.di(L.moDau(), { o: 1, chieu: 2 }));
});

test("di() không sửa thế cũ", () => {
  const s = L.moDau(), chep = structuredClone(s);
  L.di(s, { o: 3, chieu: 1 });
  assert.deepEqual(s, chep);
});

test("nhật ký phát lại ra đúng thế mới", () => {
  for (const s0 of [L.moDau(), the([7, 1, 0, 0, 3, 0, 5, 0, 2, 0, 0, 1]), the([6, 0, 1, 0, 0, 4, 6, 0, 0, 0, 0, 0], { diem: [20, 12] })])
    for (const nuoc of L.nuocDi(s0)) {
      const viec = [], s1 = L.di(s0, nuoc, viec);
      let s = structuredClone(s0);
      for (const v of viec) L.phat(s, v);
      assert.deepEqual([s.o, s.quan, s.diem], [s1.o, s1.quan, s1.diem]);
    }
});

test("2000 ván ngẫu nhiên: tổng luôn 70, không ô âm, ván nào cũng kết thúc", () => {
  let hat = 7;
  const rnd = () => (hat = (hat * 48271) % 2147483647) / 2147483647;
  for (let v = 0; v < 2000; v++) {
    let s = L.moDau(), n = 0;
    while (!s.het) {
      const ds = L.nuocDi(s);
      assert.ok(ds.length > 0);
      s = L.di(s, ds[Math.floor(rnd() * ds.length)]);
      assert.equal(L.tong(s), 70);
      assert.ok(s.o.every((x) => x >= 0));
      assert.ok(++n < 5000);
    }
  }
});
