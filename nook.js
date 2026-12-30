
const TAU = Math.PI * 2, C = Math.cos, S = Math.sin;
export const ROOM = 2.9;
const SOLID = [[-1.65, 0.6, 1.05], [1.35, -0.95, 0.98]];
export const solids = (n) => SOLID.map(([x, z, r]) => ({ x: n.x + x * C(n.ry) + z * S(n.ry), z: n.z - x * S(n.ry) + z * C(n.ry), r: r / 0.85, nook: true }));
export const PERCH = { low: { x: -1.2, y: 0.98, z: 0.72, ry: 1.2 }, high: { x: -2.1, y: 1.92, z: 0.5, ry: 1.3 }, tent: { x: 1.35, y: 0.16, z: -0.95, ry: 1 } };
const TREE = -1.75, TZ = 0.6;
export const makeNook = ({ add, at, ball, box, cyl, rbox, slab, ngon, UB, UC, BALL }) => (f, x, z, ry) => {
  const g = at(f, x, z, ry), STRAW = ["#D9AE7C", "#CC9C68", "#E3BD8E", "#C08F5E"], ROPE = ["#EBD9B4", "#DFC99F"];
  for (const [q, c, y] of [[1.3, "#EFE4D2", 0.085], [1.15, "#D8C3A0", 0.1]]) slab(g, ngon(q, 48).map(([u, v]) => [u + TREE + 0.25, v + TZ]), c, y, 0.03);
  const rope = (p, r, n) => { for (let i = 0; i < n; i++) { const a = p(i / n), b = p((i + 1) / n), d = [0, 1, 2].map((k) => b[k] - a[k]), L = Math.hypot(...d); add(g, UC, ROPE[i % 2], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r * (i % 2 ? 1 : 0.95), L * 1.1, r * (i % 2 ? 1 : 0.95), { rx: Math.atan2(d[2], Math.hypot(d[0], d[1])), rz: -Math.atan2(d[0], d[1]) }); } };
  cyl(g, 0.62, 0.1, "#E9D6B4", TREE, 0.08, TZ); cyl(g, 0.64, 0.05, "#B98B5C", TREE, 0.06, TZ);
  rope((u) => [TREE + 0.05 - 0.34 * S(u * Math.PI) * (1 - u * 0.2) - 0.4 * u * u, 0.12 + u * 1.62, TZ - 0.1], 0.1, 34);
  rope((u) => [TREE - 0.26 + 0.8 * u, 0.5 + 0.34 * u * u, TZ - 0.08 + 0.2 * u], 0.085, 14);
  const basket = ({ x, y, z }, r, h, dip) => {
    const N = 26, rows = 5; cyl(g, r * 0.66, 0.05, "#E9D6B4", x, y - 0.14, z); cyl(g, r * 0.78, 0.1, "#A97C4E", x, y - 0.1, z);
    for (let j = 0; j < rows; j++) for (let i = 0; i < N; i++) { const a = (i + (j % 2) / 2) / N * TAU, u = (j + 0.5) / rows, q = r * (0.72 + 0.3 * S(u * Math.PI / 2)), top = h * (1 - dip * (0.5 + 0.5 * C(a - 1.2))); add(g, BALL, STRAW[(i * 7 + j * 3) % 4], x + S(a) * q, y - 0.12 + u * top, z + C(a) * q, TAU * q / N * 0.78, top / rows * 0.72, 0.045, { ry: a, rz: j % 2 ? 0.34 : -0.34 }); }
    cyl(g, r * 0.9, 0.1, "#F7F1E6", x, y - 0.1, z); for (let i = 0; i < 12; i++) ball(g, 0.12, "#FFFBF2", x + S(i / 12 * TAU) * r * 0.78, y + 0.0, z + C(i / 12 * TAU) * r * 0.78, 0.7);
  };
  basket(PERCH.low, 0.66, 0.44, 0.45); basket(PERCH.high, 0.6, 0.46, 0.4);
  cyl(g, 0.008, 0.42, "#5B4A3C", PERCH.low.x + 0.55, 0.42, PERCH.low.z + 0.3); ball(g, 0.075, "#E0B070", PERCH.low.x + 0.55, 0.38, PERCH.low.z + 0.3, 1.5);
  const t = at(g, PERCH.tent.x, PERCH.tent.z, PERCH.tent.ry), P = "#F8A5AC", Q = "#FBC4C6", R = "#EE8C98", W = 1.45, H = 0.95, D = 1.35;
  const lit = { glow: 0.7 };
  rbox(t, W + 0.1, 0.07, D + 0.1, R, 0, 0.05, 0, 0.03); box(t, W - 0.08, 0.05, D - 0.06, "#F3B4B8", 0, 0.11, 0, lit); box(t, W, H, 0.02, "#FFC9CC", 0, 0.1, -D / 2 + 0.03, lit); box(t, W, H, 0.04, Q, 0, 0.1, -D / 2); for (const k of [-1, 1]) { box(t, 0.04, H, D, P, k * W / 2, 0.1, 0); box(t, 0.02, H, D - 0.06, "#FBB4BA", k * (W / 2 - 0.03), 0.1, 0, lit); }
  for (const k of [-1, 1]) { const L = Math.hypot(W / 2 + 0.08, 0.5), a = Math.atan2(0.5, W / 2 + 0.08); add(t, UB, P, k * W / 4, 0.1 + H + 0.23, 0, L, 0.045, D + 0.16, { rz: -k * a }); add(t, UB, "#FFE6E0", k * W / 4, 0.1 + H + 0.23, D / 2 + 0.07, L, 0.075, 0.035, { rz: -k * a }); }
  for (let i = 0; i < 8; i++) { const y = 0.1 + H + 0.03 + i * 0.06, w = W * (1 - (i + 0.5) / 8) * 0.98; box(t, w, 0.065, 0.03, Q, 0, y, -D / 2); box(t, w - 0.04, 0.065, 0.02, "#FFC9CC", 0, y, -D / 2 + 0.03, lit); }
  rbox(t, W + 0.12, 0.13, 0.12, P, 0, 0.05, D / 2, 0.04); for (let i = 0; i < 9; i++) for (const [u, v] of [[-0.02, 0], [0.02, 0], [0, 0.02], [0, -0.02]]) box(t, 0.018, 0.018, 0.012, i % 2 ? "#6C8CC0" : "#FFFFFF", -W / 2 + 0.08 + i * (W - 0.16) / 8 + u, 0.105 + v, D / 2 + 0.058);
  for (const k of [-1, 1]) {
    cyl(t, 0.03, H + 0.05, "#F7F0EA", k * W / 2, 0.08, D / 2);
    for (let i = 0; i < 6; i++) { const u = i / 5, a = [k * (0.06 + u * 0.6), 1.16 - 0.12 * u], b = [k * (0.63 + u * 0.04), 0.5]; add(t, UB, i % 2 ? "#FFE9DC" : "#F7DAD0", (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, D / 2 + 0.035 + (i % 2) * 0.02, 0.1, Math.hypot(a[0] - b[0], a[1] - b[1]), 0.022, { glow: 0.82, rz: -Math.atan2(a[0] - b[0], a[1] - b[1]) }); }
    for (let i = 0; i < 3; i++) add(t, UB, i % 2 ? "#FFE9DC" : "#F7DAD0", k * (0.6 + i * 0.05), 0.32, D / 2 + 0.04 + (i % 2) * 0.02, 0.07, 0.36, 0.022, { glow: 0.82, rz: k * (i - 1) * 0.16 }); ball(t, 0.06, "#F6DDD2", k * 0.65, 0.5, D / 2 + 0.05, 0.6, { glow: 0.85 });
  }
  for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1; ball(t, 0.045, i % 2 ? "#FFFFFF" : "#9AA3AC", u * W / 2, 1.13 + 0.42 * (1 - Math.abs(u)) - 0.05, D / 2 + 0.13); }
  for (const [u, c, q] of [[-0.1, "#F0D27C", "#B5764C"], [0.28, "#F2A7B8", "#8FC7DE"]]) { cyl(g, 0.15, 0.08, c, u, 0.05, 1.35); cyl(g, 0.12, 0.02, q, u, 0.115, 1.35); }
};
