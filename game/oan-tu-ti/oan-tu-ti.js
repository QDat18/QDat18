import { Canh, B, vong, cham } from "../chung/canh.js";
import { dungTi } from "../chung/ti.js";
import { dungLang } from "../chung/lang.js";
import { dungBanTay } from "../chung/ban-tay.js";
import { $, toi, go, nhac, boc, doc, ghi, mauTrang, ngonNgu } from "../chung/trang.js";
import { LOI } from "./loi.js";
const { Doan, thang } = Oan, KHOA = "oan-nho", DICH = 10, V = (x, y, z) => new B.Vector3(x, y, z);

let t, bot = Doan.mo(doc(KHOA)), diem = [0, 0], van = 0, ban = false, het = false, cuoi = null, cua = null;
let dung = { trung: 0, so: 0 }, tongDoan = (() => { try { const x = JSON.parse(doc("oan-doan")); return x && x.so >= x.trung && x.trung >= 0 ? x : null; } catch { return null; } })() || { trung: 0, so: 0 };
const cho = (ms) => { const m = van; return new Promise((ok) => setTimeout(() => m === van && ok(), ms)); };

/* ---- Cảnh: hai bàn tay lớn ở giữa sân, Tí ngồi phía sau ---- */
let c = null, ti, tay;
const NGHI = [V(2.9, 2.5, 5.2), V(-2.7, 2.5, -1.7)], RA = [V(2.1, 2.9, 3.6), V(-2.1, 2.9, -0.6)];
/* Đặt bàn tay ở p, cổ tay quay về phía vai của chủ nó */
const VAI = [V(5, 0, 14), V(-1.2, 0, -7.4)];
function datBan(i, p) { const n = tay[i].nhom; n.position.copy(p); n.rotation.y = Math.atan2(VAI[i].x - p.x, VAI[i].z - p.z); }
const duaBan = (i, p, ms, kieu) => { const tu = tay[i].nhom.position.clone(), d = V(0, 0, 0); return c.chay(ms, (k) => datBan(i, d.lerpVectors(tu, p, k)), kieu); };
function dungCanh() {
  c = new Canh($("san"), { bong: 13, dich: [0, 2.6, -3], nhin: (tl) => (tl < 1 ? { cho: [0, 8.6 + 2.2 / tl, 9.5 + 7.2 / tl], dich: [0, 2.7, -2.4], fov: 36 } : { cho: [0, 9.6, 16.8], dich: [0, 3.35, -3], fov: 34 }) });
  c.matHinh = matHinh; c.doiMau(toi.matches); dungLang(c, { z: -13, san: 0, sau: 6, ha: 6 });
  ti = dungTi(c); ti.nhom.position.set(0, 0.5, -7.4); ti.nhom.scale.setScalar(1.12); for (const m of ["tren", "duoi", "ban", "khuyu"]) ti.tay[0][m].visible = false; /* tay này là bàn tay lớn ở trước */ c.canh.add(ti.nhom);
  const chieu = c.khoi(new B.CylinderGeometry(7.6, 7.6, 0.24, 56), "rom", { bong: false }); chieu.position.set(0, 0.12, -1.6); c.canh.add(chieu);
  for (const [r, m] of [[6.9, "la"], [6.2, "son"], [3.4, "la"]]) { const v = c.khoi(new B.RingGeometry(r - 0.13, r, 64), m, { vien: false, bong: false }); v.rotation.x = -Math.PI / 2; v.position.set(0, 0.25, -1.6); c.canh.add(v); }
  const ghe = c.khoi(new B.CylinderGeometry(2.7, 2.9, 0.5, 32), "la2"); ghe.position.set(0, 0.45, -7.1); c.canh.add(ghe);
  tay = [dungBanTay(c, "la"), dungBanTay(c, "son", 5.8)];
  tay.forEach((x, i) => { x.nhom.rotation.order = "YXZ"; x.nhom.rotation.x = 0.08; if (i) x.ban.rotation.x = -0.5; datBan(i, NGHI[i]); c.canh.add(x.nhom); });
  c.nhip.add((g) => { if (!ban) tay.forEach((x, i) => (x.co.rotation.x = Math.sin(g * 1.6 + i) * 0.03)); });
}
/* Oẳn, tù, tì: hai tay nhún theo nhịp rồi cùng xòe */
async function hoTay(a, b) {
  const nhip = c?.itDong.matches ? 120 : 300;
  if (c) { tay.forEach((x) => x.doi(0, 120)); tay.forEach((x, i) => duaBan(i, RA[i], nhip * 2.4, vong)); }
  for (let i = 0; i < 3; i++) {
    $("hoLon").textContent = t.ho[i]; go(300 + i * 90, 0.12, 0.18);
    if (c) { tay.forEach((x) => c.chay(nhip, (k) => (x.co.rotation.x = Math.sin(k * Math.PI) * 0.62), (k) => k)); c.chay(nhip, (k) => (ti.nhom.position.y = 0.5 + Math.sin(k * Math.PI) * 0.16), (k) => k); }
    if (i === 2) { tay?.[0].doi(a, 190); tay?.[1].doi(b, 190); }
    await cho(nhip);
  }
}
async function hienThang(k, a, b) { // tay thắng dấn tới, tay thua lùi lại
  if (!c || !k) return; const w = k > 0 ? 0 : 1, l = 1 - w, x = tay[w], y = tay[l], p = RA[w], q = RA[l], h = q.clone().sub(p).normalize();
  go(180, 0.2, 0.25, "sine", 0.4);
  c.chay(420, (v) => { x.nhom.position.copy(p).addScaledVector(h, Math.sin(v * Math.PI) * 1.5); }, (v) => v);
  await c.chay(420, (v) => { const e = Math.sin(v * Math.PI); y.nhom.position.copy(q).addScaledVector(h, e * 0.9); y.co.rotation.z = Math.sin(v * 22) * (1 - v) * 0.16; }, (v) => v, 90);
}
function veNghi() { if (c) tay.forEach((x, i) => duaBan(i, NGHI[i], 360, cham)); }

