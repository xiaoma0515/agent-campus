
import * as THREE from "./three-188c.min.js";
const TAU = Math.PI * 2, PXW = 2400, GAP = 0.13, ASK = 20000;
export const WALL = { w: 12, h: 4.1, y: 3.95, z: 1.7, rx: 0.12 };
const FLAG = { CZ: [["#F4F6F8", 0, 0, 1, .5], ["#D7263D", 0, .5, 1, .5], ["#1D4E9E"]], NL: [["#C8202F", 0, 0, 1, .34], ["#F4F6F8", 0, .33, 1, .34], ["#21468B", 0, .66, 1, .34]], FR: [["#2347A5", 0, 0, .34, 1], ["#F4F6F8", .33, 0, .34, 1], ["#E1373F", .66, 0, .34, 1]] };
const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const wave = (i, k) => Math.sin(i * 1.7 + k) * .5 + Math.sin(i * .63 + k * 2.1) * .5;
const ART = {
  pnl: ["#0B4A3C", (c, w, h) => { const p = []; for (let i = 0; i <= 14; i++) p.push(i / 14 * w, h * (.80 - i / 14 * .52 + wave(i, 1) * .09)); c.fillStyle = "#1E8A6B"; c.beginPath(); c.moveTo(0, h); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.lineTo(w, h); c.fill(); line(c, "#6FF2C0", 9, ...p); }],
  order: ["#12305E", (c, w, h) => { for (let i = 0; i < 6; i++) { const y = h * (.15 + i * .135), a = w * (.13 + .055 * i + .06 * Math.abs(wave(i, 2))), b = w * (.42 - .05 * i + .05 * Math.abs(wave(i, 5))); c.fillStyle = "#5AA2FF"; c.fillRect(w * .49 - a, y, a, h * .095); c.fillStyle = "#FF7D8E"; c.fillRect(w * .51, y, b, h * .095); } }],
  curve: ["#5A3206", (c, w, h) => { const a = [], b = []; for (let i = 0; i <= 7; i++) { const x = i / 7 * w; a.push(x, h * (.86 - i * .10)); b.push(x, h * (.16 + i * .095)); if (i < 7) { a.push(x + w / 7, h * (.86 - i * .10)); b.push(x + w / 7, h * (.16 + i * .095)); } } line(c, "#FFC24B", 9, ...a); line(c, "#FFF1D0", 9, ...b); }],
  models: ["#3A2169", (c, w, h) => { const L = [[.16, [.25, .5, .75]], [.5, [.16, .39, .62, .85]], [.84, [.36, .66]]]; for (let k = 0; k < 2; k++) for (const a of L[k][1]) for (const b of L[k + 1][1]) line(c, "#8C6BD8", 4, L[k][0] * w, a * h, L[k + 1][0] * w, b * h); for (const [x, l] of L) for (const y of l) { c.fillStyle = "#E3D4FF"; c.beginPath(); c.arc(x * w, y * h, h * .068, 0, TAU); c.fill(); } }],
  hub: ["#0A4152", (c, w, h) => { for (let i = 0; i < 4; i++) { const x = w * (.27 + .46 * (i % 2)), y = h * (.32 + .43 * (i >> 1)); dial(c, x, y, h * .19, .25 + i * .17, 9); } }],
  dial: ["#0A4152", (c, w, h) => dial(c, w * .5, h * .62, h * .44, .68, 17)],
  price: ["#6A1840", (c, w, h) => { for (let i = 0; i < 24; i++) { const v = .30 + .30 * Math.exp(-((i - 8) ** 2) / 7) + .52 * Math.exp(-((i - 18.5) ** 2) / 8) - .16 * Math.exp(-((i - 13) ** 2) / 8); c.fillStyle = i > 16 && i < 21 ? "#FFD2E2" : "#F06A9B"; c.fillRect(w * (.03 + i * .0395), h * (1 - v), w * .028, h * v); } }],
  wind: ["#1B5B8C", (c, w, h) => { c.fillStyle = "#FFD45C"; c.beginPath(); c.arc(w * .76, h * .30, h * .15, 0, TAU); c.fill(); for (const [x, y, r, a] of [[.34, .40, .34, .2], [.62, .62, .22, .9]]) { line(c, "#F4F9FF", 9, x * w, y * h, x * w, h); for (let i = 0; i < 3; i++) { const q = a + i * TAU / 3; line(c, "#F4F9FF", 11, x * w, y * h, x * w + Math.cos(q) * r * h, y * h + Math.sin(q) * r * h); } } }],
  page: ["#3B4450", (c, w, h) => { c.fillStyle = "#AEB9C6"; for (const [y, k] of [[.2, .5], [.42, .8], [.58, .7], [.74, .76]]) c.fillRect(w * .1, h * y, w * k, h * .09); }],
};
function dial(c, x, y, r, v, lw) { const a = Math.PI * .86, b = TAU + Math.PI * .14; c.lineWidth = lw; c.lineCap = "round"; c.strokeStyle = "#1F7F92"; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); c.strokeStyle = "#7DF0FF"; c.beginPath(); c.arc(x, y, r, a, a + (b - a) * v); c.stroke(); const q = a + (b - a) * v; line(c, "#FFFFFF", lw * .7, x, y, x + Math.cos(q) * r * .72, y + Math.sin(q) * r * .72); c.lineCap = "butt"; }
const flagOf = (n) => (/^(CZ|NL|FR)\b|\b(CZ|NL|FR)$/.exec(n) || [])[0];
export function lay(n) {
  const rows = n > 14 ? 3 : n > 4 ? 2 : 1, cols = Math.max(3, Math.ceil(n / rows)), w = WALL.w / cols, h = WALL.h / rows;
  return Array.from({ length: cols * rows }, (_, i) => ({ x: -WALL.w / 2 + (i % cols + .5) * w, y: WALL.h / 2 - ((i / cols | 0) + .5) * h, w: w - GAP, h: h - GAP }));
}
const BAND = 78;
const FONT = '"Noto Sans SC", "Noto Sans CJK SC", "Microsoft YaHei", system-ui, sans-serif';
export class Wall {
  constructor(sites) {
    this.sites = sites; this.down = new Set(); this.next = 0; this.tiles = lay(sites.length); this.k = PXW / WALL.w;
    const cv = this.cv = document.createElement("canvas"); cv.width = PXW; cv.height = Math.round(WALL.h * this.k);
    this.tex = new THREE.CanvasTexture(cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.el = new THREE.Group(); this.el.add(new THREE.Mesh(new THREE.PlaneGeometry(WALL.w, WALL.h), new THREE.MeshBasicMaterial({ map: this.tex })));
    this.el.children[0].geometry.addEventListener("dispose", () => this.tex.dispose());
    this.edge = new THREE.Group(); this.edge.visible = false; const white = new THREE.MeshBasicMaterial({ color: "#FFFFFF" }), { w, h } = this.tiles[0], t = 0.09;
    for (const [x, y, a, b] of [[0, h / 2, w + t, t], [0, -h / 2, w + t, t], [w / 2, 0, t, h + t], [-w / 2, 0, t, h + t]]) { const e = new THREE.Mesh(new THREE.BoxGeometry(a, b, 0.06), white); e.position.set(x, y, 0.05); this.edge.add(e); }
    this.el.add(this.edge); this.on = -1; this.draw();
  }
  aim(C, near) {
    if (!near) { const was = this.on; this.on = -1; this.edge.visible = false; return was >= 0; }
    this.el.updateWorldMatrix(true, false); const o = this.el.worldToLocal(C.position.clone()), e = this.el.worldToLocal(C.getWorldDirection(new THREE.Vector3()).add(C.position)).sub(o); let i = -1;
    if (o.z > 0 && e.z < 0) { const p = o.addScaledVector(e, -o.z / e.z); i = this.tiles.findIndex((t, i) => this.sites[i] && Math.abs(p.x - t.x) <= t.w / 2 + GAP / 2 && Math.abs(p.y - t.y) <= t.h / 2 + GAP / 2); }
    const was = this.on; this.on = i; this.edge.visible = i >= 0; if (i >= 0) this.edge.position.set(this.tiles[i].x, this.tiles[i].y, 0); return was !== i;
  }
  at(url) { const t = this.tiles[this.sites.findIndex((s) => s.url === url)]; return t && this.el.localToWorld(new THREE.Vector3(t.x, t.y, 0)); }
  async ask(near, redraw, now = performance.now()) {
    if (!near || this.asking || now < this.next) return;
    this.asking = true; const r = await api("sites").catch(() => null); this.asking = false; this.next = now + ASK;
    if (r?.down && this.set(r.down)) redraw();
  }
  mark(url, ok) { return this.set(ok ? [...this.down].filter((u) => u !== url) : [...this.down, url]); }
  set(down) { const l = new Set(down), same = l.size === this.down.size && [...l].every((u) => this.down.has(u)); if (same) return false; this.down = l; this.draw(); return true; }
  draw() {
    const c = this.cv.getContext("2d"), { k } = this; c.fillStyle = "#1A100B"; c.fillRect(0, 0, this.cv.width, this.cv.height);
    this.tiles.forEach((t, i) => {
      const s = this.sites[i], w = t.w * k, h = t.h * k, x = (t.x + WALL.w / 2) * k - w / 2, y = (WALL.h / 2 - t.y) * k - h / 2, off = this.down.has(s?.url);
      c.save(); c.translate(x, y); c.beginPath(); c.roundRect(0, 0, w, h, 12); c.clip();
      if (!s) { c.fillStyle = "#0D0F13"; c.fillRect(0, 0, w, h); c.restore(); return; }
      const band = globalThis.demoOn ? 0 : BAND, [bg, art] = ART[s.art] || ART.page; c.fillStyle = bg; c.fillRect(0, 0, w, h);
      c.save(); c.translate(24, 24); art(c, w - 48, h - band - 24 - 18); c.restore();
      const f = flagOf(s.name); if (f) { const fw = 66, fh = 44, X = w - fw - 16, Y = 16; c.save(); c.translate(X, Y); c.beginPath(); c.roundRect(0, 0, fw, fh, 6); c.clip(); for (const [col, a, b, q, r] of FLAG[f]) { c.fillStyle = col; if (q) c.fillRect(a * fw, b * fh, q * fw + 1, r * fh + 1); else { c.beginPath(); c.moveTo(0, 0); c.lineTo(fw * .5, fh / 2); c.lineTo(0, fh); c.fill(); } } c.restore(); }
      if (globalThis.demoOn) { c.restore(); return; }
      if (off) { c.fillStyle = "rgba(10,12,16,.78)"; c.fillRect(0, 0, w, h); }
      c.fillStyle = "#0D0F13"; c.fillRect(0, h - band, w, band);
      c.fillStyle = off ? "#98A2AE" : "#FFFFFF"; c.textBaseline = "middle"; c.textAlign = "center"; let z = 43; do c.font = `700 ${z}px ${FONT}`; while (c.measureText(s.name).width > w - 28 && --z > 20); c.fillText(s.name, w / 2, h - band / 2 + 2);
      if (off) { c.fillStyle = "#FFFFFF"; c.font = `600 34px ${FONT}`; c.fillText("NOT RUNNING", w / 2, (h - band) / 2); }
      c.restore();
    });
    this.tex.needsUpdate = true;
  }
}
