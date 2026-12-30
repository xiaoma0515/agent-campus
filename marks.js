
import * as THREE from "./three-188c.min.js";
import { note } from "./decor.js";
const TAU = Math.PI * 2, HALLS = { Music: "candles", Personal: "balloon", Space: "rocket", Tool: "robot" };
const HOSTS = { "Server-Farm": "mast", "Lobster-Bay": "claw", Harbor: "light", Laptop: "crt" }, SPARE = ["windmill", "pencil", "duck", "mushroom", "cactus"];
const ROUND = { balloon: 0.7, windmill: 2.7, robot: 2.6, mast: 2.5, claw: 2.6, light: 2.8, crt: 4.6, rocket: 2.4, pencil: 1.6, duck: 3.2, mushroom: 2, cactus: 1.8, flag: 0.9 };
const SIZE = { windmill: [15, 5], robot: [12, 3.6], mast: [22, 2.6], claw: [13, 3.6], light: [17, 2.8], crt: [9, 4.6], rocket: [13, 2.4], pencil: [14, 1.6], duck: [10, 3.2], mushroom: [11, 4.2], cactus: [12, 3.4], flag: [14, 3.4] };
const LEAN = 0.65;
const BIG = 220;
export function makeMarks({ add, at, ball, box, cyl, rbox, extrude, part, UB, US, inside, nearest, placed, tint, colors: { WALNUT, BRASS, PINK } }) {
  const V = (...a) => new THREE.Vector3(...a), cones = new Map(), LID = { depth: 1.6, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 4 };
  const cone = (g, r0, r1, h, c, x, y, z, o) => {
    const k = (r1 / r0).toFixed(2); if (!cones.has(k)) cones.set(k, new THREE.CylinderGeometry(+k, 1, 1, 22));
    add(g, cones.get(k), c, x, y + h / 2, z, r0, h, r0, o);
  };
  const beam = (g, a, b, w, c, o) => {
    const d = V(...b).sub(V(...a)), L = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
    add(g, UB, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, w, L, w, { rx: e.x, ry: e.y, rz: e.z, ...o });
  };
  const gore = (a0, w, R) => {
    const pos = [], idx = [], m = 14;
    for (let i = 0; i <= m; i++) {
      const t = i / m * 0.93, a = t * Math.PI, low = t > 0.5, r = Math.sin(a) * (low ? 1 - (t - 0.5) * 0.35 : 1) * R, y = Math.cos(a) * (low ? 1.35 : 1) * R;
      for (let j = 0; j <= 3; j++) { const q = a0 + w * j / 3, k = 1 + 0.04 * Math.sin(j / 3 * Math.PI); pos.push(Math.cos(q) * r * k, y, Math.sin(q) * r * k); }
    }
    for (let i = 0; i < m; i++) for (let j = 0; j < 3; j++) { const q = i * 4 + j; idx.push(q, q + 1, q + 4, q + 1, q + 5, q + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  };
  const DRAW = {
    balloon(k) {
      beam(k, [0, 0, 0], [0, 7.7, 0], 0.09, "#D8CBB0"); cyl(k, 0.5, 0.5, "#59626B", 0, 0, 0);
      part(k, 0, 0, 0, (q, t) => { q.position.y = 0.25 * Math.sin(t * 0.5); }, (f) => {
        for (let i = 0; i < 16; i++) add(f, gore(i / 16 * TAU, TAU / 16, 5.2), i % 2 ? "#F6F1E6" : i % 4 ? "#E8912B" : "#D9572E", 0, 17, 0, 1, 1, 1);
        cone(f, 0.75, 1.1, 1.1, "#8A5A34", 0, 7.4, 0); cyl(f, 1.16, 0.16, "#5E3B22", 0, 8.5, 0); ball(f, 0.35, "#FFC766", 0, 9.6, 0, 1.6, { glow: 1.7 });
        for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4, c = Math.cos(a), s = Math.sin(a); beam(f, [c, 8.6, s], [c * 1.5, 11, s * 1.5], 0.07, "#5E3B22"); }
      });
    },
    windmill(k) {
      cone(k, 2.5, 1.55, 9.5, "#F3EDE0", 0, 0, 0); cyl(k, 2.62, 1.1, "#4F7F52", 0, 0, 0); cyl(k, 2.3, 0.2, "#6B4632", 0, 3.6, 0); cone(k, 1.85, 0.5, 2.2, "#3F6B47", 0, 9.4, 0);
      for (const y of [5.4, 7.4]) box(k, 0.7, 0.9, 0.2, "#33424D", 0, y, 2.05 - y * 0.05);
      box(k, 1.1, 2, 0.3, "#6B4632", 0, 0, 2.5); beam(k, [0, 10.2, 0], [0, 10.2, 2.5], 0.35, "#6B4632");
      part(k, 0, 10.2, 2.5, (q, t) => { q.rotation.z = 0.42 - t * 0.35; }, (f) => {
        ball(f, 0.4, "#6B4632", 0, 0, 0);
        for (let i = 0; i < 4; i++) {
          const a = i * TAU / 4, c = Math.cos(a), s = Math.sin(a), on = (u) => [c * u - s * 0.62, s * u + c * 0.62]; beam(f, [0, 0, 0], [c * 6.4, s * 6.4, 0], 0.2, "#6B4632");
          add(f, UB, "#F6F1E6", ...on(3.9), 0, 4.6, 1.1, 0.06, { rz: a }); for (let j = 0; j < 5; j++) add(f, UB, "#8A6146", ...on(1.9 + j), 0.05, 0.09, 1.2, 0.08, { rz: a });
        }
      });
    },
    robot(k) {
      const A = "#B06BD0", B = "#5B3A70", C = "#EDE3F3";
      for (const q of [-1, 1]) { rbox(k, 1.3, 3, 1.5, B, q * 1.05, 0, 0, 0.25); rbox(k, 1.7, 0.6, 2.2, "#3B2A48", q * 1.05, 0, 0.25, 0.2); }
      rbox(k, 4.6, 4.2, 2.9, A, 0, 3, 0, 0.5); rbox(k, 3, 2, 0.3, C, 0, 4.4, 1.4, 0.12); ["#5FD3B0", "#F5C542", "#6BA6FF"].forEach((c, i) => ball(k, 0.3, c, -0.85 + i * 0.85, 5.4, 1.72, 1, { glow: 1.2 }));
      cyl(k, 0.6, 0.6, B, 0, 7.1, 0); rbox(k, 3.9, 2.8, 2.7, C, 0, 7.6, 0, 0.6); rbox(k, 3.1, 1.5, 0.2, "#2A1D34", 0, 8.3, 1.32, 0.1);
      for (const q of [-1, 1]) { ball(k, 0.36, "#7DE8FF", q * 0.75, 9.05, 1.46, 1.2, { glow: 1.5 }); cyl(k, 0.5, 0.5, A, q * 2.1, 8.8, 0, { rz: Math.PI / 2 }); ball(k, 0.85, B, q * 2.6, 6.5, 0); }
      cyl(k, 0.1, 1.3, B, 0, 10.4, 0); ball(k, 0.38, "#F5C542", 0, 11.9, 0, 1, { glow: 1.5 }); beam(k, [-2.6, 6.5, 0], [-3.3, 3.6, 0.4], 0.9, A); ball(k, 0.75, C, -3.4, 3.2, 0.45);
      part(k, 2.6, 6.5, 0, (q, t) => { q.rotation.z = 0.12 * Math.sin(t * 1.6) * Math.min(1, Math.max(0, 3 * Math.sin(t * 0.4))); }, (f) => {
        beam(f, [0, 0, 0], [2.1, 2.3, 0.4], 0.9, A); ball(f, 0.8, C, 2.4, 2.8, 0.45); for (const q of [-0.45, 0, 0.45]) beam(f, [2.4, 2.8, 0.45], [2.6 + q, 4.1 - Math.abs(q) * 0.5, 0.45], 0.34, C);
      });
    },
    mast(k) {
      const N = 8, H = 21, w = (y) => 1.75 * (1 - y / H * 0.86);
      for (let i = 0; i < N; i++) {
        const a = i * H / N, b = a + H / N, p = w(a), q = w(b), c = i % 2 ? "#F6F1E6" : "#D9483B";
        for (const [x, z] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) { beam(k, [x * p, a, z * p], [x * q, b, z * q], 0.26, c); beam(k, [x * p, a, z * p], [z * q, b, -x * q], 0.13, c); beam(k, [x * q, b, z * q], [z * q, b, -x * q], 0.13, c); }
      }
      ball(k, 0.5, "#FF6A5A", 0, H + 0.5, 0, 1, { glow: 1.8 });
      for (const [y, a] of [[8.5, 0.5], [11.5, 2.6], [14.4, 4.4]]) { const r = w(y) + 0.8, s = Math.sin(a), c = Math.cos(a); add(k, US, "#E9EEF2", s * r, y, c * r, 1.6, 1.6, 0.45, { ry: a }); beam(k, [s * r, y, c * r], [s * (r + 1.4), y, c * (r + 1.4)], 0.12, "#59626B"); }
    },
    claw(k) {
      const A = "#E2553D", B = "#B93A2A";
      cyl(k, 2.6, 0.6, "#D8D2C6", 0, 0, 0); cone(k, 1.35, 0.8, 2.6, B, 0, 0.5, 0); ball(k, 1.2, A, 0, 3.5, 0, 0.8); cone(k, 0.85, 1.3, 1.5, B, 0, 3.9, 0);
      add(k, extrude((q) => { q.moveTo(-1.2, 0); q.bezierCurveTo(-4.6, 1.2, -4.8, 6.2, -0.7, 9.2); q.bezierCurveTo(-1.5, 7, -1.5, 5.6, -0.5, 4); q.lineTo(0.35, 3.4); q.lineTo(1.4, 0.4); q.closePath(); }, LID), A, 0, 5, -0.8, 1, 1, 1);
      add(k, extrude((q) => { q.moveTo(0.9, 0.3); q.bezierCurveTo(3.7, 1.2, 4, 5, 1.5, 7.6); q.bezierCurveTo(1.9, 5.6, 1.5, 4.4, 0.35, 3.3); q.closePath(); }, LID), "#F0705A", 0.1, 5, -0.65, 1, 1, 0.8);
      for (let i = 0; i < 4; i++) ball(k, 0.3, "#F6E9DC", -1 + i * 0.03, 9.4 + i * 0.85, 0);
    },
    light(k) {
      const N = 5, H = 13, r = (y) => 2.1 - y / H * 0.85; cyl(k, 2.8, 0.8, "#8C8A84", 0, 0, 0);
      for (let i = 0; i < N; i++) cone(k, r(i * H / N), r((i + 1) * H / N), H / N, i % 2 ? "#F6F1E6" : "#1F8A8C", 0, 0.8 + i * H / N, 0);
      cyl(k, 1.8, 0.25, "#26364F", 0, 13.8, 0); cyl(k, 0.95, 1.7, "#FFE7A8", 0, 14, 0, { glow: 1.8 }); cone(k, 1.45, 0.12, 1.3, "#1F8A8C", 0, 15.7, 0);
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6; cyl(k, 0.07, 1.7, "#26364F", Math.cos(a) * 1.05, 14, Math.sin(a) * 1.05); }
    },
    crt(k) {
      const A = "#E5DAC0", B = "#C9BB9B";
      rbox(k, 8.6, 1.9, 5.4, A, 0, 0, 0, 0.2); box(k, 3, 0.25, 0.1, "#59626B", 1.9, 1.1, 2.72); box(k, 0.5, 0.25, 0.1, "#5FD3B0", -3.2, 0.7, 2.72, { glow: 1.3 }); cyl(k, 1.2, 0.5, B, 0, 1.9, 0);
      rbox(k, 8, 6.4, 3.6, A, 0, 2.4, 0.4, 0.4); rbox(k, 5, 4.6, 2.4, B, 0, 3.2, -2, 0.4); rbox(k, 6.8, 4.9, 0.2, "#1C2B2A", 0, 3.3, 2.2, 0.1);
      for (const [w, y, x] of [[3.2, 7, -1.3], [4.4, 6.2, -0.7], [2.4, 5.4, -1.7]]) box(k, w, 0.34, 0.1, "#7CF0B4", x, y, 2.32, { glow: 1.4 });
      box(k, 0.6, 0.6, 0.1, "#7CF0B4", -2.6, 4.2, 2.32, { glow: 1.6 });
    },
    star(k) {
      rbox(k, 1.7, 19.5, 1.7, WALNUT, 0, 0, 0, 0.15); for (const y of [3.4, 7.4, 11.4, 15.4, 19.4]) box(k, 2, 0.28, 2, BRASS, 0, y, 0);
      for (let i = 0; i < 8; i++) for (const ry of [0, Math.PI / 2]) { const a = i * TAU / 8 + TAU / 16; add(at(k, 0, 0, ry), UB, PINK, Math.cos(a) * 1.55, 22.8 + Math.sin(a) * 1.55, 0, 3, 0.75, 0.55, { rz: a, glow: 1.2 }); }
    },
    rocket(k, c) {
      cyl(k, 2.4, 0.5, "#8C8A84", 0, 0, 0); cone(k, 1, 1.7, 2.6, "#F6F1E6", 0, 1.8, 0); cyl(k, 1.7, 5, "#F6F1E6", 0, 4.4, 0); cyl(k, 1.74, 0.7, c, 0, 8, 0); cone(k, 1.7, 0.1, 3.6, c, 0, 9.4, 0); cone(k, 1.1, 0.7, 1, "#33424D", 0, 0.8, 0);
      ball(k, 0.75, "#33424D", 0, 6.8, 1.25); ball(k, 0.55, "#7DE8FF", 0, 6.8, 1.5, 1, { glow: 1.2 }); for (let i = 0; i < 4; i++) { const f = at(k, 0, 0, i * TAU / 4 + TAU / 8); add(f, UB, c, 1.75, 2.3, 0, 1.5, 3.2, 0.3, { rz: 0.35 }); }
    },
    pencil(k, c) {
      cyl(k, 1.5, 1.2, "#F2A7B5", 0, 0, 0); cyl(k, 1.56, 1, "#C9CED6", 0, 1.2, 0); cyl(k, 1.45, 8.6, c, 0, 2.2, 0); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; box(k, 0.35, 8.6, 0.35, tint(c, 0.6, 0.72), Math.cos(a) * 1.3, 2.2, Math.sin(a) * 1.3, { ry: -a }); }
      cone(k, 1.45, 0.48, 2.4, "#F0D9B0", 0, 10.8, 0); cone(k, 0.5, 0.05, 1, "#33424D", 0, 13.2, 0);
    },
    duck(k, c) {
      add(k, US, "#F7CF3D", 0, 3, 0, 3, 2.8, 3.6); ball(k, 1.3, "#F7CF3D", 0, 4.4, -3.1, 0.9); cyl(k, 1.75, 0.7, c, 0, 5.2, 1.3); ball(k, 2.2, "#F7CF3D", 0, 7.6, 1.4); add(k, US, "#F08A2C", 0, 7.2, 3.7, 1.1, 0.4, 0.9);
      for (const q of [-1, 1]) { ball(k, 0.34, "#26222A", q * 0.95, 8.3, 3.1); add(k, US, "#EBBE28", q * 2.8, 3.5, -0.3, 0.6, 1.5, 2.2); }
    },
    mushroom(k, c) {
      cone(k, 1.7, 1.2, 6, "#F6F1E6", 0, 0, 0); cyl(k, 3.6, 0.35, "#E8DCCB", 0, 5.9, 0); const cap = new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2); add(k, cap, c, 0, 6.2, 0, 4.2, 4.4, 4.2);
      for (const [a, h, r] of [[0, 1.1, 0.8], [1.3, 0.55, 0.65], [2.4, 0.95, 0.75], [3.6, 0.5, 0.7], [4.9, 0.9, 0.8], [0.6, 0.25, 0.5], [3, 0.2, 0.5]]) ball(k, r, "#FFFDF6", Math.sin(a) * Math.cos(h) * 3.95, 6.2 + Math.sin(h) * 4.15, Math.cos(a) * Math.cos(h) * 3.95);
    },
    cactus(k, c) {
      const G = "#4E9A5B"; cone(k, 1.8, 1.5, 1.4, "#B8694A", 0, 0, 0); cyl(k, 1.2, 8.4, G, 0, 1.2, 0); ball(k, 1.2, G, 0, 9.6, 0); ball(k, 0.7, c, 0, 11, 0);
      for (const [q, y, h] of [[-1, 4, 3], [1, 5.4, 2.6]]) { beam(k, [0, y, 0], [q * 2.6, y, 0], 1.2, G); cyl(k, 0.75, h, G, q * 2.7, y - 0.3, 0); ball(k, 0.75, G, q * 2.7, y - 0.3 + h, 0); ball(k, 0.4, c, q * 2.7, y + 0.5 + h, 0); }
    },
    flag(k, c) {
      cyl(k, 0.8, 0.5, "#8C8A84", 0, 0, 0); cyl(k, 0.18, 13, "#D9DEE3", 0, 0.5, 0); ball(k, 0.38, BRASS, 0, 13.7, 0);
      for (let i = 0; i < 6; i++) box(k, 0.92, 3.2, 0.16, i % 2 ? c : tint(c, 0.6, 0.66), 0.55 + i * 0.9, 9.8 - i * 0.08, Math.sin(i * 0.9) * 0.28, { ry: Math.cos(i * 0.9) * -0.28 });
    },
  };
  const back = (h, x) => nearest(h.out, [x, h.box[1] - 9]);
  const CANDLES = [[3.4, 0], [2.6, 1], [3, 0], [3.4, 1], [3.6, 1], [2.8, 0], [4, 1], [4, 1], [3, 0], [4.6, 1], [5, 1]], TOPS = [6.8, 7, 6.9, 7.6, 8, 7.4, 9, 11.2, 10.4, 12.6, 15];
  function candles(g, x) {
    const l = [], right = x.box[2] - 6, spot = (end, i) => { const X = end - (CANDLES.length - 1 - i) * 3.1, n = back(x, X); return X < x.box[0] + 3 || x.doors.some((q) => Math.hypot(n.x - q.x, n.z - q.z) < q.gap / 2 + 1.9) ? null : n; };
    let end = right, most = 0; for (let e = right; e > x.box[0] + 3; e -= 0.5) { const n = CANDLES.filter((_, i) => spot(e, i)).length; if (n > most) { most = n; end = e; } }
    CANDLES.forEach(([h, up], i) => {
      const top = TOPS[i], n = spot(end, i); if (!n) return;
      if (i % 4 === 1) note({ add, box }, g, n.x, top - 1, n.z, i >> 2); l.push(n);
    });
    const m = l.at(-3) || x.doors[0]; return { x: m.x, z: m.z, r: 0 };
  }
  const wants = (h) => (h.bare && HALLS[h.name] === "candles" ? "" : HALLS[h.name]);
  function choose(P) {
    const halls = P.buildings.flatMap((B) => B.halls.filter((h) => !h.open).map((h) => ({ B, h, size: (h.box[2] - h.box[0]) * (h.box[3] - h.box[1]) }))).sort((a, b) => b.size - a.size), used = new Set(), out = [];
    for (const { B, h } of halls) { const kind = wants(h); if (kind && !used.has(kind)) { used.add(kind); out.push({ B, h, kind }); } }
    for (const { B, h, size } of halls) if (!wants(h) && size > BIG) { const kind = SPARE.find((k) => !used.has(k)) || "flag"; used.add(kind); out.push({ B, h, kind }); }
    for (const B of P.buildings) if (HOSTS[B.name] || !out.some((q) => q.B === B)) { const kind = HOSTS[B.name] || SPARE.find((k) => !used.has(k)) || "flag"; used.add(kind); out.push({ B, kind }); }
    return out;
  }
  function shade(B, w, low, high) {
    const over = (a, b, c, d) => Math.max(0, Math.min(b, d) - Math.max(a, c)), l = B.rooms.map((r) => { const q = placed(r), xs = q.map((p) => p[0]), zs = q.map((p) => p[1]); return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]; });
    return (x, z) => l.reduce((n, q) => n + over(x - w, x + w, q[0], q[2]) * over(z - high * LEAN, z - low * LEAN, q[1], q[3]), 0);
  }
  function space(B, h, r, props, indoor, eye, size) {
    const [x0, z0, x1, z1] = (h || B).box, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rooms = B.rooms.map(placed), closed = B.halls.filter((q) => !q.open), doors = closed.flatMap((q) => q.doors);
    const room = (x, z, need) => {
      let d = 99;
      for (const q of props) d = Math.min(d, Math.hypot(q.x - x, q.z - z) - q.r);
      for (const q of B.gates) d = Math.min(d, Math.hypot(q.x - x, q.z - z) - q.gap / 2 - 2);
      for (const q of doors) d = Math.min(d, Math.hypot(q.x - x, q.z - z) - q.gap / 2 - 1.5);
      if (d < need || !inside([x, z], B.out)) return -1;
      for (const q of closed) if (inside([x, z], q.out) !== (indoor && q === h)) return -1;
      for (const q of rooms) { d = Math.min(d, nearest(q, [x, z]).d); if (d < need || inside([x, z], q)) return -1; }
      for (const q of closed) d = Math.min(d, nearest(q.out, [x, z]).d - 0.3);
      return Math.min(d, nearest(B.out, [x, z]).d - 0.4);
    };
    const tight = (x, z) => [B.out, ...closed.filter((q) => !q.bare).map((q) => q.out)].map((p) => nearest(p, [x, z]).d - 0.6).sort((a, b) => a - b)[1] < r + 5.7;
    const spots = [], D = !indoor && h?.doors[0], ends = [...B.gates, ...doors], ways = indoor ? [] : ends.flatMap((a, i) => ends.slice(i + 1).map((b) => [a, b])).filter(([a, b]) => !Array.from({ length: 19 }, (_, i) => [a.x + (b.x - a.x) * (i + 1) / 20, a.z + (b.z - a.z) * (i + 1) / 20]).some((q) => closed.some((o) => inside(q, o.out) && nearest(o.out, q).d > 1)));
    const busy = (x, z) => ways.some(([a, b]) => { const u = b.x - a.x, v = b.z - a.z, t = Math.min(1, Math.max(0, ((x - a.x) * u + (z - a.z) * v) / (u * u + v * v || 1))); return Math.hypot(a.x + u * t - x, a.z + v * t - z) < r + 1.5; });
    for (let x = Math.ceil(x0 - 12); x <= x1 + 12; x++) for (let z = Math.ceil(z0 - 12); z <= z1 + 12; z++) spots.push([Math.hypot(x - cx, z - cz) + (D && (x - cx) * (D.x - cx) + (z - cz) * (D.z - cz) > 0 ? 30 : 0) + (busy(x, z) ? 10 : 0) + (eye && !indoor ? Math.hypot(x - eye.x, z - eye.z) * 0.25 : 0), x, z]);
    spots.sort((a, b) => a[0] - b[0]);
    const hides = shade(B, size[1], 0, size[0]);
    let best = null, low = Infinity;
    for (const [far, x, z] of spots) {
      if (far >= low) break;
      const cost = far + hides(x, z) * 0.7; if (cost >= low) continue;
      const d = room(x, z, r + 0.8) - r, n = cost + (indoor || d >= 3 ? 0 : d >= 1.4 ? 15 : 50); if (d < 0.8 || n >= low) continue;
      const k = n + (!indoor && tight(x, z) ? 30 : 0); if (k < low) { low = k; best = { x, z }; }
    }
    return best;
  }
  function marks(g, P, props) {
    const out = [], mid = P.office ? [P.office.x, P.office.z] : [(P.box[0] + P.box[2]) / 2, (P.box[1] + P.box[3]) / 2];
    for (const { B, h, kind } of choose(P)) {
      const color = tint(h?.color, 0.62, 0.55), of = { host: B.name, hall: h?.name || "" };
      if (kind === "candles") { out.push({ kind, color, ...of, ...candles(g, h) }); continue; }
      if (kind === "balloon" && !h.bare) {
        const hides = shade(B, 5.4, 7, 23), [x0, , x1] = h.box, want = x0 + (x1 - x0) * 0.72, [n] = Array.from({ length: 29 }, (_, i) => back(h, x0 + (x1 - x0) * (0.15 + i * 0.025))).map((q) => ({ ...q, k: hides(q.x, q.z) + Math.abs(q.x - want) * 0.2 })).sort((a, b) => a.k - b.k);
        DRAW.balloon(at(g, n.x, n.z)); out.push({ kind, color, ...of, x: n.x, z: n.z, r: 0 }); continue;
      }
      let p = null, s = 1, as = kind;
      for (const [k, v] of [[kind, 1], [kind, 0.8], [kind, 0.6], ["flag", 1]]) if ((p = space(B, h, ROUND[k] * v, [...props, ...out.filter((q) => q.r), ...(B.island ? [{ ...B.island, r: B.island.r + 9.2 }] : [])], k === "balloon", P.office, (SIZE[k] || [0, 0]).map((q) => q * v)))) { as = k; s = v; break; }
      if (!p) continue;
      const ry = Math.max(-1, Math.min(1, Math.atan2(mid[0] - p.x, mid[1] - p.z)));
      DRAW[as](at(g, p.x, p.z, ry, s), color); out.push({ kind: as, color, ...of, x: p.x, z: p.z, r: ROUND[as] * s, ry });
    }
    if (P.office) { const x = P.office.x, z = P.office.z - P.office.d / 2; DRAW.star(at(g, x, z)); out.push({ kind: "star", color: PINK, x, z, r: 1.1 }); }
    return out;
  }
  marks.toy = (g, kind, color) => {
    if (kind === "candles") note({ add, box }, g, -0.8, 2.4, 0, 1, 1.5, false);
    else if (kind === "home") {
      rbox(g, 10.4, 0.7, 7.4, "#D8D2C6", 0, 0, 0, 0.3); rbox(g, 9, 5.6, 6, "#F6F1E6", 0, 0.6, 0, 0.35); rbox(g, 9.9, 0.8, 6.9, "#2F66D0", 0, 6.1, 0, 0.3); box(g, 1.7, 2.6, 0.25, "#6B4632", 0, 0.6, 3.05);
      for (const y of [1.5, 3.9]) for (const x of [-3, 0, 3]) if (x || y > 2) box(g, 1.7, 1.5, 0.2, "#8FD0FF", x, y, 3.05, { glow: 1.05 });
      for (let i = 0; i < 4; i++) box(g, 4.6, 0.85, 0.8, PINK, 0, 9.18, 0, { rz: i * TAU / 8, glow: 1.15 });
    } else if (kind === "star") { for (let i = 0; i < 4; i++) box(g, 9, 1.7, 1.5, PINK, 0, 0, 0, { rz: i * TAU / 8, glow: 1.15 }); }
    else DRAW[kind](g, color);
  };
  return marks;
}
export const usual = (hall) => HALLS[hall] || "flag";
export const tall = (kind) => SIZE[kind]?.[0] || 12;
const seg = (c, ...l) => { c.beginPath(); for (const [a, b, u, v] of l) { c.moveTo(a, b); c.lineTo(u, v); } c.stroke(); }, poly = (c, ...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); }, dot = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const ICON = {
  candles: ["#D94C86", (c) => { dot(c, -4, 5, 2.6); dot(c, 4, 4, 2.6); seg(c, [-2, 5, -2, -6], [6, 4, 6, -7], [-2, -6, 6, -7]); }],
  balloon: ["#D9572E", (c) => { dot(c, 0, -2.5, 5.5); seg(c, [-3, 2, -1.5, 5], [3, 2, 1.5, 5]); c.fillRect(-2, 5, 4, 3); }],
  windmill: ["#3F6B47", (c) => { poly(c, -2, -1, 2, -1, 3.5, 8, -3.5, 8); seg(c, [-6, -6, 6, 4], [6, -6, -6, 4]); }],
  robot: ["#8E4BB0", (c) => { c.fillRect(-6, -4, 12, 9); seg(c, [0, -4, 0, -8]); c.fillStyle = "#FFFFFF"; c.fillRect(-3.5, -1.5, 2.4, 3); c.fillRect(1.1, -1.5, 2.4, 3); }],
  mast: ["#C93B2E", (c) => { seg(c, [0, -5, -4, 8], [0, -5, 4, 8], [-2.6, 3, 2.6, 3]); dot(c, 0, -6, 2.3); }],
  claw: ["#C93B2E", (c) => { c.lineWidth = 3.4; c.beginPath(); c.arc(0, -1, 5.2, -1.1, 3.7); c.stroke(); seg(c, [0, 4, 0, 8]); }],
  light: ["#1F7A7C", (c) => { poly(c, -1.8, -4, 1.8, -4, 3.4, 8, -3.4, 8); c.fillRect(-2.6, -8, 5.2, 3); seg(c, [-7, -7, -5, -6.6], [7, -7, 5, -6.6]); }],
  crt: ["#4A545C", (c) => { c.fillRect(-7, -6, 14, 10); c.fillRect(-4, 5.5, 8, 2); c.fillStyle = "#7CF0B4"; c.fillRect(-5, -4, 10, 6); }],
  star: ["#D9508A", (c) => seg(c, [0, -7, 0, 7], [-7, 0, 7, 0], [-5, -5, 5, 5], [5, -5, -5, 5])],
  rocket: ["", (c) => { poly(c, 0, -8, 3, -3, 3, 4, -3, 4, -3, -3); poly(c, -3, 1, -6, 6, -3, 5); poly(c, 3, 1, 6, 6, 3, 5); seg(c, [0, 6, 0, 8]); }],
  pencil: ["", (c) => { poly(c, 0, -8, 3, -3, 3, 5, -3, 5, -3, -3); c.fillRect(-3, 6, 6, 2); }],
  duck: ["", (c) => { dot(c, 2, -3, 3.6); c.beginPath(); c.ellipse(-1, 3.5, 6.5, 4, 0, 0, 7); c.fill(); poly(c, 5, -4, 8.5, -2.5, 5, -1.5); }],
  mushroom: ["", (c) => { c.beginPath(); c.arc(0, 0, 7, Math.PI, 0); c.fill(); c.fillRect(-2, 0, 4, 7); }],
  cactus: ["", (c) => { c.lineWidth = 3; seg(c, [0, -7, 0, 8], [-5, -2, -5, 2], [-5, 2, 0, 2], [5, -4, 5, 0], [5, 0, 0, 0]); }],
  flag: ["", (c) => { seg(c, [-4, -8, -4, 8]); poly(c, -4, -7, 7, -4, -4, 0); }],
};
export function icon(c, { kind, color }, x, y) {
  const [own, draw] = ICON[kind], col = own || color;
  c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, 12, 0, 7); c.fillStyle = "#FFFFFF"; c.fill(); c.strokeStyle = "#0B0D10"; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = c.strokeStyle = col; c.lineWidth = 2; c.lineCap = "round"; draw(c); c.restore();
}
export const KINDS = Object.keys(ICON);
