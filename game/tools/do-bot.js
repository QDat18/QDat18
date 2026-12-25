/* Cho các mức bot đấu nhau và đấu với bot đi ngẫu nhiên.
   Mỗi thế mở đầu (2 nước ngẫu nhiên từ bàn gốc) đánh hai ván đổi bên, nên lợi thế đi trước không làm lệch kết quả.
   Chạy: node game/tools/do-bot.js [số ván mỗi cặp có mức khó]   → game/so-do.js */
const os = require("node:os"), fs = require("node:fs"), path = require("node:path");
const { Worker, isMainThread, parentPort } = require("node:worker_threads");
const L = require("../luat.js"), B = require("../bot.js");

const HAN = B.HAN;
const taoNgau = (hat) => () => (hat = (hat * 48271) % 2147483647) / 2147483647;

function dau(a, b, soVan, hat) {
  const rnd = taoNgau(hat), kq = { a, b, soVan: 0, thangA: 0, hoa: 0, thangB: 0, hieuA: 0, diTruocThang: 0, diSauThang: 0, soLuot: 0, dung100: 0 };
  const nghi = { [a]: [], [b]: [] }, sau = { [a]: [], [b]: [] };
  while (kq.soVan < soVan) {
    let mo = L.moDau();
    for (let k = 0; k < 2; k++) { const ds = L.nuocDi(mo); mo = L.di(mo, ds[Math.floor(rnd() * ds.length)]); }
    for (const benA of [0, 1]) {
      let s = mo, n = 2;
      while (!s.het) {
        const ai = s.luot === benA ? a : b, t = performance.now();
        let nuoc;
        if (ai === "ngaunhien") { const ds = L.nuocDi(s); nuoc = ds[Math.floor(rnd() * ds.length)]; }
        else { const r = B.chon(s, ai, { han: HAN, ngauNhien: rnd }); nuoc = r.nuoc; sau[ai].push(r.sau); }
        nghi[ai].push(performance.now() - t);
        s = L.di(s, nuoc); n++;
      }
      const hieu = s.diem[benA] - s.diem[1 - benA], h0 = s.diem[0] - s.diem[1];
      kq.soVan++; kq.hieuA += hieu; kq.soLuot += n;
      if (hieu > 0) kq.thangA++; else if (hieu < 0) kq.thangB++; else kq.hoa++;
      if (h0 > 0) kq.diTruocThang++; else if (h0 < 0) kq.diSauThang++;
      if (s.luotThu >= L.LUOT_TOI_DA && !(L.trong(s, 0) && L.trong(s, 6))) kq.dung100++;
    }
  }
  return { kq, nghi, sau };
}

/* Gộp các phần của một cặp đấu */
function gop(phan) {
  const kq = { ...phan[0].kq }, nghi = {}, sau = {};
  for (const [i, p] of phan.entries()) {
    if (i) for (const k of Object.keys(kq)) if (typeof kq[k] === "number") kq[k] += p.kq[k];
    for (const [dich, nguon] of [[nghi, p.nghi], [sau, p.sau]]) for (const k in nguon) dich[k] = (dich[k] || []).concat(nguon[k]);
  }
  kq.hieuA = +(kq.hieuA / kq.soVan).toFixed(1);
  kq.soLuot = +(kq.soLuot / kq.soVan).toFixed(1);
  const tom = (x) => { x.sort((p, q) => p - q); const o = (p) => +x[Math.floor(p * (x.length - 1))].toFixed(2); return x.length ? { giua: o(0.5), p95: o(0.95), max: o(1) } : null; };
  kq.nghiMs = Object.fromEntries(Object.entries(nghi).map(([k, v]) => [k, tom(v)]));
  kq.sau = Object.fromEntries(Object.entries(sau).map(([k, v]) => [k, tom(v)]));
  return kq;
}

function docHoc() {
  const { soVan, soTrongSo, vong } = JSON.parse(fs.readFileSync(path.join(__dirname, "nhat-ky-hoc.json"), "utf8"));
  return { soVan, soTrongSo, vong: vong.map((v) => v.gapVua) };
}

if (!isMainThread) parentPort.on("message", (viec) => parentPort.postMessage(dau(...viec)));
else {
  const nKho = Number(process.argv[2]) || 60, PHAN = 10; // nKho: số ván mỗi cặp có mức khó (chậm); các cặp khác gấp 20 lần
  // Chừa nửa số luồng của máy, để bot nghĩ đủ nhanh như khi chạy một mình
  const soLuong = Math.max(1, Math.floor(os.cpus().length / 2));
  const cap = [["hoc", "kho"], ["hoc", "vua"], ["hoc", "ngaunhien"], ["kho", "vua"], ["kho", "de"], ["kho", "ngaunhien"], ["vua", "ngaunhien"], ["de", "ngaunhien"], ["vua", "de"], ["vua", "vua"]];
  const hang = [], phan = cap.map(() => []);
  cap.forEach(([a, b], c) => { const n = b === "kho" ? nKho * 4 : a === "kho" || a === "hoc" ? nKho : nKho * 20; for (let k = 0; k * PHAN < n; k++) hang.push([c, [a, b, PHAN, 20261225 + 7919 * k]]); });
  const tho = () => new Promise((ok, loi) => {
    const w = new Worker(__filename);
    let c;
    const tiep = () => { const v = hang.shift(); if (!v) { w.terminate(); return ok(); } c = v[0]; w.postMessage(v[1]); };
    w.on("message", (r) => { phan[c].push(r); tiep(); }).on("error", loi);
    tiep();
  });
  Promise.all(Array.from({ length: soLuong }, tho)).then(() => {
    const kq = phan.map(gop);
    const ra = { ngay: new Date().toISOString().slice(0, 10), may: os.cpus()[0].model.trim(), node: process.version, hanMs: HAN, soLuong, hoc: docHoc(), cap: kq };
    fs.writeFileSync(path.join(__dirname, "../so-do.js"), "/* Sinh bởi tools/do-bot.js, đừng sửa tay. */\nvar SO_DO = " + JSON.stringify(ra, null, 1) + ";\n");
    for (const k of kq) console.log(JSON.stringify(k));
  });
}
