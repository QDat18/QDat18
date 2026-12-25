/* Đo sức các mức và ghi so-do.js: node do-bot.js [số ván mỗi cặp]
   Mỗi thế mở đầu đánh hai ván đổi bên. Chạy trên chưa tới nửa số nhân để thời gian nghĩ của bot không bị chia sẻ. */
const fs = require("fs"), path = require("path"), os = require("os"), { nhom } = require("./hoc.js"), M = require("../mang.js"), B = require("../bot.js");
(async () => {
  const soVan = +process.argv[2] || 60, w = M.mo(require("../trong-so.js")), nk = require("./nhat-ky-hoc.json"), n = nhom(Math.max(1, Math.floor(os.cpus().length / 2.4)));
  const AI = { hoc: { muc: "hoc", han: B.HAN }, hoc0: { muc: "hoc", han: B.HAN, luat: false }, kho: { muc: "kho", han: B.HAN }, vua: { muc: "vua" } };
  const CAP = [["hoc", "hoc0"], ["hoc", "kho"], ["hoc0", "kho"], ["hoc", "vua"], ["kho", "vua"]], PHAN = 2, viec = [];
  CAP.forEach(([a, b], i) => { for (let k = 0; k < soVan / PHAN; k++) viec.push(["dau", w, AI[a], AI[b], PHAN, 900001 + 7919 * k + i]); });
  const kq = await n.chay(viec); n.dong();
  const dau = CAP.map(([a, b], i) => ({ a, b, kq: kq.slice((i * soVan) / PHAN, ((i + 1) * soVan) / PHAN).reduce((x, y) => x.map((v, j) => v + y[j])) }));
  for (const d of dau) console.log(d.a, d.b, d.kq.join(" "));
  const so = { ngay: new Date().toISOString().slice(0, 10), may: os.cpus()[0].model.replace(/\s+/g, " ").trim(), hanMs: B.HAN, hoc: { soTrongSo: nk.soTrongSo, soVan: nk.soVan, gapVua: nk.vong.map((v) => v.gapVua) }, dau };
  fs.writeFileSync(path.join(__dirname, "../so-do.js"), `/* Sinh bởi tools/do-bot.js, đừng sửa tay. */\nvar SO_DO = ${JSON.stringify(so, null, 1)};\n`);
})();
