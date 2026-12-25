/* Huấn luyện mạng bằng tự chơi, từ trọng số ngẫu nhiên, không xem ván nào của người hay của bot khác.
   Mỗi vòng: mạng hiện tại tự đấu (nhìn trước vài lượt), rồi học đoán kết quả ván từ các thế đã gặp.
   Chạy: node game/tools/hoc.js [số vòng] [số ván mỗi vòng]  → game/trong-so.js, game/tools/nhat-ky-hoc.json */
const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const { Worker, isMainThread, parentPort } = require("node:worker_threads");
const L = require("../luat.js"), B = require("../bot.js"), M = require("../mang.js");
const { MUC, SO, N, A, C } = M, W2 = N * A + A, W3 = W2 + A * C + C, b1 = N * A, b2 = W2 + A * C;
const taoNgau = (hat) => () => (hat = (hat * 48271) % 2147483647) / 2147483647;

function khoiTao(rnd) {
  const w = new Float32Array(M.SO_TRONG_SO), g = () => (rnd() + rnd() + rnd() - 1.5) * 1.4;
  for (let i = 0; i < b1; i++) w[i] = g() * 0.12;
  for (let i = 0; i < A * C; i++) w[W2 + i] = g() * Math.sqrt(2 / A);
  for (let i = 0; i < C; i++) w[W3 + i] = g() * 0.1;
  return w;
}

/* Sai số cross-entropy của một mẫu {x, y}; cộng đạo hàm vào g nếu có. y là xác suất thắng muốn đoán. */
const a = new Float64Array(A), c = new Float64Array(C), da = new Float64Array(A);
function lui(w, { x, y }, g) {
  for (let j = 0; j < A; j++) a[j] = w[b1 + j];
  for (let i = 0; i < 12; i++) { const k = x.bat[i] * A; for (let j = 0; j < A; j++) a[j] += w[k + j]; }
  for (let i = 0; i < SO; i++) { const v = x.so[i], k = (12 * MUC + i) * A; if (v !== 0) for (let j = 0; j < A; j++) a[j] += v * w[k + j]; }
  let ra = w[W3 + C];
  for (let q = 0; q < C; q++) {
    let t = w[b2 + q]; const k = W2 + q * A;
    for (let j = 0; j < A; j++) if (a[j] > 0) t += a[j] * w[k + j];
    c[q] = t; if (t > 0) ra += t * w[W3 + q];
  }
  const p = 1 / (1 + Math.exp(-ra)), sai = Math.max(ra, 0) - ra * y + Math.log1p(Math.exp(-Math.abs(ra)));
  if (!g) return sai;
  const d = p - y;
  g[W3 + C] += d; da.fill(0);
  for (let q = 0; q < C; q++) if (c[q] > 0) {
    g[W3 + q] += d * c[q];
    const dq = d * w[W3 + q], k = W2 + q * A;
    g[b2 + q] += dq;
    for (let j = 0; j < A; j++) if (a[j] > 0) { g[k + j] += dq * a[j]; da[j] += dq * w[k + j]; }
  }
  for (let j = 0; j < A; j++) g[b1 + j] += da[j];
  for (let i = 0; i < 12; i++) { const k = x.bat[i] * A; for (let j = 0; j < A; j++) g[k + j] += da[j]; }
  for (let i = 0; i < SO; i++) { const v = x.so[i], k = (12 * MUC + i) * A; if (v !== 0) for (let j = 0; j < A; j++) g[k + j] += v * da[j]; }
  return sai;
}

/* Adam, lô 128 mẫu */
function boHoc(w) {
  const m = new Float32Array(w.length), v = new Float32Array(w.length), g = new Float32Array(w.length);
  let t = 0;
  return {
    vong(ds, toc, rnd) {
      const LO = 128;
      for (let i = ds.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ds[i], ds[j]] = [ds[j], ds[i]]; }
      let tong = 0;
      for (let d = 0; d < ds.length; d += LO) {
        const n = Math.min(LO, ds.length - d);
        g.fill(0);
        for (let i = d; i < d + n; i++) tong += lui(w, ds[i], g);
        t++;
        const s1 = 1 - Math.pow(0.9, t), s2 = 1 - Math.pow(0.999, t);
        for (let i = 0; i < w.length; i++) {
          const gi = g[i] / n;
          m[i] += 0.1 * (gi - m[i]); v[i] += 0.001 * (gi * gi - v[i]);
          w[i] -= (toc * (m[i] / s1)) / (Math.sqrt(v[i] / s2) + 1e-8);
        }
      }
      return tong / ds.length;
    },
  };
}

/* Soi gương: đảo trái phải không đổi giá trị, nên mỗi thế dùng được hai lần */
function soiGuong(x) {
  const y = { bat: new Uint8Array(12), so: x.so.slice() };
  for (let i = 0; i < 12; i++) y.bat[i] = i * MUC + (x.bat[(18 - i) % 12] % MUC);
  y.so[0] = x.so[1]; y.so[1] = x.so[0];
  return y;
}

