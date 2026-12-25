import { Canh, B, nay, bat, cham } from "../chung/canh.js";
import { dungTi } from "../chung/ti.js";
import { dungLang } from "../chung/lang.js";
import { $, toi, go, nhac, boc, mauTrang, ngonNgu, nho } from "../chung/trang.js";
import { LOI } from "./loi.js";
const { The, N, SO_O } = Luat, V = (x, y, z) => new B.Vector3(x, y, z);
const oTai = (c) => V((c % N) - 5, 0, Math.floor(c / N) - 5);

let t, the = new The(), nguoi = 1, van = 0, ban = false, hetVan = false, p = 50, trangThai = "", cua = null, tren = false, ngam = -1, tro = 60;
const mucNao = nho("muc", "caro-muc", () => vanMoi()), truocNao = nho("truoc", "caro-truoc");
const cho = (ms) => { const m = van; return new Promise((ok) => setTimeout(() => m === van && ok(), ms)); };

/* ---- Thợ nghĩ ---- */
const tho = new Worker("tho.js"), doi = new Map(); let soId = 0;
tho.onmessage = ({ data }) => { doi.get(data.id)?.(data); doi.delete(data.id); };
tho.onerror = () => noiTrangThai(() => t.loi);
const hoi = (muc) => new Promise((ok) => { doi.set(++soId, ok); tho.postMessage({ id: soId, su: the.su, muc }); });

