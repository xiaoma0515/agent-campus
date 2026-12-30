
import { altitude, clock } from "./day.js";
export const RX = 12.6, RZ = 9.6;
export const FROM = 20, TO = 22, DARK = -4;
export const REST = 600;
export const FINALE = 38, AWAY = 100;
export const STAGE = { x: 0, z: -7.1, w: 9, d: 2.7, h: 0.35 }, CARTS = [{ x: -9.3, z: -3.4, ry: 0.72, kind: "grill" }, { x: 9.3, z: -3.4, ry: -0.72, kind: "bar" }], TABLES = [{ x: -6.7, z: 5, ry: 0.12 }, { x: 6.7, z: 5, ry: -0.12 }];
export const POLES = Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) / 8 * Math.PI * 2; return [Math.cos(a) * 12.4, Math.sin(a) * 9.4]; });
const S = Math.sin, C = Math.cos, by = (q, u, w) => [q.x + u * C(q.ry) + w * S(q.ry), q.z - u * S(q.ry) + w * C(q.ry)];
export const SPOTS = (() => {
  const at = (q, u, w, what, turn = 0, more) => { const [x, z] = by(q, u, w); return { x, z, ry: q.ry + turn, what, ...more }; }, [g, b] = CARTS, P = Math.PI;
  const bench = (q) => [[-1.35, -1.25, 0], [0.55, -1.25, 0], [-0.55, 1.25, P], [1.35, 1.25, P]].map(([u, w, r]) => at(q, u, w, q.x * u * w > 0 ? "beer" : "skewer", r, { sit: true })), [l, r] = TABLES.map(bench);
  const dance = [[-2.3, -1.9, 0.5], [0.2, -2.3, -0.4], [2.2, -1.5, 2.6], [-1.6, 0.9, 1.4], [0.9, 0.5, -2.2], [2.4, 1.6, -1.2], [-0.3, 2, 3]].map(([x, z, ry]) => ({ x, z, ry, what: "dance" }));
  return [{ x: 0, z: -7.75, ry: 0, what: "dj" }, dance[4], dance[3], at(g, -0.4, -1.35, "grill"), at(g, 0.6, 2.2, "skewer", P + 0.3), l[0], l[2], dance[2], at(b, -0.3, -1.35, "pour"), at(b, -0.7, 2.3, "beer", P - 0.5), r[1], r[3], dance[0], dance[6], at(g, -1.2, 2.5, "wait", P - 0.2), l[1], l[3], dance[5], at(b, 0.9, 2.4, "beer", P + 0.5), r[0], r[2], dance[1]];
})();
export function solids(o) {
  const l = [], put = (x, z, r) => l.push({ x: o.x + x, z: o.z + z, r: r / 0.85, party: true });
  for (const u of [-3.2, -1.6, 0, 1.6, 3.2]) put(STAGE.x + u, STAGE.z, 1.35);
  for (const q of CARTS) for (const u of [-1.6, 0, 1.6]) put(...by(q, u, 0), 0.95);
  for (const q of TABLES) for (const u of [-1.4, 0, 1.4]) put(...by(q, u, 0), 1.5);
  for (const [x, z] of POLES) put(x, z, 0.24);
  return l;
}
export const ring = (o, k = 1, n = 32) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [o.x + C(a) * RX * k, o.z + S(a) * RZ * k]; });
export const within = (o, x, z, m = 0) => !!o && ((x - o.x) / (RX + m)) ** 2 + ((z - o.z) / (RZ + m)) ** 2 < 1;
export const stage = (o, x, z) => (o ? STAGE.h * Math.min(1, Math.max(0, Math.min(STAGE.w / 2 - Math.abs(x - o.x - STAGE.x), STAGE.d / 2 - Math.abs(z - o.z - STAGE.z)) / 0.3 + 0.5)) : 0);
export function place(P, { inside, nearest, lane }) {
  const size = (B) => (B.box[2] - B.box[0]) * (B.box[3] - B.box[1]);
  for (const B of [...P.buildings].sort((a, b) => !!b.island - !!a.island || size(b) - size(a))) {
    const gates = B.gates.filter((q) => q.gap > 5), all = gates.length ? gates : B.gates; let best = null;
    for (let x = B.box[0] + RX; x <= B.box[2] - RX; x += 1.5) for (let z = B.box[1] + RZ; z <= B.box[3] - RZ; z += 1.5) {
      const o = { x, z }, d = Math.min(...all.map((q) => Math.hypot(q.x - x, q.z - z))); if (best && d >= best.d || B.halls.some((h) => inside([x, z], h.out))) continue;
      const edge = ring(o, 1, 24); if (all.some((q) => edge.some(([u, w]) => Math.hypot(q.x - u, q.z - w) < 9)) || B.island && edge.some(([u, w]) => Math.hypot(B.island.x - u, B.island.z - w) < B.island.r + 10)) continue;
      if (B.halls.some((h) => h.out.some(([u, w]) => within(o, u, w, 1)))) continue;
      if (edge.every((q) => inside(q, B.out) && nearest(B.out, q).d > 1.6 && B.halls.every((h) => !inside(q, h.out) && nearest(h.out, q).d > lane))) best = { ...o, d, host: B.name };
    }
    if (best) return best;
  }
  return null;
}
const HOUR = 36e5, hour = (ms) => { const [h, m] = clock(ms).split(":").map(Number); return h + m / 60 + (ms % 6e4) / 36e5; };
export const open = (ms) => { const h = hour(ms); return h >= 12 && h < TO && (h >= FROM || altitude(ms) < DARK); };
export const lit = (ms) => open(ms) || hour(ms) >= TO && hour(ms) < TO + AWAY / 3600;
const COLORS = ["#FF6B4A", "#7FC8FF", "#FFD24D", "#C98BFF", "#6BE3B0", "#FF5C93"], some = (n) => { const v = S(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export function shells(ms) {
  const h0 = Math.floor(ms / HOUR) * HOUR, h = Math.round(hour(h0)), u = (ms - h0) / 1000; if (u > FINALE + 3 || h > TO || !open(h0 - 6e4)) return [];
  const big = h === TO, n = big ? 34 : 7, out = [];
  for (let i = 0; i < n; i++) {
    const k = i + h * 100, at = 1.2 + (big ? (i < 24 ? i * 1.15 : 27.6 + (i - 24) * 0.55) : i * 1.3) + some(k) * 0.5, e = u - at; if (e < -1 || e > 2.4) continue;
    out.push({ e, n: k, x: (some(k + 0.3) - 0.5) * 44, y: 30 + some(k + 0.6) * 13, z: -46, c: COLORS[(i * 5 + h) % 6], r: 10 + some(k + 0.9) * 5.5 });
  }
  return out;
}
