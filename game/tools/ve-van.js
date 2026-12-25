/* Vẽ một ván thật giữa hai bot thành hình SVG động cho README, cùng tranh với trang game (game/ve.js).
   node game/tools/ve-van.js         vẽ lại từ ván đã ghi trong van-mau.json
   node game/tools/ve-van.js --moi   cho hai bot đấu ván mới, ghi lại rồi vẽ */
const fs = require("node:fs"), path = require("node:path");
const L = require("../luat.js"), B = require("../bot.js"), S = require("../soi.js"), V = require("../ve.js");
const TEP = path.join(__dirname, "van-mau.json"), ASSETS = path.join(__dirname, "../../assets");
const b = V.BO_CUC.rong, o = V.khungO(b), f = (x) => +x.toFixed(1);

/* Phía trước là mạng tự học, phía sau là mức khó. Lấy ván đầu tiên dài 12 đến 18 lượt, cho hình không quá dài. */
function ghiVan() {
  for (let k = 1; ; k++) {
    let s = L.moDau(k % 2);
    const luotDau = s.luot, nuoc = [];
    while (!s.het) { const n = B.chon(s, s.luot ? "kho" : "hoc").nuoc; nuoc.push(n); s = L.di(s, n); }
    if (nuoc.length >= 12 && nuoc.length <= 18) {
      fs.writeFileSync(TEP, JSON.stringify({ ngay: new Date().toISOString().slice(0, 10), duoi: "hoc", tren: "kho", vanThu: k, luotDau, nuoc, diem: s.diem }) + "\n");
      return;
    }
  }
}

/* ---- Dựng dòng thời gian: mỗi vật một danh sách [giờ, ...giá trị], giữa hai mốc thì nội suy ---- */
function dongThoiGian(ghi) {
  let s = L.moDau(ghi.luotDau), gio = 1.4;
  const the = L.moDau(ghi.luotDau), soi = S.tao(s), vien = new Map();
  const goc = (ben) => (ben ? b.trai : b.gai);
  const nghi = (ben) => { const [x, y, k] = goc(ben); return ben ? [x + 94 * k, y - 16 * k] : [x + 86 * k, y - 60 * k]; };
  const tay = [[[0, ...nghi(0)]], [[0, ...nghi(1)]]], diem = [[[0, 0]], [[0, 0]]], vui = [[], []];
  const them = (ds, t0, t1, ...v) => { const c = ds.at(-1); if (t0 > c[0]) ds.push([t0, ...c.slice(1)]); ds.push([t1, ...v]); };
  const soiToi = (ma, t0, t1, x, y) => { if (!vien.has(ma)) vien.set(ma, [[0, x, y]]); else { const c = vien.get(ma).at(-1); if (Math.hypot(c[1] - x, c[2] - y) > 0.5) them(vien.get(ma), Math.max(t0, c[0]), Math.max(t1, c[0] + 0.02), x, y); } };
  const xep = (i, t0, t1) => soi.o[i].forEach((ma, k) => soiToi(ma, t0, t1, ...V.choSoi(k, i, soi.o[i].length, b.r, o[i])));
  const xepGio = (ben, t0, t1) => soi.gio[ben].forEach((ma, k) => soiToi(ma, t0, t1, ...V.choGio(k, ben, b)));
  const camTheo = (t0, t1, x, y) => soi.tay.forEach((ma, k) => { const d = b.r * 0.75 * Math.sqrt(k); soiToi(ma, t0, t1, x + d * Math.cos(k * 2.4), y + d * Math.sin(k * 2.4) * 0.8); });
  const dua = (ben, ms, x, y) => { them(tay[ben], gio, gio + ms, x, y); camTheo(gio, gio + ms, x, y); gio += ms; };
  for (let i = 0; i < 12; i++) xep(i, 0, 0);
  for (const i of [0, 6]) soiToi(i / 6, 0, 0, ...V.choQuan(i, o[i]));

  for (const n of ghi.nuoc) {
    const viec = [], ben = s.luot;
    s = L.di(s, n, viec);
    for (const v of viec) {
      const k = o[v.o];
      if (v.viec === "boc") { dua(ben, 0.3, k.cx, k.cy); S.lam(soi, v); camTheo(gio, gio + 0.1, k.cx, k.cy); gio += 0.12; }
      else if (v.viec === "rai") { dua(ben, 0.15, k.cx, k.cy); S.lam(soi, v); xep(v.o, gio, gio + 0.1); }
      else if (v.viec === "an") {
        const t = o[(v.o + 12 - n.chieu) % 12];
        dua(ben, 0.26, t.cx, t.cy); dua(ben, 0.24, k.cx, k.cy);
        const nhat = S.lam(soi, v), [gx, gy] = b.gio[ben], t0 = gio;
        dua(ben, 0.42, gx, gy - 28);
        nhat.forEach((ma) => { const c = vien.get(ma).at(-1); soiToi(ma, t0, gio, c[1] + gx - k.cx, c[2] + gy - 28 - k.cy); });
        xepGio(ben, gio, gio + 0.2);
        vui[ben].push([t0, gio + 1]);
      } else if (v.viec === "railai") { gio += 0.3; S.lam(soi, v); for (let i = v.ben ? 7 : 1, e = i + 5; i < e; i++) xep(i, gio, gio + 0.45); gio += 0.5; }
      else if (v.viec === "thu") { them(tay[ben], gio, gio + 0.3, ...nghi(ben)); gio += 0.5; S.lam(soi, v); xepGio(0, gio, gio + 0.6); xepGio(1, gio, gio + 0.6); gio += 0.7; }
      L.phat(the, v);
      for (const q of [0, 1]) if (diem[q].at(-1)[1] !== the.diem[q]) diem[q].push([gio, the.diem[q]]);
    }
    if (!s.het) { them(tay[ben], gio, gio + 0.35, ...nghi(ben)); gio += 0.55; }
  }
  if (the.diem[0] !== ghi.diem[0] || the.diem[1] !== ghi.diem[1] || !s.het) throw new Error("Ván ghi không khớp luật");
  return { vien, tay, diem, vui, dai: f(gio + 3.5) };
}