/* ---- Cảnh ---- */
let c = null, ti, quan = [], bongMa, dau, vongCuoi;
function dungCanh() {
  c = new Canh($("san"), {
    bong: 12, dich: [0, 0, 0],
    nhin: (ti) => { const doc = ti < 1; if (tren) return { cho: [0, doc ? 13 + 9.5 / ti : 25.5, 0.02 + (doc ? 2 : 3)], dich: [0, 0, 0.2], fov: 30, lac: 0 }; return doc ? { cho: [0, 8 + 10.6 / ti, 10.5 + 9.2 / ti], dich: [0, 0.4, -2.6], fov: 34 } : { cho: [0, 14.6, 18.6], dich: [0, 0.4, -2.9], fov: 35 }; }
  });
  c.matHinh = matHinh; c.doiMau(toi.matches);
  dungLang(c, { z: -14, san: -2.2, sau: 6, ha: 9 });
  /* Chõng gỗ và tờ giấy kẻ ô */
  const chong = c.khoi(new B.RoundedBoxGeometry(13.6, 0.7, 13.6, 4, 0.2), "go"); chong.position.y = -0.5; c.canh.add(chong);
  for (const x of [-5.9, 5.9]) for (const z of [-5.9, 5.9]) { const m = c.khoi(new B.CylinderGeometry(0.4, 0.34, 1.7, 14), "nau"); m.position.set(x, -1.6, z); c.canh.add(m); }
  const giay = c.khoi(new B.RoundedBoxGeometry(11.7, 0.14, 11.7, 2, 0.05), "diep"); giay.position.y = -0.08; c.canh.add(giay);
  const vach = []; for (let i = 0; i <= N; i++) for (const d of [0, 1]) { const g = new B.PlaneGeometry(d ? 0.055 : 11, d ? 11 : 0.055); g.rotateX(-Math.PI / 2); g.translate(d ? i - 5.5 : 0, 0, d ? 0 : i - 5.5); vach.push(g); }
  const ke = c.khoi(B.mergeGeometries(vach), "vach", { vien: false, bong: false }); ke.position.y = 0.004; c.canh.add(ke);
  ti = dungTi(c); ti.nhom.position.set(0, -1.8, -9); ti.nhom.scale.setScalar(1.15); c.canh.add(ti.nhom);
  const ghe = c.khoi(new B.CylinderGeometry(3.1, 3.3, 0.7, 32), "rom"); ghe.position.set(0, -1.85, -9.2); c.canh.add(ghe);
  bongMa = [null, moQuan(1, true), moQuan(2, true)]; for (const q of [1, 2]) { bongMa[q].visible = false; c.canh.add(bongMa[q]); }
  dau = new B.Group(); c.canh.add(dau);
  vongCuoi = c.khoi(new B.RingGeometry(0.41, 0.48, 32), "nau", { vien: false, bong: false }); vongCuoi.rotation.x = -Math.PI / 2; vongCuoi.position.y = 0.01; vongCuoi.visible = false; c.canh.add(vongCuoi);
  batCham();
}
const hinhX = new B.CapsuleGeometry(0.115, 0.68, 6, 12), hinhO = new B.TorusGeometry(0.28, 0.115, 12, 30);
function moQuan(q, ma = false) {
  const g = new B.Group(), o = ma ? { vien: false, bong: false } : {}; let vl = q === 1 ? "son" : "la";
  if (ma) { vl = c.mau(vl).clone(); vl.transparent = true; vl.opacity = 0.5; }
  if (q === 1) for (const k of [-1, 1]) { const m = c.khoi(hinhX, vl, o); m.rotation.set(Math.PI / 2, 0, k * Math.PI / 4); m.position.y = 0.13 + (k > 0 ? 0.05 : 0); g.add(m); }
  else { const m = c.khoi(hinhO, vl, o); m.rotation.x = Math.PI / 2; m.position.y = 0.13; g.add(m); }
  return g;
}
/* Quân bay vòng cung từ tay người đánh xuống ô */
function thaQuan(o, q) {
  if (!c) return Promise.resolve();
  const m = moQuan(q), den = oTai(o), tu = q === nguoi ? V(den.x * 0.4 + 1.5, 3.2, 8) : V(1.6, 2.4, -6.4); quan.push({ m, o, q }); c.canh.add(m);
  const xoay = (Math.random() - 0.5) * 0.16; let keu = false;
  return c.chay(460, (x) => { const y = Math.min(1, x / 0.72), z = x > 0.72 ? (x - 0.72) / 0.28 : 0; m.position.lerpVectors(tu, den, y); m.position.y = tu.y * (1 - y * y) + Math.sin(y * Math.PI) * 1.6 + Math.sin(z * Math.PI) * 0.16; m.rotation.set((1 - y) * 5, xoay, (1 - y) * 2); if (y >= 1 && !keu) { keu = true; go(q === 1 ? 620 : 420, 0.09, 0.2); } }, (x) => x)
    .then(() => { vongCuoi.position.set(den.x, 0.012, den.z); vongCuoi.visible = true; c.day(); });
}
function donQuan() {
  if (!c) return; vongCuoi.visible = false; dau.clear();
  quan.splice(0).forEach(({ m }, i) => { const a = m.position.clone(), v = V((Math.random() - 0.5) * 7, 0, 9 + Math.random() * 4); c.chay(420, (x) => { m.position.copy(a).addScaledVector(v, x); m.position.y = Math.sin(x * Math.PI) * 2.4 - x * x * 4; m.rotation.x = x * 6; }, (x) => x * x, i * 6).then(() => c.canh.remove(m)); });
}
/* Những ô Tí đã cân nhắc: chấm vàng, càng to càng được nghĩ nhiều */
async function hienNghi(ds) {
  if (!c || c.itDong.matches || !ds.length) return;
  const m = ds.filter((x) => x.p > 0.02).map((x) => { const k = c.khoi(new B.CylinderGeometry(1, 1, 0.05, 28), "rom", { bong: false }); k.position.copy(oTai(x.o)).setY(0.04); k.userData.r = 0.13 + 0.27 * Math.sqrt(x.p); k.scale.set(0.01, 1, 0.01); dau.add(k); return k; });
  await c.chay(260, (x) => m.forEach((k) => k.scale.set(k.userData.r * x + 0.001, 1, k.userData.r * x + 0.001)), bat); await cho(480); dau.clear();
}
async function hienThang(ds) {
  if (!c) return; const a = oTai(ds[0]), b = oTai(ds.at(-1)), dai = a.distanceTo(b) + 0.7;
  const day = c.khoi(new B.CapsuleGeometry(0.07, 1, 6, 10), "rom"); day.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); dau.add(day);
  const huong = b.clone().sub(a).normalize(), dau0 = a.clone().addScaledVector(huong, -0.35);
  c.chay(520, (x) => { day.scale.y = Math.max(0.01, (dai * x) / 1.14); day.position.copy(dau0).addScaledVector(huong, (dai * x) / 2).setY(0.38); });
  ds.forEach((o, i) => { const m = quan.find((q) => q.o === o)?.m; if (m) c.chay(520, (x) => { m.position.y = Math.sin(x * Math.PI) * 1.1; }, (x) => x, i * 90); });
}

