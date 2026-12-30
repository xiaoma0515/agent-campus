
import * as THREE from "./three-188c.min.js";
const HUE = { new: ["#FF2338", "#FF2338", "#FF4A55"], seen: ["#9C1828", "#9C1828", "#9C1828"], warn: ["#F5A524", "#F59A10", "#FFB63A"] };
const INK = { new: ["#D3132B", "#FFFFFF", "#FFE1E1"], seen: ["#1A0C10", "#FFFFFF", "#E5B9BD"], warn: ["#F5A524", "#1A1204", "#3D2A05"] };
const W = 11, H = 3.5, Y = 2.4, PX = 160, HIGH = [15, 40], RISE = 500;
const FONT = "\"Noto Sans SC\", \"PingFang SC\", \"Microsoft YaHei\", sans-serif";
const calm = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)") || { matches: false };
const flat = (color, more = {}) => new THREE.MeshBasicMaterial({ color, toneMapped: false, side: THREE.DoubleSide, ...more });
const glow = (color, opacity, more = {}) => flat(color, { transparent: true, opacity, blending: 2, depthWrite: false, ...more });
function fade(pow) {
  const c = document.createElement("canvas"); c.width = 4; c.height = 256; const q = c.getContext("2d"), l = q.createLinearGradient(0, 0, 0, 256);
  for (let i = 0; i <= 10; i++) { const v = Math.round(255 * (i / 10) ** pow); l.addColorStop(i / 10, `rgb(${v},${v},${v})`); }
  q.fillStyle = l; q.fillRect(0, 0, 4, 256); return new THREE.CanvasTexture(c);
}
export function buildBeacon(shape) {
  const xs = shape.map((q) => q[0]), zs = shape.map((q) => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, z = Math.min(...zs) - 0.35, top = Y + H + 0.18, group = new THREE.Group();
  const add = (geo, mat, x, y, zz, to = group) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, zz); to.add(m); return m; }, box = (w, hh, d, ...r) => add(new THREE.BoxGeometry(w, hh, d), ...r);
  const strip = flat("#FFF"), halo = glow("#FFF", 0.3), wash = glow("#FFF", 0.2), dark = flat("#14181D"), steel = flat("#59626B"), dome = flat("#FFF"), beam = glow("#FFF", 0.55, { map: fade(1.6) }), pillar = [0.85, 0.34].map((o) => glow("#FFF", o, { map: fade(1.25) }));
  shape.forEach((a, i) => {
    const b = shape[(i + 1) % shape.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.02) return;
    for (const [w, hh, mat, y] of [[0.16, 0.12, strip, 1.06], [0.7, 0.5, halo, 1.05]]) box(l + w * 0.6, hh, w, mat, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2).rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  });
  const s = new THREE.Shape(shape.map(([x, zz]) => new THREE.Vector2(x, -zz))); add(new THREE.ShapeGeometry(s), wash, 0, 0.14, 0).rotation.x = -Math.PI / 2;
  const cv = document.createElement("canvas"); cv.width = W * PX; cv.height = H * PX; const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  for (const k of [-1, 1]) box(0.26, Y + 0.3, 0.26, steel, cx + k * W * 0.36, (Y + 0.3) / 2, z - 0.1);
  box(W + 0.36, H + 0.36, 0.3, dark, cx, Y + H / 2, z - 0.06);
  const face = new THREE.MeshBasicMaterial({ map, toneMapped: false }), sheet = new THREE.PlaneGeometry(W, H); add(sheet, face, cx, Y + H / 2, z + 0.11); add(sheet, face, cx, Y + H / 2, z - 0.23).rotation.y = Math.PI;
  const lamp = new THREE.Group(); group.add(lamp); add(new THREE.CylinderGeometry(0.75, 0.85, 0.35, 28), dark, cx, top + 0.17, z, lamp);
  add(new THREE.SphereGeometry(0.62, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), dome, cx, top + 0.34, z, lamp).scale.y = 1.35;
  const spin = new THREE.Group(); spin.position.set(cx, top + 0.72, z); lamp.add(spin);
  for (const k of [-1, 1]) add(new THREE.CylinderGeometry(0.22, 1.9, 13, 24, 1, true), beam, k * 6.5, 0, 0, spin).rotation.z = k * Math.PI / 2;
  const posts = [0.55, 1.5].map((r, i) => add(new THREE.CylinderGeometry(r, r, 1, 28, 1, true), pillar[i], cx, 0, z, lamp));
  return { group, cx, z, top, strip, halo, wash, dome, beam, pillar, posts, spin, lamp, cv, map };
}
const veiled = ["ALARM", "Leave demo mode to see it"];
const fit = (c, t, w) => { if (c.measureText(t).width <= w) return t; while (t && c.measureText(`${t}…`).width > w) t = t.slice(0, -1); return `${t}…`; };
export function write(b, rows, tone) {
  const c = b.cv.getContext("2d"), { width: w, height: hh } = b.cv, [bg, big, small] = INK[tone];
  c.fillStyle = bg; c.fillRect(0, 0, w, hh); if (tone === "seen") { c.strokeStyle = "#D3132B"; c.lineWidth = 18; c.strokeRect(9, 9, w - 18, hh - 18); }
  c.textBaseline = "alphabetic";
  rows.forEach((t, i) => { c.fillStyle = i < 2 ? big : small; c.font = `${i < 2 ? 700 : 400} ${[176, 104, 76][i]}px ${FONT}`; c.fillText(fit(c, t || "", w - 128), 64, [208, 356, 482][i]); });
  b.map.needsUpdate = true;
}
export class Beacon {
  constructor(map) { Object.assign(this, { map, g: null, at: null, b: null, shape: "", sig: "", t0: 0 }); }
  get on() { return !!this.b; }
  data(list, at) { this.g = list.find((g) => g.tone !== "fine") || null; this.at = at; this.settle(); }
  room() { return this.g && this.at && [...this.map.rooms.values()].find((o) => o.host === this.at.host && o.r.name === this.at.name); }
  flag(o) { return this.b && o === this.o ? { tone: this.g.tone, text: this.g.short } : null; }
  over(o, left) { const b = this.b; return b && o === this.o ? [left ? b.cx - W / 2 : b.cx, left ? Y + H + 0.25 : b.top + 2.2, b.z] : null; }
  settle() {
    const m = this.map; if (!m.P) return;
    const o = this.room(), shape = o ? JSON.stringify(o.shape) : "", was = this.sig;
    if (shape !== this.shape) { this.clear(); this.shape = shape; if (o) { this.b = buildBeacon(o.shape); m.actors.add(this.b.group); this.t0 = 0; } }
    this.o = o; const sig = this.b ? JSON.stringify([this.g.tone, this.g.rows, !!globalThis.demoOn]) : "";
    if (sig === was) return;
    this.sig = sig;
    if (this.b) {
      const t = this.g.tone, [a, h, d] = HUE[t], b = this.b; if (this.tone !== t && t === "new") this.t0 = 0; this.tone = t;
      write(b, globalThis.demoOn ? veiled : this.g.rows, t); b.strip.color.set(a); for (const x of [b.halo, b.wash, b.beam, ...b.pillar]) x.color.set(h); b.dome.color.set(d);
      b.lamp.visible = t !== "warn"; b.spin.visible = t === "new"; for (const p of b.posts) p.visible = t === "new"; this.pose(0);
    }
    m.redraw = true; m.paintLabels(); m.wake();
  }
  clear() {
    if (!this.b) return;
    this.map.actors.remove(this.b.group); this.b.group.traverse((e) => { e.geometry?.dispose(); e.material?.map?.dispose(); e.material?.dispose(); }); this.b = this.o = null; this.sig = ""; this.tone = "";
  }
  pose(s) {
    const b = this.b, live = this.tone === "new", k = live ? 0.62 + 0.38 * Math.sin(s * 4.2) : 0.5, dim = this.tone === "seen" ? 0.35 : 1;
    b.halo.opacity = (0.16 + 0.3 * k) * dim; b.wash.opacity = (live ? 0.1 + 0.18 * k : 0.08) * dim; b.pillar[1].opacity = 0.2 + 0.22 * k; b.spin.rotation.y = -s * 3.4;
  }
  step(now) {
    if (!this.b || this.tone !== "new") return "";
    if (!this.t0) this.t0 = now;
    const w = this.map.walk, tall = HIGH[w?.on && !w.dive?.out ? 1 : 0] * (calm.matches ? 1 : Math.min(1, 0.02 + (now - this.t0) / RISE));
    for (const p of this.b.posts) { p.scale.y = tall; p.position.y = this.b.top + 0.5 + tall / 2; }
    this.pose(calm.matches ? 0 : now / 1000);
    return calm.matches ? "" : "awake";
  }
}
