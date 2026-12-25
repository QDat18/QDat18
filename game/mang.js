/* Mạng nơ-ron nhỏ đoán ai sẽ thắng. Vào: thế cờ nhìn từ bên sắp đi. Ra: -1 (thua chắc) tới 1 (thắng chắc).
   197 đầu vào → 64 → 32 → 1, chạy bằng JavaScript thuần. Trọng số do tools/hoc.js huấn luyện bằng tự chơi. */
(function (goc) {
  "use strict";
  const MUC = 16, SO = 5, N = 12 * MUC + SO, A = 64, C = 32;
  const SO_TRONG_SO = N * A + A + A * C + C + C + 1;

  /* Đầu vào thưa: mỗi ô bật đúng một nấc theo số dân (0 đến 15 trở lên), cộng 5 số về quan, điểm và số lượt. */
  function dacTrung(s) {
    const x = { bat: new Uint8Array(12), so: new Float32Array(SO) }, d = s.luot * 6;
    for (let i = 0; i < 12; i++) x.bat[i] = i * MUC + Math.min(MUC - 1, s.o[(i + d) % 12]);
    const hieu = s.diem[s.luot] - s.diem[1 - s.luot];
    x.so[0] = s.quan[s.luot]; x.so[1] = s.quan[1 - s.luot]; x.so[2] = hieu / 20; x.so[3] = Math.tanh(hieu / 5); x.so[4] = s.luotThu / 100;
    return x;
  }

  const a = new Float32Array(A);
  function dung(w) {
    const W2 = N * A + A, W3 = W2 + A * C + C, b1 = N * A, b2 = W2 + A * C;
    return function (s) {
      const x = dacTrung(s);
      for (let j = 0; j < A; j++) a[j] = w[b1 + j];
      for (let i = 0; i < 12; i++) { const k = x.bat[i] * A; for (let j = 0; j < A; j++) a[j] += w[k + j]; }
      for (let i = 0; i < SO; i++) { const v = x.so[i]; if (v !== 0) { const k = (12 * MUC + i) * A; for (let j = 0; j < A; j++) a[j] += v * w[k + j]; } }
      let ra = w[W3 + C];
      for (let c = 0; c < C; c++) {
        let t = w[b2 + c];
        const k = W2 + c * A;
        for (let j = 0; j < A; j++) if (a[j] > 0) t += a[j] * w[k + j];
        if (t > 0) ra += t * w[W3 + c];
      }
      return Math.max(-0.9999, Math.min(0.9999, Math.tanh(ra / 2))); // = 2 * xác suất thắng - 1
    };
  }

  /* Đóng gói thành chuỗi: mỗi trọng số một số nguyên 16 bit */
  function goi(w) {
    let to = 0;
    for (const v of w) to = Math.max(to, Math.abs(v));
    const q = Int16Array.from(w, (v) => Math.round((v / to) * 32767));
    let s = "";
    for (const b of new Uint8Array(q.buffer)) s += String.fromCharCode(b);
    return { to, so: btoa(s) };
  }
  function mo({ to, so }) {
    const s = atob(so), b = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return Float32Array.from(new Int16Array(b.buffer), (v) => (v / 32767) * to);
  }

  const api = { dacTrung, dung, goi, mo, MUC, SO, N, A, C, SO_TRONG_SO };
  if (typeof module !== "undefined") module.exports = api;
  else goc.Mang = api;
})(this);
