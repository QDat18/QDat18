/* Huấn luyện mạng ca rô bằng tự chơi: node hoc.js [số vòng] [số ván mỗi vòng] [lượt tìm]
   Mỗi vòng: mạng đấu với chính nó bằng cây Monte Carlo, rồi học theo nước mà cây chọn và kết quả ván. */
const { Worker, isMainThread, parentPort } = require("worker_threads"), os = require("os"), fs = require("fs"), path = require("path");
const L = require("../luat.js"), M = require("../mang.js"), B = require("../bot.js");
const { N, SO_O } = L, { H, D, P, G, K } = M;
const taoNgau = (h) => () => { h |= 0; h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const chuan = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

function khoiTao(rnd) {
  const w = new Float32Array(M.SO_TRONG_SO), t = M.lay(w);
  for (const [k, vao] of [["W1", 10], ["W2", H], ["Pc", D], ["Pg", G], ["Vg", G]]) for (let i = 0; i < t[k].length; i++) t[k][i] = chuan(rnd) * Math.sqrt(1 / vao);
  for (const k of ["b1", "vp", "vv"]) for (let i = 0; i < t[k].length; i++) t[k][i] = chuan(rnd) * 0.1;
  return w;
}

/* Tính sai số và cộng đạo hàm của một lô vào dw. Mẫu trùng nhau trong lô chỉ tính một lần. */
function lui(w, dw, lo) {
  const t = M.lay(w), g = M.lay(dw), so = new Map(), ds = [];
  for (const x of lo) for (const m of x.mau) if (!so.has(m)) { so.set(m, ds.length); ds.push(m); }
  const n = ds.length, h = new Float32Array(n * H), e = new Float32Array(n * D), de = new Float32Array(n * D); let sai = 0;
  for (let i = 0; i < n; i++) {
    const a = i * H; h.set(t.b1, a);
    for (const v of M.vao(ds[i])) for (let j = 0, k = v * H; j < H; j++) h[a + j] += t.W1[k + j];
    for (let j = 0; j < H; j++) { const z = h[a + j]; if (z > 0) for (let d = 0, k = j * D, b = i * D; d < D; d++) e[b + d] += z * t.W2[k + d]; }
  }
  const s = 1 / lo.length;
  for (const x of lo) {
    const m = x.p.length, c = new Float32Array(m * D), dc = new Float32Array(m * D), gb = new Float32Array(G), dg = new Float32Array(G), ai = new Int32Array(D), id = new Int32Array(m * 4);
    for (let i = 0; i < m; i++) {
      const k = i * D; for (let d = 0; d < D; d++) c[k + d] = t.bc[d];
      for (let q = 0; q < 4; q++) { const b = (id[i * 4 + q] = so.get(x.mau[i * 4 + q])) * D; for (let d = 0; d < D; d++) c[k + d] += e[b + d]; }
      for (let d = 0; d < D; d++) { if (c[k + d] < 0) c[k + d] = 0; const v = c[k + d]; gb[d] += v / m; if (v > gb[D + d]) { gb[D + d] = v; ai[d] = i; } }
    }
    const nen = Float32Array.from(t.bp); for (let j = 0; j < G; j++) for (let q = 0; q < P; q++) nen[q] += gb[j] * t.Pg[j * P + q];
    const u = new Float32Array(m * P), z = new Float32Array(m); let to = -Infinity;
    for (let i = 0; i < m; i++) { for (let q = 0; q < P; q++) { let a = nen[q]; for (let d = 0; d < D; d++) a += c[i * D + d] * t.Pc[d * P + q]; u[i * P + q] = a; if (a > 0) z[i] += a * t.vp[q]; } to = Math.max(to, z[i]); }
    let tong = 0; for (let i = 0; i < m; i++) tong += Math.exp(z[i] - to);
    const k1 = new Float32Array(K); let v = t.v0[0];
    for (let q = 0; q < K; q++) { let a = t.bv[q]; for (let j = 0; j < G; j++) a += gb[j] * t.Vg[j * K + q]; k1[q] = a; if (a > 0) v += a * t.vv[q]; }
    const y = Math.tanh(v), dv = 2 * (y - x.y) * (1 - y * y) * s; sai += (y - x.y) ** 2 * s;
    g.v0[0] += dv;
    for (let q = 0; q < K; q++) if (k1[q] > 0) { g.vv[q] += dv * k1[q]; const a = dv * t.vv[q]; g.bv[q] += a; for (let j = 0; j < G; j++) { g.Vg[j * K + q] += a * gb[j]; dg[j] += a * t.Vg[j * K + q]; } }
    const dn = new Float32Array(P);
    for (let i = 0; i < m; i++) {
      const p = Math.exp(z[i] - to) / tong, dz = (p - x.p[i]) * s; if (x.p[i] > 0) sai += x.p[i] * Math.log(x.p[i] / Math.max(p, 1e-9)) * s;
      for (let q = 0; q < P; q++) if (u[i * P + q] > 0) { g.vp[q] += dz * u[i * P + q]; const a = dz * t.vp[q]; dn[q] += a; for (let d = 0; d < D; d++) { g.Pc[d * P + q] += a * c[i * D + d]; dc[i * D + d] += a * t.Pc[d * P + q]; } }
    }
    for (let q = 0; q < P; q++) { g.bp[q] += dn[q]; for (let j = 0; j < G; j++) { g.Pg[j * P + q] += dn[q] * gb[j]; dg[j] += dn[q] * t.Pg[j * P + q]; } }
    for (let d = 0; d < D; d++) { for (let i = 0; i < m; i++) dc[i * D + d] += dg[d] / m; if (gb[D + d] > 0) dc[ai[d] * D + d] += dg[D + d]; }
    for (let i = 0; i < m; i++) for (let d = 0; d < D; d++) if (c[i * D + d] > 0) { const a = dc[i * D + d]; g.bc[d] += a; for (let q = 0; q < 4; q++) de[id[i * 4 + q] * D + d] += a; }
  }
  for (let i = 0; i < n; i++) {
    const vs = M.vao(ds[i]);
    for (let j = 0; j < H; j++) { const z = h[i * H + j]; if (z <= 0) continue; let a = 0; for (let d = 0, k = j * D, b = i * D; d < D; d++) { g.W2[k + d] += z * de[b + d]; a += t.W2[k + d] * de[b + d]; } g.b1[j] += a; for (const v of vs) g.W1[v * H + j] += a; }
  }
  return sai;
}

function boHoc(w) { // Adam
  const m = new Float32Array(w.length), v = new Float32Array(w.length); let b = 0;
  return (lo, toc) => {
    const g = new Float32Array(w.length), sai = lui(w, g, lo), a = 1 - 0.9 ** ++b, c = 1 - 0.999 ** b;
    for (let i = 0; i < w.length; i++) { const d = g[i] + 1e-5 * w[i]; m[i] = 0.9 * m[i] + 0.1 * d; v[i] = 0.999 * v[i] + 0.001 * d * d; w[i] -= (toc * (m[i] / a)) / (Math.sqrt(v[i] / c) + 1e-8); }
    return sai;
  };
}

/* 8 cách xoay lật bàn */
const XOAY = Array.from({ length: 8 }, (_, k) => Int16Array.from({ length: SO_O }, (_, c) => { let x = c % N, y = (c - x) / N; if (k & 1) x = N - 1 - x; if (k & 2) y = N - 1 - y; if (k & 4) [x, y] = [y, x]; return y * N + x; }));
function mauHoc(x, xoay) { // dựng lại thế đã lưu theo một cách xoay
  const the = new L.The(), T = XOAY[xoay]; for (const [c, q] of x.quan) the.bay(T[c], q);
  const ma = the.ma[x.luot - 1], mau = new Int32Array(x.o.length * 4); x.o.forEach((c, i) => { for (let h = 0; h < 4; h++) mau[i * 4 + h] = ma[T[c] * 4 + h]; });
  return { mau, p: x.p, y: x.y };
}

function moVan(the, rnd, n) { // vài quân mở đầu đặt ngẫu nhiên quanh tâm, để mỗi ván một khác
  the.dat((3 + Math.floor(rnd() * 5)) * N + 3 + Math.floor(rnd() * 5));
  for (let i = 1; i < n; i++) { const u = the.ungVien(); the.dat(u[Math.floor(rnd() * u.length)]); }
}
function tuChoi(w, soVan, luotTim, hat) {
  const rnd = taoNgau(hat), mang = M.dung(w), ra = [];
  for (let v = 0; v < soVan; v++) {
    const the = new L.The(), van = []; moVan(the, rnd, 1 + Math.floor(rnd() * 3)); let kq = null;
    while (!the.het) {
      const nhieu = (p) => { const n = p.length, r = Float32Array.from({ length: n }, () => (-Math.log(1 - rnd())) ** 3); const t = r.reduce((a, b) => a + b, 1e-9); for (let i = 0; i < n; i++) p[i] = 0.75 * p[i] + (0.25 * r[i]) / t; };
      const { g } = B.cay(the, mang, { luotTim, nhieu });
      if (g.xong) { kq = g.v > 0 ? the.luot : g.v < 0 ? 3 - the.luot : 0; break; } // luật đã thấy kết quả
      let i = 0;
      if (g.tong) {
        const p = Float32Array.from(g.n, (n) => n / g.tong); let q = 0; for (let k = 0; k < p.length; k++) q += g.w[k]; van.push({ quan: [...the.o].flatMap((q, c) => (q ? [[c, q]] : [])), luot: the.luot, o: [...g.ds], p, q: q / g.tong });
        if (the.soQuan < 10) { let r = rnd(); while (i < p.length - 1 && (r -= p[i]) > 0) i++; } else for (let k = 1; k < p.length; k++) if (p[k] > p[i]) i = k;
      }
      the.dat(g.ds[i]);
    }
    if (kq === null) kq = the.thang;
    for (const x of van) { x.y = 0.75 * (kq === 0 ? 0 : kq === x.luot ? 1 : -1) + 0.25 * x.q; ra.push(x); }
  }
  return ra;
}

/* Đấu thử: hai người chơi mô tả bằng { muc, ...tùy chọn }, mỗi thế mở đầu đánh hai ván đổi bên */
function dau(w, a, b, soVan, hat) {
  const rnd = taoNgau(hat), mang = M.dung(w), kq = [0, 0, 0];
  for (let v = 0; v < soVan; v += 2) {
    const mo = new L.The(); moVan(mo, rnd, 3);
    for (const ben of [1, 2]) { const t = new L.The(); for (const c of mo.su) t.dat(c); while (!t.het) { const n = t.luot === ben ? a : b; t.dat(B.chon(t, n.muc, { mang, ngau: rnd, ...n }).o); } kq[t.thang === ben ? 0 : t.thang ? 2 : 1]++; }
  }
  return kq;
}

/* Nhóm thợ chạy song song trên một nửa số nhân */
function nhom(so = Math.max(1, Math.floor(os.cpus().length / 2))) {
  const tho = Array.from({ length: so }, () => new Worker(__filename).on("error", (e) => { throw e; }));
  return { so, dong: () => tho.forEach((t) => t.terminate()), chay: async (viec) => { const ra = new Array(viec.length); let i = 0; await Promise.all(tho.map(async (t) => { while (i < viec.length) { const k = i++; ra[k] = await new Promise((ok) => { t.once("message", ok); t.postMessage(viec[k]); }); } })); return ra; } };
}

module.exports = { khoiTao, lui, boHoc, mauHoc, tuChoi, dau, nhom, taoNgau };

if (!isMainThread) parentPort.on("message", ([viec, ...x]) => parentPort.postMessage((viec === "choi" ? tuChoi : dau)(...x)));
else if (require.main === module) (async () => {
  const soVong = +process.argv[2] || 24, soVan = +process.argv[3] || 480, luotTim = +process.argv[4] || 120;
  const n = nhom(), rnd = taoNgau(2027), w = khoiTao(rnd), hoc = boHoc(w), kho = [], nhatKy = [], t0 = Date.now(); let tongVan = 0;
  for (let vong = 1; vong <= soVong; vong++) {
    const phan = 24, moi = (await n.chay(Array.from({ length: phan }, (_, i) => ["choi", w, Math.ceil(soVan / phan), vong < 4 ? luotTim / 2 : luotTim, 7919 * vong + 104729 * i]))).flat();
    tongVan += phan * Math.ceil(soVan / phan); kho.push(moi); if (kho.length > 6) kho.shift();
    const tap = kho.flat(), toc = vong < soVong * 0.6 ? 2e-3 : vong < soVong * 0.85 ? 7e-4 : 2e-4, buoc = Math.min(700, Math.ceil((moi.length * 2.5) / 64)); let sai = 0;
    for (let b = 0; b < buoc; b++) sai += hoc(Array.from({ length: 64 }, () => mauHoc(tap[Math.floor(rnd() * tap.length)], Math.floor(rnd() * 8))), toc) / buoc;
    const kq = (await n.chay(Array.from({ length: 6 }, (_, i) => ["dau", w, { muc: "hoc", luotTim: 60 }, { muc: "vua" }, 10, 31 * vong + 15485863 * i]))).reduce((a, b) => a.map((x, i) => x + b[i]));
    const dong = { vong, the: moi.length, sai: +sai.toFixed(4), gapVua: +(((kq[0] + kq[1] / 2) / 60) * 100).toFixed(1), giay: Math.round((Date.now() - t0) / 1000) };
    nhatKy.push(dong); console.log(JSON.stringify(dong));
    fs.writeFileSync(path.join(__dirname, "../trong-so.js"), `/* Sinh bởi tools/hoc.js, đừng sửa tay. */\nvar TRONG_SO = ${JSON.stringify(M.goi(w))};\nif (typeof module !== "undefined") module.exports = TRONG_SO;\n`);
    fs.writeFileSync(path.join(__dirname, "nhat-ky-hoc.json"), JSON.stringify({ soVan: tongVan, soTrongSo: w.length, vong: nhatKy }, null, 1) + "\n");
  }
  n.dong();
})();
