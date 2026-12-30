
import * as THREE from "./three-188c.min.js";
import { pencils } from "./decor.js";
export const IN = 0.4;
const FORM = { Studio: { half: 0.88, pad: 1.5 }, "Server-Farm": { half: 0.84, pad: 1.45 }, "Lobster-Bay": { half: 0.86, pad: 2.9 }, Harbor: { half: 0.74, pad: 1.3 }, Laptop: { half: 0.96, pad: 1.7 } };
const mod = (a, n) => ((a % n) + n) % n, TAU = Math.PI * 2;
const GLYPH = {
  A: [[0, 0, .35, 1, .7, 0], [.15, .36, .55, .36]], B: [[0, 0, 0, 1, .45, 1, .62, .77, .45, .53, 0, .53], [.45, .53, .68, .27, .45, 0, 0, 0]], C: [[.68, .82, .48, 1, .2, 1, 0, .78, 0, .22, .2, 0, .48, 0, .68, .18]],
  D: [[0, 0, 0, 1, .4, 1, .68, .72, .68, .28, .4, 0, 0, 0]], E: [[.65, 1, 0, 1, 0, 0, .65, 0], [0, .52, .5, .52]], F: [[.65, 1, 0, 1, 0, 0], [0, .52, .5, .52]], G: [[.68, .82, .48, 1, .2, 1, 0, .78, 0, .22, .2, 0, .48, 0, .68, .2, .68, .48, .4, .48]],
  H: [[0, 0, 0, 1], [.68, 0, .68, 1], [0, .52, .68, .52]], I: [[.35, 0, .35, 1], [.1, 1, .6, 1], [.1, 0, .6, 0]], J: [[.6, 1, .6, .22, .42, 0, .2, 0, .02, .2]], K: [[0, 0, 0, 1], [.65, 1, 0, .42], [.2, .6, .68, 0]], L: [[0, 1, 0, 0, .62, 0]],
  M: [[0, 0, 0, 1, .38, .4, .76, 1, .76, 0]], N: [[0, 0, 0, 1, .68, 0, .68, 1]], O: [[.2, 0, 0, .22, 0, .78, .2, 1, .48, 1, .68, .78, .68, .22, .48, 0, .2, 0]], P: [[0, 0, 0, 1, .46, 1, .66, .76, .46, .48, 0, .48]], Q: [[.2, 0, 0, .22, 0, .78, .2, 1, .48, 1, .68, .78, .68, .22, .48, 0, .2, 0], [.42, .28, .74, -.06]],
  R: [[0, 0, 0, 1, .46, 1, .66, .76, .46, .5, 0, .5], [.32, .5, .68, 0]], S: [[.64, .84, .46, 1, .18, 1, 0, .8, .1, .58, .54, .44, .66, .22, .46, 0, .18, 0, 0, .16]], T: [[0, 1, .7, 1], [.35, 1, .35, 0]], U: [[0, 1, 0, .22, .2, 0, .48, 0, .68, .22, .68, 1]], V: [[0, 1, .35, 0, .7, 1]],
  W: [[0, 1, .18, 0, .4, .62, .62, 0, .8, 1]], X: [[0, 0, .68, 1], [0, 1, .68, 0]], Y: [[0, 1, .35, .5, .7, 1], [.35, .5, .35, 0]], Z: [[0, 1, .66, 1, 0, 0, .68, 0]],
  1: [[.12, .8, .38, 1, .38, 0]], 2: [[0, .78, .2, 1, .46, 1, .66, .78, .6, .52, 0, 0, .68, 0]], 3: [[0, 1, .64, 1, .3, .58, .5, .56, .67, .3, .46, 0, .18, 0, 0, .18]], 4: [[.5, 0, .5, 1, 0, .3, .7, .3]], 5: [[.62, 1, .08, 1, .03, .56, .42, .6, .66, .36, .46, 0, .18, 0, 0, .16]],
  6: [[.58, .94, .3, 1, .04, .6, 0, .24, .2, 0, .46, 0, .66, .24, .5, .52, .2, .54, .02, .34]], 7: [[0, 1, .68, 1, .24, 0]], 8: [[.34, .54, .08, .76, .2, 1, .48, 1, .6, .76, .34, .54, .04, .26, .2, 0, .48, 0, .64, .26, .34, .54]], 9: [[.1, .06, .38, 0, .64, .4, .68, .76, .48, 1, .22, 1, .02, .76, .18, .48, .48, .46, .66, .66]], 0: [[.2, 0, 0, .22, 0, .78, .2, 1, .48, 1, .68, .78, .68, .22, .48, 0, .2, 0]],
  "↑": [[.35, 0, .35, 1], [0, .62, .35, 1, .7, .62]], "↓": [[.35, 1, .35, 0], [0, .38, .35, 0, .7, .38]], "←": [[.8, .5, -.1, .5], [.25, .85, -.1, .5, .25, .15]], "→": [[-.1, .5, .8, .5], [.45, .85, .8, .5, .45, .15]], "⏎": [[.75, .95, .75, .4, -.1, .4], [.2, .7, -.1, .4, .2, .1]], "⌫": [[.9, .5, -.1, .5], [.2, .8, -.1, .5, .2, .2]], "⊞": [[-.05, 0, -.05, .9, .75, .9, .75, 0, -.05, 0], [.35, 0, .35, .9], [-.05, .45, .75, .45]],
};
export function makeOuter({ add, at, ball, box, rbox, extrude, UB, rnd, inside, walked, tint }) {
  const V = (...a) => new THREE.Vector3(...a), P = (k, x, y, z) => V(x, y, z).applyMatrix4(k.m), STEEL = "#DCE4EC";
  const round = (p) => p.reduce((m, a, i) => { const b = p[(i + 1) % p.length]; return m + Math.hypot(b[0] - a[0], b[1] - a[1]); }, 0);
  const beam = (g, a, b, w, c, o) => { const d = V(...b).sub(V(...a)), L = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); add(g, UB, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, w, L, w, { rx: e.x, ry: e.y, rz: e.z, ...o }); };
  const CAP = new THREE.BoxGeometry(1, 1, 1); { const a = CAP.attributes.position; for (let i = 0; i < a.count; i++) if (a.getY(i) > 0) { a.setX(i, a.getX(i) * 0.8); a.setZ(i, a.getZ(i) * 0.8); } CAP.computeVertexNormals(); }
  const LIP = (q) => { q.bezierCurveTo(0.3, 0.42, 0.42, 1.02, 0.78, 1); q.bezierCurveTo(1.04, 0.98, 1.16, 0.76, 1.1, 0.6); };
  const WAVE = extrude((q) => { q.moveTo(0, 0); q.lineTo(0, 0.36); LIP(q); q.bezierCurveTo(1.02, 0.76, 0.8, 0.76, 0.78, 0.58); q.bezierCurveTo(0.77, 0.44, 0.9, 0.37, 1, 0.36); q.lineTo(1, 0); q.closePath(); }, { depth: 1, bevelEnabled: false, curveSegments: 6 });
  const FOAM = extrude((q) => { q.moveTo(0.3, 0.68); q.bezierCurveTo(0.42, 0.9, 0.55, 1.07, 0.78, 1.06); q.bezierCurveTo(1.1, 1.04, 1.24, 0.76, 1.12, 0.52); q.bezierCurveTo(1.1, 0.72, 0.98, 0.86, 0.8, 0.87); q.bezierCurveTo(0.56, 0.88, 0.44, 0.78, 0.3, 0.68); q.closePath(); }, { depth: 1, bevelEnabled: false, curveSegments: 6 });
  const CLAW = [extrude((q) => { q.moveTo(-1.2, 0); q.bezierCurveTo(-4.6, 1.2, -4.8, 6.2, -0.7, 9.2); q.bezierCurveTo(-1.5, 7, -1.5, 5.6, -0.5, 4); q.lineTo(0.35, 3.4); q.lineTo(1.4, 0.4); q.closePath(); }, { depth: 1.6, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 1, curveSegments: 5 }), extrude((q) => { q.moveTo(0.9, 0.3); q.bezierCurveTo(3.7, 1.2, 4, 5, 1.5, 7.6); q.bezierCurveTo(1.9, 5.6, 1.5, 4.4, 0.35, 3.3); q.closePath(); }, { depth: 1.6, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 1, curveSegments: 5 })];
  const claw = (k, x, y, z, s, flip = 1, lean = 0) => { const e = { b: k.b, m: k.m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)).multiply(new THREE.Matrix4().makeRotationZ(lean)) }, w = at(e, 0, 0, flip < 0 ? Math.PI : 0, s); cyl(w, 1, Math.max(3.4, y / s - 0.6), "#B93A2A", 0, 0.8 - Math.max(3.4, y / s - 0.6), 0); ball(w, 1.35, "#E2553D", 0, 0.6, 0, 0.8); add(w, CLAW[0], "#E2553D", 0, 1, -0.8, 1, 1, 1); add(w, CLAW[1], "#F0705A", 0.1, 1, -0.65, 1, 1, 0.8); };
  const DOT = new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: 8 }, (_, i) => new THREE.Vector2(Math.cos(i * TAU / 8), Math.sin(i * TAU / 8))))).rotateX(-Math.PI / 2), ROD = new THREE.CylinderGeometry(1, 1, 1, 10), DROP = new THREE.SphereGeometry(1, 7, 3, 0, TAU, 0, Math.PI / 2);
  const cyl = (k, r, h, c, x, y, z) => add(k, ROD, c, x, y + h / 2, z, r, h, r), foam = (k, r, x, y, z) => add(k, DROP, "#EAF7FC", x, y - 0.03, z, r, r * 0.75, r);
  const write = (k, t, y, H, c, w = 0.15) => { for (const l of GLYPH[t]) for (let i = 2; i < l.length; i += 2) { const [a, b, u, v] = l.slice(i - 2, i + 2), dx = (u - a) * H, dz = -(v - b) * H; add(k, UB, c, ((a + u) / 2 - 0.35) * H, y, -((b + v) / 2 - 0.5) * H, Math.hypot(dx, dz), 0.05, w, { ry: -Math.atan2(dz, dx) }); if (i === 2) add(k, DOT, c, (a - 0.35) * H, y + 0.025, -(b - 0.5) * H, w / 2, 1, w / 2); add(k, DOT, c, (u - 0.35) * H, y + 0.025, -(v - 0.5) * H, w / 2, 1, w / 2); } };
  const units = (runs, u) => runs.flatMap(([s, L]) => { const n = Math.max(1, Math.round(L / u)), w = L / n; return Array.from({ length: n }, (_, i) => ({ s: s + (i + 0.5) * w, w, i, n })); });
  const DRAW = {
    Studio(g, on, runs, gates) { return pencils({ add, box, units, rnd }, g, on, runs, gates); },
    "Server-Farm"(g, on, runs, gates) {
      const LED = ["#5FD3B0", "#5FD3B0", "#6BA6FF", "#5FD3B0", "#F5C542"];
      for (const { s, w, i, n } of units(runs, 1.75)) {
        const k = on(s, w), h = 3 + (i % 4 === 2 ? 0.3 : 0); box(k, w - 0.06, h, 1.24, i % 2 ? "#2C363F" : "#25303A", 0, 0, 0); box(k, w - 0.02, 0.14, 1.32, "#46535F", 0, h, 0);
        for (const e of [-1, 1]) {
          const f = at(k, 0, 0, e > 0 ? 0 : Math.PI); box(f, w - 0.3, h - 0.42, 0.06, "#141B21", 0, 0.24, 0.62);
          for (let y = 0; y < 5; y++) { box(f, w - 0.42, 0.34, 0.05, "#3A4752", 0, 0.34 + y * 0.52, 0.66); const L = 0.22 + rnd() * 0.5; box(f, L, 0.11, 0.03, LED[Math.floor(rnd() * 5)], -w / 2 + 0.34 + L / 2, 0.46 + y * 0.52, 0.7, { glow: 1.5 }); box(f, 0.11, 0.11, 0.03, y === i % 5 && i % 3 === 0 ? "#FF8A5A" : "#5FD3B0", w / 2 - 0.4, 0.46 + y * 0.52, 0.7, { glow: 1.5 }); }
        }
        [["#F2B632", -0.42], ["#4F9BE8", -0.2], ["#E8603C", 0.02], ["#4F9BE8", 0.24], ["#5FC48F", 0.46]].forEach(([c, z]) => box(k, w + 0.1, 0.15, 0.15, c, 0, 3.44, z));
        if (i % 2 === 0) box(k, 0.14, 0.32, 1.3, "#59626B", 0, 3.14, 0);
        if (i % 5 === 3) for (const e of [-1, 1]) { const c = ["#F2B632", "#4F9BE8", "#E8603C"][i % 3]; box(k, 0.13, 0.14, 0.4, c, w * 0.28, 3.44, e * 0.6); box(k, 0.13, 2.1, 0.13, c, w * 0.28, 1.44, e * 0.78); box(k, 0.3, 0.24, 0.2, "#DDE4EA", w * 0.28, 1.26, e * 0.76); }
      }
      for (const q of gates) for (const e of [-1, 1]) { const k = q.post(e, 0.7); rbox(k, 1.5, 5, 1.6, "#1D262E", 0, 0, 0, 0.1); for (const f of [-1, 1]) { box(k, 0.26, 4.2, 0.05, "#5FD3B0", -e * 0.45, 0.4, f * 0.81, { glow: 1.6 }); for (let y = 0; y < 6; y++) box(k, 0.75, 0.42, 0.05, "#3A4752", e * 0.18, 0.5 + y * 0.68, f * 0.81); } box(k, 0.05, 4.2, 0.26, "#5FD3B0", -e * 0.76, 0.4, 0, { glow: 1.6 }); box(k, 1.7, 0.16, 1.8, "#46535F", 0, 5, 0); }
    },
    "Lobster-Bay"(g, on, runs, gates) {
      const l = units(runs, 3);
      for (const { s, w, i, n } of l) {
        const k = on(s, w), dir = on.dir(s), h = 2.7 + 0.5 * Math.sin(i * 1.7);
        const wave = (z, d, hh, c) => { const m = dir > 0 ? at(k, -w / 2, z) : at(k, w / 2, z + d, Math.PI); add(m, WAVE, c, 0, 0, 0, w, hh, d); add(m, FOAM, "#F7FCFF", 0, 0, -0.05, w, hh, d + 0.1); };
        wave(-0.36, 0.72, h, i % 2 ? "#2F8FC4" : "#3FA3D4");
        for (const z of [-0.76, 0.38]) { box(k, w + 0.04, 0.85 + 0.12 * Math.sin(i * 2.3), 0.38, "#1F6A9E", 0, 0, z + 0.19); for (const q of [-0.32, 0.02, 0.35]) foam(k, 0.27, q * w, 0.85 + 0.12 * Math.sin(i * 2.3), z + 0.19); }
        if (i % 6 === 3 && n - i > 1) { claw(k, -0.75, 2.5, 0, 0.27, 1, 0.22); claw(k, 0.95, 2.2, 0, 0.23, -1, -0.24); }
        else if (i % 6 === 0) for (const e of [-1, 1]) { const c = i % 12 ? "#F08A4A" : "#EE6C93", x = -w * 0.2, z = e * 0.68; for (const [a, b, u, v, r] of [[0, 0, 0, 1.7, 0.2], [0, 0.6, -0.6, 1.4, 0.16], [0, 0.9, 0.55, 1.75, 0.16], [-0.35, 1.05, -0.3, 1.9, 0.13]]) { beam(k, [x + a, b, z], [x + u, v, z], r, c); ball(k, r * 0.8, c, x + u, v, z); } }
      }
      for (const q of gates) for (const e of [-1, 1]) {
        const k = q.post(e, 1.5); box(k, 2.3, 0.7, 1.5, "#1F6A9E", e * 0.3, 0, 0); for (let i = 0; i < 5; i++) for (const z of [-0.6, 0.6]) foam(k, 0.3, e * 0.3 - 0.92 + i * 0.46, 0.7, z); claw(k, 0, 2.7, 0, 0.44, -e, 0);
      }
    },
    Harbor(g, on, runs, gates) {
      const C = ["#1F8A8C", "#C9503A", "#26466E", "#E3A93A", "#1F8A8C", "#E9E4D8", "#3E7F58", "#C9503A", "#26466E"], TEU = (k, w, x, y, c, z = 0) => {
        const h = 1.42, d = 1.36, dark = tint(c, 0.7, c === "#E9E4D8" ? 0.72 : c === "#E3A93A" ? 0.45 : 0.24); box(k, w - 0.12, h - 0.05, d - 0.1, c, x, y, z); for (const yy of [0, h - 0.17]) box(k, w - 0.06, 0.13, d, dark, x, y + yy, z); for (const e of [-1, 1]) box(k, 0.14, h - 0.04, d, dark, x + e * (w / 2 - 0.1), y, z);
        const n = Math.round(w / 0.42); for (let i = 1; i < n; i++) box(k, 0.12, h - 0.3, d - 0.02, c, x - w / 2 + i * w / n, y + 0.12, z); for (let i = 1; i < n; i += 2) box(k, 0.1, 0.03, d - 0.3, dark, x - w / 2 + i * w / n, y + h - 0.06, z);
      };
      let j = 0; const pickc = () => C[(j++ * 4 + Math.floor(rnd() * 3)) % 9];
      for (const [layer, inset] of [[0, 0], [1, 0.9]]) for (const [s, L] of runs) { if (L < inset * 2 + 2) continue; for (const { s: a, w } of units([[s + inset, L - inset * 2]], layer ? 4.9 : 5.3)) TEU(on(a, w), w, 0, layer * 1.42, pickc(), (rnd() - 0.5) * 0.1); }
      for (const { s, w, i, n } of units(runs, 5.3)) if (i % 4 === 2 && i < n - 1) TEU(on(s, w), w - 0.3, 0, 2.84, pickc());
      for (const q of gates) {
        const k = q.k, x = q.gap / 2 + 0.8, H = 6.4, Y = "#F2B632", D = "#33424D"; for (const e of [-1, 1]) { for (const z of [-0.6, 0.6]) beam(k, [e * x, 0.4, z], [e * x, H, z * 0.45], 0.34, Y); beam(k, [e * x, 2.6, -0.55], [e * x, 2.6, 0.55], 0.24, Y); box(k, 0.7, 0.4, 1.48, D, e * x, 0, 0); }
        for (const z of [-0.45, 0.45]) box(k, x * 2 + 5.4, 0.55, 0.26, Y, 2, H, z); for (let i = 0; i < 8; i++) box(k, 0.14, 0.14, 0.9, D, -x + 0.3 + i * (x * 2 + 4) / 7, H + 0.55, 0);
        box(k, 1.1, 0.9, 1.3, D, 0.4, H + 0.5, 0); box(k, 0.8, 0.45, 1.34, "#9FE0E6", 0.4, H + 0.75, 0, { glow: 0.7 }); for (const u of [-0.7, 0.7]) box(k, 0.06, 1.05, 0.06, D, x + 2.6 + u, H - 1, 0); TEU(k, 2.8, x + 2.6, H - 2.4, "#C9503A");
      }
    },
    Laptop(g, on, runs, gates, box0) {
      const l = units(runs, 2.35).map((q) => ({ ...q, k: on(q.s, q.w) })), mid = (box0[1] + box0[3]) / 2; for (const q of l) { const v = P(q.k, 0, 0, 0); q.x = v.x; q.z = v.z; }
      const edge = (q) => q.x < box0[0] + 3 || q.x > box0[2] - 3, row = (up) => l.filter((q) => !edge(q) && q.z < mid === up).sort((a, b) => a.x - b.x), fill = (r, t) => { const from = Math.max(0, Math.floor((r.length - t.length) / 2)); r.forEach((q, i) => { q.t = t[i - from]; }); };
      fill(row(true), [..."1234567890", "⌫", ..."QWERTYUIOP", "⏎"]); fill(row(false), [..."ASDFGHJKL", "⊞", ..."ZXCVBNM", "←", "↓", "↑", "→"]);
      for (const q of l) {
        const { k, w, t } = q, hot = t === "⏎" ? "#E8603C" : t === "⊞" ? "#2F7FD0" : t && "←↓↑→⌫".includes(t) ? "#4A545C" : !t ? "#CDBF9E" : "#F3EBD8";
        box(k, w + 0.08, 1.25, 1.5, "#4A4F4A", 0, 0, 0); box(k, w + 0.08, 0.16, 1.9, "#C9BB9B", 0, 1.25, 0); box(k, w + 0.08, 0.2, 1.62, "#7CF0B4", 0, 0.5, 0, { glow: 0.55 });
        add(k, CAP, hot, 0, 2.2, 0, w - 0.14, 1.6, 1.92);
        if (!t) continue;
        const ink = "⏎⊞←↓↑→⌫".includes(t) ? "#FFFFFF" : "#2B3330", v = P(k, 0, 0, 0), f = at(g, v.x, v.z, 0); write(f, t, 3.02, 1.05, ink);
        for (const e of [0, Math.PI]) { const u = at(k, 0, 0, e), m = { b: u.b, m: u.m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 2.1, 0.885)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2 - 0.12)) }; write(m, t, 0, 0.85, ink, 0.13); }
      }
      for (const q of gates) for (const e of [-1, 1]) { const k = q.post(e, 0.85); for (let i = 0; i < 3; i++) { box(k, 1.4, 0.2, 1.4, "#4A4F4A", 0, i * 1.55, 0); add(k, CAP, ["#E8603C", "#F3EBD8", "#2F9E86"][i], 0, i * 1.55 + 0.9, 0, 1.6, 1.4, 1.6); } }
    },
  };
  const has = (name) => !!FORM[name], plinth = (name) => FORM[name].half * 2 - IN + 0.1;
  function screen(g, name, p, doors, box0) {
    const { half, pad } = FORM[name], tot = round(p), cuts = [];
    for (const q of [...doors].sort((a, b) => a.s - b.s)) { const a = q.s - q.gap / 2 - pad, b = q.s + q.gap / 2 + pad, e = cuts.at(-1); if (e && a < e[1] + 0.6) e[1] = Math.max(e[1], b); else cuts.push([a, b]); }
    if (cuts.length > 1 && cuts[0][0] + tot < cuts.at(-1)[1] + 0.6) { cuts[0][0] = cuts.pop()[0] - tot; }
    const runs = !cuts.length ? [[0, tot]] : cuts.map(([, b], i) => [b, (cuts[i + 1]?.[0] ?? cuts[0][0] + tot) - b]).filter(([, L]) => L > 0.6);
    const part = (a, b) => { const A = walked(p, mod(a, tot)), B = walked(p, mod(b, tot)); return { x: (A[0] + B[0]) / 2, z: (A[1] + B[1]) / 2, ry: -Math.atan2(B[1] - A[1], B[0] - A[0]) }; };
    const out = (q) => !inside([q.x + Math.sin(q.ry) * 0.5, q.z + Math.cos(q.ry) * 0.5], p);
    const on = (s, w) => { const q = part(s - w / 2, s + w / 2), ry = out(q) ? q.ry : q.ry + Math.PI, m = walked(p, mod(s, tot)), sag = Math.max(0, (m[0] - q.x) * Math.sin(ry) + (m[1] - q.z) * Math.cos(ry)); return at(at(g, q.x, q.z, ry), 0, half - IN + sag); };
    on.tot = tot; on.dir = (s) => (out(part(s - 0.5, s + 0.5)) ? 1 : -1);
    DRAW[name](g, on, runs, doors.map((q) => ({ ...q, k: on(q.s, Math.min(q.gap, 2)), post: (e, m) => on(q.s + e * on.dir(q.s) * (q.gap / 2 + m), 1) })), box0);
  }
  return { has, plinth, screen };
}
