/* Tranh của game: hai bạn nhỏ, sân làng, bàn chơi, sỏi. Vẽ theo lối tranh Đông Hồ: nét mực đậm, màu phẳng.
   Mỗi hàm trả về một chuỗi SVG, dùng chung cho trang game và hình README. Màu lấy từ biến CSS trong MAU. */
(function (goc) {
  "use strict";
  const MAU = {
    ngay: { giay: "#efc94c", vet: "#d9ac2f", vet2: "#f8e08a", dat: "#96281b", dat2: "#7d1d13", muc: "#1d1512", diep: "#fbf3df", la: "#2f6b34", la2: "#5c8f3a", son: "#b3261e", da: "#f7c9ad", ma: "#e9826f", nau: "#7a4a22", rom: "#e2a63a", mai: "#a8702b", mai2: "#c58e42", ruom: "#f8e08a" },
    dem: { giay: "#1f3a4d", vet: "#193142", vet2: "#294a60", dat: "#5a2018", dat2: "#471710", muc: "#0d0b0b", diep: "#f3ead3", la: "#2c5c3c", la2: "#4c7a45", son: "#c0392b", da: "#eebc9f", ma: "#db7562", nau: "#5f3b1f", rom: "#b98632", mai: "#7d5524", mai2: "#97692f", ruom: "#e3c567" },
  };
  const bien = (m) => Object.entries(m).map(([k, v]) => `--${k}:${v}`).join(";");
  const V = (k) => `var(--${k})`;
  const net = (w = 3.5) => `stroke="${V("muc")}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const p = (d, mau, w, them = "") => `<path d="${d}" fill="${mau ? V(mau) : "none"}" ${w === 0 ? "" : net(w)} ${them}/>`;
  const e = (x, y, rx, ry, mau, w, them = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${mau ? V(mau) : "none"}" ${w === 0 ? "" : net(w)} ${them}/>`;
  const doi = (f) => f(-1) + f(1); // vẽ đối xứng hai bên

  /* ---- Mặt: bốn nét mặt chồng lên nhau, CSS chỉ hiện một ---- */
  function mat() {
    const may = (trong, ngoai) => doi((k) => p(`M${k * 38} ${-220 + ngoai} Q${k * 27} ${-230 + (trong + ngoai) / 2} ${k * 15} ${-223 + trong}`, null, 3.6));
    const mo = `<g class="nhay">${doi((k) => e(k * 26, -198, 13.5, 11.5, "diep", 0) + `<g class="trong">${e(k * 25, -198, 8.2, 9.4, "muc", 0)}<circle cx="${k * 25 + 3}" cy="-202" r="2.8" fill="${V("diep")}"/></g>` + p(`M${k * 41} -198 Q${k * 27} -217 ${k * 12} -198`, null, 4))}</g>`;
    const cuoiMat = doi((k) => p(`M${k * 39} -195 Q${k * 26} -213 ${k * 13} -195`, null, 4.4));
    return doi((k) => `<circle cx="${k * 43}" cy="-178" r="12" fill="${V("ma")}" opacity=".6"/>`) + p("M-4 -184 Q0 -180 5 -184", null, 2.6)
      + `<g class="n thuong">${may(0, 0)}${mo}${p("M-12 -171 Q0 -160 12 -171", null, 3.6)}</g>`
      + `<g class="n nghi">${may(-3, -5)}${mo}${e(4, -168, 5, 4.5, "son", 2.6)}</g>`
      + `<g class="n vui">${may(-4, -2)}${cuoiMat}${p("M-20 -175 Q0 -168 20 -175 Q16 -150 0 -150 Q-16 -150 -20 -175Z", "son", 3)}${p("M-14 -172 Q0 -167 14 -172 L12 -166 Q0 -162 -12 -166Z", "diep", 0)}</g>`
      + `<g class="n buon">${may(-7, 3)}${mo}${p("M-10 -162 Q0 -171 10 -162", null, 3.6)}</g>`;
  }
  const dauTron = p("M-61 -212 C-64 -274 64 -274 61 -212 C70 -168 40 -143 0 -142 C-40 -143 -70 -168 -61 -212Z", "da", 4);
  const TO = 'class="dau" transform="translate(0 28) scale(1.16)"'; // trẻ con: đầu to so với thân
  const tai = doi((k) => e(k * 61, -200, 10, 15, "da", 3.5) + p(`M${k * 62} -207 q${k * 5} 6 ${k * -1} 12`, null, 2));

  /* Cậu bé để chỏm trái đào: một chỏm trước trán, hai chỏm bên tai */
  const tocTrai = p("M-24 -256 C-26 -236 -10 -226 0 -227 C10 -226 26 -236 24 -256 C12 -264 -12 -264 -24 -256Z", "muc", 2)
    + p("M-14 -230 l-3 6 M-5 -227 l-1 7 M5 -227 l1 7 M14 -230 l3 6", null, 2.4)
    + doi((k) => p(`M${k * 58} -232 C${k * 40} -240 ${k * 38} -222 ${k * 44} -214 C${k * 50} -206 ${k * 60} -206 ${k * 61} -212Z`, "muc", 2));
  /* Cô bé tóc hai búi buộc nơ đỏ */
  const bui = doi((k) => e(k * 46, -268, 22, 20, "muc", 2) + p(`M${k * 33} -276 q${k * 12} -8 ${k * 26} 0`, null, 2, `style="stroke:${V("vet")}" opacity=".5"`) + p(`M${k * 40} -250 l${k * -14} -6 l${k * 2} 13 l${k * 12} -5 l${k * 13} 8 l${k * 2} -14Z`, "son", 2.4));
  const tocGai = bui + p("M-63 -200 C-74 -280 74 -280 63 -200 C60 -222 50 -232 40 -236 C20 -226 -20 -226 -40 -236 C-50 -232 -60 -222 -63 -200Z", "muc", 2);

  function than(ao, vien) {
    return p("M-64 -14 C-74 -84 -58 -134 -26 -148 L26 -148 C58 -134 74 -84 64 -14Z", ao, 4)
      + p("M-20 -152 L0 -118 L20 -152 L30 -146 L6 -104 L6 -14 L-6 -14 L-6 -104 L-30 -146Z", vien, 3)
      + p("M-20 -152 L0 -118 L20 -152Z", "da", 3)
      + `<path d="M0 -98 V-20" stroke="${V("diep")}" stroke-width="2.4" stroke-dasharray="5 5" fill="none"/>`
      + doi((k) => p(`M${k * 44} -24 q${k * -4} -22 ${k * -14} -34`, null, 2.4));
  }
  const chan = doi((k) => p(`M${k * 8} -30 C${k * 70} -54 ${k * 138} -30 ${k * 128} -2 C${k * 120} 20 ${k * 40} 18 ${k * -14} 8Z`, "diep", 4) + p(`M${k * 112} -8 q${k * -40} 12 ${k * -84} 4`, null, 2.2))
    + doi((k) => p(`M${k * 6} 0 C${k * 26} -10 ${k * 52} -4 ${k * 50} 8 C${k * 46} 18 ${k * 14} 17 ${k * 4} 11Z`, "da", 3.2) + p(`M${k * 14} 6 v6 M${k * 21} 8 v6 M${k * 28} 9 v5`, null, 2));

  /* Cậu bé ngồi xếp bằng, nhìn thẳng. Gốc tọa độ ở chỗ ngồi. */
  const beTrai = () => `${chan}${than("son", "muc")}<g ${TO}>${tai}${dauTron}${tocTrai}${mat()}</g>`;
  /* Cô bé nhìn thẳng (dùng ở bảng kết quả) */
  const beGai = () => `${chan}${than("la", "muc")}<g ${TO}>${p("M-60 -205 C-66 -160 -40 -140 0 -140 C40 -140 66 -160 60 -205Z", "muc", 2)}${tai}${dauTron}${tocGai}${mat()}</g>`;
  /* Cô bé nhìn từ sau lưng: thân và đầu tách riêng để cánh tay chen vào giữa */
  const lungGai = () => p("M-84 40 C-92 -70 -66 -132 -28 -148 L28 -148 C66 -132 92 -70 84 40Z", "la", 4)
    + p("M-22 -150 Q0 -138 22 -150", null, 5) + p("M0 -140 V40", null, 2.2) + doi((k) => p(`M${k * 50} 30 q${k * -2} -40 ${k * -14} -62 M${k * 58} -92 q${k * -10} 10 ${k * -24} 14`, null, 2.4));
  const dauSau = () => `<g ${TO}>${p("M-17 -168 L-19 -144 Q0 -134 19 -144 L17 -168Z", "da", 3)}${tai}${bui}${p("M-62 -206 C-70 -282 70 -282 62 -206 C64 -174 40 -152 0 -151 C-40 -152 -64 -174 -62 -206Z", "muc", 3)}`
    + `<path d="M0 -262 V-153 M-50 -206 Q-44 -176 -22 -160 M50 -206 Q44 -176 22 -160 M-42 -238 Q-24 -252 -8 -254 M42 -238 Q24 -252 8 -254" stroke="${V("da")}" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/></g>`;

  /* Cánh tay hai khúc từ vai (sx,sy) tới bàn tay (hx,hy); gap: khuỷu gập về bên nào */
  function tay(sx, sy, hx, hy, co, gap, ao) {
    const dai = 92 * co, dx = hx - sx, dy = hy - sy, d = Math.max(1, Math.hypot(dx, dy)), nua = d / 2;
    const cao = Math.sqrt(Math.max(0, dai * dai - nua * nua)) * gap;
    const kx = sx + dx / 2 - (dy / d) * cao, ky = sy + dy / 2 + (dx / d) * cao;
    const mx = kx + (hx - kx) * 0.3, my = ky + (hy - ky) * 0.3, f = (x) => x.toFixed(1);
    const ong = (d1, w, m) => `<path d="${d1}" fill="none" stroke="${V("muc")}" stroke-width="${f((w + 8) * co)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d1}" fill="none" stroke="${V(m)}" stroke-width="${f(w * co)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const goc = (Math.atan2(hy - ky, hx - kx) * 180) / Math.PI;
    return ong(`M${f(kx)} ${f(ky)}L${f(hx)} ${f(hy)}`, 20, "da") + ong(`M${f(sx)} ${f(sy)}L${f(kx)} ${f(ky)}L${f(mx)} ${f(my)}`, 32, ao)
      + `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(goc)}) scale(${co})">${p("M-10 -13 C4 -20 22 -16 25 -6 C28 4 20 16 4 15 C-6 15 -14 12 -14 0Z", "da", 3.6)}${p("M10 -15 q10 2 12 9 M8 14 q10 0 15 -7 M0 -14 q-2 -12 10 -11", null, 2.4)}</g>`;
  }

  /* ---- Cảnh làng ---- */
  const nhaTranh = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${p("M-105 0 V-70 H105 V0Z", "diep", 4)}${p("M-28 0 V-56 H28 V0Z", "nau", 3.5)}${p("M0 0 V-56", null, 2.4)}${doi((s) => p(`M${s * 45} -22 v-30 h${s * 34} v30Z`, "nau", 3) + p(`M${s * 56} -22 v-30 M${s * 67} -22 v-30`, null, 2.4))}`
    + p("M-140 -58 C-110 -92 -92 -132 -78 -150 Q0 -160 78 -150 C92 -132 110 -92 140 -58 Q120 -50 108 -60 Q92 -48 76 -60 Q58 -48 42 -60 Q22 -48 6 -60 Q-12 -48 -30 -60 Q-48 -48 -64 -60 Q-82 -48 -98 -60 Q-120 -50 -140 -58Z", "mai", 4)
    + `<path d="M-60 -146 L-84 -70 M-36 -152 L-52 -70 M-12 -154 L-18 -70 M12 -154 L18 -70 M36 -152 L52 -70 M60 -146 L84 -70 M-74 -130 L-108 -72 M74 -130 L108 -72" stroke="${V("mai2")}" stroke-width="4" fill="none" stroke-linecap="round"/>${p("M-82 -150 Q0 -168 82 -150 Q0 -146 -82 -150Z", "nau", 3)}</g>`;
  const cayRom = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${p("M0 -150 V-176", null, 6)}${p("M-66 0 C-84 -60 -50 -140 0 -156 C50 -140 84 -60 66 0 Q0 12 -66 0Z", "rom", 4)}<path d="M-44 -14 Q-54 -66 -22 -118 M-18 -8 Q-22 -70 -6 -136 M12 -8 Q18 -70 6 -136 M40 -14 Q52 -66 22 -118" stroke="${V("mai")}" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>`;
  function tre(x, y, k, lat = 1) {
    const than1 = (dx, cao, cong) => { let r = `<path d="M${dx} 0 Q${dx + cong * 0.2} ${-cao * 0.6} ${dx + cong} ${-cao}" stroke="${V("muc")}" stroke-width="13" fill="none"/><path d="M${dx} 0 Q${dx + cong * 0.2} ${-cao * 0.6} ${dx + cong} ${-cao}" stroke="${V("la2")}" stroke-width="7" fill="none"/>`; for (let i = 1; i < 6; i++) { const t = i / 6, u = 1 - t, X = u * u * dx + 2 * u * t * (dx + cong * 0.2) + t * t * (dx + cong), Y = 2 * u * t * -cao * 0.6 + t * t * -cao; r += p(`M${X - 7} ${Y} h14`, null, 3); } return r; };
    const la = (X, Y, g) => `<g transform="translate(${X} ${Y}) rotate(${g})">${[-34, 0, 34].map((a) => `<g transform="rotate(${a})">${p("M0 0 Q9 22 0 52 Q-9 22 0 0Z", "la", 2.6)}</g>`).join("")}</g>`;
    return `<g transform="translate(${x} ${y}) scale(${k * lat} ${k})">${than1(0, 250, 20)}${than1(26, 290, 66)}${than1(-24, 210, -26)}${la(20, -250, -20)}${la(40, -200, -70)}${la(92, -290, -40)}${la(66, -236, -80)}${la(-50, -210, 40)}${la(-32, -150, 75)}${la(8, -150, 60)}</g>`;
  }
  const chuoi = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${p("M-13 0 Q-8 -70 -9 -130 H9 Q8 -70 13 0Z", "la2", 3.6)}${[[-78, -150, -1], [78, -150, 1], [-52, -196, -1], [52, -196, 1]].map(([a, b, s]) => p(`M0 -128 Q${a * 0.5} ${b - 46} ${a * 1.35} ${b + 52} Q${a * 0.62} ${b + 34} 0 -128Z`, "la", 3.4) + p(`M0 -128 Q${a * 0.55} ${b - 14} ${a * 1.2} ${b + 40}`, null, 2)).join("")}${p("M0 -128 Q-16 -200 4 -236 Q20 -196 0 -128Z", "la2", 3.4)}</g>`;
  const ga = (x, y, k, m = "son") => `<g transform="translate(${x} ${y}) scale(${k})"><g class="mo">${p("M-18 -34 C-58 -40 -74 -72 -58 -94 C-54 -74 -40 -72 -34 -70 C-50 -90 -40 -106 -26 -108 C-34 -88 -12 -74 2 -62Z", "la", 3)}${p("M-6 0 v-16 M-14 0 h14 M12 0 v-16 M4 0 h14", null, 3.2)}${p("M-34 -40 C-34 -64 6 -60 18 -84 C22 -96 44 -96 44 -78 C44 -40 26 -14 -2 -14 C-22 -14 -34 -24 -34 -40Z", m, 3.6)}${p("M-18 -42 Q0 -24 18 -42 Q8 -54 -18 -42Z", "rom", 3)}${p("M26 -92 q0 -12 7 -8 q4 -10 9 -1 q8 -4 5 9Z", "son", 2.4)}${p("M44 -82 l13 5 l-13 4Z", "rom", 2.4)}<circle cx="35" cy="-81" r="3" fill="${V("diep")}" stroke="${V("muc")}" stroke-width="2"/></g></g>`;
  const gaCon = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="mo">${p("M-3 0 v-7 M4 0 v-7", null, 2.4)}${p("M-15 -15 q4 3 6 2 C-6 -24 2 -28 9 -28 C18 -28 20 -18 15 -14 C12 -4 -8 -4 -15 -15Z", "ruom", 2.8)}${p("M18 -22 l6 2 l-6 3Z", "son", 1.6)}<circle cx="12" cy="-21" r="1.8" fill="${V("muc")}"/></g></g>`;
  const dieu = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="dieu">${p("M0 8 Q30 60 10 110 Q-6 150 24 190", null, 1.8)}${p("M-62 -4 Q0 -46 62 -4 Q30 4 0 22 Q-30 4 -62 -4Z", "son", 3.4)}${p("M-26 -4 Q0 -22 26 -4 Q12 0 0 9 Q-12 0 -26 -4Z", "diep", 2.6)}${p("M0 22 q-10 14 -4 30 M0 22 q12 14 8 30", null, 3)}</g></g>`;

  /* ---- Bố cục: rộng cho máy tính, hẹp cho điện thoại ---- */
  const BO_CUC = {
    rong: { W: 1200, H: 780, dat: 262, trai: [600, 286, 0.94], gai: [600, 890, 0.94], ban: { x: 106, y: 306, q: 134, w: 144, h: 122 }, r: 17, gio: [[1040, 690, 100], [905, 226, 92]], bong: [702, 34, 300] },
    hep: { W: 390, H: 610, dat: 206, trai: [195, 220, 0.62], gai: [195, 640, 0.62], ban: { x: 8, y: 236, q: 52, w: 54, h: 84 }, r: 8.6, gio: [[328, 548, 50], [330, 196, 46]], bong: [252, 30, 134] },
  };
  /* Khung từng ô: {x, y, w, h, cx, cy} */
  function khungO(b) {
    const { x, y, q, w, h } = b.ban;
    return Array.from({ length: 12 }, (_, i) => {
      const k = i % 6 === 0 ? { x: i ? x + q + 5 * w : x, y, w: q, h: 2 * h } : { x: x + q + (i < 6 ? i - 1 : 11 - i) * w, y: i < 6 ? y + h : y, w, h };
      return { ...k, cx: k.x + k.w / 2, cy: k.y + k.h / 2 };
    });
  }
  /* Chỗ nằm của viên thứ k trong ô có n viên */
  function choSoi(k, i, n, r, o) {
    const quan = i % 6 === 0, buoc = Math.min(r * 1.55, (Math.min(o.w, quan ? o.h / 2 : o.h) / 2 - r * 0.9) / Math.sqrt(Math.max(n, 1)));
    const g = k * 2.39996 + i * 1.3, d = buoc * Math.sqrt(k + 0.25), l = ((k * 37 + i * 17) % 7) / 7 - 0.5;
    return [o.cx + d * Math.cos(g) + l * r * 0.4 + (quan ? (i ? -1 : 1) * o.w * 0.06 : 0), o.cy + d * Math.sin(g) * 0.92 + (quan ? o.h * 0.17 : -r * 0.35)];
  }
  const choQuan = (i, o) => [o.cx + (i ? -1 : 1) * o.w * 0.04, o.cy - o.h * 0.17];
  function choGio(k, ben, b) {
    const [x, y, r] = b.gio[ben], buoc = Math.min(b.r * 1.15, (r * 0.72) / Math.sqrt(k + 1)), d = buoc * Math.sqrt(k), g = k * 2.39996;
    return [x + d * Math.cos(g), y - r * 0.12 + d * Math.sin(g) * 0.5];
  }
  const HON = ["#f7eedb", "#cfc6b4", "#e9c98f", "#a9a7a0", "#d98c6a", "#8d949b"];
  /* Một viên sỏi quanh gốc tọa độ */
  function vien(ma, r) {
    const f = (x) => x.toFixed(1), l = ((ma * 7919) % 11) / 11;
    if (ma < 2) return `<g transform="scale(${f(r / 10)})"><path d="M-20 3 C-22 -14 -6 -19 6 -17 C20 -15 25 -3 20 8 C15 18 -4 18 -13 14 C-18 11 -20 8 -20 3Z" fill="${V("la")}" ${net(3)}/><path d="M-12 -5 Q-2 -14 11 -9 M-9 5 Q3 -3 14 2" stroke="${V("diep")}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
    return `<g transform="rotate(${(ma * 53) % 360}) scale(${f(r)} ${f(r * (0.78 + l * 0.14))})"><path d="M-1 .1 C-1 -.7 -.4 -1 .15 -.95 C.8 -.9 1.05 -.35 1 .2 C.95 .8 .35 1 -.15 .97 C-.75 .93 -1 .6 -1 .1Z" fill="${HON[ma % HON.length]}" stroke="${V("muc")}" stroke-width="${f(2.6 / r)}"/><path d="M-.5 -.25 Q-.25 -.65 .2 -.62" stroke="#fff" stroke-width=".16" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
  }
  const gioTre = ([x, y, r]) => `<g transform="translate(${x} ${y}) scale(${(r / 100).toFixed(3)})">${p("M-100 -8 C-96 40 -52 56 0 56 C52 56 96 40 100 -8Z", "rom", 4)}<path d="M-88 14 Q0 44 88 14 M-72 34 Q0 58 72 34 M-60 2 L-46 46 M-20 10 L-16 55 M20 10 L16 55 M60 2 L46 46" stroke="${V("nau")}" stroke-width="3.4" fill="none"/>${e(0, -10, 100, 30, "mai2", 4)}${e(0, -10, 86, 22, "nau", 2.4)}</g>`;

  function banChoi(b) {
    const { x, y, q, w, h } = b.ban, W = 2 * q + 5 * w, r = h, x1 = x + q, x2 = x + q + 5 * w, l = b.W > 500 ? 5 : 3;
    const k = (d) => `<path d="${d}" fill="none" stroke="${V("diep")}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
    let s = k(`M${x1} ${y} H${x2} C${x2 + q * 0.75} ${y} ${x + W} ${y + r * 0.45} ${x + W} ${y + h} S${x2 + q * 0.75} ${y + 2 * h} ${x2} ${y + 2 * h} H${x1} C${x1 - q * 0.75} ${y + 2 * h} ${x} ${y + 1.55 * h} ${x} ${y + h} S${x1 - q * 0.75} ${y} ${x1} ${y}Z`) + k(`M${x1} ${y + h + 1} L${x2} ${y + h - 1}`);
    for (let i = 0; i <= 5; i++) s += k(`M${x1 + i * w + (i % 2)} ${y} L${x1 + i * w - (i % 3)} ${y + 2 * h}`);
    return s;
  }
  function nen(b, dem) {
    const { W, H, dat } = b, rong = W > 500, f = (v) => v.toFixed(0);
    let s = `<rect width="${W}" height="${H}" fill="${V("giay")}"/>`;
    // vết chổi quét điệp
    let h = 5; const rnd = () => (h = (h * 48271) % 2147483647) / 2147483647;
    for (let i = 0; i < (rong ? 90 : 44); i++) { const y = rnd() * dat, x = rnd() * W * 0.9 - 40, l = (0.15 + rnd() * 0.5) * W; s += `<path d="M${f(x)} ${f(y)} q${f(l / 2)} ${f(rnd() * 6 - 3)} ${f(l)} 0" stroke="${V(rnd() < 0.5 ? "vet" : "vet2")}" stroke-width="${(0.8 + rnd() * 1.6).toFixed(1)}" opacity=".6" fill="none"/>`; }
    if (dem) s += `<circle cx="${rong ? 430 : 70}" cy="${rong ? 74 : 44}" r="${rong ? 44 : 24}" fill="${V("vet2")}" opacity=".0"/><circle cx="${rong ? 430 : 78}" cy="${rong ? 74 : 40}" r="${rong ? 42 : 22}" fill="#f6e3a1" ${net(3)}/>`;
    s += rong
      ? dieu(500, 62, 0.62) + tre(60, dat + 14, 0.98) + nhaTranh(262, dat + 6, 1.04) + chuoi(436, dat + 10, 0.72) + cayRom(1090, dat + 10, 1.06) + tre(1176, dat + 16, 0.9, -1)
      : tre(14, dat + 6, 0.52) + nhaTranh(86, dat + 4, 0.5) + cayRom(372, dat + 4, 0.46);
    s += `<path d="M0 ${dat} ${Array.from({ length: Math.ceil(W / 60) }, (_, i) => `q15 ${i % 2 ? 7 : -5} 30 0 t30 0`).join(" ")} V${H} H0Z" fill="${V("dat")}" ${net(rong ? 4 : 2.6)}/>`;
    for (let i = 0; i < (rong ? 120 : 50); i++) { const x = rnd() * W, y = dat + 16 + rnd() * (H - dat - 20), l = 10 + rnd() * (rong ? 60 : 26); s += `<path d="M${f(x)} ${f(y)} h${f(l)}" stroke="${V("dat2")}" stroke-width="${(1.5 + rnd() * 2).toFixed(1)}" stroke-linecap="round" opacity=".7"/>`; }
    s += rong ? ga(196, 700, 0.95, "son") + gaCon(282, 712, 1.1) + gaCon(326, 690, 1) + gaCon(118, 734, 1.05) : ga(48, 556, 0.56, "son") + gaCon(94, 566, 0.72) + gaCon(26, 584, 0.7);
    return s;
  }

  const api = { MAU, bien, beTrai, beGai, lungGai, dauSau, tay, nen, banChoi, gioTre, vien, BO_CUC, khungO, choSoi, choQuan, choGio };
  if (typeof module !== "undefined") module.exports = api;
  else goc.Ve = api;
})(this);