/* ---- Lời và trạng thái ---- */
function noiTrangThai(f) { cua = f; $("trangThai").textContent = trangThai = f(); }
let henNoi = 0;
function noi(loai, lau = 2200) {
  const b = $("bong"); clearTimeout(henNoi); if (!c || !loai) { b.textContent = ""; return; }
  const [x, y] = c.chieu(V(1.9, 5.6, -8.6)); b.style.left = Math.min(62, x) + "%"; b.style.top = Math.max($("san").clientWidth < 641 ? 26 : 13, y) + "%"; b.textContent = boc(t.noi[loai]); if (lau) henNoi = setTimeout(() => (b.textContent = ""), lau);
}
function datDoan(v) { p = Math.round(50 + 50 * Math.max(-1, Math.min(1, v))); $("thuoc").firstElementChild.style.width = p + "%"; $("doanChu").textContent = t.doan(p); $("thuoc").setAttribute("aria-label", t.doan(p)); }

/* ---- Bàn phẳng cho bàn phím, trình đọc màn hình và máy không có WebGL ---- */
const nutO = Array.from({ length: SO_O }, (_, o) => { const e = document.createElement("button"); e.type = "button"; e.addEventListener("click", () => danh(o)); e.addEventListener("focus", () => { tro = o; ngamO(o); }); e.addEventListener("blur", () => ngamO(-1)); $("luoi").append(e); return e; });
$("luoi").addEventListener("keydown", (e) => {
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault();
  const x = (tro % N) + d[0], y = Math.floor(tro / N) + d[1]; if (x < 0 || y < 0 || x >= N || y >= N) return; tro = y * N + x; veLuoi(); nutO[tro].focus({ preventScroll: true });
});
function veLuoi() { const cuoi = the.su.at(-1); nutO.forEach((e, o) => { const q = the.o[o]; e.textContent = q ? "XO"[q - 1] : ""; e.dataset.q = q; e.classList.toggle("vua", o === cuoi); e.tabIndex = o === tro ? 0 : -1; e.setAttribute("aria-label", t.o(Math.floor(o / N) + 1, (o % N) + 1, q, o === cuoi)); e.setAttribute("aria-disabled", !duoc(o)); }); $("lui").disabled = ban || the.su.length < (nguoi === 1 ? 2 : 3); }

/* ---- Chạm trên bàn 3D: giữ để ngắm, thả để đánh ---- */
const duoc = (o) => !ban && !hetVan && o >= 0 && !the.o[o];
function ngamO(o) { if (!c) return; if (!duoc(o)) o = -1; if (o === ngam) return; ngam = o; const m = bongMa[nguoi]; bongMa[1].visible = bongMa[2].visible = false; if (o >= 0) { m.visible = true; m.position.copy(oTai(o)).setY(0.1); } c.vai.style.cursor = o >= 0 ? "pointer" : ""; c.day(); }
function batCham() {
  const tia = new B.Raycaster(), d = new B.Vector2(), p = new B.Vector3(); let giu = false;
  const tim = (e) => { const r = c.vai.getBoundingClientRect(); d.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); tia.setFromCamera(d, c.may); const { origin: a, direction: h } = tia.ray; if (h.y >= 0) return -1; p.copy(a).addScaledVector(h, -a.y / h.y); const x = Math.round(p.x) + 5, y = Math.round(p.z) + 5; return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x; };
  const v = c.vai; v.style.touchAction = "none";
  v.addEventListener("pointerdown", (e) => { if (e.button) return; const o = tim(e); giu = o >= 0; if (giu && e.pointerType !== "mouse") v.setPointerCapture(e.pointerId); ngamO(o); });
  v.addEventListener("pointermove", (e) => { if (giu || e.pointerType === "mouse") ngamO(tim(e)); });
  v.addEventListener("pointerup", (e) => { const o = tim(e); if (giu && duoc(o)) danh(o); giu = false; if (e.pointerType !== "mouse") ngamO(-1); });
  v.addEventListener("pointercancel", () => { giu = false; ngamO(-1); }); v.addEventListener("pointerleave", () => { if (!giu) ngamO(-1); });
}

