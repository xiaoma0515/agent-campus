
import * as THREE from "./three-188c.min.js";
export const PLOT = { w: 38, d: 31 };
export const HOUSE = { x: 4, z: -1.6, w: 10.4, d: 12 };
const SHED = { w: 7.4, z0: -10.4, z1: -1.4 };
export const SPOT = { x: HOUSE.x - HOUSE.w / 2 - SHED.w / 2 - 0.1, z: -5.3, ry: Math.PI };
export const DOOR = { x: HOUSE.x - 3.3, z: HOUSE.z };
export const CHIMNEY = { x: HOUSE.x - 2.1, z: HOUSE.z - 7.2 };
const VINES = { x: 25.5, z: -1, rows: 6, gap: 3.1, len: 25 };
const G = 4.1, F = 3.6, EAVE = G + F, PITCH = 1.27, J = 0.5, RIDGE = EAVE + HOUSE.w / 2 * PITCH, HIP = EAVE + 3.9, HP = 1.35;
const WALL = ["#8DBFE3", "#9CC9E8"];
const TILES = ["#A5553B", "#B4644A", "#93462F", "#9D4E38", "#AC5B40", "#874433"], ROCK = ["#C08E7F", "#B98474", "#CB9C8B", "#AD7868", "#C59385"], WOOD = "#6A4230", OAK = "#7E563C", CREAM = "#F3EBDD";
const BIT = new THREE.SphereGeometry(1, 5, 4), LEAF = new THREE.SphereGeometry(1, 7, 5);
export const makeHouse = ({ add, at, ball, box, cyl, rbox, slab, rrect, tree, lantern, rnd, pick, UB, UC, LAWN }) => {
  const bit = (g, r, c, x, y, z, k = 1) => add(g, BIT, c, x, y, z, r, r * k, r), leaf = (g, r, c, x, y, z, k = 1, l = 1) => add(g, LEAF, c, x, y, z, r, r * k, r * l, { ry: rnd() * 3 });
  const poly = (g, pts, c, z, d, o) => { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); add(g, new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 8 }), c, 0, 0, z, 1, 1, d, o); };
  const beam = (g, a, b, w = 0.24, z = 0.05, c = WOOD) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); add(g, UB, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, w, L, 0.16, { rz: -Math.atan2(dx, dy) }); };
  const bent = (g, a, b, sag, w) => { const n = 5, p = (t) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = sag * 4 * t * (1 - t); return [a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / L * k, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / L * k]; }; for (let i = 0; i < n; i++) { const u = p(i / n), v = p((i + 1) / n), e = 0.04 / Math.hypot(v[0] - u[0], v[1] - u[1]); beam(g, u, [v[0] + (v[0] - u[0]) * e, v[1] + (v[1] - u[1]) * e], w); } };
  const arch = (w, h, rise, n = 10) => [[-w / 2, 0], [w / 2, 0], ...Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI; return [Math.cos(a) * w / 2, h - rise + Math.sin(a) * rise]; })];
  const surround = (g, x, w, h, rise, t = 0.34) => { for (const k of [-1, 1]) for (let i = 0, n = Math.round((h - rise) / 0.52), e = (h - rise) / n; i < n; i++) box(g, t + (i % 2) * 0.14, e - 0.03, 0.2, ROCK[(i + 2) % 5], x + k * (w / 2 + t / 2 + (i % 2) * 0.07), i * e, 0.08); const n = 9; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI, X = Math.cos(a), Y = Math.sin(a), key = i === 4; add(g, UB, key ? "#D9AE9E" : ROCK[i % 5], x + X * (w / 2 + t / 2), h - rise + Y * (rise + t / 2) + (key ? 0.06 : 0), 0.08, Math.PI * (w / 2 + rise) / 2 / n * 1.12, t + (key ? 0.16 : 0), key ? 0.3 : 0.2, { rz: Math.atan2(-X * rise, Y * w / 2) * 1 }); } };
  const heart = (() => { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.9, 0.05, -0.5, 0.72, 0, 0.3); s.bezierCurveTo(0.5, 0.72, 0.9, 0.05, 0, -0.5); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 3 }); })();
  const BLOOM = ["#E23B3F", "#F0525A", "#D92B45", "#F47A92"];
  const pots = (g, x, y, z, w) => { box(g, w, 0.26, 0.34, OAK, x, y, z); for (let i = 0, n = Math.round(w / 0.17); i < n; i++) { const u = x + (i / (n - 1) - 0.5) * (w - 0.1); leaf(g, 0.18, pick(["#3F7A3E", "#4E8C47", "#356B37"]), u, y + 0.3 + rnd() * 0.08, z + (rnd() - 0.4) * 0.16, 0.85); if (i % 4 !== 3) bit(g, 0.11 + rnd() * 0.05, pick(BLOOM), u + (rnd() - 0.5) * 0.1, y + 0.36 + rnd() * 0.18, z + 0.08 + rnd() * 0.14, 0.9); if (i % 3 === 1) bit(g, 0.1, pick(BLOOM), u, y + 0.06, z + 0.21, 1.1); } };
  const win = (g, lit, x, y, w, h, { shut = "#F2EADB", flower = true, sw = w * 0.5 } = {}) => {
    const l = { b: lit, m: g.m }; box(l, w, h, 0.05, "#FFFFFF", x, y, 0.04); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) box(l, w * (0.13 - i * 0.03), h, 0.02, ["#E9C9A8", "#F6DDBF", "#E4C09B"][i], x + k * (w / 2 - w * (0.065 + i * 0.085)), y, 0.07 + i * 0.004);
    for (const [a, b, u, v] of [[w + 0.2, 0.12, 0, -0.1], [w + 0.2, 0.12, 0, h - 0.02]]) box(g, a, b, 0.2, CREAM, x + u, y + v, 0.1); for (const k of [-1, 1]) box(g, 0.1, h + 0.1, 0.2, CREAM, x + k * (w / 2 + 0.04), y - 0.05, 0.1); box(g, 0.09, h, 0.1, CREAM, x, y, 0.13); for (const k of [1, 2]) box(g, w, 0.045, 0.06, CREAM, x, y + h * k / 3, 0.12); for (const k of [-1, 1]) box(g, 0.045, h, 0.06, CREAM, x + k * w / 4, y, 0.12);
    if (sw) for (const k of [-1, 1]) { const u = x + k * (w / 2 + sw / 2 + 0.12); box(g, sw, h + 0.12, 0.09, shut, u, y - 0.06, 0.16); for (const v of [0.1, 0.88]) box(g, sw - 0.08, 0.07, 0.05, OAK, u, y + h * v, 0.215); add(g, heart, "#5A3A2A", u, y + h * 0.62, 0.2, 0.2, 0.22, 0.02); }
    if (flower) pots(g, x, y - 0.34, 0.34, w + (sw ? 0.3 : 0.1));
  };
  const roof = (g, { half, y, z0, z1, pitch, over = 0.8, hips = [null, null], rows = 21 }) => {
    const top = y + half * pitch + 0.12, kick = 0.62, prof = []; { const u = half - 0.35, n = rows; prof.push([half + over, y - (over + 0.35) * kick + 0.5]); for (let i = 0; i <= n; i++) prof.push([u * (1 - i / n), y + 0.35 * pitch + 0.12 + u * pitch * i / n]); }
    const mid = [(prof[0][0] + prof[1][0]) / 2, (prof[0][1] + prof[1][1]) / 2 - 0.05]; prof.splice(1, 0, mid);
    const end = (h, i) => { const q = i ? z1 : z0, s = i ? -1 : 1; return hips[i] === null || h < hips[i] ? q : q + s * (h - hips[i]) / HP; };
    for (let i = 0; i < prof.length - 1; i++) {
      const [u0, y0] = prof[i], [u1, y1] = prof[i + 1], L = Math.hypot(u1 - u0, y1 - y0), a = Math.atan2(y1 - y0, u0 - u1) - 0.07, h = (y0 + y1) / 2, a0 = end(y1, 0), a1 = end(y1, 1), n = Math.max(2, Math.round((a1 - a0) / 0.85)), off = i % 2 ? 0.5 : 0;
      for (const s of [-1, 1]) for (let j = 0; j < n + (off ? 1 : 0); j++) { const e = (a1 - a0) / n, b0 = Math.max(a0, a0 + (j - off) * e), b1 = Math.min(a1, a0 + (j + 1 - off) * e); if (b1 - b0 < 0.05) continue; add(g, UB, pick(TILES), s * (u0 + u1) / 2, h, (b0 + b1) / 2, L * 1.18, 0.1, b1 - b0 - 0.012, { rz: -s * a }); }
    }
    for (const i of [0, 1]) if (hips[i] !== null) { const s = i ? 1 : -1, n = Math.round((top - hips[i]) / 0.36), dh = (top - hips[i]) / n; for (let j = -1; j < n; j++) { const h0 = hips[i] + j * dh, h = h0 + dh / 2, w = 2 * Math.max(0.1, (top - Math.max(h0, hips[i])) / pitch) + (j < 0 ? 0.3 : 0.05), m = Math.max(1, Math.round(w / 0.85)), z = end(Math.max(h, hips[i]), i) + (j < 0 ? s * dh / HP * 0.5 : 0); for (let k = 0; k < m; k++) add(g, UB, pick(TILES), (k + 0.5) / m * w - w / 2, h, z + s * 0.05, w / m - 0.012, 0.1, Math.hypot(dh, dh / HP) * 1.2, { rx: s * (Math.atan(HP) - 0.07) }); } }
    const r0 = end(top, 0), r1 = end(top, 1); for (let z = r0; z < r1 - 0.1; z += 0.55) add(g, UC, pick(TILES), 0, top + 0.02, Math.min(r1, z + 0.29), 0.2, 0.58, 0.2, { rx: Math.PI / 2 });
    for (const i of [0, 1]) for (const s of [-1, 1]) { const hh = hips[i] ?? top, u1 = (top - hh) / pitch, z = (i ? z1 : z0) - (i ? 0.06 : -0.06), u0 = half - 0.35, h0 = y + 0.35 * pitch + 0.12; for (const [p, q] of [[[prof[0][0], prof[0][1]], [u0, h0]], [[u0, h0], [u1, hh]]]) { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); add(g, UB, OAK, s * (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.2, z, 0.26, l * 1.02, 0.1, { rz: -s * Math.atan2(dx, dy) }); } }
  };
  const stork = (g, x, y, z, ry, sit) => {
    const k = at(g, x, z, ry, 1.75, y), W = "#FFFFFF", B = "#2B3038", R = "#E2502F", h = sit ? 0.12 : 0.62;
    if (!sit) { cyl(k, 0.022, 0.66, R, 0.05, 0, 0); add(k, UB, R, -0.05, 0.5, 0.06, 0.04, 0.04, 0.3, { rx: 0.5 }); }
    ball(k, 0.26, W, 0, h + 0.18, 0.02, 0.85); add(k, new THREE.SphereGeometry(1, 12, 8), W, 0, h + 0.2, -0.05, 0.24, 0.22, 0.4, { rx: 0.25 }); for (const s of [-1, 1]) add(k, new THREE.SphereGeometry(1, 10, 6), B, s * 0.17, h + 0.17, -0.28, 0.08, 0.13, 0.32, { rx: 0.3 });
    for (let i = 0; i < 5; i++) ball(k, 0.1 - i * 0.006, W, 0, h + 0.3 + i * 0.12, 0.24 + 0.05 * Math.sin(i * 1.3), 1.2); ball(k, 0.125, W, 0, h + 0.92, 0.3, 0.95); add(k, new THREE.CylinderGeometry(0.05, 1, 1, 8), R, 0, h + 0.84, 0.6, 0.045, 0.52, 0.045, { rx: Math.PI / 2 + 0.25 }); for (const s of [-1, 1]) ball(k, 0.022, B, s * 0.1, h + 0.95, 0.37);
  };
  const barrel = (g, x, y, z, ry = 0, lie = false) => { const k = at(g, x, z, ry, 1, y), n = 6; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n - 0.5, r = 0.5 - 0.42 * u * u; if (lie) add(k, UC, i % 2 ? "#8A5B38" : "#7E5232", 0, 0.5, u * 1.25, r, 1.25 / n + 0.005, r, { rx: Math.PI / 2 }); else cyl(k, r, 1.25 / n + 0.005, i % 2 ? "#8A5B38" : "#7E5232", 0, (i / n) * 1.25, 0); } for (const u of [-0.42, -0.2, 0.2, 0.42]) { const r = 0.512 - 0.42 * u * u; if (lie) add(k, UC, "#3A3F45", 0, 0.5, u * 1.25, r, 0.07, r, { rx: Math.PI / 2 }); else cyl(k, r, 0.07, "#3A3F45", 0, (u + 0.5) * 1.25 - 0.03, 0); } if (lie) add(k, UC, "#B98A5C", 0, 0.5, 0.63, 0.37, 0.03, 0.37, { rx: Math.PI / 2 }); };
  const grapes = (g, x, y, z, c) => { for (const [u, v, w] of [[0, 0.08, 0.05], [0, 0.07, -0.06], [0, -0.04, 0], [0, -0.16, 0.01]]) bit(g, 0.1, c, x + u, y + v, z + w); };
  return (f, X, Z, lits, paint = WALL) => {
    const g = at(f, X, Z), hw = HOUSE.w / 2, zf = HOUSE.z, zb = zf - HOUSE.d, h = at(g, HOUSE.x, 0), face = (x, z, ry) => at(h, x, z, ry), front = face(0, zf, 0), up = face(0, zf + J, 0), [lit0, lit1, lit2] = lits;
    slab(g, rrect(PLOT.w, PLOT.d, 5, 10), "#B98E80", LAWN, -LAWN - 0.03); slab(g, rrect(PLOT.w - 0.9, PLOT.d - 0.9, 4.6, 10), "#8F8C82", -0.04, 0.045);
    for (let r = 1; r < 9; r++) { const n = Math.round(r * 9); for (let i = 0; i < n; i++) { const a = (i + r % 2 / 2) / n * Math.PI * 2; add(g, UB, pick(["#A39E92", "#98938A", "#ADA698", "#8E8A81"]), 0.6 + Math.cos(a) * r * 0.72, 0.02, 7.2 + Math.sin(a) * r * 0.72, 0.6, 0.02, 0.44, { ry: Math.PI / 2 - a }); } }
    box(h, HOUSE.w, G, HOUSE.d, "#D9BFAE", 0, 0, (zf + zb) / 2); box(h, HOUSE.w + 0.24, 0.55, HOUSE.d + 0.24, ROCK[3], 0, 0, (zf + zb) / 2);
    const skip = (x, y, w) => [[-3.3, 2.5, 3.5], [-0.75, 2.5, 3.6], [2.65, 4.3, 3.7]].some(([u, q, t]) => Math.abs(x - u) < (q + w) / 2 && y < t);
    for (const [k, L] of [[front, HOUSE.w], [face(hw, (zf + zb) / 2, Math.PI / 2), HOUSE.d], [face(0, zb, Math.PI), HOUSE.w], [face(-hw, (zf + zb) / 2, -Math.PI / 2), HOUSE.d]]) for (let j = 0; j < 7; j++) for (let x = -L / 2 + (j % 2) * 0.3; x < L / 2 - 0.3;) { const w = 0.55 + rnd() * 0.55, y = 0.55 + j * 0.5; if (rnd() < 0.62 && x + w < L / 2 && !(k === front && skip(x + w / 2, y, w))) box(k, w - 0.05, 0.44, 0.12, pick(ROCK), x + w / 2, y, 0.0); x += w; }
    for (const s of [-1, 1]) for (const z of [zf, zb]) for (let i = 0; i < 7; i++) box(h, i % 2 ? 0.8 : 0.55, 0.54, i % 2 ? 0.55 : 0.8, ROCK[(i * 2 + 1) % 5], s * (hw - (i % 2 ? 0.36 : 0.23)), 0.02 + i * 0.58, z + (z === zf ? -1 : 1) * (i % 2 ? 0.23 : 0.36));
    { const k = at(front, -3.3, 0); surround(k, 0, 1.75, 3.35, 0.8); poly(k, arch(1.75, 3.35, 0.8), "#3A241A", 0.02, 0.05); for (const s of [-1, 1]) { box(k, 0.8, 2.45, 0.1, "#7A4E33", s * 0.42, 0.05, 0.1); for (const [y, t] of [[0.25, 0.7], [1.2, 1.05]]) box(k, 0.52, t, 0.05, "#8C5C3E", s * 0.42, y, 0.16); } const l = { b: lit0, m: k.m }; poly(l, arch(1.45, 0.66, 0.66).map(([x, y]) => [x, y + 2.58]), "#FFFFFF", 0.09, 0.03); for (const a of [0.8, Math.PI / 2, Math.PI - 0.8]) beam(k, [0, 2.6], [Math.cos(a) * 0.74, 2.6 + Math.sin(a) * 0.66], 0.05, 0.12, OAK); ball(k, 0.06, "#D5A94E", 0.12, 1.2, 0.2);
      box(k, 2.7, 0.16, 1.1, ROCK[2], 0, 0, 0.55); box(k, 3.2, 0.08, 1.6, ROCK[0], 0, 0, 0.75);
      for (const s of [-1, 1]) { cyl(k, 0.34, 0.5, "#B5684A", s * 1.75, 0, 0.62); cyl(k, 0.38, 0.09, "#C27757", s * 1.75, 0.46, 0.62); ball(k, 0.42, "#3F7A3E", s * 1.75, 0.8, 0.62, 0.9); for (let i = 0; i < 9; i++) bit(k, 0.13, pick(BLOOM), s * 1.75 + Math.cos(i * 2.4) * 0.33, 0.85 + (i % 3) * 0.14, 0.62 + Math.sin(i * 2.4) * 0.33); }
      cyl(k, 0.03, 0.5, "#2B2F35", 1.42, 2.72, 0.1); add(k, UB, "#2B2F35", 1.42, 3.2, 0.32, 0.05, 0.05, 0.5); box(k, 0.28, 0.4, 0.28, "#FFD58F", 1.42, 2.66, 0.55, { glow: 1.5 }); box(k, 0.36, 0.07, 0.36, "#2B2F35", 1.42, 3.05, 0.55); box(k, 0.32, 0.05, 0.32, "#2B2F35", 1.42, 2.62, 0.55); }
    win(front, lit0, -0.75, 1.35, 1.15, 1.6, { sw: 0.5 });
    { const k = at(front, 2.65, 0); surround(k, 0, 3.1, 3.4, 1.25, 0.4); poly(k, arch(3.1, 3.4, 1.25), "#5C3A27", 0.0, 0.08); for (let i = 0; i < 9; i++) { const x = (i + 0.5) / 9 * 3.02 - 1.51, y = 2.15 + 1.25 * Math.sqrt(Math.max(0, 1 - (x / 1.55) ** 2)); box(k, 0.31, y - 0.08, 0.07, i % 2 ? "#7F5236" : "#754A30", x, 0.04, 0.1); } box(k, 0.06, 3.3, 0.06, "#3A241A", 0, 0.04, 0.12); for (const s of [-1, 1]) for (const y of [0.6, 2]) box(k, 1.2, 0.1, 0.05, "#2B2F35", s * 0.85, y, 0.16); }
    barrel(g, HOUSE.x + 5.9, 0, zf - 0.2, 0.4); barrel(g, HOUSE.x + 6.2, 0, zf + 1, 1.2); barrel(g, HOUSE.x + 6, 0, zf - 1.7, 1.45, true);
    box(h, HOUSE.w, F, HOUSE.d + J, paint[0], 0, G, (zf + J + zb) / 2);
    for (let i = 0; i < 12; i++) box(h, 0.24, 0.26, 0.62, WOOD, -hw + 0.35 + i * (HOUSE.w - 0.7) / 11, G - 0.27, zf + 0.26);
    const frame = (k, L, bays, H = F, y0 = G) => {
      beam(k, [-L / 2 - 0.05, y0 + 0.14], [L / 2 + 0.05, y0 + 0.14], 0.32); beam(k, [-L / 2 - 0.05, y0 + H - 0.14], [L / 2 + 0.05, y0 + H - 0.14], 0.3);
      const ends = [-L / 2 + 0.14, ...bays.flatMap((x) => [x - 0.84, x + 0.84]), L / 2 - 0.14], b = y0 + 0.28, t = y0 + H - 0.28; for (const x of ends) beam(k, [x, b], [x, t], 0.26);
      for (const x of bays) { beam(k, [x - 0.84, b + 0.82], [x + 0.84, b + 0.82], 0.2); beam(k, [x - 0.84, t - 0.42], [x + 0.84, t - 0.42], 0.18); for (const s of [-1, 1]) bent(k, [x - s * 0.74, b], [x + s * 0.74, b + 0.74], s * 0.12, 0.15); }
      for (let i = 0; i < ends.length; i += 2) { const p = ends[i], q = ends[i + 1], m = (p + q) / 2, w = q - p; if (w < 0.7) continue; if (w < 1.05) { const s = i ? -1 : 1; beam(k, [s > 0 ? p + 0.1 : q - 0.1, t], [s > 0 ? q - 0.1 : p + 0.1, b], 0.18); continue; }
        beam(k, [m, b], [m, t], 0.22); const y = b + (t - b) * 0.56; for (const s of [-1, 1]) { beam(k, [m + s * (w / 2 - 0.12), b], [m, y], 0.19); beam(k, [m + s * (w / 2 - 0.1), t], [m, y + 0.45], 0.17); } }
    };
    frame(up, HOUSE.w, [-3.05, 0, 3.05]); for (const x of [-3.05, 0, 3.05]) win(up, lit1, x, G + 1.24, 1.3, 1.62, { sw: 0 });
    { const k = face(hw, (zf + J + zb) / 2, Math.PI / 2), L = HOUSE.d + J; frame(k, L, [-3.6, 0, 3.6]); for (const x of [-3.6, 0, 3.6]) win(k, lit1, x, G + 1.24, 1.3, 1.62, { sw: 0 }); const e = face(hw, (zf + zb) / 2, Math.PI / 2); for (const x of [-3, 1.2]) win(e, lit0, x, 1.4, 1.15, 1.5, { sw: 0.5 }); }
    { const k = face(-hw, (zf + J + zb) / 2, -Math.PI / 2), L = HOUSE.d + J; frame(k, L, [4.4]); win(k, lit1, 4.4, G + 1.24, 1.3, 1.62, { sw: 0 }); const n = face(0, zb, Math.PI); frame(n, HOUSE.w, [-2.4, 2.4]); for (const x of [-2.4, 2.4]) win(n, lit1, x, G + 1.24, 1.3, 1.62, { sw: 0 }); }
    const cut = (RIDGE - HIP) / PITCH, wing = (y) => (RIDGE - y) / PITCH;
    for (const [k, z] of [[up, 0], [face(0, zb, Math.PI), 0]]) {
      poly(k, [[-hw, EAVE], [hw, EAVE], [cut, HIP], [-cut, HIP]], paint[1], -0.35, 0.35); const a = EAVE + 2.35, u = wing(a) - 0.1;
      for (const s of [-1, 1]) beam(k, [s * (hw - 0.12), EAVE], [s * (cut - 0.1), HIP], 0.28); beam(k, [-hw, EAVE + 0.1], [hw, EAVE + 0.1], 0.28); beam(k, [-u, a], [u, a], 0.26); beam(k, [-cut, HIP - 0.12], [cut, HIP - 0.12], 0.26);
      for (const x of [-1.95, -0.32, 0.32, 1.95]) beam(k, [x, EAVE + 0.2], [x, a], 0.2); for (const s of [-1, 1]) { beam(k, [s * 1.95, a], [s * 3.6, EAVE + 0.2], 0.18); beam(k, [s * 1.1 - 0.75, a - 0.42], [s * 1.1 + 0.75, a - 0.42], 0.14); }
      const m = (a + HIP) / 2, d = (HIP - a) / 2 - 0.14; for (const x of [-1.35, 0, 1.35]) { const r = x ? 0.55 : 0.6; for (const [p, q] of [[[x - r, m], [x, m + d]], [[x, m + d], [x + r, m]], [[x + r, m], [x, m - d]], [[x, m - d], [x - r, m]]]) beam(k, p, q, 0.14); beam(k, [x - r, m - d], [x + r, m + d], 0.12, 0.03); beam(k, [x + r, m - d], [x - r, m + d], 0.12, 0.03); }
      for (const s of [-1, 1]) win(k, lit2, s * 1.13, EAVE + 0.72, 0.95, 1.15, { sw: 0, flower: k === up });
    }
    roof(h, { half: hw, y: EAVE, z0: zb - 0.75, z1: zf + J + 0.85, pitch: PITCH, hips: [HIP, HIP] });
    poly(h, [[-hw + 0.1, EAVE], [hw - 0.1, EAVE], [cut - 0.1, HIP], [-cut + 0.1, HIP]], "#5A3A2A", zb + 0.4, HOUSE.d + J - 0.8);
    for (const s of [-1, 1]) for (const z of [-4.3, -8.6]) { const y = EAVE + 1.45, u = wing(y), k = at(h, s * (u - 0.1), zf + z + 1.2, s * Math.PI / 2, 1, y); box(k, 1.3, 1.15, 1.5, paint[1], 0, 0, -0.6); win(k, lit2, 0, 0.2, 0.75, 0.72, { sw: 0, flower: false }); for (let i = 0; i < 5; i++) add(k, UB, pick(TILES), 0, 1.22 + i * 0.14 * 1, 0.28 - i * 0.42, 1.72, 0.09, 0.5, { rx: 0.42 }); }
    { const x = -2.1, z = zf - 7.2, y = RIDGE + x * PITCH; box(h, 1, RIDGE + 1.1 - y + 0.6, 1, "#C49A86", x, y - 0.6, z); for (let i = 0; i < 6; i++) box(h, 1.05, 0.03, 1.05, "#A87A69", x, y + 0.2 + i * 0.55, z); box(h, 1.3, 0.2, 1.3, ROCK[3], x, RIDGE + 1.1, z); for (const s of [-1, 1]) cyl(h, 0.2, 0.42, "#A5553B", x + s * 0.27, RIDGE + 1.3, z); }
    { const y = RIDGE + 0.2, z = zf + J - 2.1, k = at(h, 0, z, 0, 1, y); cyl(k, 0.12, 0.5, OAK, 0, -0.2, 0); cyl(k, 1.0, 0.1, OAK, 0, 0.28, 0); for (let i = 0; i < 64; i++) { const a = i * 2.4, r = 0.55 + rnd() * 0.5, q = Math.floor(i / 16); add(k, UB, pick(["#B08C62", "#9C784F", "#C4A277", "#8D6B48"]), Math.cos(a) * r, 0.42 + q * 0.13, Math.sin(a) * r, 0.05, 0.05, 1.1 + rnd() * 0.5, { ry: -a + (rnd() - 0.5) * 0.7, rx: (rnd() - 0.5) * 0.3 }); } cyl(k, 0.85, 0.42, "#9C784F", 0, 0.36, 0); stork(k, -0.62, 0.72, 0.1, 0.35, false); stork(k, 0.55, 0.62, -0.15, -1.1, true); }
    { const x0 = HOUSE.x - hw - SHED.w, x1 = HOUSE.x - hw, w = SHED.w, { z0, z1 } = SHED, xm = (x0 + x1) / 2, H = 3.9, d = z1 - z0, k = at(g, xm, z1), post = (x, z) => { box(g, 0.36, 0.5, 0.36, ROCK[1], x, 0, z); box(g, 0.28, H, 0.28, WOOD, x, 0.3, z); };
      post(x0 + 0.2, z1 - 0.2); post(x1 - 0.2, z1 - 0.2); beam(k, [-w / 2, H - 0.05], [w / 2, H - 0.05], 0.36, -0.2); for (const s of [-1, 1]) bent(k, [s * (w / 2 - 0.25), H - 1.25], [s * (w / 2 - 1.5), H - 0.15], s * -0.12, 0.2);
      box(g, w, H, 0.24, paint[0], xm, 0, z0); box(g, w, 1, 0.34, ROCK[1], xm, 0, z0); box(g, 0.24, H, d, paint[0], x0 + 0.12, 0, (z0 + z1) / 2 - 0.2); box(g, 0.34, 1, d - 0.4, ROCK[1], x0 + 0.12, 0, (z0 + z1) / 2 - 0.2);
      for (const [q, L] of [[at(g, x0 + 0.02, (z0 + z1) / 2, -Math.PI / 2), d], [at(g, xm, z0 + 0.1, 0), w], [at(g, xm, z0 - 0.1, Math.PI), w]]) { const n = 4; for (let i = 0; i <= n; i++) beam(q, [-L / 2 + 0.15 + i * (L - 0.3) / n, 1], [-L / 2 + 0.15 + i * (L - 0.3) / n, H], 0.22); for (const y of [1.08, H - 0.12]) beam(q, [-L / 2, y], [L / 2, y], 0.24); for (let i = 0; i < n; i++) { const a = -L / 2 + 0.3 + i * (L - 0.3) / n, b = a + (L - 0.3) / n - 0.3; beam(q, i % 2 ? [a, 1.2] : [b, 1.2], i % 2 ? [b, H - 0.25] : [a, H - 0.25], 0.17); } }
      const r = at(g, xm, (z0 + z1) / 2, Math.PI / 2), half = d / 2, top = H + half * 0.86; roof(r, { half, y: H, z0: -w / 2, z1: w / 2 + 0.55, pitch: 0.86, over: 0.65, rows: 13 }); for (const u of [-w / 2 + 0.05, w / 2 - 0.12]) { const e = at(r, 0, u); poly(e, [[-half, H], [half, H], [0, top]], paint[1], 0, 0.12); if (u < 0) continue; beam(e, [-half, H + 0.05], [half, H + 0.05], 0.24, 0.12); beam(e, [0, H], [0, top - 0.2], 0.2, 0.12); for (const s of [-1, 1]) beam(e, [s * 2.4, H + 0.1], [0, H + 2.2], 0.17, 0.12); }
      for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) add(g, UC, pick(["#B98A5C", "#A87A4E", "#C79A6B"]), x0 + 0.6 + i * 0.29, 0.18 + j * 0.27, z0 + 0.62, 0.135, 0.7, 0.135, { rx: Math.PI / 2 });
      box(g, 0.3, 0.4, 0.3, "#FFD58F", xm, H - 0.75, z1 - 0.2, { glow: 1.4 }); box(g, 0.38, 0.07, 0.38, "#2B2F35", xm, H - 0.36, z1 - 0.2); }
    const solids = [], put = (x, z, r) => solids.push({ x: X + x, z: Z + z, r: r / 0.85, home: true });
    for (const [x, z] of [[5.9, -0.2], [6.2, 1]]) put(HOUSE.x + x, HOUSE.z + z, 0.5); put(HOUSE.x + 6, HOUSE.z - 1.7, 0.65); for (const s of [-1, 1]) put(DOOR.x + s * 1.75, DOOR.z + 0.62, 0.4);
    { const x = 14, z = 6.4; tree(g, x + 1.9, z - 3.2, 1.7); put(x + 1.9, z - 3.2, 0.3); const k = at(g, x, z, 0.12); box(k, 1.15, 0.1, 3.3, "#B98A5C", 0, 0.98, 0); for (const s of [-1, 1]) { box(k, 0.9, 0.96, 0.12, OAK, 0, 0, s * 1.2); box(k, 0.42, 0.09, 3.1, "#A87A4E", s * 0.98, 0.58, 0); for (const u of [-1.1, 1.1]) box(k, 0.36, 0.56, 0.1, OAK, s * 0.98, 0, u); }
      cyl(k, 0.07, 0.42, "#4E7A3A", 0.12, 1.08, -0.3); cyl(k, 0.028, 0.24, "#4E7A3A", 0.12, 1.48, -0.3); for (const [u, w] of [[-0.28, -0.6], [0.3, 0.2]]) { cyl(k, 0.018, 0.16, "#7FAE6A", u, 1.08, w); ball(k, 0.085, "#F0E3A6", u, 1.31, w); } cyl(k, 0.24, 0.03, "#F2EEE4", -0.05, 1.08, 0.75); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; ball(k, 0.09, "#A9683A", -0.05 + Math.cos(a) * 0.13, 1.2, 0.75 + Math.sin(a) * 0.13, 1.5); } cyl(k, 0.13, 0.02, "#F7EFE2", -0.05, 1.32, 0.75);
      for (const u of [-1, 0, 1]) put(x + 0.12 * u, z + u, 1.15); }
    const wallet = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.8), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let j = 0; j < 2; j++) for (let i = 0; i < n + (j ? 1 : 0); i++) { const u0 = Math.max(0, (i - j / 2) / n), u1 = Math.min(1, (i + 1 - j / 2) / n), u = (u0 + u1) / 2; box(g, (u1 - u0) * L - 0.03, 0.37, 0.5, pick(ROCK), a[0] + (b[0] - a[0]) * u, j * 0.38, a[1] + (b[1] - a[1]) * u, { ry }); } const k = at(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ry); box(k, L + 0.1, 0.1, 0.62, "#D2A797", 0, 0.76, 0); for (let i = 0; i < Math.floor(L / 3); i++) pots(k, (i + 0.5) / Math.floor(L / 3) * L - L / 2, 0.86, 0, 1.2); for (let u = 0; u <= L; u += 0.6) put(a[0] + (b[0] - a[0]) * u / L, a[1] + (b[1] - a[1]) * u / L, 0.45); };
    wallet([PLOT.w / 2 - 0.7, -9.5], [PLOT.w / 2 - 0.7, 9.6]); wallet([5.5, PLOT.d / 2 - 0.7], [13.2, PLOT.d / 2 - 0.7]);
    for (const [x, z] of [[-17.4, -3], [3.6, 14.4]]) { lantern(g, x, z, 3.4); put(x, z, 0.34); }
    for (let i = 0; i < VINES.rows; i++) { const x = VINES.x + i * VINES.gap, k = at(g, x, VINES.z, 0, 1, LAWN), L = VINES.len - i * 1.2; box(k, 1.0, 0.05, L + 0.6, "#7A5A41", 0, 0, 0); for (let z = -L / 2; z <= L / 2 + 0.01; z += L / 6) box(k, 0.13, 2.15, 0.13, "#8C6A4A", 0, 0, z); for (const y of [0.95, 1.9]) box(k, 0.03, 0.03, L, "#6C7177", 0, y, 0);
      for (let z = -L / 2 + 0.5; z < L / 2; z += 0.78) { cyl(k, 0.06, 0.8, "#5B4330", 0, 0, z); for (const [y, r, u] of [[1.0, 0.42, 0.13], [1.42, 0.46, -0.13], [1.86, 0.4, 0.08], [2.12, 0.26, -0.1]]) leaf(k, r * (0.8 + rnd() * 0.4), pick(["#4C7A35", "#5B8C3C", "#446E30", "#6A9A45", "#547F38", "#8A9A3C"]), u + (rnd() - 0.5) * 0.2, y + (rnd() - 0.5) * 0.14, z + (rnd() - 0.5) * 0.4, 0.75, 1.25); if (rnd() < 0.7) grapes(k, (rnd() < 0.5 ? -1 : 1) * 0.42, 0.98, z, i % 2 ? "#5B3A78" : "#C9C75A"); } }
    return solids;
  };
};
export const plot = ({ x, z }, rrect) => rrect(PLOT.w, PLOT.d, 5, 10).map(([u, v]) => [x + u, z + v]);
export const inYard = (h, x, z) => !!h && Math.abs(x - h.x) < PLOT.w / 2 && Math.abs(z - h.z) < PLOT.d / 2;
const X0 = HOUSE.x - HOUSE.w / 2, X1 = HOUSE.x + HOUSE.w / 2, SX = X0 - SHED.w;
export const RECTS = [[X0, HOUSE.z - HOUSE.d, X1, HOUSE.z], [SX, SHED.z0, SX + 0.3, SHED.z1], [SX, SHED.z0 - 0.15, X0, SHED.z0 + 0.15], [SX, SHED.z0, SX + 3.2, SHED.z0 + 1], [X0 - 0.4, SHED.z1 - 0.4, X0, SHED.z1]];
export const ROOFS = [[SX, SHED.z0, X0, SHED.z1], RECTS[0]];
export const beams = (h) => [SHED.z1, (SHED.z0 + SHED.z1) / 2, SHED.z0 + 1.5].map((z) => [h.x + SX, h.z + z, h.x + X0, h.z + z]);
export const rows = (h) => Array.from({ length: VINES.rows }, (_, i) => { const x = h.x + VINES.x + i * VINES.gap, z = h.z + VINES.z, L = (VINES.len - i * 1.2) / 2; return [x - 0.4, z - L, x + 0.4, z + L, 2.3]; });
export function roof(h, x, z) {
  if (!h) return 0; const u = x - h.x, v = z - h.z; if (u < X0 || u > X1 || v < HOUSE.z - HOUSE.d || v > HOUSE.z) return 0;
  const top = EAVE + (HOUSE.w / 2 - Math.abs(u - HOUSE.x)) * PITCH, end = HIP + Math.min(HOUSE.z + J - v, v - HOUSE.z + HOUSE.d + 0.75) * HP; return Math.min(top, end) + 0.2;
}
export function awning(h, x, z) { if (!h) return 0; const u = x - h.x, v = z - h.z; return u < SX || u > X0 || v < SHED.z0 || v > SHED.z1 ? 0 : 3.9 + ((SHED.z1 - SHED.z0) / 2 - Math.abs(v - (SHED.z0 + SHED.z1) / 2)) * 0.86 + 0.2; }
export function brighten(to, h) {
  to.traverse((e) => {
    const { color: c, position: p, normal: n } = e.geometry?.attributes || {}; if (!c || !p || !n) return;
    for (let i = 0; i < c.count; i++) { const x = p.array[i * 3] - h.x, y = p.array[i * 3 + 1], z = p.array[i * 3 + 2] - h.z; if (x < -10 || x > 10.5 || z < -15 || z > 0.5 || y < 0.03) continue; const s = Math.max(n.array[i * 3], n.array[i * 3 + 2]), k = y > 14.4 && x > 1 && x < 7 ? 1.25 : 1 + 0.6 * Math.min(1, Math.max(0, (s - 0.3) / 0.5)); for (let j = 0; j < 3; j++) c.array[i * 3 + j] *= k; }
  });
}
export function place(at, boxes, taken, least = 0) {
  const all = [...boxes, at], hit = (x0, z0, x1, z1, far, l = all) => l.some((b) => b[0] - far < x1 && x0 < b[2] + far && b[1] - far < z1 && z0 < b[3] + far);
  const free = (x, z) => !hit(x - PLOT.w / 2, z - PLOT.d / 2, x + PLOT.w / 2, z + PLOT.d / 2, 5) && !hit(x + PLOT.w / 2, z + VINES.z - 13, x + VINES.x + VINES.rows * VINES.gap, z + VINES.z + 13, 4) && ![-1, 0, 1].some((i) => [-1, -0.5, 0, 0.5, 1].some((j) => taken(x + i * PLOT.w / 2, z + j * PLOT.d / 2)));
  const clear = (a, b) => Array.from({ length: 17 }, (_, i) => i / 16).every((t) => { const p = a[0] + (b[0] - a[0]) * t, q = a[1] + (b[1] - a[1]) * t; return !hit(p, q, p, q, 7, boxes) && ![-5, 0, 5].some((w) => taken(p, q + w) || taken(p + w, q)); });
  const nearest = (us, vs, way) => { let best = null; for (const u of us) for (const v of vs) { const d = Math.abs(u) + Math.abs(v); if (best && d >= best.d) continue; const q = way(u, v); if (q && free(q.x, q.z) && q.paths.every((p) => clear(...p))) best = { ...q, d }; } return best; }, span = (a, b, by) => Array.from({ length: Math.floor((b - a) / by) + 1 }, (_, i) => a + i * by);
  const best = nearest(span(0, 60, 2), span(-20, 80, 1), (u, v) => {
    const x = at[2] + 35.1 + u, z = at[3] - 3.97 + v, a = [at[2], Math.min(at[3] - 9, Math.max(at[1] + 15, z - 5))], b = [x - PLOT.w / 2, z + 4.5]; return Math.abs(b[1] - a[1]) <= (b[0] - a[0]) * 0.75 && { x, z, paths: [[b, a]] };
  }) || nearest(span(least, least + 60, 3), span(0, 80, 2), (u, v) => {
    const x = (at[0] + at[2]) / 2 + 24 + u, z = at[3] + 22 + v, c = Math.min(at[2] - 15, x - 44), g = z + 4.5; return c >= at[0] + 15 && { x, z, paths: [[[c, g + 1.2], [c, at[3]]], [[x - PLOT.w / 2, g], [c - 1.2, g]]] };
  });
  return best && { x: best.x, z: best.z, w: PLOT.w, d: PLOT.d, paths: best.paths.map((p, i) => Object.assign(p, i ? {} : { flare: 3 }, best.paths.length > 1 && { straight: true })) };
}
