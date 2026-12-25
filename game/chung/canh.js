/* Sân khấu 3D dùng chung: tô màu ba nấc và viền mực như tranh in khắc gỗ, bóng đổ, chuyển động, xoay nhẹ theo chuột. */
import * as B from "./ba.js";

export const MAU = {
  ngay: { troi: "#efc94c", troi2: "#f8e08a", dat: "#a8402b", dat2: "#8a2c1c", muc: "#1d1512", diep: "#fbf3df", la: "#3c7f3f", la2: "#7aa83f", son: "#c22c22", da: "#f7c9ad", ma: "#ee8f7c", nau: "#8a5428", rom: "#e8b04a", mai: "#b57a35", go: "#b8773a", vach: "#8fb7c9", toc: "#241a17", trang: "#ffffff" },
  dem: { troi: "#1f3a4d", troi2: "#f3e3b0", dat: "#6b2a20", dat2: "#4f1c14", muc: "#0d0b0b", diep: "#f3ead3", la: "#34704a", la2: "#5b8f52", son: "#c8392c", da: "#f0bfa2", ma: "#e07d6a", nau: "#6b4324", rom: "#c08f3a", mai: "#8a602b", go: "#94602f", vach: "#7da3b5", toc: "#191312", trang: "#ffffff" }
};

const nac = new B.DataTexture(new Uint8Array([120, 120, 205, 255]), 4, 1, B.RedFormat);
nac.minFilter = nac.magFilter = B.NearestFilter; nac.needsUpdate = true;

