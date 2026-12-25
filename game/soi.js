/* Theo dõi từng viên sỏi khi diễn lại nhật ký một nước: viên nào ở ô nào, trong tay hay trong giỏ. */
(function (goc) {
  "use strict";
  /* Viên 0 và 1 là hai quan, từ 2 trở đi là dân. */
  function tao(s) {
    let ma = 2;
    return { o: s.o.map((n) => Array.from({ length: n }, () => ma++)), quan: s.quan.map((q, i) => (q ? i : null)), gio: [[], []], tay: [], ke: ma };
  }
  /* Trả về danh sách viên vừa đổi chỗ */
  function lam(t, v) {
    if (v.viec === "boc") { t.tay = t.o[v.o]; t.o[v.o] = []; return t.tay; }
    if (v.viec === "rai") { const x = t.tay.shift(); t.o[v.o].push(x); return [x]; }
    if (v.viec === "an") {
      const x = t.o[v.o];
      t.o[v.o] = [];
      if (v.quan) { x.push(t.quan[v.o / 6]); t.quan[v.o / 6] = null; }
      t.gio[v.ben].push(...x);
      return x;
    }
    const dau = (ben) => (ben ? 7 : 1);
    if (v.viec === "railai") {
      const x = [];
      for (const g of [t.gio[v.ben], t.gio[1 - v.ben]])
        for (let i = g.length - 1; i >= 0 && x.length < 5; i--) if (g[i] > 1) x.push(g.splice(i, 1)[0]);
      while (x.length < 5) x.push(t.ke++); // cả hai giỏ đều hết dân: nhặt thêm sỏi mới
      x.forEach((k, i) => t.o[dau(v.ben) + i].push(k));
      return x;
    }
    if (v.viec === "thu") {
      const ra = [];
      for (const ben of [0, 1]) for (let i = dau(ben); i < dau(ben) + 5; i++) { ra.push(...t.o[i]); t.gio[ben].push(...t.o[i]); t.o[i] = []; }
      return ra;
    }
    return [];
  }
  const api = { tao, lam };
  if (typeof module !== "undefined") module.exports = api;
  else goc.Soi = api;
})(this);