let henNoi = 0;
function noi(loai, lau = 1700) {
  const b = $("bong"); clearTimeout(henNoi); if (!c || !loai) { b.textContent = ""; return; }
  const [x, y] = c.chieu(V(1.7, 7, -7)); b.style.left = Math.min(62, x) + "%"; b.style.top = Math.max(20, y) + "%"; b.textContent = boc(t.noi[loai]); if (lau) henNoi = setTimeout(() => (b.textContent = ""), lau);
}
const noiTrangThai = (f) => { cua = f; $("trangThai").textContent = f(); };

/* ---- Nút ra tay ---- */
const HINH = ['<rect x="8" y="12" width="26" height="20" rx="9"/><path d="M15 12v8M21.5 12v8M28 12v8"/>', '<path d="M14 22 8 6M21 21 25 4"/><rect x="10" y="20" width="22" height="16" rx="8"/>', '<path d="M12 22V9M18 21V5M24 21V5M30 22V9M8 26l-4-6"/><rect x="9" y="20" width="24" height="17" rx="8"/>'];
HINH.forEach((h, i) => { const e = document.createElement("button"); e.type = "button"; e.innerHTML = `<svg viewBox="0 0 42 42" fill="#f7c9ad" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${h}</svg><span></span>`; e.addEventListener("click", () => ra(i)); $("ra").append(e); });
const khoaNut = (x) => { for (const e of $("ra").children) e.setAttribute("aria-disabled", x); };
addEventListener("keydown", (e) => { if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; const i = ["1", "2", "3"].indexOf(e.key); if (i >= 0) ra(i); });