/* ---- Ván cờ ---- */
async function dat(o) {
  const q = the.luot; the.dat(o); const xong = thaQuan(o, q); veLuoi(); ngam = -2; ngamO(-1); await xong;
}
async function ketVan() {
  hetVan = true; ban = false; const w = the.thang; veLuoi();
  if (w) hienThang(the.dayThang());
  const cu = w === nguoi ? "thang" : w ? "thua" : "hoa"; noiTrangThai(() => t[cu]); datDoan(w === nguoi ? 1 : w ? -1 : 0);
  if (ti) { ti.nhinToi(null); if (w && w !== nguoi) { ti.matMat("vui"); ti.dang("vui"); noi("thang", 0); } else if (w) { ti.matMat("buon"); ti.dang("buon"); noi("thua", 0); } else { ti.matMat("ngac"); noi("hoa", 0); } }
  nhac(w === nguoi ? [523, 659, 784, 1047] : w ? [440, 392, 330] : [440, 440]);
  await cho(1100); $("kqTo").textContent = t[cu]; $("kqNho").textContent = t.kq(the.soQuan); $("kq").hidden = false; $("kq").dataset.cu = cu; if (document.activeElement?.closest("#luoi")) $("vanLai").focus({ preventScroll: true });
}
async function danh(o) {
  if (!duoc(o)) return; const m = van; ban = true; await dat(o); if (m !== van) return;
  if (the.het) return ketVan(); luotTi();
}
async function luotTi() {
  const m = van; ban = true; veLuoi(); noiTrangThai(() => t.nghi);
  if (ti) { ti.matMat("nghi"); ti.dang("nghi"); if (the.su.length) ti.nhinToi(oTai(the.su.at(-1))); if (Math.random() < 0.3) noi("nghi", 900); }
  const muc = mucNao(), nguy = [...the.ungVien()].some((e) => the.thangTai(e, nguoi)), [kq] = await Promise.all([hoi(muc), cho(520)]); if (m !== van) return;
  if (muc === "hoc") { await hienNghi(kq.nghi); if (m !== van) return; }
  if (ti) { ti.matMat("thuong"); ti.nhinToi(oTai(kq.o)); ti.dang("dua", 170); }
  await dat(kq.o); if (m !== van) return; ti?.dang("nghiNgoi");
  if (the.het) return ketVan();
  const doa = [...the.ungVien()].some((e) => the.thangTai(e, 3 - nguoi)); if (doa) noi("doa", 1800); else if (nguy) noi("chan", 1800);
  ban = false; veLuoi(); noiTrangThai(() => t.luotBan(nguoi)); const r = await hoi(null); if (m === van && !ban) datDoan(r.v);
}
function vanMoi() {
  van++; doi.clear(); donQuan(); the = new The(); nguoi = +truocNao(); hetVan = false; ban = false; tro = 60; $("kq").hidden = true; datDoan(0); noi(null);
  if (ti) { ti.matMat("thuong"); ti.nhinToi(null); ti.dang("nghiNgoi"); noi(nguoi === 1 ? "chao" : "chaoTi", 2600); }
  veLuoi(); if (nguoi === 1) noiTrangThai(() => t.luotBan(1)); else luotTi();
}
function diLai() { // bỏ nước vừa rồi của Tí và của bạn
  if (ban || the.su.length < (nguoi === 1 ? 2 : 3)) return;
  van++; doi.clear(); $("kq").hidden = true; hetVan = false; dau?.clear(); noi(null);
  do { const o = the.su.at(-1); the.lui(); const i = quan.findIndex((q) => q.o === o); if (i >= 0) { const { m } = quan.splice(i, 1)[0]; c.chay(200, (x) => m.scale.setScalar(1 - x * 0.98)).then(() => c.canh.remove(m)); } } while (the.luot !== nguoi);
  if (vongCuoi) { const o = the.su.at(-1); vongCuoi.visible = o !== undefined; if (o !== undefined) vongCuoi.position.copy(oTai(o)).setY(0.012); }
  if (ti) { ti.matMat("thuong"); ti.dang("nghiNgoi"); } go(500, 0.08, 0.1, "triangle", 1.6);
  veLuoi(); noiTrangThai(() => t.luotBan(nguoi)); const m = van; hoi(null).then((r) => m === van && !ban && datDoan(r.v));
}
function matHinh() { document.body.classList.add("phang"); c = ti = null; quan = []; dau = vongCuoi = null; $("san").querySelector("canvas")?.remove(); $("bong").textContent = ""; }

