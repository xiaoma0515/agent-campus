
import * as THREE from "./three-188c.min.js";
import { band, buildSky, climb, inside, level, outdoors, placed, rim, stout, terrace, yardOf } from "./map3d.js";
import * as house from "./house.js";
import { Fly } from "./fly.js";
import { ring, within } from "./market.js";
import { Mouse } from "./mouse.js";
import { bump, openRoad } from "./car.js";
import { Drive } from "./drive.js";
import { Ride } from "./ride.js";
import { WalkHud } from "./walkhud.js";
export const EYE = 2.43;
const FOV = 62, NEAR = 0.1, PPM = 40;
const BODY = 0.25, CELL = 0.2, FAR = 1;
const PAD = 50;
const WIDE = 0.9, RISE = 2.4;
const SPEED = 8, RUN = 14, AUTO = 10, SIDE = 1.6, TURN = 1.2, UP = 1.2;
const TALK = 5;
const START = 0.09, SPIN = 0.12;
const SHY = 0.35;
const SETTLE = 0.16;
const JUMP = 1.8, FALL = 17.8, LEDGE = 0.05;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t);
const wrap = (a) => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
const MOVES = { KeyW: "go", ArrowUp: "go", KeyS: "back", ArrowDown: "back", KeyA: "left", KeyD: "right", ArrowLeft: "ccw", ArrowRight: "cw", ShiftLeft: "run", ShiftRight: "run", KeyC: "down" };
export function runs(p, doors) {
  const len = p.map((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }), tot = len.reduce((a, b) => a + b, 0), out = [];
  const cuts = doors.flatMap((q) => [0, tot, -tot].map((o) => [q.s - q.gap / 2 + o, q.s + q.gap / 2 + o]));
  let s = 0;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], L = len[i];
    let l = [[0, L]];
    for (const [c0, c1] of cuts) l = l.flatMap(([u, v]) => (c1 - s <= u || c0 - s >= v ? [[u, v]] : [[u, c0 - s], [c1 - s, v]].filter(([m, n]) => n - m > 0.02)));
    for (const [u, v] of l) out.push([u, v].flatMap((k) => [a[0] + (b[0] - a[0]) * k / L, a[1] + (b[1] - a[1]) * k / L]));
    s += L;
  });
  return out;
}
const toSeg = (x, z, [a, b, c, d]) => { const u = c - a, v = d - b, k = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v || 1), 0, 1); return Math.hypot(a + u * k - x, b + v * k - z); };
const cross = (a, b, c, d, [e, f, g, h]) => { const o = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px); return o(a, b, c, d, e, f) * o(a, b, c, d, g, h) < 0 && o(e, f, g, h, a, b) * o(e, f, g, h, c, d) < 0; };
function upTo(p, shape, k) {
  const out = [p[0]]; let left = inside(p[0], shape) ? Infinity : -1;
  for (let i = 1; i < p.length; i++) {
    const [a, b] = p[i - 1], [c, d] = p[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 0.1)), L = Math.hypot(c - a, d - b) / n;
    for (let j = 1; j <= n; j++) {
      const q = [a + (c - a) * j / n, b + (d - b) * j / n], here = inside(q, shape);
      if (!here) left = Math.min(left, -1); else if (left < 0) left = k; else if ((left -= L) <= 0) return [...out, q];
    }
    out.push(p[i]);
  }
  return out;
}
export class Ground {
  constructor(P, rooms, office, props, trees = []) {
    const [x0, z0, x1, z1] = P.box, x = this.x = x0 - 16, z = this.z = z0 - 16, nx = this.nx = Math.ceil((x1 + 16 - x) / CELL), nz = this.nz = Math.ceil((z1 + 16 - z) / CELL);
    this.P = P; this.grass = false;
    this.far = new Float32Array(nx * nz);
    this.lid = new Float32Array(nx * nz).fill(Infinity);
    for (const p of [...P.buildings.map((B) => B.out), ...P.paths.map((q) => band(q)), ...(P.office ? [terrace(P.office)] : []), ...yardOf(P)]) this.fill(p);
    for (let i = nx; i < nx * (nz - 1); i++) if (!this.far[i] && (this.far[i - 1] && this.far[i + 1] || this.far[i - nx] && this.far[i + nx])) this.far[i] = FAR;
    this.deck = Uint8Array.from(this.far, (d) => (d ? 1 : 0));
    this.far.forEach((d, i) => { if (d) this.lid[i] = 0; });
    this.walls = [];
    const wall = (p, doors, t, tall, top) => { const segs = runs(p, doors); for (const s of segs) this.keep(Math.min(s[0], s[2]), Math.min(s[1], s[3]), Math.max(s[0], s[2]), Math.max(s[1], s[3]), (u, v) => toSeg(u, v, s) - t / 2, top); if (tall) this.walls.push({ segs: tall === true ? segs : segs.filter(tall), box: this.boxOf(p) }); };
    for (const B of P.buildings) { wall(B.out, B.gates, 0.8, true); for (const h of B.halls) if (!h.bare) h.cozy ? wall(h.out, h.doors.map((q) => ({ ...q, gap: q.gap + 0.9 })), 1.5, h.solid) : h.kline ? wall(h.out, h.doors.map((q) => ({ ...q, gap: q.gap - 0.5 })), 0.8, false) : wall(h.out, h.doors, 0.6, true); }
    const block = function (r, l) { for (const [a, b, c, d, high] of l) { const q = placed(r, [[a, b], [c, b], [c, d], [a, d]]), top = r.boss ? Math.max(0, high - climb(P, (q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2)) : high, n = [r.x, r.z], k = r.rot * Math.PI / 180, C = Math.cos(k), S = Math.sin(k), e = this.boxOf(q); this.keep(...e, (u, v) => { const m = (u - n[0]) * C + (v - n[1]) * S, w = (v - n[1]) * C - (u - n[0]) * S; return Math.hypot(Math.max(a - m, 0, m - c), Math.max(b - w, 0, w - d)); }, top); } };
    for (const o of rooms) { if (o.wall) wall(o.wall.p, o.wall.doors, o.wall.t, false, o.wall.h); block.call(this, o.r, o.solids); }
    this.inside = new Uint8Array(nx * nz); rooms.forEach((o, i) => { const { r } = o, k = r.boss ? 1 + 0.94 / r.w : 1; if (o.wall || r.boss) this.fill(o.shape.map(([u, v]) => [r.x + (u - r.x) * k, r.z + (v - r.z) * k]), this.inside, Math.min(254, i + 1)); });
    if (P.market) this.fill(ring(P.market), this.inside, 255);
    if (office) block.call(this, { x: 0, z: 0, rot: 0 }, office);
    const { home } = P;
    if (home) {
      block.call(this, { x: 0, z: 0, rot: 0 }, house.RECTS.map(([a, b, c, d]) => [home.x + a, home.z + b, home.x + c, home.z + d, Infinity]));
      this.lid.forEach((h, k) => { if (h === Infinity && this.deck[k]) { const y = house.roof(home, ...this.at(k)); if (y) this.lid[k] = y; } });
      for (const [a, b, c, d] of house.RECTS.slice(0, 3)) { const p = [[a, b], [c, b], [c, d], [a, d]].map(([u, v]) => [home.x + u, home.z + v]); this.walls.push({ segs: p.map((q, i) => [...q, ...p[(i + 1) % 4]]), box: this.boxOf(p) }); }
    }
    for (const q of props) this.keep(q.x - q.r, q.z - q.r, q.x + q.r, q.z + q.r, (u, v) => Math.max(0, Math.hypot(u - q.x, v - q.z) - q.r * 0.85));
    this.beams = P.buildings.flatMap((B) => [[B.out, B.gates], ...B.halls.filter((h) => !h.bare).map((h) => [h.out, h.doors || []])]).flatMap(([p, l]) => l.map((q) => { const s = p.map((a, i) => [...a, ...p[(i + 1) % p.length]]).reduce((m, e) => (toSeg(q.x, q.z, e) < toSeg(q.x, q.z, m) ? e : m)), u = s[2] - s[0], w = s[3] - s[1], k = ((q.gap || 0) / 2 + 1.5) / (Math.hypot(u, w) || 1); return [q.x - u * k, q.z - w * k, q.x + u * k, q.z + w * k]; }));
    if (P.track) { const [a, b] = P.track.ramp.posts; this.beams.push([a.x, a.z, b.x, b.z]); }
    if (home) this.beams.push(...house.beams(home));
    this.reach();
    this.more = () => {
      const t = P.track, far = t?.lap.box || [x, z, x, z], over = (v) => Math.max(PAD, Math.ceil(v / CELL)), L = over(x - far[0] + 10), U = over(z - far[1] + 10), n = nx + L + over(far[2] + 10 - x - nx * CELL), m = nz + U + over(far[3] + 20 - z - nz * CELL);
      const g = Object.create(Ground.prototype), copy = (from, to) => { for (let j = 0; j < nz; j++) to.set(from.subarray(j * nx, (j + 1) * nx), (j + U) * n + L); return to; };
      Object.assign(g, { P, grass: true, x: x - L * CELL, z: z - U * CELL, nx: n, nz: m, walls: this.walls, beams: this.beams, deck: copy(this.deck, new Uint8Array(n * m)), inside: copy(this.inside, new Uint8Array(n * m)), far: copy(this.far, new Float32Array(n * m)), lid: copy(this.lid, new Float32Array(n * m)) });
      for (let i = 0; i < n * m; i++) if (!g.deck[i]) { g.far[i] = FAR; g.lid[i] = 0; }
      for (const B of P.buildings) g.shell(B);
      if (office) block.call(g, { x: 0, z: 0, rot: 0 }, office);
      if (home) block.call(g, { x: 0, z: 0, rot: 0 }, house.rows(home));
      for (const q of trees) if (q.seg) g.keep(...g.boxOf([q.seg.slice(0, 2), q.seg.slice(2)]).map((v, i) => v + (i < 2 ? -q.r : q.r)), (u, v) => Math.max(0, toSeg(u, v, q.seg) - q.r)); else g.keep(q.x - q.r, q.z - q.r, q.x + q.r, q.z + q.r, (u, v) => Math.max(0, Math.hypot(u - q.x, v - q.z) - q.r), q.top);
      g.reach(); return g;
    };
  }
  get wild() { return this.grass ? this : (this.field ||= this.more()); }
  lawn(x, z) { const k = this.cell(x, z); return k < 0 || !this.deck[k]; }
  astray(x, z) { return this.lawn(x, z) && !this.near(x, z); }
  level(x, z, car) { return level(this.P, x, z, car); }
  shell(B) {
    const t = stout(B);
    for (const [a, b, c, d] of runs(B.out, B.gates)) {
      const L = Math.hypot(c - a, d - b), u = (c - a) / L, v = (d - b) / L, k = inside([(a + c) / 2 - v * 0.2, (b + d) / 2 + u * 0.2], B.out) ? 1 : -1, p = [[a, b], [c, d], [c + v * k * t, d - u * k * t], [a + v * k * t, b - u * k * t], [a - v * k * 0.4, b + u * k * 0.4], [c - v * k * 0.4, d + u * k * 0.4]];
      this.keep(...this.boxOf(p), (x, z) => { const m = (x - a) * u + (z - b) * v, w = ((x - a) * v - (z - b) * u) * k; return Math.hypot(Math.max(-m, 0, m - L), Math.max(-w - 0.4, 0, w - t)); });
    }
  }
  boxOf(p) { const xs = p.map((q) => q[0]), zs = p.map((q) => q[1]); return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]; }
  fill(p, far = this.far, v0 = FAR) {
    const { x, z, nx, nz } = this, [, b, , d] = this.boxOf(p);
    for (let j = Math.max(0, Math.floor((b - z) / CELL)); j <= Math.min(nz - 1, (d - z) / CELL); j++) {
      const v = z + (j + 0.5) * CELL, cut = [];
      p.forEach((a, i) => { const c = p[(i + 1) % p.length]; if (a[1] > v !== c[1] > v) cut.push(a[0] + (v - a[1]) / (c[1] - a[1]) * (c[0] - a[0])); });
      cut.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cut.length; k += 2) { const from = Math.max(0, Math.ceil((cut[k] - x) / CELL - 0.5)), to = Math.min(nx - 1, Math.floor((cut[k + 1] - x) / CELL - 0.5)); if (to >= from) far.fill(v0, j * nx + from, j * nx + to + 1); }
    }
  }
  keep(a, b, c, d, dist, top = Infinity) {
    const { x, z, nx, nz, far, lid } = this, i0 = Math.max(0, Math.floor((a - FAR - x) / CELL)), i1 = Math.min(nx - 1, Math.ceil((c + FAR - x) / CELL)), j1 = Math.min(nz - 1, Math.ceil((d + FAR - z) / CELL));
    for (let j = Math.max(0, Math.floor((b - FAR - z) / CELL)); j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * nx + i; if (far[k] > 0 || lid[k] < top) { const e = Math.max(0, dist(x + (i + 0.5) * CELL, z + (j + 0.5) * CELL)); if (e < far[k]) far[k] = e; if (e < BODY && lid[k] < top) lid[k] = top; } }
  }
  reach() {
    const { nx, far } = this, seen = this.part = new Uint8Array(far.length), stack = new Int32Array(far.length), sizes = [0];
    for (let i = 0; i < far.length; i++) if (!seen[i] && far[i] >= BODY) {
      const id = Math.min(255, sizes.length); let n = 1, size = 0; stack[0] = i; seen[i] = id;
      while (n) { const k = stack[--n]; size++; for (const j of [k - 1, k + 1, k - nx, k + nx]) if (j >= 0 && j < far.length && !seen[j] && far[j] >= BODY) { seen[j] = id; stack[n++] = j; } }
      if (id < 255 || size > sizes[255]) sizes[id] = size;
    }
    this.main = sizes.indexOf(Math.max(...sizes));
  }
  cell(x, z) { const i = Math.floor((x - this.x) / CELL), j = Math.floor((z - this.z) / CELL); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -1 : j * this.nx + i; }
  open(x, z) { const k = this.cell(x, z); return k >= 0 ? this.part[k] === this.main && !(this.grass && rim(this.P, x, z) < BODY) : this.grass && rim(this.P, x, z) >= BODY; }
  at(k) { return [this.x + (k % this.nx + 0.5) * CELL, this.z + (Math.floor(k / this.nx) + 0.5) * CELL]; }
  dist(x, z) {
    const u = clamp((x - this.x) / CELL - 0.5, 0, this.nx - 2), v = clamp((z - this.z) / CELL - 0.5, 0, this.nz - 2), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * this.nx + i, f = this.far;
    const d = (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + this.nx] * (1 - a) + f[k + this.nx + 1] * a) * b; return this.grass ? Math.min(d, rim(this.P, x, z)) : d;
  }
  snap(x, z, most = 30, ok = () => true) {
    const n = Math.ceil(most / CELL); let best = null, d = Infinity;
    if (this.open(x, z) && ok(x, z)) return [x, z];
    for (let r = 1; r <= n && r * CELL < d + CELL; r++) for (let i = -r; i <= r; i++) for (const [a, b] of [[i, -r], [i, r], [-r, i], [r, i]]) {
      const u = x + a * CELL, v = z + b * CELL, e = Math.hypot(a, b) * CELL;
      if (e < d && this.open(u, v) && ok(u, v)) { d = e; best = [u, v]; }
    }
    return best;
  }
  door({ exit: { x, z }, shape, wall }, folk = []) {
    for (const deep of [1.5, 0.8]) { const at = this.snap(x, z, 4, (u, v) => inside([u, v], shape) && Math.hypot(u - x, v - z) > deep && folk.every((q) => Math.hypot(q.x - u, q.z - v) > 1)); if (at) return at; }
    return wall ? null : this.snap(x, z, 4);
  }
  slide(x, z, dx, dz) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.1)), home = this.near(x, z);
    for (let i = 0; i < n; i++) {
      let u = x + dx / n, v = z + dz / n;
      for (let k = 0; k < 4; k++) {
        const d = this.dist(u, v);
        if (d >= BODY) break;
        const gx = this.dist(u + 0.1, v) - this.dist(u - 0.1, v), gz = this.dist(u, v + 0.1) - this.dist(u, v - 0.1), g = Math.hypot(gx, gz);
        if (!g) break;
        u += gx / g * (BODY - d + 0.005); v += gz / g * (BODY - d + 0.005);
      }
      const far = Math.hypot(u - x, v - z), most = Math.hypot(dx, dz) / n;
      if (far > most) { const a = x + (u - x) * most / far, b = z + (v - z) * most / far; if (this.dist(a, b) >= BODY - 0.04) { u = a; v = b; } }
      if (this.dist(u, v) < BODY - 0.04 || !(home ? this.near(u, v) : this.near(u, v, true))) break;
      x = u; z = v;
    }
    return [x, z];
  }
  glide(x, z, dx, dz, feet) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.1)), ok = (u, v) => this.top(u, v) <= feet + LEDGE; let over = this.floor(x, z, feet) > 0;
    if (!over) {
      for (let i = 1; i <= n && !over; i++) { const h = this.top(x + dx * i / n, z + dz * i / n); if (h > feet + LEDGE) break; over = h > 0; }
      if (!over) return this.slide(x, z, dx, dz);
    }
    for (let i = 0; i < n; i++) { const u = x + dx / n, v = z + dz / n; if (ok(u, v)) { x = u; z = v; } else if (ok(u, z)) x = u; else if (ok(x, v)) z = v; else break; }
    return [x, z];
  }
  top(x, z) { const k = this.cell(x, z); return k < 0 || this.grass && rim(this.P, x, z) < 0 ? (this.open(x, z) ? 0 : Infinity) : this.lid[k]; }
  floor(x, z, feet) { const h = this.top(x, z); return h <= feet + LEDGE ? h : 0; }
  near(x, z, any = false) { return [[0, 0], [CELL, 0], [-CELL, 0], [0, CELL], [0, -CELL]].some(([a, b]) => (any ? this.part[this.cell(x + a, z + b)] > 0 : this.open(x + a, z + b))); }
  clear(a, b, least = BODY + 0.1) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 0.15);
    for (let i = 0; i <= n; i++) if (this.dist(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) < least) return false;
    return true;
  }
  route(from, to, folk = null, out = 0) {
    if (!this.astray(...from) && !this.astray(...to)) return this.path(from, to, folk, out);
    const g = this.wild; if (!folk && g.open(...from) && g.open(...to) && g.clear(from, to)) return [from, to];
    const near = (p) => [clamp(p[0], g.x + 1, g.x + g.nx * CELL - 1), clamp(p[1], g.z + 1, g.z + g.nz * CELL - 1)], a = near(from), b = near(to), p = g.path(a, b, folk, out), far = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]) > 0.01;
    return p && [...(far(a, from) ? [from] : []), ...p, ...(far(b, to) ? [to] : [])];
  }
  path(from, to, folk = null, out = 0) {
    const { nx, far, part, main, inside } = this, A0 = folk ? from : this.snap(...from, 6), Z0 = folk ? to : this.snap(...to, 12);
    if (!A0 || !Z0) return null;
    const A = this.cell(...A0), Z = this.cell(...Z0), tx = Z % nx, tz = Math.floor(Z / nx), best = (this.best ||= new Float32Array(far.length)).fill(Infinity), prev = this.prev ||= new Int32Array(far.length), cost = [], cells = [];
    if (A < 0 || Z < 0) return null;
    if (folk && part[Z] !== main && part[A] === main) return this.path(to, from, folk, out)?.reverse() || null;
    const guess = (i) => { const u = Math.abs(i % nx - tx), v = Math.abs(Math.floor(i / nx) - tz); return Math.max(u, v) + 0.414 * Math.min(u, v); };
    const push = (c, k) => { let i = cost.push(c) - 1; cells.push(k); while (i) { const p = (i - 1) >> 1; if (cost[p] <= c) break; cost[i] = cost[p]; cells[i] = cells[p]; i = p; } cost[i] = c; cells[i] = k; };
    const pop = () => { const top = cells[0], c = cost.pop(), k = cells.pop(), n = cost.length; if (n) { let i = 0; for (;;) { let j = 2 * i + 1; if (j >= n) break; if (j + 1 < n && cost[j + 1] < cost[j]) j++; if (cost[j] >= c) break; cost[i] = cost[j]; cells[i] = cells[j]; i = j; } cost[i] = c; cells[i] = k; } return top; };
    const crowd = folk && this.stand(folk.filter((q) => [A0, Z0].every(([x, z]) => Math.hypot(q.x - x, q.z - z) > 0.5))), end = (k) => [A, Z].find((e) => Math.hypot(k % nx - e % nx, Math.floor(k / nx) - Math.floor(e / nx)) * CELL < RISE);
    const ok = (k) => part[k] === main || !!folk && k >= 0 && k < far.length && end(k) !== undefined;
    const slow = folk ? (k) => (part[k] === main ? 1 + Math.max(0, WIDE - far[k]) * 22 + (inside[k] && inside[k] !== inside[A] && inside[k] !== inside[Z] ? (out ? 300 : 12) : 0) : inside[k] === inside[end(k)] ? 200 : 600) + (crowd.get(k) || 0)
      : (k) => 1 + Math.max(0, 0.8 - far[k]) * 3 + (inside[k] ? 2 : 0) + (this.deck[k] ? 0 : 1);
    const done = new Uint8Array(far.length);
    best[A] = 0; prev[A] = -1; push(0, A);
    let seen = 0;
    while (cells.length) {
      const i = pop();
      if (i === Z) break;
      if (done[i]) continue;
      if (out && ++seen > out) return null;
      done[i] = 1;
      for (let d = 0; d < 8; d++) {
        const dx = [1, -1, 0, 0, 1, 1, -1, -1][d], dz = [0, 0, 1, -1, 1, -1, 1, -1][d], j = i + dz * nx + dx;
        if (!ok(j) || done[j] || d > 3 && (!ok(i + dx) || !ok(i + dz * nx))) continue;
        const c = best[i] + (d > 3 ? 1.414 : 1) * slow(j);
        if (c < best[j]) { best[j] = c; prev[j] = i; push(c + guess(j) * 1.15, j); }
      }
    }
    if (best[Z] === Infinity) return null;
    const raw = [], at = []; for (let i = Z; i >= 0; i = prev[i]) { raw.push(this.at(i)); at.push(best[i]); }
    raw.reverse(); at.reverse(); raw[0] = A0; raw[raw.length - 1] = Z0;
    const toll = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 0.1)); let c = 0; for (let i = 0; i < n; i++) { const k = this.cell(a[0] + (b[0] - a[0]) * (i + 0.5) / n, a[1] + (b[1] - a[1]) * (i + 0.5) / n); c += k < 0 ? 1e6 : slow(k); } return c * L / n / CELL; };
    const straight = folk ? (i, j) => toll(raw[i], raw[j]) <= at[j] - at[i] + 0.5 : (i, j) => this.clear(raw[i], raw[j], Math.min(0.6, this.dist(...raw[i]), this.dist(...raw[j])));
    let p = [raw[0]];
    for (let i = 0; i < raw.length - 1;) { let j = Math.min(raw.length - 1, i + 160); while (j > i + 1 && !straight(i, j)) j -= Math.max(1, (j - i) >> 3); p.push(raw[j]); i = j; }
    for (let k = 0; k < 3; k++) {
      const q = [p[0]];
      for (let i = 1; i < p.length - 1; i++) {
        const cut = (e) => { const L = Math.hypot(e[0] - p[i][0], e[1] - p[i][1]) || 1, t = Math.min(0.25, 1.6 / L); return [p[i][0] + (e[0] - p[i][0]) * t, p[i][1] + (e[1] - p[i][1]) * t]; }, a = cut(p[i - 1]), b = cut(p[i + 1]);
        if (folk ? toll(a, b) <= toll(a, p[i]) + toll(p[i], b) + 0.1 : this.clear(a, b, BODY)) q.push(a, b); else q.push(p[i]);
      }
      p = [...q, ...(p.length > 1 ? [p.at(-1)] : [])];
    }
    return p;
  }
  stand(folk) {
    const out = new Map();
    for (const q of folk) { const c = this.cell(q.x, q.z), R = Math.max(1, (q.r || 0) + 0.7), n = Math.ceil(R / CELL); if (c >= 0) for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const [u, v] = this.at(c + j * this.nx + i), d = Math.hypot(u - q.x, v - q.z); if (d < R) out.set(c + j * this.nx + i, Math.max(out.get(c + j * this.nx + i) || 0, d < R - 0.35 ? 60 : 15)); } }
    return out;
  }
  blocked(a, b, c, d) {
    for (const { segs, box } of this.walls) if (!(Math.max(a, c) < box[0] || Math.min(a, c) > box[2] || Math.max(b, d) < box[1] || Math.min(b, d) > box[3]) && segs.some((s) => cross(a, b, c, d, s))) return true;
    return false;
  }
  gated(a, b, c, d) { return this.beams.some((s) => cross(a, b, c, d, s)); }
}
export function trail(p) {
  const q = [p[0]];
  for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.2)); for (let j = 1; j <= n; j++) q.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); }
  const len = lengths(q);
  return { p: q, len, total: len.at(-1) };
}
export const lengths = (p) => { const len = [0]; for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return len; };
export const along = (p, len, s) => { let i = 1; while (i < len.length - 1 && len[i] < s) i++; const k = clamp((s - len[i - 1]) / (len[i] - len[i - 1] || 1), 0, 1); return p.length < 2 ? p[0] : [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; };
export class Walk {
  constructor(map) {
    Object.assign(this, { map, on: false, x: 0, z: 0, yaw: 0, pitch: 0, room: null, facing: null, target: null, guide: null, held: new Set(), auto: null, dive: null, ground: null, vx: 0, vz: 0, spin: 0, up: 0, rise: 0, leap: false, tread: 0 });
    this.hud = new WalkHud(this.map); this.hud.el.hidden = true;
    this.calm = matchMedia("(prefers-reduced-motion: reduce)"); this.mouse = new Mouse(this, map.canvas); this.ride = new Ride(this); this.fly = new Fly(this); this.drive = new Drive(this);
    this.events();
  }
  enter(x, z) {
    const m = this.map;
    if (this.on || !m.P || !m.R) return;
    const lap = m.P.track?.lap, g = lap?.on(x, z, 3) ? this.yard() : this.land(), at = g.snap(x, z, 60); openRoad(this.land());
    if (!at) return toast("There is no place to stand here");
    m.select(null, false); m.point(null); m.moving = null;
    [this.x, this.z] = at; this.yaw = 0; this.pitch = 0; this.back = m.cam.d; this.on = true; this.last = 0; this.guide = this.auto = null; this.still(); this.look(); m.report?.enter(); m.bgm?.enter();
    this.dress(true); document.activeElement?.blur();
    this.fall(false, () => { this.hud.el.hidden = false; this.hud.start(); this.hud.data(); this.mouse.settle(); this.hud.ring.ready(); m.report?.landed(); m.hire?.ask(); });
  }
  exit(now = false) {
    const m = this.map;
    if (!this.on || this.dive?.out) return;
    this.ride.drop(); this.drive?.drop(); this.fly.stop();
    m.hire?.close(false); m.follow?.exit(); m.wand?.drop(); m.report?.exit(); m.bgm?.exit(); m.site?.hush(); this.lead(null); this.auto = null; this.release(); this.mouse.free(); this.hud.stop(); this.hud.el.hidden = true; m.nib.hidden = true;
    m.cam = m.limit({ x: this.x, z: this.z, d: clamp(this.back, 45, 110) }); m.fitted = false;
    const end = () => { this.on = false; this.dive = null; this.dress(false); m.met = null; m.paintLabels(); m.moved(); m.greet(); };
    if (now) end(); else this.fall(true, end);
  }
  fall(out, then) {
    if (this.calm.matches) { this.dive = null; then(); this.map.moved(); return; }
    this.dive = { out, then, t0: 0, ms: 950 }; this.map.moved();
  }
  dress(on) {
    const m = this.map;
    m.el.classList.toggle("walking", on); m.tall.visible = on;
    if (on && !this.sky) { this.sky = buildSky(m.P); m.scene.add(this.sky); }
    if (this.sky) this.sky.visible = on;
    outdoors(m.ground, on);
  }
  reset() {
    this.ground = null;
    if (this.sky) { this.map.drop(this.sky); this.sky = null; }
    this.hud.ring.wipe();
    if (!this.on) return;
    this.dress(true); this.auto = null;
    const g = this.guide; this.guide = null; this.unpave();
    this.fly.trip = null;
    const at = this.fly.on || this.drive?.on || this.up && this.yard().top(this.x, this.z) <= this.up + LEDGE ? null : this.yard().snap(this.x, this.z, 60); if (at) [this.x, this.z] = at;
    this.ride.settle();
    if (g?.s) this.lead(g.s); else if (g) this.leadRoom(g.k);
    this.hud.held(); this.hud.ring.ready(); this.look();
  }
  land() { const m = this.map; return (this.ground ||= new Ground(m.P, [...m.rooms.values()], m.sec?.solids, m.props, m.trees)); }
  yard() { return this.land().wild; }
  get level() { const { drive: d, ride: r } = this; return d?.on && d.car ? d.lift : r.on && r.horse ? r.horse.y : level(this.map.P, this.x, this.z); }
  lens(fov, near) { const C = this.map.C; if (C.fov !== fov || C.near !== near) { C.fov = fov; C.near = near; C.updateProjectionMatrix(); } }
  place() {
    const m = this.map, C = m.C, q = this.dive, c = m.cam;
    let k = 1;
    if (q) { k = ease(q.k || 0); if (q.out) k = 1 - k; }
    const late = k ** 4, mix = (a, b, e = k) => a + (b - a) * e, up = m.tilt, d = q?.out ? c.d : this.back;
    C.rotation.order = "YXZ";
    C.position.set(k === 1 ? this.x : mix(c.x, this.x), mix(Math.sin(up) * d, this.eye), k === 1 ? this.z : mix(c.z + Math.cos(up) * d, this.z));
    C.rotation.set(mix(-up, this.pitch, late), -mix(0, wrap(this.yaw)), 0);
    this.lens(k === 1 ? FOV : mix(m.fov, FOV, late), k === 1 ? NEAR : NEAR + (5 - NEAR) * (1 - k) ** 2);
    C.updateMatrixWorld();
    if (!q) this.drive?.film(C);
    m.ppm = this.fly.on ? PPM / (1 + this.up / 16) : PPM;
  }
  see(x, y, z) {
    const m = this.map, v = (this.v ||= new THREE.Vector3()).set(x, y, z).applyMatrix4(m.C.matrixWorldInverse);
    if (v.z > -NEAR) return null;
    v.applyMatrix4(m.C.projectionMatrix);
    return { x: (v.x + 1) / 2 * m.w, y: (1 - v.y) / 2 * m.hh, d: Math.hypot(x - this.x, z - this.z, this.fly.high ? this.eye - y : 0) };
  }
  shows(q) {
    const dx = q.x - this.x, dz = q.z - this.z, d = Math.hypot(dx, dz);
    if (this.fly.high || this.drive?.away) { const a = this.see(q.x, 1, q.z), r = a && 3 * this.map.hh / Math.max(1, a.d); return !!a && a.x > -r && a.x < this.map.w + r && a.y > -r && a.y < this.map.hh + r; }
    if (d < 3 || this.dive) return true;
    return Math.abs(wrap(Math.atan2(dx, -dz) - this.yaw)) < this.wide() + 1.6 / d;
  }
  wide() { return Math.atan(Math.tan(FOV / 2 * Math.PI / 180) * this.map.w / this.map.hh); }
  blocked(x, z) { return !(this.fly.high && this.up > 5) && this.land().blocked(this.x, this.z, x, z); }
  move(now) {
    const dt = Math.min(0.1, (now - (this.last || now)) / 1000), was = [this.x, this.z, this.yaw, this.pitch, this.up].join();
    this.last = now;
    const q = this.dive;
    if (q) {
      q.t0 ||= now; q.k = clamp((now - q.t0) / q.ms, 0, 1);
      if (q.k >= 1) { this.dive = null; q.then(); }
      this.map.dirty = true;
      if (q.out && q.k >= 1) return;
    } else if (dt) {
      const h = this.held, go = h.has("go") - h.has("back"), side = h.has("right") - h.has("left"), spin = this.drive?.seat === "drive" ? 0 : clamp(h.has("cw") - h.has("ccw") + (this.ride.on ? side : 0), -1, 1);
      if (go || side) this.auto = null;
      if (spin && this.auto) this.auto.free = true;
      const n = Math.hypot(go, side) || 1, v = h.has("run") ? RUN : SPEED, S = Math.sin(this.yaw), C = Math.cos(this.yaw), k = 1 - Math.exp(-dt / START);
      if (this.fly.on) this.fly.step(dt); else if (this.drive?.step(now, dt) || this.ride.step(now, dt)) this.vx = this.vz = 0;
      else if (this.auto) this.vx = this.vz = 0;
      else {
        this.vx += ((S * go + C * side) / n * v - this.vx) * k; this.vz += ((S * side - C * go) / n * v - this.vz) * k;
        if (!go && !side && Math.hypot(this.vx, this.vz) < 0.05) this.vx = this.vz = 0;
        if (this.vx || this.vz) this.step(this.vx * dt, this.vz * dt);
      }
      let want = spin * TURN;
      if (this.auto) { const w = this.follow(dt); want ||= w; }
      if (this.aim) want = this.toward(...this.aim, dt);
      if (this.drag) want = this.spin = 0;
      this.spin += (want - this.spin) * (1 - Math.exp(-dt / SPIN));
      if (!want && Math.abs(this.spin) < 0.01) this.spin = 0;
      this.yaw += this.spin * dt;
      if (this.aim && !this.spin) this.aim = null;
      const floor = this.fly.on ? this.up : this.yard().floor(this.x, this.z, this.up);
      if (!this.leap && this.up > floor + 0.001) this.leap = true;
      if (this.leap) {
        this.up += this.rise * dt - FALL * dt * dt / 2; this.rise -= FALL * dt;
        if (this.rise <= 0 && this.held.has("up") && !this.drive?.on) this.fly.start();
        if (!this.fly.on && this.up <= floor && this.rise <= 0) { this.up = floor; this.rise = 0; this.leap = false; }
      }
    }
    const tread = this.level, sunk = tread - this.tread, rides = this.drive?.on && this.drive.k === 1 || this.ride.on && this.ride.k === 1; this.tread = q || rides || this.calm.matches || Math.abs(sunk) < 0.004 ? tread : this.tread + sunk * (1 - Math.exp(-dt / SETTLE));
    if (sunk || was !== [this.x, this.z, this.yaw, this.pitch, this.up].join()) { this.map.dirty = true; this.map.restart(); this.look(); }
    if (this.guide) this.lay(now);
    this.fly.paint(now, dt);
  }
  get busy() { return !!(this.dive || this.tread !== this.level || this.auto || this.aim || this.held.size || this.vx || this.vz || this.spin || this.leap || this.ride.busy || this.drive?.busy || this.fly.busy); }
  get eye() { return EYE + this.up + this.ride.rise + (this.drive?.rise || 0) + this.tread * clamp(1.5 - this.up / 4, 0, 1); }
  still() { this.vx = this.vz = this.spin = this.up = this.rise = 0; this.tread = this.level; this.leap = false; this.fly.stop(); }
  jump() { if (this.leap || this.ride.on || this.drive?.on || this.fly.on) return; this.leap = true; this.rise = Math.sqrt(2 * FALL * JUMP); this.map.wake(); }
  step(dx, dz) {
    const g = this.yard(), go = (u, v) => (this.up ? g.glide(this.x, this.z, u, v, this.up) : g.slide(this.x, this.z, u, v)), { map } = this;
    let [x, z] = go(dx, dz); const car = bump(map, x, z), was = car && bump(map, this.x, this.z).d;
    if (car && car.d < SHY && car.d < was) {
      const k = Math.min(SHY, was) - car.d, to = [x + car.nx * k, z + car.nz * k];
      [x, z] = g.clear([this.x, this.z], to, BODY) ? to : go(to[0] - this.x, to[1] - this.z);
    }
    if (!this.bump(x, z)) { this.x = x; this.z = z; }
  }
  bump(x, z) {
    if (this.fly.high) return false;
    const hit = (h) => { const d = Math.hypot(x - h.x, z - h.z); return d < 0.95 && d < Math.hypot(this.x - h.x, this.z - h.z); }, { marcel, sec } = this.map, car = bump(this.map, x, z);
    return (this.around || []).some((o) => [...o.crew.values()].some((p) => !p.on && !p.led && (hit(p.group.position) || !!p.bed && p.bed.k > 0.4 && hit(p.bed.pillow)))) || !!sec && hit(sec.group.position) || !!marcel && !marcel.inside && hit(marcel) || !!car && car.d < SHY - 0.01 && car.d < bump(this.map, this.x, this.z).d - 1e-6;
  }
  look() {
    const m = this.map, fair = within(m.P?.market, this.x, this.z, 16); let best = 0.42;
    this.around = [...m.rooms.values()].filter((o) => Math.hypot(o.r.x - this.x, o.r.z - this.z) < Math.max(o.r.w, o.r.d) + 14 || fair && [...o.crew.values()].some((p) => p.party));
    this.room = this.fly.high ? null : [...m.rooms].find(([, o]) => inside([this.x, this.z], o.shape))?.[0] || null;
    this.facing = null; if (this.drive?.on) { this.target = null; return; }
    this.target = this.mouse?.on ? this.ray() : null;
    if (this.fly.high) return;
    if (this.target) {
      const { p } = this.target;
      if (p && !p.on && link(p.s) && Math.hypot(p.group.position.x - this.x, p.group.position.z - this.z) < TALK) this.facing = p;
      return;
    }
    for (const o of this.around) for (const p of o.crew.values()) {
      if (p.on || !link(p.s)) continue;
      const dx = p.home.x - this.x, dz = p.home.z - this.z, d = Math.hypot(dx, dz), off = Math.abs(wrap(Math.atan2(dx, -dz) - this.yaw));
      if (d < TALK && off + d * 0.04 < best && !this.blocked(p.home.x, p.home.z)) { best = off + d * 0.04; this.facing = p; }
    }
  }
  toward(x, z, dt) {
    const d = wrap(Math.atan2(x - this.x, this.z - z) - this.yaw);
    this.pitch -= clamp(this.pitch * 2, -TURN / 2, TURN / 2) * dt;
    return Math.abs(d) < 0.01 ? 0 : clamp(d * 2.5, -TURN, TURN);
  }
  goTo(x, z, look = null, into = null) {
    if (this.drive?.on) return toast("You are in a car. Press F to get out first");
    if (this.ride.on) return toast("You are on a horse. Press F to get off first");
    if (this.fly.on) return this.fly.to(x, z, look);
    let p = this.land().route([this.x, this.z], [x, z]);
    if (!p) return toast("You can't get there");
    if (into) p = upTo(p, into, 1.4);
    if (Math.hypot(p[0][0] - this.x, p[0][1] - this.z) > 0.4) { p = [[this.x, this.z], ...p]; if (!this.up && !this.calm.matches) this.jump(); }
    this.aim = null;
    if (this.calm.matches) { [this.x, this.z] = p.at(-1); this.still(); if (look) this.yaw = Math.atan2(look[0] - this.x, this.z - look[1]); this.look(); this.map.moved(); return; }
    const len = lengths(p), L = len.at(-1);
    if (L < 0.3) { this.aim = look; this.map.wake(); return; }
    this.auto = { p, len, L, s: 0, look, speed: clamp(L / 3.5, SPEED, AUTO) }; this.map.wake();
  }
  follow(dt) {
    const a = this.auto, q = along(a.p, a.len, Math.min(a.L, a.s + 4)), k = a.look ? clamp((3 - a.L + a.s) / 1.2, 0, 1) : 0, end = k ? q.map((v, i) => v + (a.look[i] - v) * k) : q, near = Math.hypot(end[0] - this.x, end[1] - this.z) < 0.2, d = a.free || near ? 0 : Math.abs(wrap(Math.atan2(end[0] - this.x, this.z - end[1]) - this.yaw));
    let v = a.speed * clamp((a.L - a.s) / 2.5, 0.25, 1) * clamp(0.3 + a.s / 2, 0.3, 1) * clamp(1.2 - d * 1.6, 0.15, 1);
    const e = along(a.p, a.len, Math.min(a.L, a.s + 1)), side = a.free ? 0 : Math.sin(Math.min(Math.PI / 2, Math.abs(wrap(Math.atan2(e[0] - this.x, this.z - e[1]) - this.yaw))));
    if (side * v > SIDE) v = Math.max(SIDE / side, 0.15 * a.speed);
    a.v = (a.v || 0) + (v - (a.v || 0)) * (1 - Math.exp(-dt / 0.2)); a.s = Math.min(a.L, a.s + a.v * dt);
    [this.x, this.z] = along(a.p, a.len, a.s);
    if (a.s >= a.L) { this.auto = null; if (a.look && !a.free) this.aim = a.look; return 0; }
    return a.free || near ? 0 : this.toward(...end, dt);
  }
  before(p, o) {
    const g = this.land(), { x, z } = p.home, ry = p.home.ry; let best = null, top = -Infinity;
    for (const d of [2.7, 3.2, 2.3, 3.8, 4.4]) for (let i = 0; i < 24; i++) {
      const a = ry + i * TAU / 24, u = x + Math.sin(a) * d, v = z + Math.cos(a) * d;
      if (!g.open(u, v) || !p.party && !p.led && !inside([u, v], o.shape)) continue;
      const crowd = [...o.crew.values()].filter((q) => q !== p).reduce((n, q) => Math.min(n, Math.hypot(q.home.x - u, q.home.z - v)), 2), k = Math.cos(a - ry) - Math.abs(d - 2.7) * 0.4 + crowd;
      if (k > top) { top = k; best = [u, v]; }
    }
    return best || g.snap(x, z, 12) || [this.x, this.z];
  }
  find(s) {
    const same = (q) => q === s || q.host === s.host && (q.id || q.ticket || q.name) === (s.id || s.ticket || s.name);
    for (const o of this.map.rooms.values()) for (const p of o.crew.values()) if (same(p.s)) return [p, o];
    return [];
  }
  goRoom(k) {
    const o = this.map.rooms.get(k);
    if (!o) return;
    this.goTo(...(this.land().door(o) || [o.exit.x, o.exit.z]), [o.r.x, o.r.z], o.shape);
  }
  visit(s) {
    const [p, o] = this.find(s);
    if (!p) return toast("Not in the room: it is full");
    this.ride.drop(); this.drive?.drop();
    [this.x, this.z] = this.before(p, o); this.yaw = Math.atan2(p.home.x - this.x, this.z - p.home.z); this.pitch = 0; this.auto = this.aim = null; this.still(); this.look();
    if (!this.calm.matches) this.map.canvas.animate([{ opacity: 0 }, { opacity: 1 }], 260);
    this.map.moved();
  }
  foot() { if (this.drive?.on) return this.drive.beside(); const { ride, x, z } = this, b = ride.on && ride.horse; return b ? ride.beside(b) : this.yard().snap(x, z, 60) || [x, z]; }
  arrive({ x, z, yaw, pitch }) { this.ride.drop(); this.drive?.drop(); Object.assign(this, { x, z, yaw, pitch, auto: null, aim: null }); this.still(); this.look(); this.hud.came(); this.map.moved(); }
  call(s) { this.auto = null; this.release(); this.map.meet(s); this.map.wake(); }
  talk(s) { this.auto = null; this.release(); const [p] = this.find(s); if (p) this.aim = [p.home.x, p.home.z]; this.map.meet(s); this.map.wake(); }
  lead(s) {
    const was = this.guide; this.guide = null; this.unpave(); this.map.redraw = true; this.map.wake();
    if (!s || was && this.find(was.s)[0] === this.find(s)[0]) return;
    const [p, o] = this.find(s);
    if (!p) return toast("Not in the room: it is full");
    this.guide = { s, p, to: this.before(p, o), left: 0, path: [], t: 0 };
    this.pave();
  }
  leadRoom(k) {
    const o = this.map.rooms.get(k); this.guide = null; this.unpave(); this.map.redraw = true; this.map.wake();
    if (!o) return;
    this.guide = { s: null, k, to: this.land().door(o) || [o.exit.x, o.exit.z], left: 0, path: [], t: 0 };
    this.pave();
  }
  pave() {
    const g = this.guide, p = this.land().route(this.fly.on && this.yard().snap(this.x, this.z, 90) || [this.x, this.z], g.to);
    this.unpave();
    if (!p) { this.guide = null; return toast("You can't get there"); }
    g.path = p; g.len = lengths(p); g.L = g.left = g.len.at(-1);
    const pos = [], idx = [], W = 0.24, STEP = 1.35, LONG = 0.8, wide = (s) => { const a = along(p, g.len, s - 0.05), b = along(p, g.len, s + 0.05), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = along(p, g.len, s); return [[q[0] - (b[1] - a[1]) / l * W, q[1] + (b[0] - a[0]) / l * W], [q[0] + (b[1] - a[1]) / l * W, q[1] - (b[0] - a[0]) / l * W]]; };
    for (let s = 0.6; s + LONG < g.L; s += STEP) for (let i = 0; i < 4; i++) {
      const n = pos.length / 3; for (const k of [i, i + 1]) for (const [x, z] of wide(s + LONG * k / 4)) pos.push(x, 0.13 + level(this.map.P, x, z), z);
      idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3)); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
    this.line = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#E4FF5A", side: THREE.DoubleSide })); this.line.frustumCulled = false;
    this.line.userData.step = STEP; this.map.actors.add(this.line); this.trim(0);
  }
  unpave() { if (this.line) { this.map.actors.remove(this.line); this.line.geometry.dispose(); this.line.material.dispose(); this.line = null; } }
  trim(s) { this.line.geometry.setDrawRange(Math.max(0, Math.ceil((s - 0.2) / this.line.userData.step)) * 24, Infinity); }
  lay(now) {
    if (this.fly.high) return;
    const g = this.guide, p = g.path; let d = Infinity, s = 0;
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]], L = g.len[i] - g.len[i - 1] || 1, k = clamp(((this.x - a[0]) * (b[0] - a[0]) + (this.z - a[1]) * (b[1] - a[1])) / L / L, 0, 1), e = Math.hypot(a[0] + (b[0] - a[0]) * k - this.x, a[1] + (b[1] - a[1]) * k - this.z);
      if (e < d) { d = e; s = g.len[i - 1] + L * k; }
    }
    g.left = g.L - s + d;
    if (g.left < 1.2 || this.facing === g.p) { this.lead(null); return; }
    if (d > 3 && now - g.t > 600) { g.t = now; this.pave(); return; }
    this.trim(s);
  }
  release() { this.held.clear(); }
  key(e) {
    const box = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName), { phone, ring } = this.hud;
    const { site } = this.map; if (site?.over) return site.key(e);
    if (ring?.fly) return true;
    if (e.key === "Escape") { if (e.repeat || this.mouse?.esc()) return true; this.map.hire?.up ? this.map.hire.esc() : this.map.follow?.open ? this.map.follow.shut() : this.map.by ? closeBeside() : phone.up ? phone.toggle(false) : ring?.up ? ring.toggle(false) : site?.ask ? site.hush() : this.exit(); return true; }
    if (box || this.dive || this.map.hire?.up || this.map.follow?.open) return false;
    if (ring?.up && ring.key(e)) return true;
    if (this.map.race?.active && this.map.race.key(e)) return true;
    if (this.map.report?.key(e)) return true;
    if (this.map.race?.key(e)) return true;
    if (this.map.follow?.key(e)) return true;
    if (site?.key(e)) return true;
    if (e.code === "KeyQ") { if (!e.repeat && !globalThis.demoOn) { ring?.toggle(false); phone.toggle(); } return true; }
    if (e.code === "KeyT") { if (!e.repeat) { phone.toggle(false); ring.toggle(); } return true; }
    if (e.code === "KeyR" && !e.ctrlKey && !e.metaKey && !e.altKey) { return true; }
    if (e.code === "KeyF") { if (!e.repeat && !this.fly.on && (this.ride.on || !this.drive?.key())) this.ride.key(); return true; }
    if (e.code === "KeyN") { if (!e.repeat && !this.drive?.on && !globalThis.demoOn) this.map.hire.open(); return true; }
    if (e.code === "KeyM") { if (!e.repeat) this.hud.chartKey(); return true; }
    if (e.code === "KeyG" && !e.ctrlKey && !e.metaKey && !e.altKey) { return true; }
    if (phone.up && (e.code === "ArrowUp" || e.code === "ArrowDown")) { phone.step(e.code === "ArrowUp" ? -1 : 1); return true; }
    if (phone.up && e.key === "Enter" && (phone.el.contains(e.target) || !e.target.closest("a, button, summary"))) { if (!e.repeat) phone.open(); return true; }
    if (e.code === "KeyC" && (!this.fly.on || e.ctrlKey || e.metaKey)) return false;
    if (MOVES[e.code]) { this.held.add(MOVES[e.code]); this.aim = null; this.map.wake(); return true; }
    if (e.code === "Space" && !e.target.closest("button, summary")) { if (!e.repeat) { if (this.drive?.on) this.drive.jet(); else { this.held.add("up"); this.jump(); } this.map.wake(); } return true; }
    if (e.code === "KeyE" && this.drive?.on) { if (!e.repeat) this.drive.swap(); return true; }
    if (e.code === "KeyE" && this.target) this.look();
    if (e.code === "KeyE" && this.facing && !globalThis.demoOn) { if (!e.repeat) this.talk(this.facing.s); return true; }
    if (e.code === "KeyE" && this.cat) { if (!e.repeat) { this.map.cats.pet(this.cat); this.map.wake(); } return true; }
    if (e.code === "KeyE" && !e.repeat && this.drive?.swap()) return true;
    return false;
  }
  get cat() { return this.map.cats?.at(this) || null; }
  get armed() { return !!this.map.wand?.up; }
  lash(on = !this.armed) {
    const m = this.map, { phone, ring } = this.hud;
    if (!on) { m.wand?.toggle(false); return; }
    if (this.dive || !m.R) return;
    if (this.drive?.on) return toast("Your hands are on the wheel. Press F to get out first");
    if (this.ride.on) return toast("Your hands are on the reins. Press F to get off first");
    if (this.fly.on) return toast("Land first");
    phone.toggle(false); ring?.toggle(false); 
  }
  hit(px, py) { return this.ray(this.sight(px, py)); }
  sight(px, py) { const m = this.map; return new THREE.Vector3(px / m.w * 2 - 1, 1 - py / m.hh * 2, 0.5).unproject(m.C).sub(m.C.position).normalize(); }
  ray(v = { x: Math.sin(this.yaw) * Math.cos(this.pitch), y: Math.sin(this.pitch), z: -Math.cos(this.yaw) * Math.cos(this.pitch) }) {
    const m = this.map, flat = Math.hypot(v.x, v.z) || 1e-6, ux = v.x / flat, uz = v.z / flat, drop = v.y / flat;
    let man = null, far = Infinity;
    for (const o of m.rooms.values()) for (const p of o.crew.values()) {
      const q = p.group.position, along = (q.x - this.x) * ux + (q.z - this.z) * uz, off = Math.abs((q.x - this.x) * uz - (q.z - this.z) * ux), y = this.eye + drop * along - q.y;
      if (along > 0.4 && along < far && off < 0.75 && y > 0 && y < 3.4) { far = along; man = p; }
    }
    const l = this.armed && m.marcel?.prey; if (l) {
      const q = l.group.position, along = (q.x - this.x) * ux + (q.z - this.z) * uz, off = Math.abs((q.x - this.x) * uz - (q.z - this.z) * ux), y = this.eye + drop * along - q.y; if (along > 0.4 && along < far && off < 0.75 && y > 0 && y < 3.7) { far = along; man = l; }
    }
    const reach = drop < -0.004 ? Math.min(150, this.eye / -drop) : 150, end = [this.x + ux * reach, this.z + uz * reach];
    let wall = null, near = Infinity;
    for (const [k, o] of m.rooms) if (o.wall) {
      for (const s of o.segs ||= runs(o.wall.p, o.wall.doors)) if (cross(this.x, this.z, ...end, s)) {
        const [a, b, c, d] = s, t = ((a - this.x) * (d - b) - (b - this.z) * (c - a)) / (ux * (d - b) - uz * (c - a)), y = this.eye + drop * t;
        if (t > 0 && t < near && y > 0 && y < 1) { near = t; wall = k; }
      }
    }
    if (man && far < near + 0.5 && !this.blocked(man.group.position.x, man.group.position.z)) return { p: man };
    if (wall && wall !== this.room) return { room: wall };
    if (drop < -0.004 && this.map.P && this.land().lawn(...end)) { const L = Math.min(150, (this.eye - level(this.map.P, ...end)) / -drop), at = [this.x + ux * L, this.z + uz * L]; if (this.land().lawn(...at)) return L < 150 ? { at } : {}; }
    return drop < -0.004 && reach < 150 ? { at: end } : {};
  }
  pick(h, t) {
    if (this.map.hire?.up) return;
    if (h?.p?.led && !this.armed) return this.map.follow.speak();
    if (this.armed) { this.map.wand.crack(h?.p); return; }
    const twice = this.tapped && t - this.tapped.t < 450 && h.p && this.tapped.p === h.p;
    this.tapped = { t, p: h.p };
    if (twice) return this.talk(h.p.s);
    if (this.ride.on || this.drive?.on) return;
    if (h.p) { const [, o] = this.find(h.p.s); this.goTo(...this.before(h.p, o), [h.p.home.x, h.p.home.z]); } else if (h.room) this.goRoom(h.room); else if (h.at) this.goTo(...h.at);
  }
  turn(yaw, pitch, mine = true) {
    if (mine) { this.aim = null; if (this.auto) this.auto.free = true; }
    this.yaw += yaw; this.pitch = clamp(this.pitch + pitch, -UP, UP); this.look(); this.map.moved();
  }
  events() {
    const c = this.map.canvas, xy = (e) => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    addEventListener("keyup", (e) => { const k = e.code === "Space" ? "up" : MOVES[e.code]; if (k) this.held.delete(k); });
    addEventListener("blur", () => { this.release(); this.drag = null; });
    document.addEventListener("focusin", (e) => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) this.release(); });
    c.addEventListener("pointerdown", (e) => {
      if (!this.on || this.dive || e.button) return;
      if (this.mouse.on) { this.look(); this.pick(this.target, e.timeStamp); return; }
      const [x, y] = xy(e); this.drag = { x, y, x0: x, y0: y, far: false }; this.aim = null; c.setPointerCapture(e.pointerId); document.activeElement?.blur();
    });
    c.addEventListener("pointermove", (e) => {
      const d = this.drag;
      if (this.mouse.on) return this.mouse.turn(e.movementX, e.movementY);
      if (this.on && !d && this.map.hire?.up) return void this.map.seatPick.hover(xy(e));
      if (!this.on || !d) return;
      const [x, y] = xy(e);
      if (!d.far && Math.hypot(x - d.x0, y - d.y0) < 5) return;
      d.far = true; c.style.cursor = "grabbing";
      const k = 2 * Math.tan(FOV / 2 * Math.PI / 180) / this.map.hh;
      this.turn((d.x - x) * k, (y - d.y) * k); d.x = x; d.y = y;
    });
    const up = (e) => {
      const d = this.drag; this.drag = null; c.style.cursor = "";
      if (this.on && d && this.map.hire?.up) { if (!d.far && e.type === "pointerup") this.map.seatPick.tap(d.x0, d.y0); return this.map.hire.focus(); }
      if (this.on && d && this.map.follow?.open) return d.far ? this.map.follow.turned() : this.map.follow.focus();
      if (!this.on || !d || d.far || e.type !== "pointerup") return;
      const go = () => this.pick(this.hit(d.x0, d.y0), e.timeStamp);
      if (this.mouse.able && this.mouse.due) this.mouse.grab(go); else go();
    };
    c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
  }
  wheel(e) {
    if (!e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY)) { this.yaw += e.deltaX * (e.deltaMode ? 30 : 1) * 0.0015; this.aim = null; if (this.auto) this.auto.free = true; this.look(); this.map.moved(); }
  }
}
