
import * as THREE from "./three-188c.min.js";
const TAU = Math.PI * 2, HIGH = 0.9, DEEP = 0.5, OUT = 0.1;
const GAP = 1.6, SLIM = 1.3, APART = 2.6;
export const THICK = DEEP, TOP = HIGH + 0.06;
const LOOK = { light: ["#EDEAE2", "#C79C6C", "#D9D2C4"], oak: ["#C89B69", "#EBDCC2", "#E6E0D4"], walnut: ["#7D5439", "#B98B5F", "#CFC6B6"], dark: ["#39434D", "#6A7681", "#59646E"] };
const SUITS = { oak: "walnut", rose: "walnut", checker: "walnut", walnut: "oak", white: "oak", concrete: "oak", stone: "oak", grass: "oak", dark: "dark" };
const LEAF = ["#6FA05F", "#5B9160", "#84B06A", "#4E8257", "#9ABD72"], BLADE = ["#6E9A5A", "#87AC63", "#5A8650", "#A3B873"], SOIL = "#4A3B30";
const BEATS = [["cab", "bed", "shelf", "bed"], ["shelf", "grass", "cab", "bed"], ["bed", "cab", "grass", "cab"], ["cab", "bed", "cab", "grass"]];
const mod = (a, n) => ((a % n) + n) % n;
function lap(p) {
  let tot = 0;
  const l = p.map((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), o = { a, L, s: tot, dx: (b[0] - a[0]) / (L || 1), dz: (b[1] - a[1]) / (L || 1) }; tot += L; return o; }).filter((o) => o.L > 1e-6);
  const on = (s) => { s = mod(s, tot); let o = l[0]; for (const q of l) { if (q.s > s) break; o = q; } return { x: o.a[0] + o.dx * (s - o.s), z: o.a[1] + o.dz * (s - o.s), dx: o.dx, dz: o.dz }; };
  return { tot, on, bend: (a, b) => { const u = on(a), v = on(b); return Math.acos(Math.min(1, Math.max(-1, u.dx * v.dx + u.dz * v.dz))); } };
}
const off = ([a, b, c, d], x, z, k) => { const u = Math.max(a - x, 0, x - c), v = Math.max(b - z, 0, z - d); return u > k || v > k || u * u + v * v > k * k; };
export function openings(p, taken, doors, inside, nearest, shut = () => false) {
  const { tot, on, bend } = lap(p), xs = p.map((q) => q[0]), zs = p.map((q) => q[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), C = 0.2, nx = Math.ceil((Math.max(...xs) - x0) / C) + 1, nz = Math.ceil((Math.max(...zs) - z0) / C) + 1;
  const part = new Int32Array(nx * nz).fill(-1), clear = (x, z, k) => taken.every((q) => off(q, x, z, k)), sizes = [];
  for (let i = 0; i < part.length; i++) { const x = x0 + (i % nx + 0.5) * C, z = z0 + (Math.floor(i / nx) + 0.5) * C; if (clear(x, z, 0.28) && inside([x, z], p) && nearest(p, [x, z]).d > 0.45) part[i] = 0; }
  for (let i = 0; i < part.length; i++) if (part[i] === 0) {
    const id = sizes.length + 1, todo = [i]; let n = 0; part[i] = id;
    while (todo.length) { const k = todo.pop(), x = k % nx; n++; for (const j of [x && k - 1, x < nx - 1 && k + 1, k - nx, k + nx]) if (j && part[j] === 0) { part[j] = id; todo.push(j); } }
    sizes.push(n);
  }
  const main = sizes.indexOf(Math.max(...sizes)) + 1, hall = (x, z) => part[Math.floor((z - z0) / C) * nx + Math.floor((x - x0) / C)] === main, out = [];
  const away = (s) => Math.min(...[...doors, ...out].map((q) => { const d = mod(s - q.s, tot); return Math.min(d, tot - d) - q.gap / 2; }));
  const ok = (s, gap, u, deep) => {
    const line = []; for (let k = 0.1 - gap / 2; k < gap / 2; k += 0.15) line.push(k);
    const q = on(s), at = (u, v) => [q.x + q.dx * u - q.dz * v, q.z + q.dz * u + q.dx * v];
    return bend(s - gap / 2 - 0.2, s + gap / 2 + 0.2) < 0.75 && !shut(q.x, q.z) && [-u, 0, u].every((k) => deep.every((l) => l.some((v) => hall(...at(k, v)))) && clear(...at(k, 0.1), 0.28) && clear(...at(k, 0.4), 0.28)) && line.every((k) => clear(...at(k, 0), 0.12) && clear(...at(k, 0.25), 0.06));
  };
  for (const [gap, most, u, deep] of [[GAP, tot > 34 ? 3 : 2, 0.2, [[0.55], [0.7], [0.85]]], [SLIM, 1, 0.15, [[0.55], [0.7]]], [SLIM, 1, 0, [[0.55, 0.7]]]]) {
    const l = []; for (let s = 0; s < tot; s += 0.25) if (ok(s, gap, u, deep)) l.push(s);
    while (out.length < most) { let best = null, far = APART; for (const s of l) { const d = away(s); if (d > far) { far = d; best = s; } } if (best === null) break; out.push({ s: best, gap }); }
  }
  return out;
}
export function makeEdge({ add, at, box, cyl, UB, pick, rnd, shade, BOOKS }) {
  const ROUND = new THREE.SphereGeometry(1, 8, 5), leaf = (g, r, x, y, z) => add(g, ROUND, pick(LEAF), x, y, z, r, r * 0.95, r);
  const DRAW = {
    cab(k, w, [body, top]) {
      const n = Math.max(1, Math.round(w / 0.72)), each = (w - 0.06) / n, dark = body === LOOK.dark[0], what = rnd(), x = (rnd() - 0.5) * Math.max(0, w - 0.75);
      box(k, w - 0.1, 0.08, DEEP - 0.12, "#2F363D", 0, 0, 0); box(k, w - 0.02, HIGH - 0.08, DEEP, body, 0, 0.08, 0); box(k, w + 0.02, 0.06, DEEP + 0.06, top, 0, HIGH, 0);
      for (const q of [-1, 1]) for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * each; box(k, each - 0.05, 0.7, 0.02, shade(body, 0.04), u, 0.14, q * DEEP / 2); box(k, 0.16, 0.025, 0.03, dark ? "#A9B4BE" : "#59626B", u, 0.72, q * (DEEP / 2 + 0.015)); }
      if (what < 0.4) { cyl(k, 0.13, 0.17, pick(["#F2EEE4", "#C0714E", "#5E8FB8"]), x, HIGH + 0.06, 0); for (let i = 0; i < 4; i++) leaf(k, 0.13, x + (rnd() - 0.5) * 0.2, HIGH + 0.3 + rnd() * 0.18, (rnd() - 0.5) * 0.2); }
      else if (what < 0.65) for (let i = 0; i < 3; i++) box(k, 0.42 - i * 0.04, 0.07, 0.3, pick(BOOKS), x, HIGH + 0.06 + i * 0.07, 0, { ry: (rnd() - 0.5) * 0.5 });
    },
    shelf(k, w, [body, top]) {
      const n = Math.max(1, Math.round(w / 0.8));
      for (const y of [0, 0.45]) box(k, w - 0.02, 0.05, DEEP, body, 0, y, 0); box(k, w + 0.02, 0.06, DEEP + 0.06, top, 0, HIGH, 0); box(k, w - 0.06, HIGH - 0.04, 0.04, shade(body, -0.08), 0, 0.04, 0);
      for (let i = 0; i <= n; i++) box(k, 0.05, HIGH, DEEP, body, (i / n - 0.5) * (w - 0.07), 0, 0);
      for (const q of [-1, 1]) for (const y of [0.05, 0.5]) for (let x = 0.12 - w / 2; x < w / 2 - 0.2;) { const t = 0.07 + rnd() * 0.09; if (rnd() < 0.16) x += 0.12; else box(k, t, 0.24 + rnd() * 0.12, 0.17, pick(BOOKS), x + t / 2, y, q * 0.13); x += t + 0.012; }
    },
    bed(k, w, [, , trough]) {
      const n = Math.round(w / 0.21); box(k, w - 0.04, 0.5, DEEP, trough, 0, 0, 0); box(k, w - 0.12, 0.02, DEEP - 0.08, SOIL, 0, 0.49, 0);
      for (let i = 0; i < n; i++) leaf(k, 0.2 + rnd() * 0.09, ((i + 0.5) / n - 0.5) * (w - 0.3), 0.62 + rnd() * 0.3, (rnd() - 0.5) * 0.2);
    },
    grass(k, w, [, , trough]) {
      const n = Math.round(w / 0.08); box(k, w - 0.04, 0.42, DEEP, trough, 0, 0, 0); box(k, w - 0.12, 0.02, DEEP - 0.08, SOIL, 0, 0.41, 0);
      for (let i = 0; i < n; i++) { const h = 0.6 + rnd() * 0.45; add(k, UB, pick(BLADE), ((i + 0.5) / n - 0.5) * (w - 0.2), 0.42 + h / 2, (rnd() - 0.5) * 0.3, 0.045, h, 0.02, { rz: (rnd() - 0.5) * 0.35, rx: (rnd() - 0.5) * 0.35, ry: rnd() * 3 }); }
    },
    pot(k, tall, [, , c]) {
      cyl(k, 0.29, 0.52, c, 0, 0, 0); cyl(k, 0.25, 0.02, SOIL, 0, 0.52, 0);
      for (let i = 0, n = tall ? 9 : 6; i < n; i++) { const a = tall ? i * 2.4 : i * TAU / n + rnd(), r = tall ? 0.27 * (1 - i / 14) : 0.17; leaf(k, tall ? 0.27 + rnd() * 0.06 : 0.2 + rnd() * 0.08, Math.cos(a) * r, tall ? 0.8 + i * 0.125 : 0.72 + rnd() * 0.36, Math.sin(a) * r); }
    },
  };
  return function edge(g, p, doors, kind) {
    const { tot, on, bend } = lap(p), look = LOOK[SUITS[kind] || "light"], beat = pick(BEATS), main = doors[0], beside = (s, side) => { const d = mod(s - main.s - side * main.gap / 2, tot); return Math.min(d, tot - d) < 0.05; };
    const pot = (s, tall) => { const q = on(s); DRAW.pot(at(g, q.x + q.dz * OUT, q.z - q.dx * OUT, rnd() * 6), tall, look); };
    const put = (what, a, b) => {
      const A = on(a), B = on(b), m = on((a + b) / 2), w = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / w, dz = (B.z - A.z) / w;
      DRAW[what](at(g, (A.x + B.x + 2 * m.x) / 4 + dz * OUT, (A.z + B.z + 2 * m.z) / 4 - dx * OUT, -Math.atan2(dz, dx)), w, look);
    };
    const cuts = doors.map((q) => [mod(q.s - q.gap / 2, tot), q.gap]).sort((a, b) => a[0] - b[0]); let n = 0;
    cuts.forEach(([from, gap], i) => {
      let s = from + gap, end = cuts[i + 1]?.[0] ?? cuts[0][0] + tot, was = false;
      if (end - s < 0.6) return;
      if (beside(s, 1)) { pot(s + 0.32, true); s += 0.66; was = true; }
      const last = beside(end, -1); if (last && end - s > 0.6) { pot(end - 0.32, true); end -= 0.66; }
      while (end - s > 0.35) {
        const left = end - s; let L = left < 1.7 ? left : left < 2.5 ? left / 2 : 1.25 + rnd() * 0.45;
        while (L > 0.6 && bend(s + 0.02, s + L - 0.02) > 0.62) L -= 0.12;
        if (L > 0.6 || L === left) { put(beat[n++ % beat.length], s, s + L); s += L; was = false; continue; }
        if (was || last && left < 0.9) { s += 0.3; was = false; continue; }
        pot(s + 0.34, false); s += 0.68; was = true;
      }
    });
  };
}