/* ---- Bài viết dưới bàn ---- */
function bang() { return `<table><thead><tr>${t.cot.map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${SO_DO.dau.map((d) => `<tr><td>${t.ten2[d.a]} ${t.gap} ${t.ten2[d.b]}</td><td>${d.kq[0] + d.kq[1] + d.kq[2]}</td>${d.kq.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`; }
function bieuDo() {
  const ds = SO_DO.hoc.gapVua, X = (i) => 36 + (i * 350) / Math.max(1, ds.length - 1), Y = (v) => 172 - v * 1.56;
  return `<p class="nho">${t.truc}</p><svg class="bieuDo" viewBox="0 0 400 200" role="img" aria-label="${t.truc}: ${ds[0]}% → ${ds.at(-1)}%">${[0, 50, 100].map((v) => `<line x1="36" x2="386" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" stroke-opacity=".25"/><text x="30" y="${Y(v) + 4}" text-anchor="end" fill="currentColor">${v}%</text>`).join("")}<path d="M${ds.map((v, i) => `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join("L")}" fill="none" stroke="var(--son)" stroke-width="3" stroke-linejoin="round"/>${[0, ds.length - 1].map((i) => `<text x="${X(i)}" y="192" text-anchor="${i ? "end" : "start"}" fill="currentColor">${i + 1}</text>`).join("")}</svg>`;
}

/* ---- Khởi động ---- */
mauTrang(); try { dungCanh(); } catch (e) { console.warn("Không dựng được cảnh 3D, dùng bàn phẳng.", e); matHinh(); }
toi.addEventListener("change", () => { mauTrang(); c?.doiMau(toi.matches); });
const apNgonNgu = ngonNgu(LOI, (x) => { t = x; $("luoi").setAttribute("aria-label", t.banCo); $("luat").innerHTML = t.luat; $("ve").innerHTML = t.ve(bang(), bieuDo(), SO_DO); if (cua) $("trangThai").textContent = cua(); datDoan(p / 50 - 1); veLuoi(); if (!$("kq").hidden) { $("kqTo").textContent = t[$("kq").dataset.cu]; $("kqNho").textContent = t.kq(the.soQuan); } });
for (const id of ["vanMoi", "vanLai"]) $(id).addEventListener("click", vanMoi);
$("lui").addEventListener("click", diLai);
$("nhin").addEventListener("click", () => { tren = !tren; $("nhin").setAttribute("aria-pressed", tren); $("nhin").classList.toggle("chinh", tren); c?.luot(); });
apNgonNgu(); vanMoi();
window.thuCaRo = { get the() { return the; }, get ban() { return ban; }, get canh() { return c; }, oTai, danh };
