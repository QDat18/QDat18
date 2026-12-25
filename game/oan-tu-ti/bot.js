/* Bot oẳn tù tì: học thói quen của người chơi ngay trong lúc chơi.
   Có 14 cách đoán chạy song song (hay ra gì, ra gì sau một chuỗi giống lúc này, thua xong thường làm gì...).
   Mỗi lượt, cách nào đoán sát thì được tăng tin tưởng, cách nào sai thì giảm. 0 búa, 1 kéo, 2 bao. */
(function (goc) {
  "use strict";
  const thang = (a, b) => (a === b ? 0 : (a + 1) % 3 === b ? 1 : -1); // 1: a thắng b
  const khac = (a) => (a + 2) % 3; // cái thắng được a
  const taoNgau = (h) => () => { h |= 0; h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* Mỗi cách đoán là một "hoàn cảnh": gặp lại hoàn cảnh cũ thì đoán người chơi làm giống lần trước.
     su[i] = [người ra, bot ra]. Trả về khóa của hoàn cảnh ngay trước lượt i, null nếu chưa đủ dữ liệu. */
  const khoa = (n, f) => (su, i) => (i < n ? null : f(su, i));
  const CACH = [
    { ten: "thich", quen: 0.97, k: () => "" },
    { ten: "thich", quen: 0.8, k: () => "" },
    { ten: "chuoi", quen: 0.92, k: khoa(1, (s, i) => s[i - 1][0]) },
    { ten: "chuoi", quen: 0.95, k: khoa(2, (s, i) => s[i - 1][0] + 3 * s[i - 2][0]) },
    { ten: "chuoi", quen: 0.97, k: khoa(3, (s, i) => s[i - 1][0] + 3 * s[i - 2][0] + 9 * s[i - 3][0]) },
    { ten: "theoBot", quen: 0.92, k: khoa(1, (s, i) => s[i - 1][1]) },
    { ten: "theoBot", quen: 0.95, k: khoa(2, (s, i) => s[i - 1][1] + 3 * s[i - 2][1]) },
    { ten: "sauVan", quen: 0.95, k: khoa(1, (s, i) => s[i - 1][0] + 3 * s[i - 1][1]) },
    { ten: "sauVan", quen: 0.97, k: khoa(2, (s, i) => s[i - 1][0] + 3 * s[i - 1][1] + 9 * s[i - 2][0] + 27 * s[i - 2][1]) },
    /* Đếm theo mức xoay so với lần trước: giữ nguyên, đổi lên, đổi xuống */
    { ten: "doi", quen: 0.93, xoay: true, k: khoa(1, () => "") },
    { ten: "sauVan", quen: 0.93, xoay: true, k: khoa(1, (s, i) => thang(s[i - 1][0], s[i - 1][1])) },
    { ten: "sauVan", quen: 0.96, xoay: true, k: khoa(2, (s, i) => thang(s[i - 1][0], s[i - 1][1]) + 3 * thang(s[i - 2][0], s[i - 2][1])) },
    { ten: "doi", quen: 0.95, xoay: true, k: khoa(2, (s, i) => (s[i - 1][0] - s[i - 2][0] + 3) % 3) },
    { ten: "deu", quen: 1, k: () => null } // không có thói quen nào: coi như ngẫu nhiên
  ];
  const NHO = 600;

  class Doan {
    constructor({ ngau = Math.random } = {}) { this.ngau = ngau; this.su = []; this.dem = CACH.map(() => new Map()); this.tin = CACH.map(() => 1 / CACH.length); }
    _mot(j) { // một cách đoán -> xác suất người chơi ra từng kiểu
      const c = CACH[j], i = this.su.length, k = c.k(this.su, i), d = k === null ? null : this.dem[j].get(k);
      if (!d) return [1 / 3, 1 / 3, 1 / 3];
      const t = d[0] + d[1] + d[2] + 1.5, p = d.map((x) => (x + 0.5) / t);
      if (!c.xoay) return p;
      const a = this.su[i - 1][0]; return [0, 1, 2].map((x) => p[(x - a + 3) % 3]);
    }
    doan() { // gộp các cách theo độ tin
      const tung = CACH.map((_, j) => this._mot(j)), p = [0, 0, 0];
      tung.forEach((q, j) => { for (let x = 0; x < 3; x++) p[x] += this.tin[j] * q[x]; });
      const t = p[0] + p[1] + p[2]; for (let x = 0; x < 3; x++) p[x] /= t;
      const nhat = p.indexOf(Math.max(...p)); let vi = 0, to = -1;
      tung.forEach((q, j) => { const d = this.tin[j] * (q[nhat] - 1 / 3); if (d > to) { to = d; vi = j; } });
      return { p, nhat, vi: CACH[vi].ten, tung };
    }
    /* Chọn trước khi biết người chơi ra gì. Càng chắc thì càng dồn vào một kiểu, chưa chắc thì ra gần ngẫu nhiên để không bị đọc lại. */
    chon() {
      const { p, nhat, vi } = this.doan(), loi = [0, 1, 2].map((r) => p[(r + 1) % 3] - p[khac(r)]), e = loi.map((x) => Math.exp(9 * x)), t = e[0] + e[1] + e[2];
      let r = this.ngau() * t, ra = 0; while (ra < 2 && (r -= e[ra]) > 0) ra++;
      return { ra, p, nhat, vi };
    }
    ghi(nguoi, bot) {
      const i = this.su.length, tung = CACH.map((_, j) => this._mot(j)); let t = 0;
      this.tin = this.tin.map((w, j) => { const x = Math.pow(w, 0.96) * tung[j][nguoi]; t += x; return x; }).map((x) => Math.max(1e-4, x / t));
      CACH.forEach((c, j) => { const k = c.k(this.su, i); if (k === null) return; let d = this.dem[j].get(k); if (!d) this.dem[j].set(k, (d = [0, 0, 0])); for (let x = 0; x < 3; x++) d[x] *= c.quen; d[c.xoay ? (nguoi - this.su[i - 1][0] + 3) % 3 : nguoi]++; });
      this.su.push([nguoi, bot]);
    }
    luu() { return JSON.stringify(this.su.slice(-NHO)); }
    static mo(chuoi, tuy) {
      const d = new Doan(tuy); let su; try { su = JSON.parse(chuoi); } catch { return d; }
      const ok = (x) => x === 0 || x === 1 || x === 2;
      if (Array.isArray(su) && su.every((v) => Array.isArray(v) && ok(v[0]) && ok(v[1]))) for (const [a, b] of su.slice(-NHO)) d.ghi(a, b);
      return d;
    }
  }

  const api = { Doan, thang, khac, taoNgau, CACH };
  if (typeof module !== "undefined") module.exports = api;
  else goc.Oan = api;
})(typeof self !== "undefined" ? self : this);
