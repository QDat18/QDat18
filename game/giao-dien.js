(function () {
  "use strict";
  const $ = (id) => document.getElementById(id), NS = "http://www.w3.org/2000/svg";
  const doc = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const ghi = (k, v) => { try { localStorage.setItem(k, v); } catch { /* trình duyệt chặn thì thôi */ } };
  const itDong = matchMedia("(prefers-reduced-motion: reduce)"), toi = matchMedia("(prefers-color-scheme: dark)"), hep = matchMedia("(max-width: 640px)");
  const boc = (ds) => ds[Math.floor(Math.random() * ds.length)];
  const mucNao = (ten) => document.querySelector(`input[name=${ten}]:checked`).value;

  let tieng = doc("oaq-tieng") || (navigator.language.startsWith("vi") ? "vi" : "en"), t = LOI[tieng];
  let s, soi, chon = 0, ban = true, van = 0, viet = () => "", xacSuat = 50, ketThuc = null;

  /* ---- Chuyển động: một vòng rAF cho mọi thứ. Bỏ ván thì xóa hết, lời hứa cũ không bao giờ xong nên mã cũ tự dừng. ---- */
  const dang = new Set();
  let chayRaf = false;
  const em = (x) => 1 - Math.pow(1 - x, 3);
  function chuyen(ms, f, kieu = em) {
    return new Promise((ok) => {
      if (itDong.matches) ms = 0;
      dang.add({ t0: performance.now(), ms, f, ok, kieu });
      if (!chayRaf) { chayRaf = true; requestAnimationFrame(khung); }
    });
  }
  function khung(gio) {
    for (const c of [...dang]) {
      const x = c.ms ? Math.min(1, Math.max(0, (gio - c.t0) / c.ms)) : 1;
      c.f(c.kieu(x));
      if (x >= 1) { dang.delete(c); c.ok(); }
    }
    veTay(0); veTay(1);
    if (dang.size) requestAnimationFrame(khung); else chayRaf = false;
  }
  const cho = (ms) => { const ma = van; return new Promise((ok) => setTimeout(() => { if (ma === van) ok(); }, ms)); };

  /* ---- Âm thanh: tiếng sỏi chạm đất, tạo tại chỗ ---- */
  let am = null, coTieng = doc("oaq-am") !== "0";
  function coc(to = 0.5, cao = 1) {
    if (!coTieng) return;
    try {
      am ||= new AudioContext();
      if (am.state === "suspended") am.resume();
      const g = am.currentTime, o = am.createOscillator(), a = am.createGain(), f = (1500 + Math.random() * 700) * cao;
      o.type = "triangle"; o.frequency.setValueAtTime(f, g); o.frequency.exponentialRampToValueAtTime(f * 0.4, g + 0.05);
      a.gain.setValueAtTime(0.16 * to, g); a.gain.exponentialRampToValueAtTime(0.0008, g + 0.07);
      o.connect(a).connect(am.destination); o.start(g); o.stop(g + 0.08);
    } catch { /* máy không có âm thanh */ }
  }

  /* ---- Dựng cảnh ---- */
  let b, o, lop, vien, tay, than;
  const nutO = [];
  for (let i = 1; i <= 5; i++) {
    const e = document.createElement("button");
    e.type = "button"; $("cacO").append(e); nutO[i] = e;
    e.addEventListener("click", () => { if (!vuaVuot) chonO(i); });
    for (const [su, k] of [["pointerenter", 1], ["pointerleave", 0]]) e.addEventListener(su, () => { lop.chon[i].classList.toggle("re", !!k && duocDi(i)); });
    vuot(e, i);
  }
  const g = (html = "", lopCss = "") => { const e = document.createElementNS(NS, "g"); e.innerHTML = html; if (lopCss) e.setAttribute("class", lopCss); $("tranh").append(e); return e; };
  function dungCanh() {
    b = Ve.BO_CUC[hep.matches ? "hep" : "rong"]; o = Ve.khungO(b);
    for (const [k, v] of Object.entries(Ve.MAU[toi.matches ? "dem" : "ngay"])) document.documentElement.style.setProperty("--" + k, v);
    const tr = $("tranh"); tr.replaceChildren(); tr.setAttribute("viewBox", `0 0 ${b.W} ${b.H}`);
    lop = {};
    g(Ve.nen(b, toi.matches));
    lop.trai = g(Ve.beTrai(), "thuong");
    g(Ve.banChoi(b));
    const oChon = g(o.map((k, i) => (i % 6 ? `<rect class="chon" x="${k.x + 5}" y="${k.y + 5}" width="${k.w - 10}" height="${k.h - 10}" rx="${b.r * 0.7}"/>` : "")).join(""));
    lop.chon = []; [...oChon.children].forEach((e, k) => (lop.chon[k < 5 ? k + 1 : k + 2] = e));
    const co = b.W > 500 ? 24 : 13;
    lop.so = [];
    const chuSo = g(o.map((k, i) => `<text x="${i % 6 ? k.x + k.w - co * 0.5 : k.cx + (i ? -1 : 1) * k.w * 0.05}" y="${k.y + k.h - (i % 6 ? co * 0.45 : k.h * 0.09)}" text-anchor="${i % 6 ? "end" : "middle"}" font-size="${co}" font-weight="700" fill="var(--diep)"/>`).join(""));
    lop.so = [...chuSo.children];
    lop.gio = [0, 1].map((k) => g(Ve.gioTre(b.gio[k])));
    lop.soi = g();
    lop.diem = [0, 1].map((k) => { const [x, y, r] = b.gio[k], h = r * 0.42; return g(`<rect x="${x - r * 0.72}" y="${y + r * 0.2}" width="${r * 1.44}" height="${h}" rx="${h * 0.25}" fill="var(--diep)" stroke="var(--muc)" stroke-width="${b.W > 500 ? 3.4 : 2}"/><text x="${x}" y="${y + r * 0.2 + h * 0.74}" text-anchor="middle" font-size="${h * 0.72}" font-weight="700" fill="var(--muc)"/>`); });
    lop.tay1 = g(); lop.tay0 = g(); lop.gai = g(Ve.lungGai()); lop.gaiDau = g(Ve.dauSau());
    vien = new Map();
    for (let i = 1; i <= 5; i++) { const k = o[i], pt = (v, d) => (100 * v) / d + "%"; Object.assign(nutO[i].style, { left: pt(k.x, b.W), top: pt(k.y, b.H), width: pt(k.w, b.W), height: pt(k.h, b.H) }); }
    Object.assign($("bong").style, { left: (100 * b.bong[0]) / b.W + "%", top: (100 * b.bong[1]) / b.H + "%", maxWidth: (100 * b.bong[2]) / b.W + "%" });
    tay = [nghi(0), nghi(1)]; than = [0, 0];
    veTay(0); veTay(1);
  }

  /* ---- Người và tay ---- */
  const goc = (ben) => (ben ? b.trai : b.gai);
  const nghi = (ben) => { const [x, y, k] = goc(ben); return ben ? { x: x + 94 * k, y: y - 16 * k } : { x: x + 86 * k, y: y - 60 * k }; };
  function veTay(ben) {
    if (!b) return;
    const [gx, gy, k] = goc(ben), h = tay[ben], r = nghi(ben);
    const dx = (h.x - r.x) * 0.66, dy = ben ? 0 : Math.max(-34 * k, Math.min(0, (h.y - r.y) * 0.12)), x = gx + dx, y = gy + dy;
    const dat = `translate(${x} ${y}) scale(${k})`;
    if (ben) {
      lop.trai.setAttribute("transform", dat);
      lop.tay1.innerHTML = Ve.tay(x - 48 * k, y - 118 * k, x - 94 * k, y - 16 * k, k, 1, "son") + Ve.tay(x + 48 * k, y - 118 * k, h.x, h.y, k, -1, "son");
      const m = Math.max(-1, Math.min(1, (h.x - x) / 160)), nhin = `translate(${m * 3}px, ${h.y > gy ? 3 : 1}px)`;
      lop.trai.querySelectorAll(".trong").forEach((e) => (e.style.transform = nhin));
    } else {
      lop.gai.setAttribute("transform", dat); lop.gaiDau.setAttribute("transform", dat);
      lop.tay0.innerHTML = Ve.tay(x + 52 * k, y - 112 * k, h.x, h.y, k, 1, "la");
    }
  }
  function toiCho(ben, x, y, ms, cong = 0) {
    const a = { ...tay[ben] };
    return chuyen(ms, (q) => { tay[ben].x = a.x + (x - a.x) * q; tay[ben].y = a.y + (y - a.y) * q - Math.sin(Math.PI * q) * cong; theoTay(ben); }, (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2));
  }
  function theoTay(ben) { soi.tay.forEach((ma, k) => { const d = b.r * 0.75 * Math.sqrt(k), q = k * 2.4; datSoi(ma, tay[ben].x + d * Math.cos(q), tay[ben].y + d * Math.sin(q) * 0.8 + b.r * 0.2, 1.06); }); }
  const veNghi = (ben) => { const n = nghi(ben); return toiCho(ben, n.x, n.y, 320); };
  function mat(ten) { lop.trai.setAttribute("class", ten); }

  /* ---- Sỏi ---- */
  function datSoi(ma, x, y, co = 1) {
    let v = vien.get(ma);
    if (!v) { v = { e: document.createElementNS(NS, "g") }; v.e.innerHTML = Ve.vien(ma, ma < 2 ? b.r * 1.15 : b.r); lop.soi.append(v.e); vien.set(ma, v); }
    v.x = x; v.y = y; v.co = co;
    v.e.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${co})`);
  }
  function baySoi(ma, x, y, ms, cong = 0, co = 1) {
    const v = vien.get(ma);
    if (!v) { datSoi(ma, x, y, co); return Promise.resolve(); }
    const a = { ...v };
    return chuyen(ms, (q) => datSoi(ma, a.x + (x - a.x) * q, a.y + (y - a.y) * q - Math.sin(Math.PI * q) * cong, a.co + (co - a.co) * q));
  }
  /* Xếp lại sỏi trong ô i; ms = 0 là đặt ngay */
  function xepO(i, ms = 0) {
    const ds = soi.o[i];
    ds.forEach((ma, k) => { const [x, y] = Ve.choSoi(k, i, ds.length, b.r, o[i]); ms ? baySoi(ma, x, y, ms) : datSoi(ma, x, y); });
    if (i % 6 === 0 && soi.quan[i / 6] !== null) datSoi(i / 6, ...Ve.choQuan(i, o[i]));
    veSo(i);
  }
  function veSo(i) { lop.so[i].textContent = s.o[i] || ""; if (i > 0 && i < 6) nutO[i].setAttribute("aria-label", t.oDan(0, i, s.o[i])); }
  const coGio = 0.82;
  function xepGio(ben, ms = 0) { return Promise.all(soi.gio[ben].map((ma, k) => { const [x, y] = Ve.choGio(k, ben, b); if (ma < 2) lop.soi.append(vien.get(ma)?.e || ""); return ms ? baySoi(ma, x, y, ms, 0, coGio) : datSoi(ma, x, y, coGio); })); }
  function veDiem() { [0, 1].forEach((k) => { lop.diem[k].lastChild.textContent = `${k ? t.ti : t.ban} ${s.diem[k]}`; }); }
  function veHet() { for (let i = 0; i < 12; i++) xepO(i); xepGio(0); xepGio(1); veDiem(); veLuot(); }

  const duocDi = (i) => !ban && !s.het && s.luot === 0 && s.o[i] > 0;
  function veLuot() {
    for (let i = 1; i <= 5; i++) {
      const d = duocDi(i);
      nutO[i].setAttribute("aria-disabled", String(!d)); nutO[i].setAttribute("aria-pressed", String(d && chon === i));
      lop.chon[i].classList.toggle("moi", d); lop.chon[i].classList.toggle("dang", d && chon === i);
      if (!d) lop.chon[i].classList.remove("re");
    }
    $("huong").hidden = !chon;
    if (chon) {
      const nua = 70, W = $("san").clientWidth; // giữ hai nút không tràn mép
      $("huong").style.left = Math.min(W - nua, Math.max(nua, (o[chon].cx / b.W) * W)) + "px";
      $("huong").style.top = (100 * (o[chon].y + o[chon].h + (b.W > 500 ? 44 : 30))) / b.H + "%";
    }
  }
  function noi(ham) { viet = ham; $("trangThai").textContent = ham(); }
  function tiNoi(x) { $("bong").textContent = x; }
  function veDoan() {
    $("doanChu").textContent = t.doan(xacSuat); $("thuoc").setAttribute("aria-label", t.doan(xacSuat));
    $("thuoc").firstElementChild.style.width = xacSuat + "%";
  }
  /* Mạng đoán phần trăm thắng của người chơi, nhìn trước 3 lượt cho vững */
  function doan() {
    if (s.het) { const h = s.diem[0] - s.diem[1]; xacSuat = h > 0 ? 100 : h < 0 ? 0 : 50; }
    else { const v = Math.max(-1, Math.min(1, Bot.tim(s, { sau: 3, mang: Bot.mang() }).giaTri)); xacSuat = Math.round(50 + 50 * (s.luot === 0 ? v : -v)); }
    veDoan();
  }

  /* ---- Diễn lại nhật ký một nước ---- */
  async function dien(viec, ben) {
    const dem = viec.filter((v) => v.viec === "rai").length, nhip = Math.max(95, Math.min(230, 6500 / dem));
    for (const v of viec) {
      const oV = o[v.o];
      if (v.viec === "boc") {
        await toiCho(ben, oV.cx, oV.cy - b.r * 0.4, 240, b.r);
        Luat.phat(s, v); Soi.lam(soi, v); veSo(v.o);
        for (const ma of soi.tay) lop.soi.append(vien.get(ma).e);
        const tu = soi.tay.map((ma) => ({ ...vien.get(ma) }));
        await chuyen(130, (q) => soi.tay.forEach((ma, k) => { const d = b.r * 0.75 * Math.sqrt(k); datSoi(ma, tu[k].x + (tay[ben].x + d * Math.cos(k * 2.4) - tu[k].x) * q, tu[k].y + (tay[ben].y + d * Math.sin(k * 2.4) * 0.8 - tu[k].y) * q, 1 + 0.06 * q); }));
      } else if (v.viec === "rai") {
        await toiCho(ben, oV.cx, oV.cy - b.r * 0.6 + (v.o % 6 ? 0 : oV.h * 0.12), nhip, b.r * 1.1);
        Luat.phat(s, v); Soi.lam(soi, v);
        xepO(v.o, 130); coc();
      } else if (v.viec === "an") {
        const truoc = o[(v.o + (v.chieu > 0 ? 11 : 1)) % 12];
        await toiCho(ben, truoc.cx, truoc.cy, 230, b.r); // đập tay xuống ô trống rồi mới ăn
        coc(1.2, 0.35);
        await toiCho(ben, truoc.cx, truoc.cy - b.r * 0.6, 70); await toiCho(ben, truoc.cx, truoc.cy, 70);
        await toiCho(ben, oV.cx, oV.cy, 220, b.r);
        const nhat = Soi.lam(soi, v);
        Luat.phat(s, v); veSo(v.o);
        for (const ma of nhat) lop.soi.append(vien.get(ma).e);
        if (ben) mat("vui");
        const [gx, gy] = b.gio[ben], tu = nhat.map((ma) => ({ ...vien.get(ma) })), x0 = tay[ben].x, y0 = tay[ben].y;
        await Promise.all([toiCho(ben, gx, gy - b.r * 1.6, 420, b.r * 2), chuyen(420, () => nhat.forEach((ma, k) => datSoi(ma, tu[k].x + tay[ben].x - x0, tu[k].y + tay[ben].y - y0)))]);
        for (let k = 0; k < Math.min(4, nhat.length); k++) setTimeout(coc, k * 45, 0.6, 0.8);
        await xepGio(ben, 200);
        veDiem();
      } else if (v.viec === "railai") {
        await veNghi(ben); await cho(itDong.matches ? 0 : 250);
        const x = Soi.lam(soi, v);
        Luat.phat(s, v);
        await Promise.all(x.map((ma, k) => { const i = (v.ben ? 7 : 1) + k, [px, py] = Ve.choSoi(0, i, 1, b.r, o[i]); return baySoi(ma, px, py, 420 + k * 60, b.r * 4); }));
        coc(); veHet();
      } else if (v.viec === "thu") {
        await veNghi(ben); await cho(itDong.matches ? 0 : 300);
        Soi.lam(soi, v); Luat.phat(s, v);
        await Promise.all([xepGio(0, 520), xepGio(1, 520)]);
        coc(); veHet();
      }
    }
    await veNghi(ben);
  }

  async function diNuoc(nuoc) {
    const ben = s.luot, viec = [], moi = Luat.di(s, nuoc, viec);
    for (const v of viec) v.chieu = nuoc.chieu;
    ban = true; chon = 0; veLuot();
    s = structuredClone(s);
    noi(() => (ben ? t.botDi : t.banDi));
    if (ben) tiNoi(""); else mat("thuong");
    await dien(viec, ben);
    s = moi; veHet(); doan();
    const an = viec.filter((v) => v.viec === "an"), duoc = an.reduce((x, v) => x + v.dan + 10 * v.quan, 0), coQuan = an.some((v) => v.quan);
    const vi = viec.find((v) => v.viec === "dung").vi, lai = viec.find((v) => v.viec === "railai");
    const ke = () => (duoc ? t.an(ben, duoc) : t.khong(ben, vi)) + (lai ? " " + t.railai(lai.ben) : "");
    if (s.het) return xongVan(viec.find((v) => v.viec === "thu"));
    const n = t.noi;
    if (ben) { mat(duoc ? "vui" : "buon"); tiNoi(boc(coQuan ? n.quan : duoc ? n.an(duoc) : n.hut)); ban = false; veLuot(); noi(() => ke() + " " + t.chonO); }
    else { mat(duoc ? "buon" : "vui"); tiNoi(boc(coQuan ? n.biQuan : duoc ? n.bi(duoc) : n.banHut)); noi(ke); botDi(1000); }
  }
  async function botDi(ms) {
    await cho(ms);
    mat("nghi"); tiNoi(boc(t.noi.nghi)); noi(() => t.botNghi);
    await cho(itDong.matches ? 300 : 750);
    diNuoc(Bot.chon(s, mucNao("muc")).nuoc);
  }
  function xongVan(thu) {
    const [a, c] = s.diem;
    ketThuc = [a, c, thu.vi, thu.dan];
    mat(a > c ? "buon" : "vui"); tiNoi(boc(a > c ? t.noi.thua : a < c ? t.noi.thang : t.noi.hoa));
    $("nguoiThang").innerHTML = `<g class="vui">${a >= c ? Ve.beGai() : Ve.beTrai()}</g>`;
    $("ketQua").hidden = false; veKetQua(); noi(() => t.kqTo(a, c));
    $("vanLai").focus({ preventScroll: true });
  }
  function veKetQua() { if (ketThuc) { $("kqTo").textContent = t.kqTo(ketThuc[0], ketThuc[1]); $("kqNho").textContent = t.kqNho(...ketThuc); } }

  /* ---- Người chơi ---- */
  function chonO(i) {
    if (!duocDi(i)) return;
    chon = chon === i ? 0 : i;
    veLuot(); coc(0.5, 0.7);
    if (chon) { toiCho(0, o[i].cx, o[i].cy + b.r * 0.9, 220, b.r); noi(() => t.chonHuong(s.o[i])); }
    else { veNghi(0); noi(() => t.chonO); }
  }
  function rai(chieu) { if (!ban && chon) { const c = chon; nutO[c].focus({ preventScroll: true }); diNuoc({ o: c, chieu }); } }
  /* Vuốt ngang trên một ô là rải luôn */
  let vuaVuot = false;
  function vuot(e, i) {
    let x0 = null;
    e.addEventListener("pointerdown", (v) => { x0 = v.clientX; vuaVuot = false; });
    e.addEventListener("pointerup", (v) => {
      if (x0 === null) return;
      const d = v.clientX - x0; x0 = null;
      if (Math.abs(d) > 26 && duocDi(i)) { vuaVuot = true; chon = i; rai(d > 0 ? 1 : -1); setTimeout(() => (vuaVuot = false), 60); }
    });
    e.addEventListener("pointerdown", (v) => e.setPointerCapture(v.pointerId));
    e.addEventListener("pointercancel", () => (x0 = null));
  }
  $("trai").addEventListener("click", () => rai(-1));
  $("phai").addEventListener("click", () => rai(1));
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.key.startsWith("Arrow") && e.target.matches("input"))) return; // mũi tên trên nút chọn mức vẫn để đổi mức
    if (e.key >= "1" && e.key <= "5") { const i = +e.key; if (chon !== i) chonO(i); nutO[i].focus({ preventScroll: true }); }
    else if (e.key === "Escape" && chon) chonO(chon);
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const chieu = e.key === "ArrowRight" ? 1 : -1;
      if (chon) { e.preventDefault(); rai(chieu); }
      else { const k = nutO.indexOf(document.activeElement); if (k > 0) { e.preventDefault(); nutO[Math.min(5, Math.max(1, k + chieu))].focus(); } }
    }
  });

  function vanMoi() {
    van++; dang.clear();
    s = Luat.moDau(+mucNao("truoc")); soi = Soi.tao(s);
    chon = 0; ketThuc = null; $("ketQua").hidden = true; ban = s.luot !== 0;
    dungCanh(); veHet(); doan(); mat("thuong");
    tiNoi(boc(ban ? t.noi.chaoTi : t.noi.chao));
    if (ban) { noi(() => t.botNghi); botDi(1100); } else noi(() => t.chonO);
  }
  $("vanMoi").addEventListener("click", vanMoi);
  $("vanLai").addEventListener("click", () => { vanMoi(); nutO[1].focus({ preventScroll: true }); });

  /* ---- Cài đặt, chữ, phần dưới trang ---- */
  for (const ten of ["muc", "truoc"]) {
    const cu = document.querySelector(`input[name=${ten}][value="${doc("oaq-" + ten)}"]`);
    if (cu) cu.checked = true;
    for (const x of document.getElementsByName(ten)) x.addEventListener("change", () => ghi("oaq-" + ten, x.value));
  }
  $("tieng").setAttribute("aria-pressed", coTieng);
  $("tieng").addEventListener("click", () => { coTieng = !coTieng; ghi("oaq-am", coTieng ? "1" : "0"); $("tieng").setAttribute("aria-pressed", coTieng); coc(); });

  function bang() {
    const dong = SO_DO.cap.filter((c) => c.a !== c.b).map((c) => `<tr><td>${t[c.a]} ${t.gap} ${t[c.b].toLowerCase()}</td><td>${c.soVan}</td><td>${c.thangA}</td><td>${c.hoa}</td><td>${c.thangB}</td></tr>`).join("");
    return `<table><thead><tr>${t.cot.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${dong}</tbody></table>`;
  }
  function bieuDo() {
    const ds = SO_DO.hoc.vong, X = (k) => 46 + (k * 340) / (ds.length - 1), Y = (v) => 160 - (v - 40) * 2.4, cuoi = ds.length - 1;
    const luoi = [50, 75, 100].map((v) => `<path d="M46 ${Y(v)}H386" stroke="currentColor" opacity=".25"/><text x="38" y="${Y(v) + 4}" text-anchor="end" fill="currentColor">${v}%</text>`).join("");
    return `<p class="nho">${t.truc[1]}</p><svg class="bieuDo" viewBox="0 0 400 200" role="img" aria-label="${t.truc[1]}: ${ds[0]}% → ${ds[cuoi]}%">${luoi}<path d="M${ds.map((v, k) => `${X(k).toFixed(1)} ${Y(v).toFixed(1)}`).join("L")}" fill="none" stroke="var(--son)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(cuoi)}" cy="${Y(ds[cuoi])}" r="5" fill="var(--son)"/><text x="${X(cuoi)}" y="${Y(ds[cuoi]) - 11}" text-anchor="end" font-weight="700" fill="currentColor">${ds[cuoi]}%</text><text x="46" y="178" fill="currentColor">1</text><text x="386" y="178" text-anchor="end" fill="currentColor">${ds.length}</text><text x="216" y="194" text-anchor="middle" fill="currentColor">${t.truc[0]}</text></svg>`;
  }
  function veChu() {
    t = LOI[tieng]; document.documentElement.lang = tieng;
    for (const e of document.querySelectorAll("[data-t]")) e.textContent = t[e.dataset.t];
    $("cacO").setAttribute("aria-label", t.banCo); $("trai").setAttribute("aria-label", t.raiTrai); $("phai").setAttribute("aria-label", t.raiPhai);
    $("ngonNgu").textContent = tieng === "vi" ? "EN" : "VI"; $("ngonNgu").title = t.ngonNguKia; $("ngonNgu").setAttribute("aria-label", t.ngonNguKia); $("ngonNgu").lang = tieng === "vi" ? "en" : "vi";
    $("luat").innerHTML = t.luat; $("ve").innerHTML = t.ve(bang(), bieuDo(), SO_DO, SO_DO.hoc);
  }
  $("ngonNgu").addEventListener("click", () => {
    tieng = tieng === "vi" ? "en" : "vi"; ghi("oaq-tieng", tieng);
    veChu(); for (let i = 0; i < 12; i++) veSo(i); veDiem(); veDoan(); veKetQua(); tiNoi(""); $("trangThai").textContent = viet();
  });
  /* Xoay máy hay đổi nền: dựng lại cảnh. Đang diễn nước thì giữ sỏi theo đúng trạng thái hiện tại. */
  for (const m of [hep, toi]) m.addEventListener("change", () => { const n = lop.trai.getAttribute("class"); dungCanh(); veHet(); mat(n); });

  veChu();
  vanMoi();
})();
