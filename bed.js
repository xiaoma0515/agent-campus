
import * as THREE from "./three-188c.min.js";
import { clock, lampy } from "./day.js";
import { BODY, inside, MORE, SKINS } from "./map3d.js";
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), soft = (k) => k * k * (3 - 2 * k), S = Math.sin, C = Math.cos;
const part = (k, a, b) => soft(clamp((k - a) / (b - a), 0, 1)), mix = (a, b, k) => a + (b - a) * k;
const HEAD = -1.2, FOOT = 1.3, HALF = 0.66, LIE = 0.34, TILT = 0.2;
const U = (() => { const l = [], r = 0.5, z1 = 0.5, n = 10; for (let i = 0; i <= 8; i++) l.push([-HALF, mix(z1, HEAD + r, i / 8), -1, 0]); for (let i = 1; i <= n; i++) { const a = i / n * Math.PI / 2; l.push([-HALF + r - r * C(a), HEAD + r - r * S(a), -C(a), -S(a)]); } const m = l.length; for (let i = 0; i <= 4; i++) if (i) l.push([mix(-HALF + r, HALF - r, i / 4), HEAD, 0, -1]); for (let i = m - 1; i >= 0; i--) if (i < m - 1) l.push([-l[i][0], l[i][1], -l[i][2], l[i][3]]); return l; })();
const rise = ([x, z]) => 0.44 + 0.42 * Math.exp(-(((z + 0.42) / 0.5) ** 2)) - 0.1 * soft(clamp((-0.8 - z) / 0.35, 0, 1));
const mesh = (P, I) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
const strip = (rows, close) => { const P = [], I = [], w = rows[0].length; for (const r of rows) for (const p of r) P.push(...p); for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < w + (close ? 1 : 0); j++) { const a = i * w + j, b = i * w + (j + 1) % w, c = a + w, d = b + w; I.push(a, b, d, a, d, c); } return mesh(P, I); };
const at = (q, out, y) => [q[0] + q[2] * out, y, q[1] + q[3] * out];
const shell = () => strip(U.map((q) => { const h = rise(q); return [at(q, 0.03, 0), at(q, 0.1, h * 0.5), at(q, 0.13, h * 0.94), at(q, 0.1, h), at(q, 0.06, h * 0.95), at(q, 0.03, h * 0.5), at(q, -0.03, 0)]; }));
const lining = () => strip(U.map((q) => { const h = rise(q); return [at(q, 0.055, h * 0.9), at(q, 0.022, h * 0.5), at(q, -0.035, 0)]; }));
const lip = () => strip(U.map((q) => { const h = rise(q); return [at(q, 0.052, h * 0.88), at(q, 0.052, h * 0.955), at(q, 0.075, h * 0.99), at(q, 0.04, h * 0.955)]; }), true);
const slab = (grow, hgt) => { const p = U.map((q) => at(q, grow, 0)), P = [], I = [], n = p.length; for (const y of [0, hgt]) for (const q of p) P.push(q[0], y, q[2]); for (let i = 0; i < n; i++) { const j = (i + 1) % n; I.push(i, i + n, j + n, i, j + n, j); } P.push(0, hgt, -0.3); for (let i = 0; i < n; i++) I.push(2 * n, (i + 1) % n + n, i + n); return mesh(P, I).toNonIndexed(); };
const drape = (v0, v1, up) => { const rows = [], N = 14; for (let j = 0; j <= 16; j++) { const v = mix(v0, v1, j / 16), z = mix(FOOT, -0.4, v), row = []; for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, x = u * mix(HALF - 0.03, 0.46, soft(clamp((z - 0.3) / 0.25, 0, 1))), a = Math.abs(u), hip = Math.max(0, 0.6 - z), body = mix(0.42, 0.67, soft(clamp((0.86 - z) / 0.4, 0, 1))) + hip * S(TILT) * 1.05, wide = mix(0.62, 1.12, soft(clamp((0.62 - z) / 0.4, 0, 1))), h = 0.05 + (body - 0.02) * (1 - soft(clamp((a - wide * 0.62) / 0.42, 0, 1))) + 0.012 * S(z * 11 + u * 5) * (1 - a); row.push([x, h + up - (a > 0.97 ? 0.1 : 0), z]); } rows.push(row); } return strip(rows); };
const moon = () => { const c = document.createElement("canvas"); c.width = 256; c.height = 168; const g = c.getContext("2d"), l = g.createLinearGradient(0, 0, 0, 168); l.addColorStop(0, "#0D1A3E"); l.addColorStop(1, "#263C74"); g.fillStyle = l; g.fillRect(0, 0, 256, 168);
  g.fillStyle = "#FFE9B0"; g.beginPath(); g.arc(128, 84, 44, 0, 7); g.fill(); g.fillStyle = "#14234D"; g.beginPath(); g.arc(150, 72, 40, 0, 7); g.fill(); g.fillStyle = "#FFF6DA"; for (const [x, y, r] of [[40, 40, 4], [72, 122, 3], [206, 118, 4], [222, 46, 3], [186, 28, 2.5], [30, 96, 2.5]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = "srgb"; return t; };
const halo = () => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), l = g.createRadialGradient(64, 64, 20, 64, 64, 64); l.addColorStop(0, "rgba(255,255,255,1)"); l.addColorStop(0.6, "rgba(255,255,255,.38)"); l.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = l; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };
const QUILTS = ["#E2A33C", "#C65A44", "#3F9384", "#5F86C4", "#94628E", "#DB7C96"];
let ready = false;
function shapes() {
  if (ready) return; ready = true; const cloth = () => lampy(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 0.5), add = (k, g, m) => { MORE[k] = g; SKINS[k] = m; }, light = (o) => new THREE.MeshBasicMaterial(o);
  add("bedShell", shell(), cloth()); add("bedLining", lining(), cloth()); add("bedLip", lip(), light({ side: THREE.DoubleSide })); add("bedSlab", slab(0.03, 1), cloth()); add("bedPad", slab(-0.05, 1), cloth());
  add("bedQuilt", drape(0, 0.93, 0), cloth()); add("bedFold", drape(0.88, 1, 0.02), cloth());
  add("bedDisc", new THREE.CylinderGeometry(0.5, 0.5, 1, 18), cloth());
  add("bedMoon", new THREE.PlaneGeometry(1, 1), light({ map: moon() })); add("bedHalo", new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), light({ map: halo(), transparent: true, depthWrite: false, blending: 2 }));
}
const M = (x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
export class Bed {
  constructor(p, o, seat, screens, slide = 0) {
    const { x, z, ry } = p.home; shapes(); Object.assign(this, { p, o, x, z, ry, seat, screens, k: 0, up: false, quick: UP, slide, cut: Math.max(0, FOOT + slide - 1.5), parts: [], group: new THREE.Group(), world: new THREE.Group() });
    this.group.position.set(x, 0, z); this.group.rotation.y = ry; this.pillow = { x: x - S(ry) * (0.75 - slide), z: z - C(ry) * (0.75 - slide) };
    const add = (mesh, color, to = this.group) => { const q = { mesh, to, color: new THREE.Color(color), m: M(0, 0, 0, 1, 1, 1), off: true }; this.parts.push(q); return q; }, c = seat.color, tone = QUILTS[[...p.name].reduce((a, q) => (a * 31 + q.codePointAt(0)) >>> 0, 7) % QUILTS.length];
    this.q = { foot: add("bedDisc", "#23292F"), stem: add("bedDisc", "#555E68"), pan: add("box", c), back: add("box", c), slab: add("bedSlab", "#2B323A"), pad: add("bedPad", "#E9E1D4"), rest: add("box", "#E9E1D4"), leg: add("box", "#E9E1D4"), shell: add("bedShell", c), lining: add("bedLining", "#C9BBA6"), lip: add("bedLip", "#FFC98A"), pillow: add("box", "#FBF8F2"), quilt: add("bedQuilt", tone), fold: add("bedFold", "#F4EEE3"), halo: add("bedHalo", "#7A4A1E") };
    this.moons = screens.map(() => add("bedMoon", "#FFFFFF", this.world)); this.set(0);
  }
  get top() { return mix(3.4, 2.1, part(this.k, 0.16, 0.5)); }
  get part() { return Math.ceil(part(this.k, 0.4, 0.9) * 4) / 4; }
  set(k, t = 0) {
    this.k = k; this.group.visible = k > 0; const q = this.q, K = 1.32, go = new THREE.Matrix4().makeTranslation(0, 0, this.slide * part(k, 0.16, 0.5)), show = (e, on, m, stay) => { e.off = !on; if (on) e.m = stay ? m : go.clone().multiply(m); }, turn = this.seat.ry - this.ry - Math.PI, tw = turn * (1 - part(k, 0.08, 0.2));
    const lie = part(k, 0.16, 0.5), low = part(k, 0.2, 0.5), wide = part(k, 0.34, 0.56), up = part(k, 0.46, 0.72), soften = part(k, 0.42, 0.6), puff = part(k, 0.58, 0.72), cover = part(k, 0.68, 0.96), hinge = mix(-0.33, 0.4, lie), y = mix(0.5 * K, LIE - 0.13, low);
    const spin = new THREE.Matrix4().makeRotationY(tw), S1 = (m) => spin.clone().multiply(m);
    show(q.foot, k < 0.5, S1(M(0, 0.05, 0, 0.79 * (1 - 0.3 * low), 0.066, 0.79 * (1 - 0.3 * low)))); show(q.stem, k < 0.5, S1(M(0, y / 2, 0, 0.13, Math.max(0.02, y - 0.05), 0.13)));
    show(q.pan, k < 0.62, S1(M(0, y, mix(0, 0.5, lie), mix(0.56 * K, 1.1, wide), mix(0.12 * K, 0.12, low), mix(0.54 * K, 0.95, lie))));
    const L = mix(0.6 * K, 1.42, part(k, 0.26, 0.52)), a = mix(0, Math.PI / 2 - 0.02, lie), hy = y + mix(0.13, 0, lie), hz = mix(-0.27 * K, hinge, lie);
    show(q.back, k < 0.62, S1(M(0, hy + C(a) * L / 2, hz - S(a) * L / 2, mix(0.52 * K, 1.1, wide), L, 0.13, -a)));
    show(q.slab, wide > 0.02, M(0, 0.1, 0.42 * (1 - wide), mix(0.6, 1, wide), 0.13, mix(0.45, 1, wide)));
    show(q.pad, soften > 0.02, M(0, 0.2, 0, 1, 0.14 * soften, 1)); show(q.leg, wide > 0.05, M(0, 0.25, mix(0.1, 0.8, wide) - this.cut / 2, 1.04, 0.16, 1 - this.cut));
    const raise = up; show(q.rest, soften > 0.05, M(0, LIE - 0.06 + 0.13 * raise, -0.3, 1.18, 0.2, 1.42, TILT * raise));
    show(q.shell, up > 0.01, M(0, 0.12, 0, 1, up, 1)); show(q.lining, up > 0.01, M(0, 0.12, 0, 1, up, 1)); show(q.lip, up > 0.05, M(0, 0.12, 0, 1, up, 1));
    q.lip.color.set("#FFC98A").multiplyScalar(0.25 + 0.75 * part(k, 0.6, 0.8));
    show(q.pillow, puff > 0.02, M(0, LIE + 0.25, -0.86, 1.02 * mix(0.5, 1, puff), 0.24 * puff, 0.5 * mix(0.6, 1, puff), TILT + 0.12));
    const br = 1 + 0.018 * S(t * 1.5) * cover, z = mix(0.12, 1, cover), high = mix(0.48, 1, part(-(FOOT - (FOOT + 0.4) * z), -0.6, 0.1)), s = 1 - this.cut / 1.7, Q = M(0, LIE - 0.03, FOOT * (1 - z) * s - 0.4 * (1 - s), 1, br * high, z * s); show(q.quilt, cover > 0.01, Q); show(q.fold, cover > 0.01, Q);
    show(q.halo, up > 0.02, M(0, 0.055, -0.3, 2.7, 1, 3.1)); q.halo.color.set("#8A5522").multiplyScalar(up);
    const m = part(k, 0.02, 0.14); this.moons.forEach((e, i) => { const s = this.screens[i]; show(e, m > 0.01, s.m.clone().multiply(M(0, s.h / 2, 0.047, s.w - 0.05, (s.h - 0.05) * m, 1)), true); });
  }
}
export function doze(p, k, t, how = 0, waking = false, jump = false) {
  const { rig: r } = p, B = BODY; r.begin("bed", t, jump);
  const lie = part(k, 0.16, 0.5), yawn = waking ? 0 : part(k, 0, 0.06) * (1 - part(k, 0.14, 0.26)), down = part(k, 0.5, 0.75), b = S(t * 1.5), side = p.side;
  r.reset(); r.shadow.off = true; r.hip.position.set(0, mix(0.48, (LIE + 0.29) / B, lie), mix(0.09, (0.64 + p.bed.slide) / B, lie)); for (const j of r.legs) { j.rotation.x = -1.5; j.scale.y = 1 - (0.42 + p.bed.cut * 0.9) * lie; }
  r.lean(mix(-0.04, -(Math.PI / 2 - TILT) + 0.01 * b, lie)); const tuck = lie * (how === 1 ? 0.05 : how === 3 ? 0.07 : 0.13); r.arms.forEach((j, i) => { j.position.x = (i ? 1 : -1) * (0.36 - tuck * 1.15); });
  const rest = [[0, 0.1, 0.02, -0.12], [1, 0.1, 0.02, -0.12]]; for (const [i, x, z, e] of rest) r.arm(i, x, z, e);
  if (yawn > 0.01) for (const i of [0, 1]) r.arm(i, 0, 2.6 * yawn, 0, 0.5 * yawn);
  else if (lie < 1) for (const i of [0, 1]) r.arm(i, -0.5 * (1 - lie), 0.1, -0.7 * (1 - lie));
  if (down > 0) {
    if (how === 1) for (const i of [0, 1]) r.arm(i, 0.25 * down, 2.55 * down, 0, 1.75 * down);
    if (how === 2) for (const i of [0, 1]) r.arm(i, -0.95 * down, -0.35 * down, -1.05 * down, -0.4 * down);
    if (how === 3) { r.arm(side > 0 ? 1 : 0, -0.55 * down, 0.95 * down, 0.35 * down, -0.2 * down); }
  }
  r.head.rotation.set(0.12 * lie + 0.03 * b - 0.3 * yawn, (how === 3 ? 0.55 : how === 2 ? 0.4 : how === 1 ? 0 : -0.25) * side * down, 0);
  r.face(lie > 0.3 || yawn > 0.3 ? "shut" : "open", yawn > 0.3 ? "talk" : lie > 0.9 && how === 0 && b > 0 ? "talk" : how === 1 ? "smile" : "flat", yawn > 0.3 ? "up" : "calm", t);
  p.gear(part(k, 0.52, 0.62) > 0.5, how); r.plant(); if (k > 0.97) { p.snores(t); } r.blend(t);
}
export function getUp(p) { p.rig.arms.forEach((j, i) => { j.position.x = (i ? 1 : -1) * 0.36; }); for (const j of p.rig.legs) j.scale.y = 1; p.gear(false, 0); }
const FROM = 22 * 60, TO = 7 * 60, REST = 600, DOWN = 6, UP = 2, SNAP = 0.45;
const WIDE = 0.8, BACK = 1.32, SLIDE = 0.6;
const own = (p) => p.phase / 20;
export const late = (ms, early = 0) => { const [a, b] = clock(ms).split(":").map(Number), m = a * 60 + b; return m >= FROM + early * 20 || m < TO + early * 8; };
export function fitBed(o, home, chair) {
  const { chairs = [], screens = [] } = o.group?.userData || {}, { x, z, ry } = home; if (!chair || chair === "front" || chair === "boss") return null;
  const c = chairs.find(({ m }) => Math.hypot(m.elements[12] - x, m.elements[14] - z) < 0.5); if (!c) return null;
  const a = o.r.rot * Math.PI / 180, dx = x - o.r.x, dz = z - o.r.z, u = dx * C(a) + dz * S(a), v = dz * C(a) - dx * S(a), f = C(ry + a) < 0 ? -1 : 1;
  const free = (back) => {
    const box = [u - WIDE, Math.min(v - f * back, v + f * 0.45), u + WIDE, Math.max(v - f * back, v + f * 0.45)];
    if (o.solids.some(([x0, z0, x1, z1]) => x0 < box[2] - 0.02 && x1 > box[0] + 0.02 && z0 < box[3] - 0.02 && z1 > box[1] + 0.02 && !((x0 + x1) / 2 > u - 0.5 && (x0 + x1) / 2 < u + 0.5 && Math.abs((z0 + z1) / 2 - v) < 0.6 && x1 - x0 < 0.95))) return false;
    return o.r.shape === "open" || [-1, 1].every((i) => [0, back + 0.08].every((j) => inside([x + i * WIDE * C(ry) - j * S(ry), z - i * WIDE * S(ry) - j * C(ry)], o.shape)));
  };
  let slide = 0; while (!free(BACK - slide)) if ((slide += 0.1) > SLIDE + 0.01) return null;
  const ahead = screens.filter(({ m: { elements: e } }) => { const i = e[12] - x, j = e[14] - z, far = i * S(ry) + j * C(ry); return far > 0.6 && far < 2.2 && Math.abs(i * C(ry) - j * S(ry)) < 1; });
  return { ry: Math.atan2(c.m.elements[8], c.m.elements[10]), color: c.color, screens: ahead, cut: c.cut, slide };
}
export class Dorm {
  constructor(map, who) { this.map = map; this.who = who; this.asleep = new Set(); this.holed = new Set(); this.last = 0; }
  get beds() { return this.map.crowd.beds; }
  clear() { this.beds.clear(); this.asleep.clear(); this.holed.clear(); this.last = 0; this.sig = ""; }
  get solids() { return [...this.beds].flatMap((b) => [{ x: b.x, z: b.z, r: 0.75 }, { ...b.pillow, r: 0.75 }]); }
  sleepy(p, now, ms) {
    if (this.map.by && this.map.by === this.who(p.s)) { p.upTill = now + 120000; return false; }
    return p.state === "done" && !p.s.agents?.length && !p.on && !p.party && !p.fan && !p.led && !p.move && !p.hit && !p.tell && now > (p.upTill || 0) && ms / 1000 - (p.s.t || 0) > REST && late(ms, own(p));
  }
  roused(p) {
    if (p.hit) return p.hit.n ? 180000 : 20000 + own(p) * 20000;
    return this.map.by === this.who(p.s) ? 120000 : p.on || p.led || p.tell ? 60000 : p.state !== "done" || p.s.agents?.length || !this.map.crowd.all.has(p) ? 1 : 0;
  }
  wake(p, now, rest) {
    this.asleep.delete(p); p.late = false; p.upTill = now + rest; const b = p.bed; if (!b) return; b.up = true;
    if (p.hit) b.quick = SNAP;
    if (p.hit || p.on || !this.map.crowd.all.has(p)) this.leave(b);
  }
  leave(b) { if (b.p.bed === b) { b.p.bed = null; getUp(b.p); } b.up = true; b.quick = Math.min(b.quick, 1); }
  settle(p, o) {
    this.asleep.add(p); p.late = true; const q = fitBed(o, p.home, p.chair); if (!q) return;
    const near = (b) => { const i = b.x - p.home.x, j = b.z - p.home.z, s = S(p.home.ry), c = C(p.home.ry), side = Math.abs(i * c - j * s), along = i * s + j * c, back = C(b.ry - p.home.ry) < 0; return side < WIDE * 2 && (back ? along > -(BACK * 2 - b.slide - q.slide) && along < 0 : Math.abs(along) < BACK + 0.5); };
    if ([...this.beds].some(near)) return;
    this.beds.add(p.bed = new Bed(p, o, { ry: q.ry, color: q.color }, q.screens, q.slide));
  }
  step(now, still = false, ms = campusNow()) {
    const m = this.map, dt = (now - this.last) / 1000, snap = still || !this.last || dt > 5; this.last = now;
    for (const p of [...this.asleep]) { const rest = this.roused(p); if (rest) this.wake(p, now, rest); }
    if (snap || now - this.looked > 1000) {
      this.looked = now;
      for (const p of [...this.asleep]) if (!late(ms, own(p))) this.wake(p, now, 1);
      const w = m.walk?.on ? m.walk : null; let n = 0;
      for (const o of m.rooms.values()) for (const p of o.crew.values()) if (!p.late && !p.bed && (snap || !n) && this.sleepy(p, now, ms) && !(w && Math.hypot(p.home.x - S(p.home.ry) * 0.4 - w.x, p.home.z - C(p.home.ry) * 0.4 - w.z) < 1.5)) { this.settle(p, o); n++; }
    }
    let busy = false;
    for (const b of this.beds) {
      if (b.p.bed === b && Math.hypot(b.p.group.position.x - b.x, b.p.group.position.z - b.z) > 0.3) this.leave(b);
      const to = b.up ? 0 : 1, v = b.up ? 1 / b.quick : 1 / DOWN;
      if (b.k !== to) { const jump = snap || m.out(b); b.jump ||= jump; b.k = jump ? to : clamp(b.k + (b.up ? -v : v) * dt, 0, 1); busy = true; }
      if (b.up && b.k <= 0) { this.beds.delete(b); if (b.p.bed === b) { b.p.bed = null; getUp(b.p); } } else { b.set(b.k, still ? 0.4 : now / 1000 + b.p.phase); if (b.p.bed === b) b.p.top = b.top; }
    }
    if (this.hide() | this.dim()) m.moved();
    return busy;
  }
  lie(p, t, still) { const b = p.bed; p.group.position.set(b.x, 0, b.z); p.group.rotation.y = b.ry; doze(p, b.k, still ? 0.4 : t + p.phase, Math.floor(own(p) * 97) % 4, b.up, still || b.jump); b.jump = false; }
  dim() { const sig = [...this.asleep].map((p) => p.name).join() + [...this.beds].map((b) => [b.x, b.z, b.part]).join(); if (sig === (this.sig || "")) return false; this.sig = sig; this.map.lamps(); return true; }
  hide() {
    const by = new Map(); let any = false; for (const b of this.beds) by.set(b.o, [...(by.get(b.o) || []), b]);
    for (const o of new Set([...by.keys(), ...this.holed])) {
      const geo = o.group?.children.find((e) => e.userData.solid)?.geometry; if (!geo?.index) continue;
      const cuts = (by.get(o) || []).map((b) => o.group.userData.chairs.find(({ m }) => Math.hypot(m.elements[12] - b.x, m.elements[14] - b.z) < 0.5)?.cut).filter(Boolean), sig = cuts.map((c) => c[0]).join(), was = geo.userData.holes ||= { sig: "", l: new Map() };
      if (cuts.length) this.holed.add(o); else this.holed.delete(o);
      if (was.sig === sig) continue;
      const I = geo.index; for (const [a, l] of was.l) I.array.set(l, a); was.l.clear(); was.sig = sig; any = true;
      for (const [a, b] of cuts) { was.l.set(a, I.array.slice(a, b)); I.array.fill(0, a, b); }
      I.needsUpdate = true; this.map.changed = true;
    }
    return any;
  }
}
