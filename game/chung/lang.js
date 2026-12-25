/* Cảnh làng quê phía sau: mặt trời hoặc trăng, nhà tranh, đống rơm, tre, cau, đàn gà và cánh diều. */
import { B } from "./canh.js";

export function dungLang(c, { z = -13, san = 0, sau = 60, ha = 0 } = {}) {
  const g = new B.Group(); c.canh.add(g); g.position.y = san;
  const them = (m, x, y, zz, cha = g) => { m.position.set(x, y, zz); cha.add(m); return m; };
  const nen = { vien: false, bong: false }, tinh = { bong: false };

  /* Nền sân dừng ở mép sau; máy quay nhìn xuống nhiều thì hạ mặt trời, đồi và diều (ha) để vẫn thấy trời */
  const dat = c.khoi(new B.BoxGeometry(160, 0.4, 60 + sau), "dat", { bong: false }); dat.position.set(0, -0.2, (60 - sau) / 2 + z); g.add(dat);
  /* Vệt đất như thớ ván in */
  const vet = []; let h = 7; const r = () => ((h = (h * 48271) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) { const p = new B.PlaneGeometry(1 + r() * 3, 0.07 + r() * 0.07); p.rotateX(-Math.PI / 2); p.translate((r() - 0.5) * 52, 0.012, (r() - 0.6) * 40); vet.push(p); }
  g.add(c.khoi(B.mergeGeometries(vet), "dat2", nen));

  const trang = c.khoi(new B.CircleGeometry(3.1, 48), "troi2", { ...tinh, phang: true, nhan: false }); them(trang, -5.5, 13 - ha, z - 12);
  const doi = c.khoi(new B.SphereGeometry(16, 40, 20), "la", tinh); doi.scale.set(1.7, 0.36, 0.5); them(doi, 15, -0.5 - ha, z - 14); const doi2 = c.khoi(new B.SphereGeometry(16, 40, 20), "la2", tinh); doi2.scale.set(1.5, 0.27, 0.4); them(doi2, -16, -0.5 - ha, z - 11);

  /* Nhà tranh */
  const nha = new B.Group(); them(nha, -9.5, 0, z);
  them(c.khoi(new B.BoxGeometry(6.4, 2.6, 4), "diep", tinh), 0, 1.3, 0, nha); them(c.khoi(new B.BoxGeometry(1.3, 2, 0.2), "nau", tinh), 0, 1, 2.05, nha);
  for (const k of [-1, 1]) them(c.khoi(new B.BoxGeometry(1.1, 0.9, 0.2), "nau", tinh), k * 2, 1.5, 2.05, nha);
  const s = new B.Shape(); s.moveTo(-4.3, 0); s.lineTo(4.3, 0); s.quadraticCurveTo(3.2, 1.6, 2.5, 2.7); s.lineTo(-2.5, 2.7); s.quadraticCurveTo(-3.2, 1.6, -4.3, 0);
  them(c.khoi(new B.ExtrudeGeometry(s, { depth: 5.4, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.25, bevelSegments: 2 }), "mai", tinh), 0, 2.35, -2.7, nha);
  const nap = []; for (let i = 0; i < 9; i++) { const q = new B.PlaneGeometry(0.08, 1.5); q.translate(-3 + i * 0.75, 3.55, 2.99); nap.push(q); } nha.add(c.khoi(B.mergeGeometries(nap), "nau", nen));

  /* Đống rơm */
  const rom = c.khoi(new B.LatheGeometry([[0, 0], [2.4, 0], [2.6, 0.9], [2.2, 2.6], [1.1, 4.1], [0.25, 4.8], [0, 5]].map(([x, y]) => new B.Vector2(x, y)), 28), "rom", tinh); them(rom, 9.6, 0, z + 1);
  them(c.khoi(new B.CylinderGeometry(0.09, 0.09, 1.4, 8), "nau", tinh), 9.6, 5.3, z + 1);

  /* Lá: hình thoi cong, gộp cả cụm thành một khối cho nhẹ */
  const la = (dai, rong) => { const q = new B.SphereGeometry(1, 8, 6); q.scale(rong, 0.05, dai / 2); q.translate(0, 0, dai / 2); return q; };
  const cumTre = [];
  function tre(x, zz, cao, n) {
    const cum = new B.Group(); them(cum, x, 0, zz); const than = [], ls = [];
    for (let i = 0; i < n; i++) { const nx = (r() - 0.5) * 1.8, ng = (r() - 0.5) * 0.22, ca = cao * (0.8 + r() * 0.3); for (let k = 0; k < 6; k++) { const q = new B.CylinderGeometry(0.14, 0.16, ca / 6 - 0.05, 8); q.translate(nx + ng * (k + 0.5) * (ca / 6), (k + 0.5) * (ca / 6), i * 0.35); than.push(q); } for (let k = 0; k < 7; k++) { const q = la(1.5 + r(), 0.17); q.rotateX(0.35 + r() * 0.5); q.rotateY(r() * 6.28); q.translate(nx + ng * ca * (0.55 + k * 0.07), ca * (0.55 + k * 0.07), i * 0.35); ls.push(q); } }
    cum.add(c.khoi(B.mergeGeometries(than), "la2", tinh), c.khoi(B.mergeGeometries(ls), "la", tinh)); cumTre.push(cum);
  }
  tre(-16, z + 1, 10, 5); tre(16.5, z + 1.5, 11, 5);

  /* Cây cau */
  const cau = new B.Group(); them(cau, 4.6, 0, z - 1.5);
  const tc = c.khoi(new B.CylinderGeometry(0.2, 0.3, 8.4, 12), "diep", tinh); them(tc, 0, 4.2, 0, cau); const dot = []; for (let i = 0; i < 7; i++) { const q = new B.TorusGeometry(0.27, 0.04, 6, 16); q.rotateX(Math.PI / 2); q.translate(0, 1 + i * 1.05, 0); dot.push(q); } cau.add(c.khoi(B.mergeGeometries(dot), "nau", nen));
  const tan = []; for (let i = 0; i < 9; i++) { const q = la(2.9, 0.32); q.rotateX(0.05 + (i % 3) * 0.3); q.rotateY((i / 9) * 6.28); tan.push(q); } const ngon = c.khoi(B.mergeGeometries(tan), "la", tinh); them(ngon, 0, 8.5, 0, cau);

  /* Cánh diều */
  const dieu = new B.Group(), th = new B.Shape(); th.moveTo(0, 1.1); th.lineTo(1.5, 0); th.lineTo(0, -1.5); th.lineTo(-1.5, 0); th.closePath();
  dieu.add(c.khoi(new B.ExtrudeGeometry(th, { depth: 0.12, bevelEnabled: false }), "son", tinh)); const tim = c.khoi(new B.CircleGeometry(0.42, 24), "rom", nen); tim.position.z = 0.14; dieu.add(tim);
  const duoi = c.khoi(new B.TubeGeometry(new B.CatmullRomCurve3([[0, -1.5, 0], [0.5, -2.4, 0], [-0.3, -3.3, 0], [0.4, -4.3, 0]].map((p) => new B.Vector3(...p))), 24, 0.06, 6), "son", nen); dieu.add(duoi); them(dieu, 7.5, 13 - ha, z - 6);

  /* Gà mẹ và gà con */
  function ga(x, zz, to, ten) {
    const n = new B.Group(); them(n, x, 0, zz); n.scale.setScalar(to);
    const t = c.khoi(new B.SphereGeometry(0.62, 20, 14), ten); t.scale.set(1, 0.85, 1.2); them(t, 0, 0.75, 0, n); const d = new B.Group(); them(d, 0, 1.2, 0.55, n);
    d.add(c.khoi(new B.SphereGeometry(0.34, 18, 12), ten)); const mo = c.khoi(new B.ConeGeometry(0.11, 0.3, 8), "rom", { vien: false }); mo.rotation.x = Math.PI / 2; them(mo, 0, 0, 0.42, d);
    if (to > 0.7) { const ma = c.khoi(new B.SphereGeometry(0.16, 12, 8), "son"); ma.scale.set(0.5, 1, 1.4); them(ma, 0, 0.36, 0.02, d); const du = c.khoi(new B.SphereGeometry(0.45, 14, 10), "la"); du.scale.set(0.35, 1.2, 0.7); du.rotation.x = -0.6; them(du, 0, 1.15, -0.8, n); }
    for (const k of [-1, 1]) { them(c.khoi(new B.SphereGeometry(0.055, 8, 6), "toc", nen), k * 0.27, 0.08, 0.2, d); them(c.khoi(new B.CylinderGeometry(0.04, 0.04, 0.4, 6), "rom", nen), k * 0.2, 0.2, 0, n); }
    n.rotation.y = r() * 1.5 - 0.4; return { n, d, pha: r() * 6 };
  }
  const dan = [ga(-10.2, z + 6.4, 0.95, "son"), ga(-8.4, z + 7.3, 0.45, "rom"), ga(-9.2, z + 8.2, 0.42, "rom"), ga(10.6, z + 7, 0.45, "rom")];

  c.nhip.add((t) => {
    dieu.position.set(7.5 + Math.sin(t * 0.5) * 0.9, 13 - ha + Math.sin(t * 0.8) * 0.6, z - 6); dieu.rotation.z = Math.sin(t * 0.6) * 0.18; duoi.rotation.z = Math.sin(t * 2) * 0.12;
    cumTre.forEach((x, i) => (x.rotation.z = Math.sin(t * 0.7 + i * 2) * 0.018)); ngon.rotation.z = Math.sin(t * 0.8) * 0.04;
    for (const x of dan) { const q = (t * 0.9 + x.pha) % 5; x.d.rotation.x = q < 1.2 ? Math.max(0, Math.sin((q / 1.2) * Math.PI * 4)) * 1.1 : 0; x.d.position.y = 1.2 - (q < 1.2 ? 0.35 * Math.sin((q / 1.2) * Math.PI) : 0); }
  });
  return { nhom: g, dieu };
}
