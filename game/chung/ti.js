/* Bạn Tí 3D: đầu ba chỏm, áo đỏ, ngồi xếp bằng. Hai tay tự gập theo chỗ bàn tay cần tới. */
import { B, cham } from "./canh.js";
const V = (x, y, z) => new B.Vector3(x, y, z);

export function dungTi(c) {
  const ti = new B.Group(), dau = new B.Group(), than = new B.Group(); ti.add(than, dau); dau.position.y = 4.35;
  const cau = (r, ten, x, y, z, sx = 1, sy = 1, sz = 1, o) => { const m = c.khoi(new B.SphereGeometry(r, 28, 20), ten, o); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; };
  const phang = { vien: false, bong: false, nhan: false, phang: true };

  /* Thân: áo cánh đỏ, nẹp và cúc, quần trắng, hai bàn chân */
  than.add(c.khoi(new B.LatheGeometry([[0, 0], [1.75, 0.05], [1.85, 0.5], [1.5, 1.7], [1.1, 2.5], [0.55, 2.8], [0, 2.85]].map(([x, y]) => new B.Vector2(x, y)), 32), "son"));
  const nep = c.khoi(new B.CapsuleGeometry(0.07, 1.9, 4, 8), "diep", { ...phang, phang: false }); nep.position.set(0, 1.5, 1.52); nep.rotation.x = -0.33; than.add(nep);
  for (let i = 0; i < 3; i++) than.add(cau(0.1, "rom", 0.2, 0.75 + i * 0.6, 1.83 - i * 0.2));
  for (const k of [-1, 1]) {
    const dui = c.khoi(new B.CapsuleGeometry(0.62, 1.7, 6, 16), "diep"); dui.position.set(k * 1.25, 0.45, 1.05); dui.rotation.set(0, k * 0.75, Math.PI / 2 - k * 0.12); than.add(dui);
    than.add(cau(0.42, "da", k * 0.62, 0.3, 2.15, 1.25, 0.7, 0.9));
  }

  /* Đầu */
  const co = c.khoi(new B.CylinderGeometry(0.42, 0.5, 0.7, 16), "da"); co.position.y = -1.55; dau.add(co);
  dau.add(cau(1.5, "da", 0, 0, 0, 1.06, 1, 0.98));
  for (const k of [-1, 1]) { dau.add(cau(0.34, "da", k * 1.55, -0.12, 0, 0.6, 1, 0.8)); const ma = cau(0.3, "ma", k * 0.88, -0.45, 1.08, 1, 0.72, 0.3, phang); ma.lookAt(k * 3, -1.3, 4.4); dau.add(ma); }
  dau.add(cau(0.13, "ma", 0, -0.2, 1.5, 1.2, 0.8, 0.7, phang));
  const chom = (x, y, z, r) => { const m = c.khoi(new B.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), "toc"); m.position.set(x, y, z); m.quaternion.setFromUnitVectors(V(0, 1, 0), V(x, y, z).normalize()); m.scale.y = 0.55; dau.add(m); };
  chom(0, 1.27, 0.66, 0.68); chom(-1.32, 0.62, 0.1, 0.46); chom(1.32, 0.62, 0.1, 0.46);

  /* Mắt, mày, miệng: mỗi nét mặt là một cách đặt */
  const mat = [], may = [];
  for (const k of [-1, 1]) {
    const g = new B.Group(); g.position.set(k * 0.56, 0.12, 1.3); g.rotation.set(-0.08, k * 0.4, 0);
    const trong = new B.Group(); trong.add(cau(0.19, "toc", 0, 0, 0.12, 1, 1.12, 0.45, phang), cau(0.065, "trang", 0.06, 0.09, 0.21, 1, 1, 0.5, phang));
    g.add(cau(0.31, "trang", 0, 0, 0, 1, 0.9, 0.4, phang), trong); dau.add(g); mat.push({ g, trong });
    const m = c.khoi(new B.CapsuleGeometry(0.05, 0.42, 4, 8), "toc", phang); m.position.set(k * 0.57, 0.62, 1.32); m.rotation.set(-0.35, k * 0.3, Math.PI / 2); dau.add(m); may.push(m);
  }
  const cung = (x0, y0, ym, r = 0.05) => c.khoi(new B.TubeGeometry(new B.CatmullRomCurve3([V(-x0, y0, 1.33), V(0, ym, 1.42), V(x0, y0, 1.33)]), 16, r, 8), "toc", phang);
  const ha = (r, sy) => { const g = new B.Group(); g.add(cau(r, "son", 0, -0.72, 1.24, 1, sy, 0.4, phang), cau(r * 1.14, "toc", 0, -0.72, 1.22, 1, sy, 0.36, phang)); return g; };
  const mieng = { thuong: cung(0.3, -0.66, -0.8), nghi: cung(0.17, -0.74, -0.72), vui: ha(0.32, 0.72), buon: cung(0.27, -0.88, -0.72), ngac: ha(0.17, 1.15) };
  Object.values(mieng).forEach((m) => dau.add(m));
  let net = "thuong";
  function matMat(n) { net = n; for (const k in mieng) mieng[k].visible = k === n; may.forEach((m, i) => { const k = i ? 1 : -1; m.position.y = { nghi: i ? 0.76 : 0.58, buon: 0.62, vui: 0.72, ngac: 0.78 }[n] ?? 0.64; m.rotation.z = Math.PI / 2 + k * ({ buon: -0.36, nghi: 0.14, vui: -0.1 }[n] ?? -0.05); }); c.day(); }
  matMat("thuong");

  /* Tay: vai cố định, khuỷu tính theo chỗ bàn tay */
  const DAI = [1.45, 1.4], tay = [-1, 1].map((k) => {
    const tren = c.khoi(new B.CapsuleGeometry(0.4, DAI[0] - 0.1, 6, 14), "son"), duoi = c.khoi(new B.CylinderGeometry(0.33, 0.42, DAI[1], 14), "son"), ban = cau(0.4, "da", 0, 0, 0, 1, 0.8, 1.1), khuyu = cau(0.42, "son", 0, 0, 0);
    ti.add(tren, duoi, ban, khuyu); return { k, vai: V(k * 1.12, 2.35, 0.1), tren, duoi, ban, khuyu, o: V(0, 0, 0) };
  });
  const noi = (m, a, b) => { m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); };
  function datTay(i, p) {
    const t = tay[i], d = p.clone().sub(t.vai), l = Math.min(d.length(), DAI[0] + DAI[1] - 0.02); d.normalize();
    const a = (DAI[0] ** 2 - DAI[1] ** 2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, DAI[0] ** 2 - a * a)), ra = V(t.k * 0.9, -0.7, -0.25); ra.addScaledVector(d, -ra.dot(d)).normalize();
    const dich = t.vai.clone().addScaledVector(d, l), kh = t.vai.clone().addScaledVector(d, a).addScaledVector(ra, h);
    noi(t.tren, t.vai, kh); noi(t.duoi, kh, dich); t.khuyu.position.copy(kh); t.ban.position.copy(dich).addScaledVector(d.copy(dich).sub(kh).normalize(), 0.25); t.o.copy(p);
  }
  const NGHI = [V(-1.55, 0.95, 1.7), V(1.55, 0.95, 1.7)];
  datTay(0, NGHI[0]); datTay(1, NGHI[1]);
  const DANG = { nghiNgoi: NGHI, nghi: [NGHI[0], V(0.75, 2.5, 1.75)], vui: [V(-2.5, 4.4, 0.7), V(2.5, 4.4, 0.7)], buon: [V(-1.3, 3.2, 1.6), V(1.3, 3.2, 1.6)], dua: [NGHI[0], V(1.2, 1.9, 2.6)] };
  let ma = [0, 0];
  const dua = (i, p, ms = 320, kieu = cham) => { const a = tay[i].o.clone(), m = ++ma[i]; return c.chay(ms, (x) => { if (m === ma[i]) datTay(i, a.clone().lerp(p, x)); }, kieu); };
  const dang = (ten, ms) => Promise.all([0, 1].map((i) => dua(i, DANG[ten][i], ms)));

  /* Thở, chớp mắt, nhìn theo chỗ đang chú ý */
  const ngoi = { x: 0, y: 0 }; let nhay = 2, nhunNhay = 0;
  function nhinToi(p) { if (!p) { ngoi.x = ngoi.y = 0; return; } const q = ti.worldToLocal(p.clone()); q.y -= dau.position.y; ngoi.x = Math.max(-0.5, Math.min(0.5, Math.atan2(q.x, q.z))); ngoi.y = Math.max(-0.1, Math.min(0.5, Math.atan2(-q.y, Math.hypot(q.x, q.z)) * 0.7)); if (c.itDong.matches) dau.rotation.set(ngoi.y, ngoi.x, 0); c.day(); }
  c.nhip.add((g, dt) => {
    than.scale.y = 1 + Math.sin(g * 1.9) * 0.012; dau.position.y = 4.35 + Math.sin(g * 1.9) * 0.035 + (net === "vui" ? Math.abs(Math.sin(g * 7)) * 0.16 : 0);
    const e = 1 - Math.pow(0.01, dt); dau.rotation.y += (ngoi.x - dau.rotation.y) * e; dau.rotation.x += (ngoi.y - dau.rotation.x) * e; dau.rotation.z += ((net === "nghi" ? 0.13 : net === "buon" ? -0.08 : Math.sin(g * 0.8) * 0.02) - dau.rotation.z) * e;
    nhay -= dt; if (nhay < 0) { nhunNhay = 0.16; nhay = 2 + Math.random() * 3.5; } nhunNhay = Math.max(0, nhunNhay - dt);
    const mo = nhunNhay > 0 ? 0.12 : net === "vui" ? 0.75 : 1; for (const m of mat) { m.g.scale.y = mo; m.trong.position.set(ngoi.x * 0.12, -ngoi.y * 0.12, 0); }
  });
  return { nhom: ti, dau, tay, matMat, dua, dang, nhinToi, get net() { return net; } };
}
