/* Bot ca rô, bốn mức.
   Dễ, Vừa: chấm từng ô theo thế công thủ. Khó: alpha-beta trên cách chấm đó.
   Tự học: mạng nơ-ron gợi ý nước và đoán thắng thua, cây tìm kiếm Monte Carlo thử tiếp, kèm luật chiến thuật dạy sẵn. */
(function (goc) {
  "use strict";
  const L = typeof require !== "undefined" ? require("./luat.js") : goc.Luat;
  const { loai, SO_O } = L;
  const HAN = 500;

  /* ---- Luật dạy sẵn ---- */
  function xet(the, c, q) { // loại cao nhất và số đường tứ, tam mở khi q đánh vào c
    const m = the.ma[q - 1]; let to = 0, tu = 0, tam = 0;
    for (let h = 0; h < 4; h++) { const k = loai(m[c * 4 + h]); if (k > to) to = k; if (k === 3) tu++; else if (k === 2) tam++; }
    return { to, tu, tam };
  }
  const coThang = (the, ds, q) => { for (const c of ds) if (!the.o[c] && the.thangTai(c, q)) return c; return -1; };
  /* Trả về { thang: ô } khi thắng chắc, { ep: [ô] } khi buộc phải chặn, { thua: true } khi chặn không nổi */
  function chienThuat(the, ds) {
    const q = the.luot, d = 3 - q, a = coThang(the, ds, q);
    if (a >= 0) return { thang: a, ngay: true };
    if (coThang(the, ds, d) >= 0) {
      const ep = [];
      for (const c of ds) { the.dat(c); if (coThang(the, ds, d) < 0) ep.push(c); the.lui(); }
      return ep.length ? { ep: Int16Array.from(ep) } : { thua: true };
    }
    for (const c of ds) { const x = xet(the, c, q); if (x.to === 4 || x.tu > 1) return { thang: c }; }
    return null;
  }
  /* Ép bằng tứ liên tiếp: mỗi nước đều dọa thắng nên đối thủ chỉ có thể đỡ. Trả về nước đầu, hoặc -1. */
  function epTu(the, sau, con = { n: 4000 }) {
    const ds = the.ungVien(), ct = chienThuat(the, ds);
    if (ct?.thang >= 0) return ct.thang;
    if (ct?.thua || sau <= 0 || con.n <= 0) return -1;
    const q = the.luot;
    for (const c of ct?.ep || ds) {
      if (xet(the, c, q).tu === 0 || con.n-- <= 0) continue;
      the.dat(c);
      const tr = the.ungVien(), dich = coThang(the, tr, the.luot);
      let duoc = dich < 0;
      if (duoc) { const r = chienThuat(the, tr); if (r?.ep) { for (const e of r.ep) { the.dat(e); const x = epTu(the, sau - 1, con); the.lui(); if (x < 0) { duoc = false; break; } } } else duoc = !!r?.thua; }
      the.lui();
      if (duoc) return c;
    }
    return -1;
  }

  /* ---- Chấm điểm thế cho ba mức đầu ---- */
  const nhoDiem = new Float32Array(L.SO_MAU).fill(-1), HE = [1, 4, 14, 30, 60];
  function diemMau(mau) {
    if (nhoDiem[mau] >= 0) return nhoDiem[mau];
    const d = L.giaiMa(mau); let s = [0, 60, 420, 520, 20000, 1e6][loai(mau)];
    for (let a = 1; a <= 5; a++) { let k = 0, sach = true; for (let i = a; i < a + 5; i++) { if (d[i] > 1) { sach = false; break; } k += d[i]; } if (sach) s += HE[k]; }
    return (nhoDiem[mau] = s);
  }
  function diemO(the, c, q) {
    const m = the.ma[q - 1], x = xet(the, c, q); let s = 0;
    for (let h = 0; h < 4; h++) s += diemMau(m[c * 4 + h]);
    if (x.tu > 1) s += 15000; else if (x.tu && x.tam) s += 8000; else if (x.tam > 1) s += 2500;
    return s;
  }
  const xepO = (the, ds, he = 0.85) => [...ds].map((c) => ({ c, d: diemO(the, c, the.luot) + he * diemO(the, c, 3 - the.luot) })).sort((a, b) => b.d - a.d);

  const HET_GIO = {};
  function tim(the, ds, han) {
    const bat = performance.now(), THANG = 1e7; let dem = 0;
    function am(sau, a, b, muc) {
      if ((++dem & 63) === 0 && performance.now() - bat > han) throw HET_GIO;
      if (the.thang) return -THANG + muc;
      const u = the.ungVien(); if (!u.length) return 0;
      const ct = chienThuat(the, u);
      if (ct?.thang >= 0) return THANG - muc - (ct.ngay ? 1 : 3);
      if (ct?.thua) return -THANG + muc + 2;
      if (sau <= 0 && !ct) { let m = 0, n = 0; for (const c of u) { const x = diemO(the, c, the.luot), y = diemO(the, c, 3 - the.luot); if (x > m) m = x; if (y > n) n = y; } return m - 0.8 * n; }
      let tot = -Infinity;
      for (const { c } of xepO(the, ct?.ep || u).slice(0, 9)) { the.dat(c); let v; try { v = -am(ct ? sau : sau - 1, -b, -a, muc + 1); } finally { the.lui(); } if (v > tot) tot = v; if (v > a) a = v; if (a >= b) break; }
      return tot;
    }
    let ung = xepO(the, ds).slice(0, 14), chot = ung[0].c, gia = 0;
    try {
      for (let sau = 1; sau <= 12; sau++) {
        let a = -Infinity, tot = null;
        for (const u of ung) { the.dat(u.c); let v; try { v = -am(sau - 1, -Infinity, -a, 1); } finally { the.lui(); } u.v = v; if (v > a) { a = v; tot = u; } }
        chot = tot.c; gia = a; ung = [tot, ...ung.filter((u) => u !== tot).sort((x, y) => y.v - x.v)];
        if (Math.abs(a) > THANG / 2) break;
      }
    } catch (e) { if (e !== HET_GIO) throw e; }
    return { o: chot, v: Math.tanh(gia / 1500) };
  }

  /* ---- Cây Monte Carlo dẫn bằng mạng ---- */
  function nut(the, mang, luat) {
    if (the.thang) return { v: -1, xong: true };
    let ds = the.ungVien(); if (!ds.length) return { v: 0, xong: true };
    if (luat) { const ct = chienThuat(the, ds); if (ct?.thang >= 0) return { v: 1, xong: true, o: ct.thang }; if (ct?.thua) return { v: -1, xong: true }; if (ct) ds = ct.ep; }
    const { p, v } = mang(the, ds);
    return { v, xong: false, ds, p, n: new Int32Array(ds.length), w: new Float32Array(ds.length), con: new Array(ds.length), tong: 0 };
  }
  function xuong(the, g, mang, luat) { // một lượt thử; trả giá trị cho bên sắp đi tại g
    if (g.xong) return g.v;
    const { ds, p, n, w } = g, c = 1.6 * Math.sqrt(g.tong + 1), mac = g.tong ? -0.2 : 0; let i = 0, to = -Infinity;
    for (let k = 0; k < ds.length; k++) { const u = (n[k] ? w[k] / n[k] : g.v + mac) + (c * p[k]) / (1 + n[k]); if (u > to) { to = u; i = k; } }
    the.dat(ds[i]);
    let v; if (g.con[i]) v = -xuong(the, g.con[i], mang, luat); else { g.con[i] = nut(the, mang, luat); v = -g.con[i].v; }
    the.lui();
    v *= 0.995; n[i]++; w[i] += v; g.tong++;
    return v;
  }
  function cay(the, mang, { luotTim = Infinity, han = Infinity, luat = true, nhieu = null } = {}) {
    const bat = performance.now(), g = nut(the, mang, luat);
    if (g.xong) return { g };
    if (nhieu) nhieu(g.p);
    if (g.ds.length > 1) while (g.tong < luotTim && ((g.tong & 7) || performance.now() - bat < han)) xuong(the, g, mang, luat);
    return { g };
  }

  /* chon(the, muc) -> { o: ô, v: Tí tin mình thắng tới đâu (-1 đến 1), nghi: vài nước đáng cân nhắc nhất } */
  function chon(the, muc, { mang = null, han = HAN, luotTim = Infinity, luat = true, ngau = Math.random } = {}) {
    const ds = the.ungVien();
    if (muc === "hoc") {
      if (luat) { const ep = the.soQuan > 5 ? epTu(the, 7) : -1; if (ep >= 0) return { o: ep, v: 1, nghi: [] }; }
      const { g } = cay(the, mang, { luotTim, han, luat });
      if (g.xong) return { o: g.o ?? xepO(the, ds)[0].c, v: g.v, nghi: [] };
      let i = 0; for (let k = 1; k < g.ds.length; k++) if (g.n[k] > g.n[i] || (g.n[k] === g.n[i] && g.p[k] > g.p[i])) i = k;
      const nghi = [...g.ds].map((o, k) => ({ o, p: g.tong ? g.n[k] / g.tong : g.p[k] })).sort((a, b) => b.p - a.p).slice(0, 5);
      return { o: g.ds[i], v: g.n[i] ? g.w[i] / g.n[i] : g.v, nghi, tong: g.tong };
    }
    if (ds.length === 1) return { o: ds[0], v: 0, nghi: [] };
    const ct = muc === "de" && ngau() < 0.35 ? null : chienThuat(the, ds);
    if (ct?.thang >= 0) return { o: ct.thang, v: 1, nghi: [] };
    if (muc === "kho") { const ep = the.soQuan > 5 ? epTu(the, 7) : -1; return ep >= 0 ? { o: ep, v: 1, nghi: [] } : { ...tim(the, ct?.ep || ds, han), nghi: [] }; }
    const x = xepO(the, ct?.ep || ds, muc === "de" ? 0.4 : 0.85);
    const gan = muc === "de" ? x.slice(0, 6) : x.filter((u) => u.d >= x[0].d * 0.98);
    return { o: gan[Math.floor(ngau() * gan.length)].c, v: 0, nghi: [] };
  }

  const api = { chon, cay, epTu, chienThuat, xet, xepO, HAN };
  if (typeof module !== "undefined") module.exports = api;
  else goc.Bot = api;
})(typeof self !== "undefined" ? self : this);
