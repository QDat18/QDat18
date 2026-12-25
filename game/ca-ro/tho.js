/* Tí nghĩ ở đây, tách khỏi phần vẽ nên hình không bị giật */
importScripts("luat.js", "mang.js", "trong-so.js", "bot.js");
const mang = Mang.dung(Mang.mo(TRONG_SO));
onmessage = ({ data: { id, su, muc } }) => {
  const the = new Luat.The(); for (const c of su) the.dat(c);
  if (muc) postMessage({ id, ...Bot.chon(the, muc, { mang }) });
  else { const { g } = Bot.cay(the, mang, { luotTim: 80 }); let v = g.v, n = 0; if (g.tong) { v = 0; g.w.forEach((w) => (v += w)); v /= g.tong; } postMessage({ id, v }); } // v nhìn từ bên sắp đi
};
