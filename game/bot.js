/* Bot Ô ăn quan: tìm kiếm alpha-beta. Ba mức đầu chấm thế cờ bằng hiệu điểm, mức "hoc" chấm bằng mạng nơ-ron tự học.
   Tất cả chạy tại chỗ, không gửi gì ra ngoài. */
(function (goc) {
  "use strict";
  const L = typeof require !== "undefined" ? require("./luat.js") : goc.Luat;
  const M = typeof require !== "undefined" ? require("./mang.js") : goc.Mang;
  const THANG = 1000, HAN = 150; // HAN: mức khó nghĩ tối đa bấy nhiêu mili giây

  /* Điểm của thế cờ nhìn từ bên `ben`: hiệu số điểm; ván đã xong thì thắng thua là trên hết. */
  function luongGia(s, ben) {
    const hieu = s.diem[ben] - s.diem[1 - ben];
    return s.het ? hieu + THANG * Math.sign(hieu) : hieu;
  }

  /* Khi dùng mạng: ván xong thì ±1, cộng chút xíu theo hiệu điểm để vẫn thích thắng đậm hơn. */
  function ketCuoc(s, ben) {
    const hieu = s.diem[ben] - s.diem[1 - ben];
    return Math.sign(hieu) + hieu / 1000;
  }

  function tron(ds, rnd) {
    for (let i = ds.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [ds[i], ds[j]] = [ds[j], ds[i]];
    }
    return ds;
  }

  const HET_GIO = {};

  /* mang: hàm đoán giá trị thế cờ (xem mang.js); không có thì đếm hiệu điểm.
     Đào sâu dần tới `sau` lượt, dừng khi quá `han` mili giây và giữ kết quả của độ sâu cuối đã xong. */
  function tim(s, { sau = 40, han = Infinity, ngauNhien = Math.random, mang = null } = {}) {
    const bat = performance.now();
    let soThe = 0, hoanTat, dungLaiDuoc = false;

    function am(s, d, a, b) {
      if ((++soThe & 511) === 0 && dungLaiDuoc && performance.now() - bat > han) throw HET_GIO;
      if (s.het) return mang ? ketCuoc(s, s.luot) : luongGia(s, s.luot);
      if (d === 0) { hoanTat = false; return mang ? mang(s) : luongGia(s, s.luot); }
      const con = L.nuocDi(s).map((n) => L.di(s, n));
      const ben = s.luot;
      if (d > 1) con.sort((x, y) => luongGia(y, ben) - luongGia(x, ben)); // nước ăn nhiều xét trước để cắt sớm
      let hay = -Infinity;
      for (const c of con) {
        const g = -am(c, d - 1, -b, -a);
        if (g > hay) hay = g;
        if (g > a) a = g;
        if (a >= b) break;
      }
      return hay;
    }

    let goc = tron(L.nuocDi(s), ngauNhien).map((nuoc) => ({ nuoc, the: L.di(s, nuoc) }));
    goc.sort((x, y) => luongGia(y.the, s.luot) - luongGia(x.the, s.luot));
    let kq;
    try {
      for (let d = 1; d <= sau; d++) {
        hoanTat = true;
        let a = -Infinity, chon;
        for (const g of goc) {
          const gia = -am(g.the, d - 1, -Infinity, -a);
          if (gia > a) { a = gia; chon = g; }
        }
        kq = { nuoc: chon.nuoc, giaTri: a, sau: d };
        goc = [chon, ...goc.filter((g) => g !== chon)];
        dungLaiDuoc = true;
        if (hoanTat || performance.now() - bat > han) break;
      }
    } catch (e) {
      if (e !== HET_GIO) throw e;
    }
    return { ...kq, soThe, ms: performance.now() - bat };
  }

  /* Dễ: nhìn 1 lượt, và cứ 3 nước thì khoảng 1 nước đi bừa. Vừa: nhìn 2 lượt. Khó: đào sâu tới khi hết giờ.
     Tự học: cũng chừng ấy giờ, nhưng chấm thế cờ bằng mạng. */
  let mangSan;
  const mang = () => (mangSan ||= M.dung(M.mo(typeof require !== "undefined" ? require("./trong-so.js") : goc.TRONG_SO)));

  function chon(s, muc, { han = HAN, ngauNhien = Math.random } = {}) {
    if (muc === "de") {
      if (ngauNhien() < 1 / 3) {
        const ds = L.nuocDi(s);
        return { nuoc: ds[Math.floor(ngauNhien() * ds.length)], sau: 0, soThe: 0, ms: 0 };
      }
      return tim(s, { sau: 1, ngauNhien });
    }
    if (muc === "vua") return tim(s, { sau: 2, ngauNhien });
    return tim(s, { han, ngauNhien, mang: muc === "hoc" ? mang() : null });
  }

  const api = { chon, tim, luongGia, ketCuoc, mang, HAN };
  if (typeof module !== "undefined") module.exports = api;
  else goc.Bot = api;
})(this);
