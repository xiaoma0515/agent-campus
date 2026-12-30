
export const WIDE = 14, HALF = WIDE / 2, KERB = 1.3;
const NEAR = 19, TUCK = 36, STEP = 2;
function dist(cells, nx, nz) {
  const f = new Float64Array(nx * nz).fill(1e9), pass = (n, get, set) => { const v = [], z = [], a = Array.from({ length: n }, (_, i) => get(i)); let k = 0; v[0] = 0; z[0] = -1e18; z[1] = 1e18; for (let q = 1; q < n; q++) { let s; do { s = (a[q] + q * q - a[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); } while (s <= z[k] && --k >= 0); k++; v[k] = q; z[k] = s; z[k + 1] = 1e18; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; set(q, (q - v[k]) ** 2 + a[v[k]]); } };
  for (let i = 0; i < f.length; i++) if (cells[i]) f[i] = 0;
  for (let x = 0; x < nx; x++) pass(nz, (i) => f[i * nx + x], (i, v) => { f[i * nx + x] = v; }); for (let z = 0; z < nz; z++) pass(nx, (i) => f[z * nx + i], (i, v) => { f[z * nx + i] = v; });
  return f.map(Math.sqrt);
}
const inside = ([x, z], q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > z) !== (q[j][1] > z) && x < (q[j][0] - q[i][0]) * (z - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
export function circuit(shapes, near = NEAR, tuck = TUCK) {
  const all = shapes.flat(), pad = near + tuck + 12, x0 = Math.min(...all.map((q) => q[0])) - pad, z0 = Math.min(...all.map((q) => q[1])) - pad, nx = Math.ceil((Math.max(...all.map((q) => q[0])) + pad - x0) / STEP), nz = Math.ceil((Math.max(...all.map((q) => q[1])) + pad - z0) / STEP);
  const at = (i, j) => [x0 + (i + 0.5) * STEP, z0 + (j + 0.5) * STEP], solid = new Uint8Array(nx * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = at(i, j); if (shapes.some((s) => inside(q, s))) solid[j * nx + i] = 1; }
  const a = dist(solid, nx, nz), far = a.map((d) => +(d * STEP > near + tuck)), b = dist(far, nx, nz), v = b.map((d) => tuck - d * STEP);
  const V = (i, j) => v[j * nx + i], seg = new Map(), key = (q) => q.id, P = (i, j, k, l) => { const s = V(i, j), t = V(k, l), u = s / (s - t); return Object.assign(at(i + (k - i) * u, j + (l - j) * u), { id: Math.min(j * nx + i, l * nx + k) * 2 + (j === l ? 0 : 1) }); };
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], s = c.map(([a, b]) => V(a, b) > 0), cut = []; for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; if (s[k] !== s[n]) cut.push([P(...c[k], ...c[n]), s[k]]); }
    for (let k = 0; k + 1 < cut.length; k += 2) { const [p, q] = cut[k][1] ? [cut[k][0], cut[k + 1][0]] : [cut[k + 1][0], cut[k][0]]; seg.set(key(p), [p, q]); }
  }
  let best = []; while (seg.size) { const [k0, [p]] = seg.entries().next().value, l = []; let k = k0; while (seg.has(k)) { const [a, b] = seg.get(k); seg.delete(k); l.push(a); k = key(b); } if (l.length > best.length) best = l; }
  let p = spread(best, 2); for (let n = 0; n < 60; n++) p = p.map((q, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length]; return [(a[0] + b[0] + 2 * q[0]) / 4, (a[1] + b[1] + 2 * q[1]) / 4]; });
  p = spread(p, 1); const area = p.reduce((m, a, i) => { const b = p[(i + 1) % p.length]; return m + a[0] * b[1] - b[0] * a[1]; }, 0); return area > 0 ? p : p.reverse();
}
export function spread(p, step) {
  const L = p.map((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }), tot = L.reduce((a, b) => a + b, 0), n = Math.round(tot / step), out = []; let i = 0, s = 0;
  for (let k = 0; k < n; k++) { const t = k / n * tot; while (s + L[i] < t) s += L[i++]; const a = p[i], b = p[(i + 1) % p.length], u = (t - s) / (L[i] || 1); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); }
  return out;
}
export const bends = (p, w = 6) => p.map((q, i) => { const n = p.length, a = p[(i + n - w) % n], b = p[(i + w) % n], u = Math.atan2(q[1] - a[1], q[0] - a[0]), v = Math.atan2(b[1] - q[1], b[0] - q[0]), d = Math.atan2(Math.sin(v - u), Math.cos(v - u)); return d / Math.hypot(b[0] - a[0], b[1] - a[1]) * 2; });
const LOT = { x: 61.1, z: 20, w: 38, d: 31 }, VINES = 45;
export const lot = (P) => P.home || { x: P.office.x + LOT.x, z: P.office.z + LOT.z, w: LOT.w, d: LOT.d };
const around = (P, yard) => { const h = lot(P), [a, b, c, d] = [h.x - (h.w || LOT.w) / 2 - 8, h.z - (h.d || LOT.d) / 2, h.x + VINES, h.z + (h.d || LOT.d) / 2]; return [...P.buildings.map((b) => b.out), yard, [[a, b], [c, b], [c, d], [a, d]], ...lane(P.home)]; };
const lane = (h) => { if (!(h?.paths?.length > 1)) return []; const l = h.paths.flat(), [a, b, c, d] = [Math.min(...l.map((q) => q[0])) - 5, Math.min(...l.map((q) => q[1])), Math.max(...l.map((q) => q[0])), Math.max(...l.map((q) => q[1])) + 5]; return [[[a, b], [c, b], [c, d], [a, d]]]; };
const GRID = 3, REACH = 34;
export class Lap {
  constructor(p) {
    this.p = p; this.L = p.length; this.k = bends(p, 8); this.zero = 0;
    this.dir = p.map((q, i) => { const a = p[(i + p.length - 3) % p.length], b = p[(i + 3) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
    const xs = p.map((q) => q[0]), zs = p.map((q) => q[1]); this.box = [Math.min(...xs) - HALF, Math.min(...zs) - HALF, Math.max(...xs) + HALF, Math.max(...zs) + HALF];
    const x0 = this.x0 = this.box[0] - REACH, z0 = this.z0 = this.box[1] - REACH, nx = this.nx = Math.ceil((this.box[2] + REACH - x0) / GRID), nz = this.nz = Math.ceil((this.box[3] + REACH - z0) / GRID), to = this.to = new Int16Array(nx * nz).fill(-1), d = new Float32Array(nx * nz).fill(REACH * REACH), R = Math.ceil(REACH / GRID);
    for (let i = 0; i < p.length; i += 2) { const [x, z] = p[i], u = Math.floor((x - x0) / GRID), v = Math.floor((z - z0) / GRID); for (let b = Math.max(0, v - R); b <= Math.min(nz - 1, v + R); b++) for (let a = Math.max(0, u - R); a <= Math.min(nx - 1, u + R); a++) { const e = (x0 + (a + 0.5) * GRID - x) ** 2 + (z0 + (b + 0.5) * GRID - z) ** 2, k = b * nx + a; if (e < d[k]) { d[k] = e; to[k] = i; } } }
  }
  wrap(s) { return ((s % this.L) + this.L) % this.L; }
  at(s, off = 0) { const n = this.L, u = this.wrap(s + this.zero), i = Math.floor(u) % n, f = u - Math.floor(u), j = (i + 1) % n, [a, b, d, e] = [this.p[i], this.p[j], this.dir[i], this.dir[j]], tx = d[0] + (e[0] - d[0]) * f, tz = d[1] + (e[1] - d[1]) * f; return { x: a[0] + (b[0] - a[0]) * f - tz * off, z: a[1] + (b[1] - a[1]) * f + tx * off, ry: Math.atan2(tx, tz) }; }
  bend(s) { return this.k[Math.round(this.wrap(s + this.zero)) % this.L]; }
  near(x, z) {
    const a = Math.floor((x - this.x0) / GRID), b = Math.floor((z - this.z0) / GRID), k = a < 0 || b < 0 || a >= this.nx || b >= this.nz ? -1 : this.to[b * this.nx + a]; if (k < 0) return null;
    const { p, L } = this; let i = k, d = 1e9; for (let e = -5; e <= 5; e++) { const j = (k + e + L) % L, q = (p[j][0] - x) ** 2 + (p[j][1] - z) ** 2; if (q < d) { d = q; i = j; } }
    const [tx, tz] = this.dir[i], u = x - p[i][0], w = z - p[i][1]; return { i, s: this.wrap(i + u * tx + w * tz - this.zero), off: w * tx - u * tz };
  }
  on(x, z, more = 0) { const q = this.near(x, z); return !!q && Math.abs(q.off) < HALF + more; }
  step(a, b) { const d = this.wrap(b - a); return d > this.L / 2 ? d - this.L : d; }
}
const WAY = 12, IN = 28;
export class Ramp {
  constructor(lap, a, n) {
    const q = lap.near(a[0] + n[0] * 14, a[1] + n[1] * 14) || lap.near(a[0] + n[0] * 30, a[1] + n[1] * 30), c = lap.at(q.s, HALF - 1.2), x = a[0], z = a[1]; this.s = q.s; this.a = a; this.b = [c.x, c.z]; this.L = Math.hypot(c.x - x, c.z - z); this.dir = [(c.x - x) / this.L, (c.z - z) / this.L]; this.ry = Math.atan2(n[0], n[1]);
    const side = [n[1], -n[0]], k = Math.sin(c.ry) * side[0] + Math.cos(c.ry) * side[1] > 0 ? 1 : -1, tan = [Math.sin(c.ry) * k, Math.cos(c.ry) * k], l = [], r = [], N = 14; for (let i = 0; i <= N; i++) { const t = i / N, u = [side[0] + (tan[0] - side[0]) * t, side[1] + (tan[1] - side[1]) * t], e = Math.hypot(...u), h = WAY / 2 + 2.5 * (1 - t) ** 5 + 5 * t ** 4, m = [x + (c.x - x) * t, z + (c.z - z) * t]; l.push([m[0] - u[0] / e * h, m[1] - u[1] / e * h]); r.push([m[0] + u[0] / e * h, m[1] + u[1] / e * h]); }
    Object.assign(this, { l, r, out: [...l, ...r.reverse()] }); r.reverse(); const xs = this.out.map((q) => q[0]), zs = this.out.map((q) => q[1]); this.box = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    this.wide = WAY / 2 + 5; this.posts = [-1, 1].map((k) => ({ x: x + side[0] * k * (WAY / 2 + 2.1) + n[0] * 2.3, z: z + side[1] * k * (WAY / 2 + 2.1) + n[1] * 2.3 }));
  }
  along(x, z) { return (x - this.a[0]) * this.dir[0] + (z - this.a[1]) * this.dir[1]; }
  nigh(x, z, more) { const u = this.along(x, z); return u > -4 && u < this.L + 4 && Math.abs((x - this.a[0]) * this.dir[1] - (z - this.a[1]) * this.dir[0]) < more; }
  k(x, z) { const t = Math.min(1, Math.max(0, (this.along(x, z) - 1) / (this.L - 2))); return 1 - t * t * (3 - 2 * t); }
}
const has = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
function gate(P, lap, yard) {
  const xs = yard.map((q) => q[0]), zs = yard.map((q) => q[1]), [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)], { x, z } = P.office, all = around(P, yard).filter((p) => p !== yard), road = ([a, b], u, v) => { const X = b[0] - a[0], Z = b[1] - a[1], k = Math.min(1, Math.max(0, ((u - a[0]) * X + (v - a[1]) * Z) / (X * X + Z * Z || 1))); return Math.hypot(u - a[0] - X * k, v - a[1] - Z * k) < 7; }; let best = null;
  for (const [n, m] of [[[0, 1], [x, z1]], [[0, -1], [x, z0]], [[1, 0], [x1, z]], [[-1, 0], [x0, z]]]) for (const e of [12, -12, 6, -6, 0]) {
    const a = [m[0] - n[0] * 0.8 + n[1] * e, m[1] - n[1] * 0.8 + (n[0] ? e : 0)]; let hit = 0; for (let d = 3; d < 60 && !hit; d++) { const at = (v) => [a[0] + n[0] * d + n[1] * v, a[1] + n[1] * d - n[0] * v]; if ([-8, 0, 8].some((v) => all.some((p) => has(p, ...at(v))) || P.paths.some((p) => road(p, ...at(v))))) break; if (lap.on(...at(0), -4)) hit = d; }
    if (hit && (!best || hit < best.hit - 12)) best = { a, n, hit };
  }
  return best;
}
export function trackOf(P, yard) {
  if (P.track !== undefined) return P.track; if (!P.office) return P.track = null;
  const lap = new Lap(circuit(around(P, yard))), g = gate(P, lap, yard); if (!g) return P.track = null; lap.zero = lap.near(g.a[0] + g.n[0] * g.hit, g.a[1] + g.n[1] * g.hit).i + IN; const ramp = new Ramp(lap, g.a, g.n), off = lap.step(lap.L - IN, ramp.s);
  if (Math.abs(off) > 8) { const k = Math.round(off) + 14; lap.zero += k; ramp.s = lap.wrap(ramp.s - k); }
  return P.track = { lap, ramp };
}