/* ---- Một lượt ---- */
let da = bot.chon(); // Tí chốt nước đi từ trước, chưa biết bạn ra gì
async function ra(a) {
  if (ban || het) return; const m = van, { ra: b, nhat, p, vi } = da; ban = true; khoaNut(true); noi(null); noiTrangThai(() => t.dangHo);
  if (ti) { ti.matMat("ngac"); ti.nhinToi(V(0, 3, 1)); ti.dang("nghiNgoi", 150); }
  const ro = p[nhat] > 0.35, trung = ro && nhat === a, k = thang(a, b), truoc = { p, vi };
  bot.ghi(a, b); da = bot.chon(); if (ro) { dung.so++; tongDoan.so++; } if (trung) { dung.trung++; tongDoan.trung++; } ghi(KHOA, bot.luu()); ghi("oan-doan", JSON.stringify(tongDoan));
  if (k > 0) diem[0]++; else if (k < 0) diem[1]++;
  await hoTay(a, b); if (m !== van) return;
  $("hoLon").textContent = ""; cuoi = truoc; veDiem(); veDoc(); noiTrangThai(() => t.luot(a, b, k, ro ? nhat : -1, trung)); $("phangRa").textContent = `${t.ban}: ${t.kieu[a]}\n${t.ti}: ${t.kieu[b]}`;
  if (ti) { ti.matMat(k < 0 ? "vui" : k > 0 ? "buon" : "thuong"); if (k < 0) ti.dang("vui"); else if (k > 0) ti.dang("buon"); }
  noi(k < 0 ? (trung ? "thang" : "an") : k > 0 ? "thua" : "hoa"); go(k > 0 ? 780 : k < 0 ? 330 : 520, 0.16, 0.14, "triangle", k > 0 ? 1.4 : 0.7, 0.12);
  await Promise.all([hienThang(k, a, b), cho(k ? 760 : 520)]); if (m !== van) return;
  if (diem[0] >= DICH || diem[1] >= DICH) return ketVan();
  veNghi(); if (ti) { ti.dang("nghiNgoi", 400); ti.matMat("thuong"); ti.nhinToi(null); } ban = false; khoaNut(false);
}
async function ketVan() {
  het = true; const w = diem[0] >= DICH, m = van; if (ti) { ti.matMat(w ? "buon" : "vui"); ti.dang(w ? "buon" : "vui"); ti.nhinToi(null); } noi(w ? "hetThua" : "het", 0); nhac(w ? [523, 659, 784, 1047] : [440, 392, 330]); veNghi();
  await cho(700); if (m !== van) return; veKq(); $("kq").hidden = false; if ($("ra").contains(document.activeElement)) $("vanLai").focus({ preventScroll: true });
}
const phan = (x) => (x.so ? Math.round((100 * x.trung) / x.so) : 0);
function veKq() { $("kqTo").textContent = diem[0] >= DICH ? t.thang : t.thua; $("kqNho").textContent = t.kq(diem[0], diem[1], phan(dung)); }
function veDiem() { $("d0").textContent = diem[0]; $("d1").textContent = diem[1]; $("tenBan").textContent = t.ban; $("tenTi").textContent = t.ti; $("tiSo").setAttribute("aria-label", t.tiSo(...diem)); }
function veDoc() {
  const coi = document.activeElement?.id === "quen", thanh = cuoi ? `<div class="thanh">${cuoi.p.map((x, i) => `<span>${t.kieu[i]}</span><i style="--p:${Math.round(x * 100)}%"></i><span>${Math.round(x * 100)}%</span>`).join("")}</div>` : "";
  const n = bot.su.length; $("doc").innerHTML = t.doc(n, phan(tongDoan), t.vi[bot.doan().vi], thanh);
  if (!cuoi && n) $("doc").querySelector("p:last-of-type")?.remove();
  $("quen")?.addEventListener("click", () => { bot = new Doan(); da = bot.chon(); cuoi = null; tongDoan = { trung: 0, so: 0 }; ghi(KHOA, null); ghi("oan-doan", null); veDoc(); vanMoi(); $("ra").firstElementChild.focus({ preventScroll: true }); }); if (coi) $("quen")?.focus();
}
function vanMoi() {
  van++; diem = [0, 0]; dung = { trung: 0, so: 0 }; ban = het = false; $("kq").hidden = true; $("hoLon").textContent = ""; $("phangRa").textContent = t.raGi; khoaNut(false); veDiem(); noiTrangThai(() => t.chon);
  if (ti) { ti.matMat("thuong"); ti.dang("nghiNgoi"); ti.nhinToi(null); tay.forEach((x) => x.doi(0)); veNghi(); noi("chao", 2400); }
}
function matHinh() { document.body.classList.add("phang"); c = ti = tay = null; $("san").querySelector("canvas")?.remove(); $("bong").textContent = ""; }

mauTrang(); try { dungCanh(); } catch (e) { console.warn("Không dựng được cảnh 3D, dùng màn phẳng.", e); matHinh(); }
toi.addEventListener("change", () => { mauTrang(); c?.doiMau(toi.matches); });
ngonNgu(LOI, (x) => { t = x; $("ra").setAttribute("aria-label", t.raGi); [...$("ra").children].forEach((e, i) => (e.lastElementChild.textContent = t.kieu[i])); $("luat").innerHTML = t.luat; $("ve").innerHTML = t.ve; veDiem(); veDoc(); if (cua) $("trangThai").textContent = cua(); if (het) veKq(); if (!cuoi) $("phangRa").textContent = t.raGi; })();
$("vanLai").addEventListener("click", vanMoi); vanMoi();
window.thuOan = { get diem() { return diem; }, get ban() { return ban; }, get het() { return het; }, get canh() { return c; }, get tay() { return tay; } };
