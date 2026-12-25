/* Việc chung của các trang trò chơi 3D: ngôn ngữ, âm thanh, lựa chọn được nhớ, màu trang theo nền sáng tối. */
import { MAU } from "./canh.js";
export const $ = (id) => document.getElementById(id);
export const doc = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
export const ghi = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* trình duyệt chặn thì thôi */ } };
export const boc = (ds) => ds[Math.floor(Math.random() * ds.length)];
export const toi = matchMedia("(prefers-color-scheme: dark)");

let am = null, coTieng = doc("oaq-am") !== "0";
/* Một tiếng gõ: cao (Hz), dài (giây), to, kiểu sóng */
export function go(cao = 900, dai = 0.08, to = 0.14, kieu = "triangle", tut = 0.45, tre = 0) {
  if (!coTieng) return;
  try {
    am ||= new AudioContext(); if (am.state === "suspended") am.resume();
    const g = am.currentTime + tre, o = am.createOscillator(), a = am.createGain(); o.type = kieu; o.frequency.setValueAtTime(cao, g); o.frequency.exponentialRampToValueAtTime(cao * tut, g + dai);
    a.gain.setValueAtTime(to, g); a.gain.exponentialRampToValueAtTime(0.0008, g + dai); o.connect(a).connect(am.destination); o.start(g); o.stop(g + dai + 0.02);
  } catch { /* máy không có âm thanh */ }
}
export const nhac = (ds) => ds.forEach((f, i) => go(f, 0.22, 0.1, "triangle", 0.98, i * 0.11));

export function mauTrang() {
  const m = MAU[toi.matches ? "dem" : "ngay"], r = document.documentElement.style;
  for (const [k, v] of Object.entries({ giay: m.troi, muc: m.muc, diep: m.diep, la: m.la, la2: m.la2, son: m.son, rom: m.rom, ruom: "#f8e08a" })) r.setProperty("--" + k, v);
}
/* LOI: { vi: {...}, en: {...} }; goi(t, tieng) chạy mỗi lần đổi ngôn ngữ */
export function ngonNgu(LOI, goi) {
  let tieng = doc("oaq-tieng") || (navigator.language.startsWith("vi") ? "vi" : "en");
  const ap = () => {
    const t = LOI[tieng]; document.documentElement.lang = tieng; document.title = t.ten;
    for (const e of document.querySelectorAll("[data-t]")) e.textContent = t[e.dataset.t];
    const kia = tieng === "vi" ? "English" : "Tiếng Việt"; $("ngonNgu").textContent = tieng === "vi" ? "EN" : "VI"; $("ngonNgu").title = kia; $("ngonNgu").setAttribute("aria-label", kia); $("ngonNgu").lang = tieng === "vi" ? "en" : "vi"; goi(t, tieng);
  };
  $("ngonNgu").addEventListener("click", () => { tieng = tieng === "vi" ? "en" : "vi"; ghi("oaq-tieng", tieng); ap(); });
  const nut = $("tieng"); nut.setAttribute("aria-pressed", coTieng); nut.addEventListener("click", () => { coTieng = !coTieng; ghi("oaq-am", coTieng ? "1" : "0"); nut.setAttribute("aria-pressed", coTieng); go(); });
  return ap;
}
export function nho(ten, khoa, goi) { // nhóm nút chọn, nhớ lại lần sau
  const cu = document.querySelector(`input[name=${ten}][value="${doc(khoa)}"]`); if (cu) cu.checked = true;
  for (const x of document.getElementsByName(ten)) x.addEventListener("change", () => { ghi(khoa, x.value); goi?.(x.value); });
  return () => document.querySelector(`input[name=${ten}]:checked`).value;
}