/* ---- Việc của từng luồng ---- */
function tuChoi(w, soVan, hat, vong) {
  const rnd = taoNgau(hat), mang = M.dung(w), bat = [], so = [], y = [];
  const sau = vong === 0 ? 1 : vong < 6 ? 2 : 3;
  for (let v = 0; v < soVan; v++) {
    let s = L.moDau(), dau = Math.floor(rnd() * 7);
    const the = [];
    while (!s.het) {
      const ds = L.nuocDi(s);
      let nuoc;
      if (dau-- > 0 || rnd() < 0.08) nuoc = ds[Math.floor(rnd() * ds.length)];
      else {
        const r = B.tim(s, { sau, mang, ngauNhien: rnd });
        nuoc = r.nuoc;
        the.push([M.dacTrung(s), Math.max(-1, Math.min(1, r.giaTri)), s.luot]);
      }
      s = L.di(s, nuoc);
    }
    for (const [x, g, ben] of the) {
      const z = Math.sign(s.diem[ben] - s.diem[1 - ben]);
      bat.push(...x.bat); so.push(...x.so); y.push(((vong === 0 ? z : 0.5 * z + 0.5 * g) + 1) / 2);
    }
  }
  return { bat: Uint8Array.from(bat), so: Float32Array.from(so), y: Float32Array.from(y) };
}

/* Thử sức: mạng nhìn `sau` lượt gặp thước đo cũ (đếm điểm) nhìn `sauKia` lượt; đổi bên từng cặp ván */
function thuSuc(w, sau, sauKia, soVan, hat) {
  const rnd = taoNgau(hat), mang = M.dung(w);
  let diem = 0;
  for (let v = 0; v < soVan; v += 2) {
    let mo = L.moDau();
    for (let k = 0; k < 2; k++) { const ds = L.nuocDi(mo); mo = L.di(mo, ds[Math.floor(rnd() * ds.length)]); }
    for (const ben of [0, 1]) {
      let s = mo;
      while (!s.het) s = L.di(s, B.tim(s, s.luot === ben ? { sau, mang, ngauNhien: rnd } : { sau: sauKia, ngauNhien: rnd }).nuoc);
      diem += (Math.sign(s.diem[ben] - s.diem[1 - ben]) + 1) / 2;
    }
  }
  return diem;
}

module.exports = { khoiTao, lui, boHoc, soiGuong };

if (!isMainThread) parentPort.on("message", ([viec, ...x]) => parentPort.postMessage((viec === "choi" ? tuChoi : thuSuc)(...x)));
else if (require.main === module) (async () => {
  const soVong = Number(process.argv[2]) || 14, soVan = Number(process.argv[3]) || 6000;
  const LUONG = Math.max(1, Math.floor(os.cpus().length / 2));
  const tho = Array.from({ length: LUONG }, () => new Worker(__filename).on("error", (e) => { throw e; }));
  const chay = async (hang) => { const ra = []; await Promise.all(tho.map(async (t) => { for (let v; (v = hang.shift()); ) ra.push(await new Promise((ok) => { t.once("message", ok); t.postMessage(v); })); })); return ra; };
  const rnd = taoNgau(2026), w = khoiTao(rnd), hoc = boHoc(w), kho = [], nhatKy = [], t0 = Date.now();
  for (let vong = 0; vong < soVong; vong++) {
    const phan = await chay(Array.from({ length: LUONG * 2 }, (_, i) => ["choi", w, Math.ceil(soVan / LUONG / 2), 1000003 * (vong + 1) + 7919 * i, vong]));
    const moi = [];
    for (const p of phan) for (let i = 0; i < p.y.length; i++) {
      const x = { bat: p.bat.subarray(i * 12, i * 12 + 12), so: p.so.subarray(i * SO, i * SO + SO) };
      moi.push({ x: rnd() < 0.5 ? x : soiGuong(x), y: p.y[i] });
    }
    kho.push(moi); if (kho.length > 4) kho.shift();
    const toc = vong < soVong * 0.6 ? 1e-3 : vong < soVong * 0.85 ? 4e-4 : 1.5e-4;
    let sai; const tap = kho.flat();
    for (let k = 0; k < 2; k++) sai = hoc.vong(tap, toc, rnd);
    const thu = async (a1, b1) => +((await chay(Array.from({ length: 12 }, (_, i) => ["thu", w, a1, b1, 20, 31 * vong + 104729 * (i + 1)]))).reduce((p, q) => p + q, 0) / 2.4).toFixed(1);
    const dong = { vong: vong + 1, the: moi.length, sai: +sai.toFixed(4), gapVua: await thu(2, 2), gapSau4: await thu(2, 4), giay: Math.round((Date.now() - t0) / 1000) };
    nhatKy.push(dong); console.log(JSON.stringify(dong));
    fs.writeFileSync(path.join(__dirname, "../trong-so.js"), `/* Sinh bởi tools/hoc.js, đừng sửa tay. */\nvar TRONG_SO = ${JSON.stringify(M.goi(w))};\nif (typeof module !== "undefined") module.exports = TRONG_SO;\n`);
    fs.writeFileSync(path.join(__dirname, "nhat-ky-hoc.json"), JSON.stringify({ soVan: (vong + 1) * LUONG * 2 * Math.ceil(soVan / LUONG / 2), soTrongSo: w.length, vong: nhatKy }, null, 1) + "\n");
  }
  for (const t of tho) t.terminate();
})();
