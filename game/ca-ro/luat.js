/* Luật ca rô: bàn 11x11, từ 5 quân liền nhau là thắng, trừ khi bị quân đối thủ chặn cả hai đầu.
   Mỗi ô nhìn 4 đường, mỗi đường 5 ô về hai phía. Hình của một đường gọi là "mẫu" và được đánh số. */
(function (goc) {
  "use strict";
  const N = 11, SO_O = N * N, TAM = (SO_O - 1) / 2, XA = 5;
  const HUONG = [[1, 0], [0, 1], [1, 1], [1, -1]];
  const LE = [0, 1, 4, 13, 40, 121], MOT_BEN = 364, SO_MAU = MOT_BEN * MOT_BEN; // LE[k]: nửa đường dài k ô rồi tới mép

  const TIA = new Int16Array(SO_O * 8 * XA).fill(-1); // ô thứ k tính từ tâm ra, theo 4 hướng x 2 phía
  const GAN = [];
  for (let c = 0; c < SO_O; c++) {
    const x = c % N, y = (c - x) / N, gan = [];
    HUONG.forEach(([dx, dy], h) => [-1, 1].forEach((p, i) => {
      for (let k = 1; k <= XA; k++) {
        const a = x + p * k * dx, b = y + p * k * dy;
        if (a < 0 || b < 0 || a >= N || b >= N) break;
        TIA[(c * 8 + h * 2 + i) * XA + k - 1] = b * N + a;
      }
    }));
    for (let b = Math.max(0, y - 2); b <= Math.min(N - 1, y + 2); b++) for (let a = Math.max(0, x - 2); a <= Math.min(N - 1, x + 2); a++) if (b * N + a !== c) gan.push(b * N + a);
    GAN.push(gan);
  }

  /* Đường 11 ô: 0 trống, 1 quân mình, 2 quân địch, 3 ngoài bàn; giữa (số 5) là ô định đánh */
  function giaiMa(mau) {
    const d = new Uint8Array(11).fill(3);
    [Math.floor(mau / MOT_BEN), mau % MOT_BEN].forEach((m, i) => {
      let dai = 0; while (dai < XA && m >= LE[dai + 1]) dai++;
      m -= LE[dai];
      for (let k = 1; k <= dai; k++) { d[5 + (i ? k : -k)] = m % 3; m = Math.floor(m / 3); }
    });
    d[5] = 0;
    return d;
  }
  function mauTu(chuoi) {
    const d = [...chuoi].map((k) => ({ ".": 0, "*": 0, x: 1, o: 2, "#": 3 }[k]));
    const nua = (p) => { let v = 0, m = 1, k = 1; for (; k <= XA && d[5 + p * k] !== 3; k++, m *= 3) v += d[5 + p * k] * m; return LE[k - 1] + v; };
    return nua(-1) * MOT_BEN + nua(1);
  }

  const damNam = (d, i) => { // đặt quân mình vào i thì có năm quân hợp lệ, và dãy đó đi qua ô giữa
    let a = i, b = i;
    while (a > 0 && d[a - 1] === 1) a--;
    while (b < 10 && d[b + 1] === 1) b++;
    return a <= 5 && b >= 5 && b - a >= 4 && !(d[a - 1] === 2 && d[b + 1] === 2);
  };
  const oThang = (d) => { for (let i = 1; i < 10; i++) if (d[i] === 0 && damNam(d, i)) return true; return false; };
  function khongDo(d) { // đang có tứ, đối thủ đỡ kiểu gì vẫn còn ô thắng
    for (let j = 0; j < 11; j++) if (d[j] === 0) { d[j] = 2; const con = oThang(d); d[j] = 0; if (!con) return false; }
    return true;
  }
  const nhoLoai = new Int8Array(SO_MAU).fill(-1);
  /* 5 thắng ngay, 4 tứ không đỡ được, 3 tứ phải đỡ, 2 tam mở (nước sau thành loại 4), 1 tam bị chặn, 0 còn lại */
  function loai(mau) {
    if (nhoLoai[mau] >= 0) return nhoLoai[mau];
    const d = giaiMa(mau); let k = 0;
    if (damNam(d, 5)) k = 5;
    else {
      d[5] = 1;
      if (oThang(d)) k = khongDo(d) ? 4 : 3;
      else for (let i = 1; i < 10 && k < 2; i++) if (d[i] === 0) { d[i] = 1; if (oThang(d)) k = khongDo(d) ? 2 : 1; d[i] = 0; }
    }
    return (nhoLoai[mau] = k);
  }

  class The {
    constructor() { this.o = new Int8Array(SO_O); this.ma = [new Int32Array(SO_O * 4), new Int32Array(SO_O * 4)]; this.luot = 1; this.thang = 0; this.soQuan = 0; this.su = []; for (let c = 0; c < SO_O; c++) for (let h = 0; h < 4; h++) this._ma(c, h); }
    get het() { return this.thang > 0 || this.soQuan === SO_O; }
    _ma(c, h) {
      let a = 0, b = 0; const { o, ma } = this;
      for (let i = 0; i < 2; i++) {
        let v1 = 0, v2 = 0, m = 1, k = 0; const t = (c * 8 + h * 2 + i) * XA;
        for (; k < XA; k++, m *= 3) { const e = TIA[t + k]; if (e < 0) break; const q = o[e]; if (q === 1) { v1 += m; v2 += 2 * m; } else if (q === 2) { v1 += 2 * m; v2 += m; } }
        a = a * MOT_BEN + LE[k] + v1; b = b * MOT_BEN + LE[k] + v2;
      }
      ma[0][c * 4 + h] = a; ma[1][c * 4 + h] = b;
    }
    _doi(c, q) {
      this.o[c] = q; this.soQuan += q ? 1 : -1;
      for (let h = 0; h < 4; h++) for (let i = 0; i < 2; i++) for (let k = 0, t = (c * 8 + h * 2 + i) * XA; k < XA; k++) { const e = TIA[t + k]; if (e < 0) break; this._ma(e, h); }
    }
    bay(c, q) { this._doi(c, q); }
    thangTai(c, q) { const m = this.ma[q - 1]; for (let h = 0; h < 4; h++) if (loai(m[c * 4 + h]) === 5) return true; return false; }
    dat(c) {
      if (this.thang || !(c >= 0 && c < SO_O) || this.o[c]) throw new Error("Nước không hợp lệ: " + c);
      const q = this.luot;
      if (this.thangTai(c, q)) this.thang = q;
      this._doi(c, q); this.su.push(c); this.luot = 3 - q;
    }
    lui() { const c = this.su.pop(); this._doi(c, 0); this.thang = 0; this.luot = 3 - this.luot; }
    ungVien() { // ô trống cách một quân nào đó không quá 2 ô
      if (!this.soQuan) return Int16Array.of(TAM);
      const co = new Uint8Array(SO_O), ds = [];
      for (let c = 0; c < SO_O; c++) if (this.o[c]) for (const e of GAN[c]) if (!this.o[e]) co[e] = 1;
      for (let c = 0; c < SO_O; c++) if (co[c]) ds.push(c);
      return Int16Array.from(ds);
    }
    dayThang() { // các ô của dãy thắng, để vẽ
      if (!this.thang) return [];
      const c = this.su.at(-1), q = this.thang;
      for (let h = 0; h < 4; h++) {
        const ds = [c];
        for (let i = 0; i < 2; i++) for (let k = 0, t = (c * 8 + h * 2 + i) * XA; k < XA; k++) { const e = TIA[t + k]; if (e < 0 || this.o[e] !== q) break; i ? ds.push(e) : ds.unshift(e); }
        if (loai(this.ma[q - 1][c * 4 + h]) === 5) return ds;
      }
      return [];
    }
  }

  const api = { N, SO_O, TAM, XA, TIA, SO_MAU, MOT_BEN, The, loai, giaiMa, mauTu };
  if (typeof module !== "undefined") module.exports = api;
  else goc.Luat = api;
})(typeof self !== "undefined" ? self : this);