export const cham = (x) => 1 - Math.pow(1 - x, 3);
export const deu = (x) => x;
export const vong = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const nay = (x) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375; };
export const bat = (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

export class Canh {
  /* Ném lỗi khi máy không có WebGL; trang bắt lỗi đó để dùng bàn phẳng. */
  constructor(khung, { nhin, dich, goc = 32, bong = 14 }) {
    this.khung = khung; this.itDong = matchMedia("(prefers-reduced-motion: reduce)");
    this.ve = new B.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.ve.toneMapping = B.NoToneMapping; this.ve.shadowMap.enabled = true; this.ve.shadowMap.type = B.PCFShadowMap;
    this.vai = this.ve.domElement; this.vai.setAttribute("aria-hidden", "true"); khung.prepend(this.vai);
    this.canh = new B.Scene(); this.may = new B.PerspectiveCamera(goc, 1, 1, 200);
    this.nhin = nhin; this.dich = new B.Vector3(...dich); this.cho = new B.Vector3(); this.lech = new B.Vector2(); this.lechToi = new B.Vector2();
    this.troi = new B.HemisphereLight("#ffffff", "#d9a07a", 1.9); this.canh.add(this.troi);
    this.nang = new B.DirectionalLight("#fff4dc", 2.1); this.nang.position.set(-9, 20, 9); this.nang.castShadow = true;
    Object.assign(this.nang.shadow.camera, { left: -bong, right: bong, top: bong, bottom: -bong, near: 1, far: 60 }); this.nang.shadow.mapSize.set(2048, 2048); this.nang.shadow.bias = -0.0008; this.nang.shadow.normalBias = 0.04;
    this.canh.add(this.nang);
    this.vl = {}; this.vien = null; this.viec = new Set(); this.nhip = new Set(); this.hien = true; this.gio = 0; this.net = 2; this.cham = 0;
    this.doiMau(false);
    new ResizeObserver(() => this.co()).observe(khung);
    new IntersectionObserver(([e]) => { this.hien = e.isIntersecting; if (this.hien) this.day(); }).observe(khung);
    document.addEventListener("visibilitychange", () => this.day());
    this.vai.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.matHinh?.(); });
    if (matchMedia("(hover: hover)").matches) {
      khung.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse" || this.itDong.matches) return; const r = khung.getBoundingClientRect(); this.lechToi.set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5); this.day(); });
      khung.addEventListener("pointerleave", () => { this.lechToi.set(0, 0); this.day(); });
    }
    this.co();
  }
  /* Vật liệu theo tên màu: đổi sáng tối chỉ cần đổi màu, không dựng lại cảnh */
  mau(ten, phang = false) {
    const k = ten + (phang ? "_" : "");
    return (this.vl[k] ||= Object.assign(phang ? new B.MeshBasicMaterial({ color: this.bang[ten] }) : new B.MeshToonMaterial({ color: this.bang[ten], gradientMap: nac }), { userData: { ten } }));
  }
  doiMau(dem) {
    this.dem = dem; this.bang = MAU[dem ? "dem" : "ngay"];
    for (const v of Object.values(this.vl)) v.color.set(this.bang[v.userData.ten]);
    this.canh.background = new B.Color(this.bang.troi); this.vien?.color.set(this.bang.muc);
    this.troi.intensity = dem ? 1.45 : 1.9; this.troi.color.set(dem ? "#c7dcf2" : "#ffffff"); this.nang.intensity = dem ? 1.7 : 2.1; this.nang.color.set(dem ? "#ffe9bd" : "#fff4dc");
    this.day();
  }
  /* Viền mực: vẽ thêm mặt sau của vật, nở ra một chút theo điểm ảnh nên nét dày đều dù gần hay xa */
  _vien() {
    if (this.vien) return this.vien;
    this.day2 = { value: 0.006 }; this.tiLe = { value: 1 };
    const m = new B.MeshBasicMaterial({ color: this.bang.muc, side: B.BackSide });
    m.onBeforeCompile = (s) => {
      s.uniforms.uDay = this.day2; s.uniforms.uTiLe = this.tiLe;
      s.vertexShader = "uniform float uDay; uniform float uTiLe;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n vec4 huong = projectionMatrix * vec4(normalMatrix * normal, 0.0); vec2 h2 = normalize(huong.xy + vec2(1e-6)); h2.x /= uTiLe; gl_Position.xy += h2 * uDay * gl_Position.w * min(1.0, 26.0 / gl_Position.w);");
    };
    return (this.vien = m);
  }
  khoi(hinh, ten, { vien = true, bong = true, nhan = true, phang = false } = {}) {
    const m = new B.Mesh(hinh, typeof ten === "string" ? this.mau(ten, phang) : ten); m.castShadow = bong; m.receiveShadow = nhan;
    if (vien) { const v = new B.Mesh(hinh, this._vien()); v.raycast = () => {}; v.userData.vien = true; m.add(v); }
    return m;
  }
  co() {
    const w = this.khung.clientWidth, h = this.khung.clientHeight; if (!w || !h) return;
    this.ve.setPixelRatio(Math.min(devicePixelRatio, this.net)); this.ve.setSize(w, h, false);
    this.may.aspect = w / h; if (this.tiLe) this.tiLe.value = w / h; if (this.day2) this.day2.value = Math.max(0.0042, 2.6 / h);
    this.datMay(); this.day();
  }
  datMay() { const n = this.nhin(this.may.aspect); this.gocNhin = n; this.may.fov = n.fov ?? this.may.fov; this.cho.set(...n.cho); if (n.dich) this.dich.set(...n.dich); this.may.updateProjectionMatrix(); this._may(); }
  _may() { const l = this.gocNhin?.lac ?? 1, x = this.lech.x * l, y = this.lech.y * l; this.may.position.set(this.cho.x + x * 3.2, this.cho.y - y * 1.8, this.cho.z); this.may.lookAt(this.dich); this.may.updateMatrixWorld(); }
  /* Đưa máy quay tới góc nhìn hiện tại (sau khi hàm nhin đổi kết quả) */
  luot(ms = 700) { const a = this.cho.clone(), d = this.dich.clone(), n = (this.gocNhin = this.nhin(this.may.aspect)), f0 = this.may.fov; return this.chay(ms, (x) => { this.cho.set(...n.cho).lerp(a, 1 - x); if (n.dich) this.dich.set(...n.dich).lerp(d, 1 - x); this.may.fov = f0 + ((n.fov ?? f0) - f0) * x; this.may.updateProjectionMatrix(); this._may(); }, vong); }

  /* Chuyển động: hàm f nhận 0 tới 1. Trả về lời hứa, xong khi chạy hết. */
  chay(ms, f, kieu = cham, cho = 0) {
    return new Promise((ok) => { if (this.itDong.matches) ms = cho = 0; this.viec.add({ t0: performance.now() + cho, ms, f, kieu, ok }); this.day(); });
  }
  day() { if (!this.raf && this.hien && !document.hidden) this.raf = requestAnimationFrame((g) => this._khung(g)); else if ((!this.hien || document.hidden) && this.viec.size && !this.ngam) this.ngam = setTimeout(() => { this.ngam = 0; this._viec(performance.now()); this.day(); }, 60); }
  _viec(g) { for (const v of [...this.viec]) { const x = v.ms ? Math.min(1, Math.max(0, (g - v.t0) / v.ms)) : 1; v.f(v.kieu(x)); if (x >= 1) { this.viec.delete(v); v.ok(); } } }
  _khung(g) {
    this.raf = 0; const dt = Math.min(0.05, (g - (this.truoc || g)) / 1000); this.gio += dt;
    /* Máy yếu: hình chậm liên tục thì giảm độ nét từng nấc */
    if (this.truoc && g - this.truoc < 250) { this.cham = this.cham * 0.96 + (g - this.truoc) * 0.04; if (this.cham > 30 && this.net > 1) { this.net = Math.max(1, Math.min(devicePixelRatio, this.net) - 0.5); this.cham = 0; this.co(); } } this.truoc = g;
    this._viec(g);
    const song = !this.itDong.matches; if (song) for (const f of this.nhip) f(this.gio, dt);
    if (this.lech.distanceTo(this.lechToi) > 0.001) { this.lech.lerp(this.lechToi, 1 - Math.pow(0.002, dt || 0.016)); this._may(); }
    this.ve.render(this.canh, this.may);
    if (song || this.viec.size) this.day();
  }
  /* Điểm trên màn hình ứng với một điểm trong cảnh, tính theo phần trăm khung */
  chieu(v) { const p = v.clone().project(this.may); return [(p.x + 1) * 50, (1 - p.y) * 50]; }
}
export { B };
