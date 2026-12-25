/* Bàn tay 3D ra kéo, búa, bao. Lòng bàn tay úp xuống, ngón chỉ về phía -z. */
import { B, vong } from "./canh.js";
/* Độ gập từng ngón: 0 duỗi, 1 nắm. Thứ tự: trỏ, giữa, nhẫn, út, cái; rồi độ xòe. */
export const KIEU = [{ g: [1, 1, 1, 1, 1], x: 0 }, { g: [0, 0, 1, 1, 1], x: 2.1 }, { g: [0, 0, 0, 0, 0], x: 0.75 }];

export function dungBanTay(c, mauAo, dai = 7, dao = 1) {
  const g = new B.Group(), co = new B.Group(), ban = new B.Group(); g.add(co); co.add(ban); // co: cả cánh tay nhún; ban: riêng bàn tay gập ở cổ tay
  const l = c.khoi(new B.RoundedBoxGeometry(2.1, 0.95, 2.1, 5, 0.42), "da"); l.position.z = -1.1; ban.add(l);
  const tayAo = c.khoi(new B.CylinderGeometry(0.98, 1.3, dai, 24), mauAo); tayAo.rotation.x = Math.PI / 2; tayAo.position.z = 0.4 + dai / 2; co.add(tayAo);
  const lai = c.khoi(new B.TorusGeometry(0.98, 0.16, 10, 28), "diep"); lai.position.z = 0.42; co.add(lai);
  const co2 = c.khoi(new B.CylinderGeometry(0.62, 0.7, 1, 18), "da"); co2.rotation.x = Math.PI / 2; co2.position.z = 0.1; ban.add(co2);
  const ngon = (dai, r) => { const goc = new B.Group(); let cha = goc; const kh = []; dai.forEach((d, i) => { const k = new B.Group(); if (i) k.position.z = -dai[i - 1]; const m = c.khoi(new B.CapsuleGeometry(r * (1 - i * 0.06), d, 6, 14), "da"); m.rotation.x = Math.PI / 2; m.position.z = -d / 2; k.add(m); cha.add(k); cha = k; kh.push(k); }); return { goc, kh }; };
  const DAI = [[0.85, 0.6, 0.45], [0.95, 0.68, 0.48], [0.88, 0.62, 0.45], [0.68, 0.48, 0.38]], ns = DAI.map((d, i) => { const n = ngon(d, 0.27); n.goc.position.set(dao * (-0.78 + i * 0.52), 0.12, -2.0); ban.add(n.goc); return n; });
  const cai = ngon([0.8, 0.62], 0.31); cai.goc.position.set(dao * -0.88, -0.12, -0.75); ban.add(cai.goc);
  let nay = { g: [1, 1, 1, 1, 1], x: 0 };
  function dat(k) {
    nay = k;
    ns.forEach((n, i) => { const q = k.g[i]; n.goc.rotation.set(0, dao * (1.5 - i) * 0.15 * k.x * (1 - q), 0); n.kh[0].rotation.x = -q * 1.5; n.kh[1].rotation.x = -q * 1.75; n.kh[2].rotation.x = -q * 1.0; });
    const q = k.g[4]; cai.goc.rotation.set(-0.15 - q * 0.35, dao * (0.95 - q * 1.25), 0); cai.goc.position.y = -0.12 - q * 0.42; cai.kh[1].rotation.y = -dao * q * 0.75; c.day();
  }
  dat(nay);
  const doi = (kieu, ms = 170) => { const a = nay, b = KIEU[kieu]; return c.chay(ms, (x) => dat({ g: a.g.map((v, i) => v + (b.g[i] - v) * x), x: a.x + (b.x - a.x) * x }), vong); };
  return { nhom: g, co, ban, doi, dat };
}
