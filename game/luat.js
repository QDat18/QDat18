/* Luật Ô ăn quan cho hai người. Hàm thuần, chạy được cả trong trình duyệt lẫn Node.
   Ô 1-5: bên 0 (dưới, trái sang phải). Ô 6: quan phải. Ô 7-11: bên 1 (trên, phải sang trái). Ô 0: quan trái.
   chieu 1 đi theo số ô tăng, -1 theo số ô giảm. */
(function (goc) {
  "use strict";
  const DIEM_QUAN = 10, QUAN_NON = 5, LUOT_TOI_DA = 100;

  const moDau = (luot = 0) => ({ o: [0, 5, 5, 5, 5, 5, 0, 5, 5, 5, 5, 5], quan: [1, 1], diem: [0, 0], luot, luotThu: 0, het: false });
  const laQuan = (i) => i % 6 === 0;
  const quanO = (s, i) => (laQuan(i) ? s.quan[i / 6] : 0);
  const trong = (s, i) => s.o[i] === 0 && quanO(s, i) === 0;
  const dau = (ben) => (ben === 0 ? 1 : 7);
  const cong = (s, ben) => { let n = 0; for (let i = dau(ben), k = i + 5; i < k; i++) n += s.o[i]; return n; };
  const tong = (s) => s.o.reduce((a, b) => a + b, 0) + DIEM_QUAN * (s.quan[0] + s.quan[1]) + s.diem[0] + s.diem[1];

  function nuocDi(s) {
    const ds = [];
    if (s.het) return ds;
    for (let i = dau(s.luot), k = i + 5; i < k; i++) if (s.o[i] > 0) ds.push({ o: i, chieu: 1 }, { o: i, chieu: -1 });
    return ds;
  }

  /* Làm một việc trong nhật ký lên thế cờ s (sửa thẳng s). */
  function phat(s, v) {
    if (v.viec === "boc") s.o[v.o] = 0;
    else if (v.viec === "rai") s.o[v.o]++;
    else if (v.viec === "an") {
      s.diem[v.ben] += v.dan + DIEM_QUAN * v.quan;
      s.o[v.o] = 0;
      if (v.quan) s.quan[v.o / 6] = 0;
    } else if (v.viec === "railai") {
      s.diem[v.ben] -= 5;
      for (let i = dau(v.ben), k = i + 5; i < k; i++) s.o[i]++;
    } else if (v.viec === "thu") {
      for (const ben of [0, 1]) {
        s.diem[ben] += v.dan[ben];
        for (let i = dau(ben), k = i + 5; i < k; i++) s.o[i] = 0;
      }
    }
  }

  /* Trả về thế mới sau nước {o, chieu}. Truyền mảng viec để nhận nhật ký từng việc nhỏ. */
  function di(cu, nuoc, viec) {
    const { o, chieu } = nuoc;
    if (cu.het || (chieu !== 1 && chieu !== -1) || !(o >= dau(cu.luot) && o < dau(cu.luot) + 5) || !(cu.o[o] > 0)) throw new Error("Nước đi sai luật");
    const s = { o: cu.o.slice(), quan: cu.quan.slice(), diem: cu.diem.slice(), luot: cu.luot, luotThu: cu.luotThu + 1, het: false };
    const lam = (v) => { phat(s, v); if (viec) viec.push(v); };
    const ke = (i) => (i + chieu + 12) % 12;
    let i = o, dungVi;
    for (;;) {
      let n = s.o[i];
      if (viec) viec.push({ viec: "boc", o: i, n });
      s.o[i] = 0;
      while (n-- > 0) {
        i = ke(i);
        s.o[i]++;
        if (viec) viec.push({ viec: "rai", o: i });
      }
      i = ke(i);
      if (laQuan(i) || s.o[i] === 0) break; // ô quan không được bốc
    }
    if (!trong(s, i)) dungVi = "quan";
    while (trong(s, i)) {
      const dich = ke(i);
      if (trong(s, dich)) { dungVi = "haitrong"; break; }
      const quan = quanO(s, dich);
      if (quan && s.o[dich] < QUAN_NON) { dungVi = "quannon"; break; }
      lam({ viec: "an", o: dich, dan: s.o[dich], quan, ben: s.luot });
      i = ke(dich);
    }
    if (viec) viec.push({ viec: "dung", vi: dungVi || "xong" });

    s.luot = 1 - s.luot;
    if ((trong(s, 0) && trong(s, 6)) || s.luotThu >= LUOT_TOI_DA) {
      lam({ viec: "thu", dan: [cong(s, 0), cong(s, 1)], vi: s.luotThu >= LUOT_TOI_DA ? "hetluot" : "hetquan" });
      s.het = true;
    } else if (cong(s, s.luot) === 0) lam({ viec: "railai", ben: s.luot });
    return s;
  }

  const api = { moDau, nuocDi, di, phat, tong, trong, laQuan, DIEM_QUAN, QUAN_NON, LUOT_TOI_DA };
  if (typeof module !== "undefined") module.exports = api;
  else goc.Luat = api;
})(this);