function ve(ten, d, ghi) {
  const css = [], pt = (g) => +((100 * g) / d.dai).toFixed(2) + "%";
  /* Tạo một keyframes từ các mốc; trả về tên lớp */
  const dong = (moc, viet, nhay = false) => {
    const n = "k" + css.length, cuoi = moc.at(-1), kf = [];
    let cu = null;
    for (const m of [...moc, [d.dai - 0.01, ...cuoi.slice(1)]]) { const p = pt(m[0]); if (p !== cu) kf.push(`${p}{${viet(m)}}`); else kf[kf.length - 1] = `${p}{${viet(m)}}`; cu = p; }
    css.push(`@keyframes ${n}{${kf.join("")}100%{${viet(moc[0])}}}.${n}{animation-name:${n}${nhay ? ";animation-timing-function:step-end" : ""}}`);
    return n;
  };
  const hien = (khoang) => dong([[0, 0], ...khoang.flatMap(([x, y]) => [[x, 1], [y, 0]])], ([, v]) => `opacity:${v}`, true);
  /* Các khoảng chồng nhau thì gộp lại */
  const gop = (ds) => ds.sort((x, y) => x[0] - y[0]).reduce((r, k) => { if (r.length && k[0] <= r.at(-1)[1]) r.at(-1)[1] = Math.max(r.at(-1)[1], k[1]); else r.push([...k]); return r; }, []);

  const nguoi = [0, 1].map((ben) => {
    const [gx, gy, k] = ben ? b.trai : b.gai, r = d.tay[ben][0], vai = ben ? [48 * k, -118 * k] : [52 * k, -112 * k], ao = ben ? "son" : "la";
    const lech = ([, x, y]) => [(x - r[1]) * 0.66, ben ? 0 : Math.max(-34 * k, Math.min(0, (y - r[2]) * 0.12))];
    const canh = (m) => { const [dx, dy] = lech(m), X = m[1] - gx - dx - vai[0], Y = m[2] - gy - dy - vai[1]; return [Math.hypot(X, Y), (Math.atan2(Y, X) * 180) / Math.PI]; };
    const kThan = dong(d.tay[ben], (m) => { const [x, y] = lech(m); return `transform:translate(${f(gx + x)}px,${f(gy + y)}px)`; });
    const kTay = dong(d.tay[ben], (m) => { const [l, a] = canh(m); return `transform:rotate(${f(a)}deg) scaleX(${(l / 100).toFixed(2)})`; });
    const kBan = dong(d.tay[ben], (m) => { const [l, a] = canh(m); return `transform:rotate(${f(a)}deg) translate(${f(l)}px,0)`; });
    const doan = (d1, w, m) => `<path d="${d1}" fill="none" stroke="var(--muc)" stroke-width="${f((w + 8) * k)}"/><path d="${d1}" fill="none" stroke="var(--${m})" stroke-width="${f(w * k)}"/>`;
    const ban = V.tay(-200, 0, 0, 0, k, 0, ao).replace(/^.*?(<g transform="translate)/, "$1");
    const canhTay = `<g transform="translate(${f(vai[0])} ${f(vai[1])})"><circle r="${f(20 * k)}" fill="var(--muc)"/><g class="${kTay}">${doan("M55 0H100", 20, "da")}${doan("M0 0H64", 32, ao)}<path d="M64 ${f(-19 * k)}V${f(19 * k)}" stroke="var(--muc)" stroke-width="2"/></g><circle r="${f(16 * k)}" fill="var(--${ao})"/><g class="${kBan}">${ban}</g></g>`;
    return { dat: (x) => `<g class="${kThan}">${x}</g>`, canhTay, co: (x) => `<g transform="scale(${k})">${x}</g>`, k };
  });
  const buon = gop(d.vui[0]), vui = gop(d.vui[1]);
  const kVui = hien(vui), kBuon = hien(buon), kThuong = dong([[0, 1], ...gop([...d.vui[0], ...d.vui[1]]).flatMap(([x, y]) => [[x, 0], [y, 1]])], ([, v]) => `opacity:${v}`, true);
  const beTrai = V.beTrai().replace('class="n thuong"', `class="${kThuong}"`).replace('class="n vui"', `opacity="0" class="${kVui}"`).replace('class="n buon"', `opacity="0" class="${kBuon}"`).replace(/<g class="n nghi">.*?(?=<g opacity)/, "");

  const ra = [V.nen(b, ten === "dark")];
  ra.push(nguoi[1].dat(nguoi[1].co(beTrai) + V.tay(-48 * nguoi[1].k, -118 * nguoi[1].k, -94 * nguoi[1].k, -16 * nguoi[1].k, nguoi[1].k, 1, "son")));
  ra.push(V.banChoi(b), V.gioTre(b.gio[0]), V.gioTre(b.gio[1]));
  for (const [ma, moc] of [...d.vien].sort((x, y) => y[0] - x[0])) ra.push(`<g class="${dong(moc, ([, x, y]) => `transform:translate(${f(x)}px,${f(y)}px)`)}">${V.vien(ma, ma < 2 ? b.r * 1.15 : b.r)}</g>`);
  [0, 1].forEach((ben) => {
    const [x, y, r] = b.gio[ben], h = r * 0.42;
    ra.push(`<rect x="${x - r * 0.4}" y="${f(y + r * 0.2)}" width="${r * 0.8}" height="${h}" rx="${h * 0.25}" fill="var(--diep)" stroke="var(--muc)" stroke-width="3.4"/>`);
    d.diem[ben].forEach(([g, v], k, ds) => {
      const moc = [[0, k ? 0 : 1]]; if (k) moc.push([g, 1]); if (ds[k + 1]) moc.push([ds[k + 1][0], 0]);
      ra.push(`<text x="${x}" y="${f(y + r * 0.2 + h * 0.76)}" text-anchor="middle" font-size="${f(h * 0.78)}" font-weight="700" fill="var(--muc)" opacity="${k ? 0 : 1}" class="${dong(moc, ([, q]) => `opacity:${q}`, true)}">${v}</text>`);
    });
  });
  ra.push(nguoi[1].dat(nguoi[1].canhTay), nguoi[0].dat(nguoi[0].canhTay + nguoi[0].co(V.lungGai() + V.dauSau())));
  ra.push(`<path d="M716 38H948Q966 38 966 56V94Q966 112 948 112H742L706 128L716 100Z" fill="var(--diep)" stroke="var(--muc)" stroke-width="3.6" stroke-linejoin="round"/><text x="841" y="85" text-anchor="middle" font-size="27" font-weight="700" fill="var(--muc)">Want to play?</text>`);
  ra.push(`<text x="24" y="764" font-size="17" fill="var(--diep)">Recorded game: my self-taught net (front) against the hard bot.</text>`);
  const nhan = `Ô ăn quan. Two village children replay a recorded game between bots. The self-taught net scores ${ghi.diem[0]}, the hard bot ${ghi.diem[1]}.`;
  const mau = V.bien(V.MAU[ten === "dark" ? "dem" : "ngay"]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b.W} ${b.H}" width="${b.W}" height="${b.H}" role="img" style="${mau}" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"><title>${nhan}</title><style>[class^=k]{animation:0s linear infinite;animation-duration:${d.dai}s}${css.join("")}${tinh()}</style>${ra.join("")}</svg>\n`;
}
/* Tắt hiệu ứng động: đứng yên ở khung đầu tiên của ván */
const tinh = () => "@media(prefers-reduced-motion:reduce){[class^=k]{animation-play-state:paused!important}}";

if (process.argv.includes("--moi") || !fs.existsSync(TEP)) ghiVan();
const ghi = JSON.parse(fs.readFileSync(TEP, "utf8")), d = dongThoiGian(ghi);
for (const ten of ["light", "dark"]) fs.writeFileSync(path.join(ASSETS, `game-${ten}.svg`), ve(ten, d, ghi));
console.log(`${ghi.nuoc.length} luot, ${ghi.duoi} ${ghi.diem[0]}, ${ghi.tren} ${ghi.diem[1]}, hinh dai ${d.dai} giay, ${Math.round(fs.statSync(path.join(ASSETS, "game-light.svg")).size / 1024)} KB`);
