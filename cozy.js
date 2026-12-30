
import * as THREE from "./three-188c.min.js";
export const COZY = new Set(["Personal"]);
const WIDE = [9, 7.5, 6, 4.6, 3.4], TAU = Math.PI * 2;
const mod = (a, n) => ((a % n) + n) % n;
const BOOKS = ["#B8483E", "#2F6B8E", "#E0A63A", "#4E8A62", "#7A5AA0", "#D9764A", "#23405E", "#C9A97C"], PAGE = "#F4EBD8", GOLD = ["#F2BE3E", "#D99A24"];
const WOOD = "#8A5A34";
const C = [[0.66, 0.82], [0.46, 1], [0.2, 1], [0, 0.8], [0, 0.2], [0.2, 0], [0.46, 0], [0.66, 0.18]];
const LETTER = {
  C: [C], S: [[[0.64, 0.84], [0.46, 1], [0.18, 1], [0, 0.8], [0.1, 0.58], [0.54, 0.44], [0.66, 0.22], [0.46, 0], [0.18, 0], [0, 0.16]]], Z: [[[0, 1], [0.64, 1], [0, 0], [0.66, 0]]],
  R: [[[0, 0], [0, 1], [0.44, 1], [0.62, 0.8], [0.44, 0.55], [0, 0.55]], [[0.3, 0.55], [0.64, 0]]], E: [[[0.6, 1], [0, 1], [0, 0], [0.6, 0]], [[0, 0.52], [0.48, 0.52]]],
  AI: [[[-0.24, 0], [0.06, 1], [0.36, 0]], [[-0.1, 0.34], [0.22, 0.34]], [[0.86, 0], [0.86, 1]]],
};
const HEART = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"], COIN = ["0110", "1111", "1111", "1111", "0110"];
export const cozyWide = (box, f) => Math.min(WIDE[0], Math.max(3.4, (f === "n" || f === "s" ? box[2] - box[0] : box[3] - box[1]) * 0.42));
export function makeCozy({ add, at, box, cyl, UB, UC, tint, rnd, inside, nearest, walked }) {
  const round = (p) => p.reduce((m, a, i) => { const b = p[(i + 1) % p.length]; return m + Math.hypot(b[0] - a[0], b[1] - a[1]); }, 0);
  const part = (p, tot, a, b) => { const A = walked(p, mod(a, tot)), B = walked(p, mod(b, tot)); return { x: (A[0] + B[0]) / 2, z: (A[1] + B[1]) / 2, L: Math.hypot(B[0] - A[0], B[1] - A[1]), ry: -Math.atan2(B[1] - A[1], B[0] - A[0]) }; };
  const face = (p, q) => part(p, round(p), q.s - 0.3, q.s + 0.3).ry;
  const looks = (p, tot, s) => { const q = part(p, tot, s - 1, s + 1); let u = -Math.sin(q.ry), v = -Math.cos(q.ry); if (inside([q.x + u * 0.5, q.z + v * 0.5], p)) { u = -u; v = -v; } return { ...q, u, v, side: Math.abs(u) > Math.abs(v) ? (u > 0 ? "e" : "w") : v > 0 ? "s" : "n" }; };
  function gates(p, main, rooms, shut, set = {}) {
    const tot = round(p), out = [], seen = new Map(), look = (s) => { const i = Math.round(mod(s, tot) * 4); if (!seen.has(i)) seen.set(i, looks(p, tot, i / 4)); return seen.get(i); }, all = [];
    const boxes = rooms.map((r) => [0, 1].flatMap((i) => [Math.min(...r.map((q) => q[i])) - 1, Math.max(...r.map((q) => q[i])) + 1])), hit = (x, z, k) => rooms.some((r, i) => { const [a, b, c, d] = boxes[i]; return x > a && x < b && z > c && z < d && (inside([x, z], r) || nearest(r, [x, z]).d < k); });
    for (let s = 0; s < tot; s += 0.5) all.push(Object.assign(look(s), { s }));
    const free = (e) => (e.free ??= [0.8, 1.8].every((d) => !shut(e.x + e.u * d, e.z + e.v * d) && !hit(e.x - e.u * d, e.z - e.v * d, 0.5)));
    const depth = (q) => { if (q.deep === undefined) { q.deep = 0; while (q.deep < 9 && !hit(q.x - q.u * (q.deep + 1), q.z - q.v * (q.deep + 1), 0.7)) q.deep += 0.5; } return q.deep; };
    for (const side of "snwe") {
      if (set[side]) { out.push(set[side]); continue; }
      const l = all.filter((q) => q.side === side), mid = l.length && (side === "s" || side === "n" ? [(Math.min(...l.map((q) => q.x)) + Math.max(...l.map((q) => q.x))) / 2, 0] : [0, (Math.min(...l.map((q) => q.z)) + Math.max(...l.map((q) => q.z))) / 2]);
      const far = Math.max(...l.map((q) => Math.abs(side === "s" || side === "n" ? q.x - mid[0] : q.z - mid[1])), 0) * 2;
      for (const gap of WIDE) {
        if (gap > Math.max(3.4, far * 0.42)) continue;
        let best = null, top = -Infinity;
        for (const q of l) {
          let ok = true;
          for (let k = -4; k <= 4 && ok; k++) { const e = look(q.s + k * gap / 8); ok = Math.cos(e.ry - q.ry) >= 0.93 && free(e); }
          if (!ok) continue;
          const v = depth(q) * 1.6 - Math.abs(side === "s" || side === "n" ? q.x - mid[0] : q.z - mid[1]) * 0.45; if (v > top) { top = v; best = q; }
        }
        if (best) { out.push({ s: best.s, gap, x: best.x, z: best.z, d: 0, side }); break; }
      }
    }
    const first = all.reduce((m, q) => (Math.hypot(q.x - main.x, q.z - main.z) < Math.hypot(m.x - main.x, m.z - main.z) ? q : m)).side;
    return out.sort((a, b) => (b.side === first) - (a.side === first));
  }
  const solid = (p) => { const tot = round(p); return ([a, b, c, d]) => looks(p, tot, nearest(p, [(a + c) / 2, (b + d) / 2]).s).side === "n"; };
  const strokes = (g, l, x, y, z, H, c, o = {}) => { for (const p of l) p.slice(1).forEach(([u, v], i) => { const [a, b] = p[i]; add(g, UB, c, x + (a + u) / 2 * H, y + (b + v) / 2 * H, z, Math.hypot(u - a, v - b) * H + 0.09, 0.17, 0.06, { rz: Math.atan2(v - b, u - a), ...o }); }); };
  const dots = (g, l, x, y, z, u, c, o) => l.forEach((r, j) => { let from = -1; [...r, "0"].forEach((q, i) => { if (q === "1" && from < 0) from = i; if (q === "0" && from >= 0) { box(g, (i - from) * u, u, 0.5, c, x + ((from + i) / 2 - r.length / 2) * u, y + (l.length - 1 - j) * u, z, o); from = -1; } }); });
  const flag = (g, x, y, z, c, h = 1.7) => { cyl(g, 0.06, h, "#E9E4D8", x, y, z); box(g, 0.95, 0.55, 0.06, c, x + 0.5, y + h - 0.6, z); };
  const WALL = {
    n(on, L, c) {
      let s = 0.2, n = 0; const words = ["C", "R", "S", "Z", "E"]; let next = Math.floor(rnd() * 5);
      while (s < L - 0.5) {
        const left = L - 0.2 - s, kind = n % 7;
        if (kind === 5 && left > 3) {
          const k = on(s + 1.35, 2.6); let y = 0; for (let i = 0; i < 4; i++) { const w = 2.5 - i * 0.18, h = 0.38 + rnd() * 0.16, q = BOOKS[(n + i * 3) % 8]; box(k, w, 0.07, 1.5, q, (rnd() - 0.5) * 0.2, y, 0); box(k, w - 0.1, h - 0.14, 1.36, PAGE, 0, y + 0.07, 0); box(k, w, 0.07, 1.5, q, 0, y + h - 0.07, 0); for (const e of [-1, 1]) box(k, w, h, 0.09, q, 0, y, e * 0.72); y += h; } s += 2.75;
        } else {
          const w = Math.min(left, kind === 2 ? 1.5 : 0.72 + rnd() * 0.6), h = 2.5 + rnd() * 1.2, q = BOOKS[Math.floor(rnd() * 8)], lean = kind === 4 && left > 2.4 ? 0.16 : 0, k = on(s + w / 2 + lean * h / 2, w), m = lean ? { b: k.b, m: k.m.clone().multiply(new THREE.Matrix4().makeRotationZ(lean)) } : k;
          box(m, w - 0.05, h, 1.3, q, 0, 0.02, 0); box(m, w - 0.24, 0.05, 1.12, PAGE, 0, h, 0);
          for (const e of [-0.67, 0.67]) for (const y of [0.3, h - 0.42]) box(m, w - 0.05, 0.1, 0.05, "#F2D28A", 0, y, e);
          if (w > 1.05) { const t = kind === 2 && w > 1.3 ? "AI" : words[next++ % 5]; for (const e of [1, -1]) { const f = e > 0 ? m : { b: m.b, m: m.m.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI)) }; strokes(f, LETTER[t], -0.24, h * 0.36, 0.69, 0.72, "#FFF6E2", { glow: 0.5 }); } }
          s += w + (lean ? 0.55 : 0.02);
        }
        n++;
      }
    },
    w(on, L, c) {
      const u = 1.1, n = Math.max(1, Math.round((L - 0.3) / u)), step = (L - 0.3) / n, H = [1, 1, 2, 2, 3, 3, 2, 1, 1, 1, 2, 1], o = Math.floor(rnd() * 5);
      for (let i = 0; i < n; i++) {
        const k = on(0.15 + (i + 0.5) * step, step), t = H[(i + o) % 12], j = (i + o) % 12;
        for (let y = 0; y < t; y++) { box(k, step - 0.04, 0.76, 1.06, y === t - 1 ? "#6FBF5A" : (i + y) % 2 ? "#B8693E" : "#C97B4A", 0, y * 0.8, 0); if (y === t - 1) box(k, step - 0.04, 0.4, 1.02, "#B8693E", 0, y * 0.8 - 0.02, 0.03); }
        if (j === 8 || j === 9) box(k, step - 0.02, 0.8, 0.95, "#F2B632", 0, 2.7, 0, { glow: 0.6 }), box(k, 0.2, 0.2, 1, "#FFF6E2", 0, 3, 0, { glow: 0.8 });
        if (j === 1 || j === 7) dots(k, COIN, 0, 1.5 + (t - 1) * 0.8, 0, 0.2, "#FFD23F", { glow: 0.9 }), box(k, 0.2, 0.6, 0.56, "#D98F1E", 0, 1.7 + (t - 1) * 0.8, 0);
        if (j === 11) dots(k, HEART, 0, 1.6, 0, 0.23, "#F0567A", { glow: 0.8 });
      }
    },
    s(on, L, c) {
      const u = 1.24, n = Math.max(1, Math.round((L - 0.2) / u)), step = (L - 0.2) / n, ph = rnd() * 6;
      for (let i = 0; i < n; i++) {
        const k = on(0.1 + (i + 0.5) * step, step), t = Math.round(5 + 3 * Math.sin(i / 2.1 + ph) + rnd() * 2.4), r = Math.min(0.6, step / 2);
        for (let y = 0; y < t; y++) { const dx = (rnd() - 0.5) * 0.1, dz = (rnd() - 0.5) * 0.14; cyl(k, r, 0.2, GOLD[y % 2], dx, y * 0.215, dz); }
        cyl(k, r * 0.72, 0.03, "#FFE08A", 0, t * 0.215 - 0.012, 0);
      }
    },
    e(on, L, c, up) {
      const u = 1.5, n = Math.max(2, Math.round((L - 0.2) / u)), step = (L - 0.2) / n;
      for (let i = 0; i < n; i++) {
        const k = on(0.1 + (i + 0.5) * step, step), t = up ? i : n - 1 - i, h = 0.55 + 2.9 * (t / Math.max(1, n - 1));
        box(k, step - 0.02, h, 1.5, "#E8D6B4", 0, 0, 0); box(k, step + 0.02, 0.1, 1.62, WOOD, 0, h, 0); box(k, step + 0.04, 0.06, 0.95, "#C8383A", 0, h + 0.1, 0);
        for (const e of [-1, 1]) box(k, 0.16, h * 0.62, 0.04, "#C8383A", 0, h * 0.19, e * 0.77);
        if (t === n - 1) flag(k, 0, h + 0.16, 0, "#F2B632", 2.2); else if (t % 3 === 1) flag(k, 0, h + 0.16, 0, ["#2F6B8E", "#4E8A62", "#7A5AA0"][Math.floor(t / 3) % 3], 1.2);
      }
    },
  };
  const POST = {
    n(k, x) { box(k, 1, 4.6, 1.7, x < 0 ? BOOKS[0] : BOOKS[1], x, 0, 0); box(k, 0.8, 0.06, 1.5, PAGE, x, 4.6, 0); for (const y of [0.5, 4]) for (const e of [-0.87, 0.87]) box(k, 1, 0.14, 0.05, "#F2D28A", x, y, e); },
    w(k, x) { for (let y = 0; y < 5; y++) box(k, 1.1, 0.88, 1.3, y % 2 ? "#4E9FD8" : "#3B7FC0", x, y * 0.9, 0); box(k, 1.4, 0.4, 1.6, "#F2B632", x, 4.5, 0, { glow: 0.5 }); },
    s(k, x) { for (let y = 0; y < 17; y++) cyl(k, 0.82, 0.24, GOLD[y % 2], x + (rnd() - 0.5) * 0.08, y * 0.26, (rnd() - 0.5) * 0.08); cyl(k, 0.58, 0.04, "#FFE08A", x, 4.41, 0); },
    e(k, x) { for (let y = 0; y < 6; y++) box(k, 1, 0.75, 1.5, y % 2 ? "#F6EEDF" : "#C8383A", x, y * 0.75, 0); },
  };
  function screen(g, p, doors, c) {
    const tot = round(p), list = []; let last = null;
    const cuts = doors.map((q) => [q.s - q.gap / 2 - 1.05, q.s + q.gap / 2 + 1.05]), open = (s) => cuts.some(([a, b]) => { const d = mod(s - a, tot); return d < b - a; });
    const st = 0.25, N = Math.floor(tot / st), kind = Array.from({ length: N }, (_, i) => (open(i * st) ? "" : looks(p, tot, i * st).side)), first = kind.findIndex((q, i) => q !== kind.at(i - 1));
    for (let j = 0; j < N; j++) { const i = (first + j) % N, q = kind[i]; if (q !== last) { list.push({ side: q, s: i * st, L: 0 }); last = q; } list.at(-1).L += st; }
    for (const { side, s, L } of list) {
      if (!side || L < 0.5) continue;
      const on = (u, w) => { const q = part(p, tot, s + u - Math.max(0.1, w / 2), s + u + Math.max(0.1, w / 2)), e = looks(p, tot, s + u); return at(g, q.x, q.z, Math.abs(Math.sin(q.ry) - e.u) + Math.abs(Math.cos(q.ry) - e.v) < 1 ? q.ry : q.ry + Math.PI); };
      const near = (v) => Math.min(...doors.filter((q) => q.side === "e").map((q) => { const d = mod(v - q.s, tot); return Math.min(d, tot - d); }), 1e9);
      WALL[side](on, L, c, near(s + L) < near(s));
    }
    for (const q of doors) { const k = at(g, q.x, q.z, face(p, q)); for (const e of [-1, 1]) POST[q.side](k, e * (q.gap / 2 + 0.55)); box(k, q.gap, 0.03, 1.1, tint(c, 0.6, 0.6), 0, 0.03, 0); }
  }
  return { gates, screen, solid };
}
