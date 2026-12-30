
import * as THREE from "./three-188c.min.js";
const TAU = Math.PI * 2, CANDY = ["#F0609A", "#F5A524", "#5FD3B0", "#6BA6FF", "#B47BE8"];
export function decor({ add, at, ball, box, cyl, rbox, slab, UB, UC, US, pick, rnd, plant, shelf, cone, line, trail, arc, disc, row }) {
  const lean = (g, x, y, z, rx, s = 1) => { const k = at(g, x, z, 0, s, y); k.m.multiply(new THREE.Matrix4().makeRotationX(rx)); return k; };
  const circle = (r, n = 28) => arc(0, 0, r, 0, TAU, n);
  const speaker = (g, x, z, h = 1.9, ry = 0) => { const k = at(g, x, z, ry); rbox(k, 0.85, h, 0.7, "#23282E", 0, 0, 0, 0.05); disc(k, 0.3, 0.05, "#4A545C", 0, h * 0.32, 0.36); disc(k, 0.13, 0.08, "#C9D2DA", 0, h * 0.32, 0.37); disc(k, 0.17, 0.05, "#4A545C", 0, h * 0.72, 0.36); disc(k, 0.07, 0.08, "#F5A524", 0, h * 0.72, 0.37); };
  const keys = (g, n, w, x, y, z, d = 0.42) => { const u = w / n; for (let i = 0; i < n; i++) { box(g, u * 0.92, 0.06, d, "#FBF7EE", x + (i - (n - 1) / 2) * u, y, z); if (![2, 6].includes(i % 7) && i < n - 1) box(g, u * 0.5, 0.05, d * 0.6, "#1B1F24", x + (i - n / 2 + 1) * u, y + 0.06, z - d * 0.2); } };
  const stars = (k, w, h, n, z = 0.05) => { for (let i = 0; i < n; i++) { const s = 0.03 + rnd() * 0.05; box(k, s, s, 0.02, pick(["#FFFFFF", "#FFE8A8", "#A9C6F2"]), (rnd() - 0.5) * (w - 0.3), 0.15 + rnd() * (h - 0.3), z, { glow: 1.5 }); } };
  return {
    stage: { fit: [7.4, 5.4], floor: "dark", make(g, w, d, on) {
      const z = -d / 2 + 1.25, glow = on ? 1.7 : 0.8; rbox(g, 6, 0.3, 2.1, "#8A5A34", 0, 0, z, 0.05); box(g, 6.02, 0.06, 0.04, "#F0609A", 0, 0.2, z + 1.05, { glow });
      const k = at(g, 0, z - 0.1, 0, 1, 0.3); disc(k, 0.55, 0.5, "#C8434A", 0, 0.56, 0.1); disc(k, 0.47, 0.52, "#F6F1E6", 0, 0.56, 0.11); disc(k, 0.14, 0.54, "#23282E", 0, 0.56, 0.12);
      for (const [x, y, v] of [[-0.42, 0.98, -0.1], [0.42, 0.98, -0.1]]) { cyl(k, 0.28, 0.3, "#C8434A", x, y, v); cyl(k, 0.26, 0.02, "#F6F1E6", x, y + 0.3, v); } cyl(k, 0.36, 0.5, "#C8434A", -0.98, 0.2, 0.25); cyl(k, 0.34, 0.02, "#F6F1E6", -0.98, 0.7, 0.25); cyl(k, 0.32, 0.22, "#D9DCDF", 0.95, 0.5, 0.25);
      for (const [x, y] of [[-1.2, 1.5], [1.2, 1.6], [0.78, 1.3]]) { box(k, 0.04, y, 0.04, "#8C97A3", x, 0, -0.35); add(k, UC, "#E8B94A", x, y, -0.35, 0.42, 0.025, 0.42, { rx: 0.25 }); }
      for (const s of [-1, 1]) { const e = at(g, s * 2.35, z - 0.2, -s * 0.2, 1, 0.3); speaker(e, 0, 0, 1.1); speaker(at(e, 0, 0, 0, 0.85, 1.1), 0, 0, 0.95); }
      for (const s of [-1, 1]) box(g, 0.12, 3, 0.12, "#59626B", s * 2.95, 0, z - 0.85); box(g, 6, 0.14, 0.14, "#59626B", 0, 2.95, z - 0.85); CANDY.forEach((c, i) => { cyl(g, 0.16, 0.24, "#23282E", (i - 2) * 1.2, 2.68, z - 0.85); ball(g, 0.15, c, (i - 2) * 1.2, 2.64, z - 0.8, 0.7, { glow }); });
      box(g, 0.05, 1.35, 0.05, "#D9DCDF", 0.2, 0.3, z + 0.75); ball(g, 0.1, "#23282E", 0.2, 1.7, z + 0.77);
      return row(g, [-2.3, 0, 2.3], 1.35, on, { w: 1.95, n: 2 });
    } },
    mixer: { fit: [7.4, 5.4], floor: "walnut", make(g, w, d, on) {
      const z = -d / 2 + 1.35, glow = on ? 1.5 : 0.8; box(g, 4.6, 0.72, 0.7, "#6B4632", 0, 0, z - 0.1); const k = lean(g, 0, 0.72, z, 0.32); box(k, 4.7, 0.09, 1.3, "#2B333C", 0, 0, 0);
      for (let i = 0; i < 20; i++) { const x = (i - 9.5) * 0.225; box(k, 0.025, 0.02, 0.5, "#0E1216", x, 0.09, 0.3); box(k, 0.13, 0.07, 0.1, "#F6F1E6", x, 0.09, 0.3 + (rnd() - 0.5) * 0.4); for (let j = 0; j < 3; j++) cyl(k, 0.05, 0.05, CANDY[(i >> 2) % 5], x, 0.09, -0.1 - j * 0.17); }
      const m = at(g, 0, z - 0.75, 0, 1, 0.95); box(m, 4.4, 0.75, 0.1, "#14181D", 0, 0, 0); for (let i = 0; i < 22; i++) { const n = 1 + Math.round(2 + 2 * Math.sin(i * 0.7) + rnd()); for (let j = 0; j < n; j++) box(m, 0.14, 0.08, 0.02, j > 4 ? "#F0609A" : j > 2 ? "#F5C542" : "#5FD3B0", (i - 10.5) * 0.19, 0.08 + j * 0.11, 0.06, { glow }); }
      speaker(g, -3.05, z - 0.3, 2.1, 0.35); speaker(g, 3.05, z - 0.3, 2.1, -0.35);
      return row(g, [-2.35, 0, 2.35], 1.05, on, { w: 1.95, n: 3 });
    } },
    piano: { fit: [6.6, 5.6], floor: "#7A2E46", make(g, w, d, on) {
      const k = at(g, 0.2, -0.75, -0.25), body = [[-1.05, 0.75], [1.05, 0.75], [1.05, -0.35], [0.75, -0.95], [0.3, -1.25], [-0.1, -1.7], [-0.7, -1.85], [-1.05, -1.5]], INK = "#1D2128";
      slab(k, body, INK, 0.66, 0.36); slab(k, body.map(([x, z]) => [x * 0.93, z * 0.93]), "#C9973F", 1.02, 0.02); for (const [x, z] of [[-0.85, 0.45], [0.85, 0.45], [-0.6, -1.4]]) cyl(k, 0.08, 0.66, INK, x, 0, z);
      box(k, 2.1, 0.08, 0.42, INK, 0, 0.7, 0.95); keys(k, 21, 1.92, 0, 0.78, 0.96, 0.34); box(k, 1.1, 0.42, 0.04, INK, 0, 1.04, 0.5); box(k, 0.7, 0.34, 0.02, "#F6F1E6", 0, 1.1, 0.535);
      const lid = { b: k.b, m: k.m.clone().multiply(new THREE.Matrix4().makeTranslation(-1.05, 1.04, 0)).multiply(new THREE.Matrix4().makeRotationZ(0.72)) }; slab(lid, body.map(([x, z]) => [x + 1.05, Math.min(z, 0.35)]), INK, 0, 0.05); line(k, [[0.75, 1.04], [0.42, 2.2]], 0.05, "#C9973F", -0.6);
      rbox(k, 1.1, 0.12, 0.42, "#B8434A", 0, 0.45, 1.65, 0.05); for (const s of [-1, 1]) box(k, 0.06, 0.45, 0.36, INK, s * 0.45, 0, 1.65);
      [[-2.3, 1.5, 0], [-1.7, 1.9, 1], [2.2, 1.7, 2], [2.7, 1.3, 3]].forEach(([x, y, i]) => { const q = at(g, x, -d / 2 + 0.3, 0, 1, y - 0.6); add(q, US, CANDY[i], 0, 0.3, 0, 0.2, 0.15, 0.08, { rz: 0.4, glow: on ? 1.3 : 0.8 }); box(q, 0.05, 0.75, 0.05, CANDY[i], 0.17, 0.33, 0, { glow: on ? 1.3 : 0.8 }); });
      return row(g, [-2.1, 2.1], 1.5, on, { w: 1.8, n: 2 });
    } },
    vinyl: { fit: [7, 5.4], floor: "oak", make(g, w, d, on) {
      const k = at(g, -0.4, -d / 2 + 1.75); rbox(k, 3.5, 0.5, 2.6, "#A9683C", 0, 0.12, 0, 0.12); box(k, 3.3, 0.03, 2.4, "#E9DCC3", 0, 0.62, 0); for (const x of [-1.4, 1.4]) for (const z of [-1, 1]) cyl(k, 0.16, 0.12, "#23282E", x, 0, z);
      cyl(k, 1.1, 0.07, "#8C97A3", -0.45, 0.65, 0); cyl(k, 1.04, 0.05, "#15181C", -0.45, 0.72, 0); for (const r of [0.9, 0.72, 0.55]) trail(k, circle(r, 24).map(([x, z]) => [x - 0.45, z]), 0.018, "#3A424B", 0.78, { h: 0.01 }); cyl(k, 0.34, 0.06, "#F0609A", -0.45, 0.72, 0); cyl(k, 0.05, 0.16, "#F6F1E6", -0.45, 0.72, 0);
      cyl(k, 0.18, 0.3, "#59626B", 1.25, 0.65, -0.8); trail(k, [[1.25, -0.8], [1.2, 0.35], [0.45, 0.75]], 0.07, "#D9DCDF", 0.95, { h: 0.07 }); box(k, 0.2, 0.14, 0.3, "#23282E", 0.4, 0.8, 0.78, { ry: 0.9 }); for (let i = 0; i < 2; i++) cyl(k, 0.13, 0.08, "#F5A524", 1.25, 0.65, 0.55 + i * 0.42, { glow: on ? 1.2 : 0.7 });
      const s = at(g, w / 2 - 0.95, -d / 2 + 0.6); box(s, 1.7, 1.75, 0.55, "#6B4632", 0, 0, 0); for (let j = 0; j < 3; j++) { box(s, 1.56, 0.46, 0.06, "#2A1D14", 0, 0.1 + j * 0.55, 0.26); for (let i = 0; i < 15; i++) box(s, 0.06, 0.36 + rnd() * 0.07, 0.3, pick([...CANDY, "#F6F1E6", "#C8434A"]), -0.7 + i * 0.1, 0.11 + j * 0.55, 0.18); }
      return row(g, [-2.1, 0.1, 2.3], 1.5, on, { w: 1.9, n: 2 });
    } },
    synth: { fit: [7, 5.4], floor: "#3A2F55", make(g, w, d, on) {
      const glow = on ? 1.7 : 0.8, k = lean(g, 0, 0.55, -d / 2 + 0.75, -0.18); rbox(k, 5.2, 1.75, 0.35, "#2A2438", 0, 0, 0, 0.06); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const x = (i - 4) * 0.56, y = 0.12 + j * 0.54; box(k, 0.52, 0.5, 0.03, pick(["#D9DCDF", "#C3B8E0", "#F2D9B8"]), x, y, 0.18); for (const u of [-0.13, 0.13]) disc(k, 0.07, 0.07, "#23282E", x + u, y + 0.36, 0.21); disc(k, 0.045, 0.05, pick(CANDY), x + 0.13, y + 0.13, 0.21, { glow }); }
      for (let i = 0; i < 9; i++) { const a = -2.2 + rnd() * 4.2, b = a + 0.4 + rnd() * 1.1, y = 0.3 + rnd() * 1.1, e = 0.3 + rnd(); line(k, Array.from({ length: 9 }, (_, n) => { const u = n / 8; return [a + (b - a) * u, y + (e - y) * u - Math.sin(u * Math.PI) * 0.32]; }), 0.045, CANDY[i % 5], 0.3); }
      for (let j = 0; j < 3; j++) { const y = 0.6 + j * 0.27, z = -d / 2 + 2.05 - j * 0.3; box(g, 3, 0.12, 0.5, ["#C8434A", "#23282E", "#4F9BE8"][j], 0, y, z); keys(g, 24, 2.7, 0, y + 0.12, z + 0.08, 0.3); } for (const s of [-1, 1]) line(at(g, s * 1.3, -d / 2 + 1.8), [[-0.1, 0], [0.1, 1.2]], 0.07, "#59626B");
      return row(g, [-2.3, 0, 2.3], 1.35, on, { w: 1.9, n: 2 });
    } },
    jukebox: { fit: [6.8, 5.4], floor: "dark", make(g, w, d, on) {
      const glow = on ? 1.6 : 0.7, k = at(g, 0, -d / 2 + 0.85); rbox(k, 1.9, 1.5, 0.85, "#8E2F3C", 0, 0, 0, 0.08); disc(k, 0.95, 0.85, "#8E2F3C", 0, 1.5, 0); disc(k, 0.8, 0.88, "#F2B632", 0, 1.5, 0, { glow: glow * 0.7 }); disc(k, 0.64, 0.92, "#23182A", 0, 1.5, 0); disc(k, 0.36, 0.95, "#15181C", 0, 1.5, 0); disc(k, 0.12, 0.97, "#F0609A", 0, 1.5, 0, { glow });
      for (const s of [-1, 1]) CANDY.forEach((c, i) => box(k, 0.13, 0.26, 0.06, c, s * 0.8, 0.12 + i * 0.27, 0.43, { glow })); box(k, 1.2, 0.5, 0.05, "#F6F1E6", 0, 0.2, 0.43); for (let i = 0; i < 6; i++) box(k, 0.14, 0.4, 0.03, "#C9973F", -0.5 + i * 0.2, 0.25, 0.46); box(k, 1.25, 0.16, 0.2, "#D9DCDF", 0, 0.85, 0.45);
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) box(g, 0.74, 0.05, 0.74, CANDY[(i * 2 + j * 3) % 5], (i - 2.5) * 0.8, 0, -0.75 + j * 0.8 - 0.3, { glow: (i + j) % 2 ? glow * 0.75 : 0.35 });
      add(g, US, "#DCE4EC", w / 2 - 0.9, 2.3, -d / 2 + 0.9, 0.42, 0.42, 0.42, { glow: 0.9 }); box(g, 0.05, 2.3, 0.05, "#59626B", w / 2 - 0.9, 0, -d / 2 + 0.45); box(g, 0.05, 0.05, 0.5, "#59626B", w / 2 - 0.9, 2.75, -d / 2 + 0.68); speaker(g, -w / 2 + 0.75, -d / 2 + 0.75, 1.9, 0.2);
      return row(g, [-2.1, 2.1], 1.6, on, { w: 1.8, n: 2 });
    } },
    radio: { fit: [6.8, 5.4], floor: "walnut", make(g, w, d, on) {
      const glow = on ? 1.7 : 0.8, k = at(g, -1.9, -d / 2 + 1.1), H = 3.1, r = (y) => 0.6 * (1 - y / H) + 0.07; for (let i = 0; i < 5; i++) { const a = i * H / 5, b = a + H / 5, c = i % 2 ? "#F6F1E6" : "#D8433F"; for (const z of [-1, 1]) for (const s of [-1, 1]) { line(k, [[s * r(a), a], [s * r(b), b]], 0.075, c, z * r((a + b) / 2)); line(k, [[s * r(a), a], [-s * r(b), b]], 0.04, c, z * r((a + b) / 2)); } }
      ball(k, 0.14, "#FF5A5A", 0, H + 0.12, 0, 1, { glow }); for (const R of [0.45, 0.75, 1.05]) for (const s of [0, Math.PI]) line(k, arc(0, H + 0.1, R, s - 0.6, s + 0.6, 8), 0.06, "#F5C542", 0, { glow });
      const m = at(g, 1.5, -d / 2 + 1.3); cyl(m, 0.5, 0.12, "#23282E", 0, 0, 0); box(m, 0.1, 1.1, 0.1, "#8C97A3", 0, 0, 0); rbox(m, 0.95, 1.25, 0.6, "#C9D2DA", 0, 1.05, 0, 0.28); for (let i = 0; i < 5; i++) box(m, 0.97, 0.05, 0.62, "#59626B", 0, 1.25 + i * 0.17, 0); box(m, 0.99, 0.16, 0.64, "#C8434A", 0, 1.55, 0);
      box(g, 1.3, 0.42, 0.12, "#23282E", w / 2 - 0.9, 1.6, -d / 2 + 0.3); box(g, 1.14, 0.28, 0.03, "#FF4A4A", w / 2 - 0.9, 1.67, -d / 2 + 0.37, { glow });
      return row(g, [-1.9, 0.3, 2.4], 1.4, on, { w: 1.9, n: 2 });
    } },
    rocket: { fit: [6.8, 5.6], floor: "concrete", make(g, w, d, on) {
      const k = at(g, 0.3, -d / 2 + 1.5), glow = on ? 1.8 : 0.7; cyl(k, 1.35, 0.14, "#59626B", 0, 0, 0); for (let i = 0; i < 12; i += 2) { const a = i * TAU / 12; box(k, 0.5, 0.03, 0.2, "#F5C542", Math.cos(a) * 1.15, 0.14, Math.sin(a) * 1.15, { ry: -a + Math.PI / 2 }); }
      cone(k, 0.34, 0.2, 0.3, "#33424D", 0, 0.3, 0); cone(k, 0.3, 0.1, 0.22, "#FF9E4A", 0, 0.12, 0, { glow }); cone(k, 0.4, 0.52, 0.8, "#F6F1E6", 0, 0.55, 0); cyl(k, 0.52, 1, "#F6F1E6", 0, 1.35, 0); cyl(k, 0.53, 0.16, "#E0457B", 0, 1.45, 0); cone(k, 0.52, 0.28, 0.6, "#F6F1E6", 0, 2.35, 0); cone(k, 0.28, 0.02, 0.42, "#E0457B", 0, 2.95, 0);
      disc(k, 0.2, 0.1, "#33424D", 0, 1.95, 0.5); disc(k, 0.14, 0.12, "#8FD8F2", 0, 1.95, 0.51, { glow: 1 }); for (let i = 0; i < 4; i++) { const f = at(k, 0, 0, i * TAU / 4 + 0.4); slab({ b: f.b, m: f.m.clone().multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)) }, [[0.4, -1.25], [0.95, -0.55], [0.95, -0.2], [0.4, -0.6]], "#E0457B", -0.03, 0.06); }
      const t = at(g, -1.2, -d / 2 + 1.2); for (const x of [-0.25, 0.25]) for (const z of [-0.25, 0.25]) box(t, 0.09, 3, 0.09, "#C9503A", x, 0, z); for (let y = 0; y < 6; y++) { box(t, 0.6, 0.06, 0.6, "#C9503A", 0, 0.45 + y * 0.5, 0); } box(t, 1.1, 0.09, 0.25, "#F5C542", 0.6, 2.1, 0.1);
      return row(g, [-2.1, 0.1, 2.3], 1.55, on, { w: 1.9, n: 2 });
    } },
    rover: { fit: [7, 5.4], floor: "#5A3A34", make(g, w, d, on) {
      const k = at(g, 0, -d / 2 + 1.55); box(k, 5, 0.3, 2.5, "#6B4632", 0, 0, 0); box(k, 4.8, 0.08, 2.3, "#C8643C", 0, 0.28, 0); for (let i = 0; i < 12; i++) { const x = (rnd() - 0.5) * 4.4, z = (rnd() - 0.5) * 2; if (Math.abs(x) > 0.9 || z < -0.5) add(k, US, pick(["#A84E30", "#D97B4E", "#8E3F28"]), x, 0.36, z, 0.12 + rnd() * 0.3, 0.1 + rnd() * 0.2, 0.12 + rnd() * 0.22); } cone(k, 0.8, 0.25, 0.7, "#B4562F", -1.8, 0.3, -0.65);
      const c = at(k, 0.1, 0.25, -0.35, 1.25, 0.34); for (const x of [-0.5, 0, 0.5]) for (const s of [-1, 1]) { disc(c, 0.17, 0.16, "#23282E", x, 0.17, s * 0.42); disc(c, 0.08, 0.18, "#D9DCDF", x, 0.17, s * 0.42); } for (const s of [-1, 1]) line(c, [[-0.5, 0.2], [-0.2, 0.45], [0.5, 0.2]], 0.05, "#8C97A3", s * 0.32); rbox(c, 1, 0.22, 0.55, "#F6F1E6", 0, 0.42, 0, 0.05); box(c, 1.05, 0.04, 0.8, "#2F5FA8", -0.1, 0.66, 0); for (let i = 0; i < 4; i++) box(c, 0.02, 0.045, 0.8, "#A9C6F2", -0.46 + i * 0.24, 0.665, 0);
      box(c, 0.05, 0.6, 0.05, "#8C97A3", 0.42, 0.66, 0); box(c, 0.2, 0.16, 0.34, "#F6F1E6", 0.44, 1.24, 0); for (const s of [-1, 1]) add(c, UC, "#23282E", 0.55, 1.32, s * 0.09, 0.06, 0.06, 0.06, { rz: Math.PI / 2 }); line(c, [[0.5, 0.55], [0.85, 0.75], [1.05, 0.4]], 0.05, "#D9DCDF", 0.2);
      const f = at(k, 1.9, -0.5, 0, 1, 0.3); box(f, 0.05, 1.3, 0.05, "#D9DCDF", 0, 0, 0); box(f, 0.65, 0.4, 0.03, "#5FD3B0", 0.34, 0.88, 0);
      return row(g, [-2.2, 0, 2.2], 1.5, on, { w: 1.9, n: 2 });
    } },
    scope: { fit: [6.8, 5.6], floor: "#26304F", make(g, w, d, on) {
      const s = at(g, 0, -d / 2 + 0.35, 0, 1, 0.45), glow = on ? 1.6 : 0.9; rbox(s, 5.4, 1.95, 0.1, "#141B3A", 0, 0, 0, 0.05); stars(s, 5.4, 1.95, 46, 0.06); for (const p of [[[-2.1, 0.5], [-1.7, 1.1], [-1.2, 1.2], [-0.9, 0.8], [-1.3, 0.5]], [[1, 0.4], [1.3, 0.9], [1.8, 1], [2.1, 1.5]], [[-0.3, 1.6], [0.2, 1.4], [0.6, 1.65]]]) { line(s, p, 0.025, "#8FB4F2", 0.07, { glow }); for (const [x, y] of p) disc(s, 0.06, 0.04, "#FFE8A8", x, y, 0.08, { glow }); }
      const k = at(g, 0.1, -0.55, 0.5); for (let i = 0; i < 3; i++) { const a = i * TAU / 3, e = at(k, 0, 0, a); line(e, [[0.75, 0], [0, 1.15]], 0.1, "#A9683C"); } cyl(k, 0.17, 0.25, "#33424D", 0, 1.05, 0);
      const t = { b: k.b, m: k.m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 1.42, 0)).multiply(new THREE.Matrix4().makeRotationZ(0.62)) }, tube = (r, L, c, x, o) => add(t, UC, c, x + L / 2, 0, 0, r, L, r, { rz: Math.PI / 2, ...o }); tube(0.3, 1.5, "#F6F1E6", -0.4); tube(0.36, 0.22, "#E0457B", 1.05); tube(0.3, 0.02, "#8FD8F2", 1.27, { glow: 0.9 }); tube(0.2, 0.5, "#33424D", -0.9); tube(0.1, 0.3, "#C9973F", -1.2); tube(0.32, 0.08, "#C9973F", 0.1);
      return row(g, [-2.15, 2.15], 1.55, on, { w: 1.85, n: 2 });
    } },
    orrery: { fit: [6.8, 5.6], floor: "#1F2747", make(g, w, d, on) {
      const k = at(g, 0, -0.95), glow = on ? 1.9 : 1; cyl(k, 0.55, 0.14, "#8A5A34", 0, 0, 0); cyl(k, 0.1, 0.75, "#C9973F", 0, 0.1, 0); ball(k, 0.42, "#FFC24D", 0, 1.1, 0, 1, { glow });
      [["#B8AFA2", 0.09, 0.7, 0.4], ["#E8C07A", 0.13, 0.95, 2.4], ["#4F9BE8", 0.14, 1.22, 4.4], ["#D9572E", 0.11, 1.48, 1.2], ["#E0A878", 0.3, 1.85, 3.4], ["#EBD29A", 0.25, 2.2, 5.5], ["#8FD8E0", 0.18, 2.5, 0.1], ["#4F6FD8", 0.18, 2.75, 2.75]].forEach(([c, r, R, a], i) => {
        const x = Math.cos(a) * R, z = Math.sin(a) * R * 0.62, y = 0.62 + (i % 3) * 0.16; trail(k, circle(R, 40).map(([u, v]) => [u, v * 0.62]), 0.03, "#C9973F", 0.03, { h: 0.03 }); box(k, 0.03, y, 0.03, "#C9973F", x, 0, z); ball(k, r, c, x, y + r, z); if (i === 5) add(k, UC, "#D9B878", x, y + r, z, r * 1.85, 0.03, r * 1.85, { rz: 0.35 });
      });
      return row(g, [-2.15, 2.15], 1.65, on, { w: 1.8, n: 2 });
    } },
    ufo: { fit: [6.8, 5.6], floor: "lawn", make(g, w, d, on) {
      const k = at(g, 0, -d / 2 + 1.75), glow = on ? 1.8 : 0.9; add(k, SPHERE, "#AEB9CC", 0, 2.55, 0, 1.5, 0.3, 1.5); add(k, US, "#7F8DA6", 0, 2.42, 0, 1, 0.26, 1); add(k, US, "#8FE8C8", 0, 2.72, 0, 0.68, 0.58, 0.68, { glass: true }); ball(k, 0.2, "#6FCF7A", 0, 2.88, 0, 1.2); for (const s of [-1, 1]) ball(k, 0.06, "#15181C", s * 0.08, 2.95, 0.17);
      for (let i = 0; i < 10; i++) { const a = i * TAU / 10; ball(k, 0.12, CANDY[i % 5], Math.cos(a) * 1.18, 2.74, Math.sin(a) * 1.18, 1, { glow }); } cone(k, 1.15, 0.5, 2.3, "#C8FFB0", 0, 0.02, 0, { glass: true }); cyl(k, 1.18, 0.02, "#D8FFB8", 0, 0.01, 0, { glow: on ? 1.1 : 0.6 });
      const c = { b: k.b, m: at(k, 0, 0, 0.5, 0.9, 1).m.clone().multiply(new THREE.Matrix4().makeRotationZ(0.3)) }; rbox(c, 0.85, 0.45, 0.42, "#F6F1E6", 0, 0, 0, 0.12); rbox(c, 0.3, 0.3, 0.3, "#F6F1E6", 0.55, 0.22, 0, 0.08); box(c, 0.1, 0.16, 0.24, "#F2A9B8", 0.72, 0.24, 0); for (const [x, y, z, s] of [[-0.2, 0.3, 0.2, 0.24], [0.15, 0.12, 0.2, 0.18], [0, 0.42, -0.05, 0.28]]) box(c, s, s * 0.7, 0.06, "#23282E", x, y, z); for (const x of [-0.3, 0.3]) for (const z of [-0.13, 0.13]) box(c, 0.1, 0.3, 0.1, "#F6F1E6", x, -0.25, z); for (const z of [-0.12, 0.12]) box(c, 0.05, 0.12, 0.05, "#C9A97C", 0.52, 0.5, z);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) box(g, 0.08, 0.5, 0.08, "#8A5A34", s * (2 + i * 0.55), 0, -d / 2 + 0.7); for (const s of [-1, 1]) for (const y of [0.18, 0.36]) box(g, 1.25, 0.06, 0.05, "#A9683C", s * 2.55, y, -d / 2 + 0.7);
      return row(g, [-2.15, 2.15], 1.6, on, { w: 1.85, n: 2 });
    } },
    moonbase: { fit: [7, 5.6], floor: "#8E9299", make(g, w, d, on) {
      const z = -d / 2 + 1.5, glow = on ? 1.5 : 0.8, dome = (x, r) => { add(g, US, "#F1EEE7", x, 0, z, r, r * 0.95, r); cyl(g, r * 1.05, 0.12, "#59626B", x, 0, z); for (let i = 0; i < 5; i++) { const a = 0.35 + i * 0.61; ball(g, 0.13, "#FFD98A", x + Math.cos(a) * r * 0.86, r * 0.5, z + Math.sin(a) * r * 0.86, 1, { glow }); } cyl(g, 0.16, 0.1, "#E0457B", x, r * 0.92, z); };
      dome(-1.7, 1.15); dome(0.55, 0.85); add(g, UC, "#D9DCDF", -0.45, 0.35, z, 0.34, 1.3, 0.34, { rz: Math.PI / 2 }); for (const [x, v, r] of [[-3, 0.4, 0.3], [0.6, 0.35, 0.4], [2.9, 0.6, 0.35], [-1.2, 0.5, 0.22]]) { trail(g, arc(x, v, r, 0, TAU, 14), 0.09, "#767A82", 0.03, { h: 0.06 }); cyl(g, r * 0.85, 0.012, "#6E727A", x, 0, v); }
      const k = at(g, 2.5, z + 0.05); for (let i = 0; i < 4; i++) { const e = at(k, 0, 0, i * TAU / 4 + 0.78); line(e, [[0.25, 0.65], [0.8, 0.04]], 0.07, "#C9973F"); cyl(e, 0.15, 0.04, "#C9973F", 0.8, 0, 0); } cyl(k, 0.55, 0.42, "#E0A63A", 0, 0.5, 0); rbox(k, 0.75, 0.6, 0.7, "#D9DCDF", 0, 0.92, 0, 0.12); disc(k, 0.14, 0.08, "#23282E", 0, 1.25, 0.34); add(k, US, "#F6F1E6", 0.25, 1.68, 0, 0.24, 0.1, 0.24, { rz: -0.5 });
      return row(g, [-2.2, 0, 2.2], 1.6, on, { w: 1.9, n: 2 });
    } },
    aquarium: { fit: [6.6, 5.4], floor: "#2F6F7E", make(g, w, d, on) {
      const k = at(g, 0, -d / 2 + 1), W = 4.7; rbox(k, W + 0.2, 0.6, 1.4, "#6B4632", 0, 0, 0, 0.05); box(k, W, 0.14, 1.25, "#E8CF9A", 0, 0.6, 0); box(k, W, 1.5, 0.04, "#2A8FC0", 0, 0.6, -0.62, { glow: on ? 0.8 : 0.5 }); box(k, W, 1.5, 1.25, "#7FD0EC", 0, 0.6, 0, { glass: true }); box(k, W + 0.12, 0.1, 1.4, "#33424D", 0, 2.1, 0);
      for (let i = 0; i < 6; i++) { const x = -2 + i * 0.78, h = 0.5 + rnd() * 0.7; line(k, Array.from({ length: 6 }, (_, n) => [x + Math.sin(n * 1.3 + i) * 0.07, 0.72 + h * n / 5]), 0.09, pick(["#4E9A5B", "#7CC26A", "#C85A8A"]), -0.3 + (i % 2) * 0.3); }
      [[-1.6, 1.5, 0.25, "#F58A3C", 1], [-0.6, 1.15, 0.3, "#F5C542", -1], [0.4, 1.65, 0.1, "#F0609A", 1], [1.3, 1.25, 0.3, "#6BA6FF", -1], [1.85, 1.7, 0.2, "#F58A3C", -1], [-1.1, 1.85, 0, "#B47BE8", -1]].forEach(([x, y, z, c, s]) => { add(k, US, c, x, y, z, 0.24, 0.15, 0.09); add(k, UB, c, x - s * 0.27, y, z, 0.13, 0.2, 0.04, { rz: 0.78 }); box(k, 0.05, 0.24, 0.1, "#FFFFFF", x + s * 0.05, y - 0.12, z); ball(k, 0.025, "#15181C", x + s * 0.15, y + 0.03, z + 0.08); });
      for (let i = 0; i < 9; i++) ball(k, 0.03 + rnd() * 0.04, "#E8FBFF", 2.05 + (rnd() - 0.5) * 0.2, 0.9 + i * 0.13, 0.2, 1, { glow: 0.9 }); rbox(k, 0.5, 0.45, 0.4, "#B9A5D8", 0.75, 0.7, -0.1, 0.1); disc(k, 0.12, 0.42, "#4A3A66", 0.75, 0.88, -0.09);
      return row(g, [-2, 0.1, 2.2], 1.4, on, { w: 1.85, n: 2 });
    } },
    greenhouse: { fit: [6.6, 5.4], floor: "lawn", make(g, w, d, on) {
      const k = at(g, -0.3, -d / 2 + 1.35), W = 4.6, D = 2.1, F = "#F6F1E6"; for (const x of [-1, -0.33, 0.33, 1]) { for (const z of [-1, 1]) box(k, 0.08, 1.7, 0.08, F, x * W / 2, 0, z * D / 2); for (const s of [-1, 1]) line(at(k, x * W / 2, 0, Math.PI / 2), [[s * D / 2, 1.7], [0, 2.45]], 0.08, F); }
      for (const z of [-1, 1]) box(k, W + 0.08, 0.08, 0.08, F, 0, 1.66, z * D / 2); box(k, W + 0.08, 0.1, 0.1, F, 0, 2.4, 0); box(k, W, 1.66, 0.03, "#BFE8F2", 0, 0, -D / 2, { glass: true }); for (const x of [-1, 1]) box(k, 0.03, 1.66, D, "#BFE8F2", x * W / 2, 0, 0, { glass: true });
      for (let j = 0; j < 2; j++) { const z = -0.5 + j * 0.95; box(k, W - 0.5, 0.34, 0.5, "#A9683C", 0, 0, z); box(k, W - 0.6, 0.04, 0.4, "#4A3226", 0, 0.33, z); for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.68, h = 0.85 + rnd() * 0.4; box(k, 0.04, h + 0.15, 0.04, "#C9A97C", x, 0.35, z); for (let n = 0; n < 4; n++) add(k, US, n % 2 ? "#4E9A5B" : "#6BB35F", x + (rnd() - 0.5) * 0.16, 0.5 + n * h / 4, z, 0.21 - n * 0.02, 0.17, 0.19); for (let n = 0; n < 4; n++) ball(k, 0.07, n === 3 ? "#F2B632" : "#E0402F", x + (rnd() - 0.5) * 0.36, 0.5 + n * h / 4.4, z + 0.18); } }
      const c = at(g, w / 2 - 0.8, -d / 2 + 1.6, -0.5); cyl(c, 0.3, 0.5, "#4F9BE8", 0, 0, 0); line(c, [[0.25, 0.12], [0.75, 0.62]], 0.09, "#4F9BE8"); cone(c, 0.06, 0.15, 0.1, "#3A7BC0", 0.78, 0.6, 0); line(c, arc(-0.28, 0.32, 0.22, 1.2, 5, 10), 0.06, "#3A7BC0", 0);
      return row(g, [-2, 0.1, 2.2], 1.4, on, { w: 1.85, n: 2 });
    } },
    pizza: { fit: [6.6, 5.4], floor: "checker", make(g, w, d, on) {
      const k = at(g, -0.9, -d / 2 + 1.25), glow = on ? 2 : 0.9; rbox(k, 2.7, 0.85, 1.9, "#C9B79C", 0, 0, 0, 0.05); for (let i = 0; i < 6; i++) box(k, 0.36, 0.2, 0.03, "#A9683C", -1.05 + i * 0.42, 0.2 + (i % 2) * 0.3, 0.955); add(k, US, "#B5533A", 0, 0.85, -0.05, 1.2, 1.05, 0.92); cyl(k, 0.24, 1.1, "#8E3C28", 0.35, 1.6, -0.4); cyl(k, 0.31, 0.12, "#59626B", 0.35, 2.7, -0.4);
      disc(k, 0.55, 0.3, "#E9DCC3", 0, 1.02, 0.72); box(k, 1.1, 0.2, 0.31, "#E9DCC3", 0, 0.85, 0.72); disc(k, 0.42, 0.33, "#1D1512", 0, 1.02, 0.73); box(k, 0.84, 0.17, 0.33, "#1D1512", 0, 0.86, 0.73); [[-0.2, 0.3], [0, 0.45], [0.2, 0.27]].forEach(([x, h], i) => cone(k, 0.13, 0.01, h, ["#FF7A2E", "#FFC24D", "#FF9E4A"][i], x, 0.88, 0.88, { glow }));
      const pie = (q, x, y, z, r) => { cyl(q, r, 0.05, "#D99A4E", x, y, z); cyl(q, r * 0.86, 0.055, "#F2C75C", x, y, z); for (let i = 0; i < 7; i++) { const a = i * 2.4, e = r * 0.62 * Math.sqrt((i + 0.5) / 7); cyl(q, r * 0.13, 0.065, i % 3 ? "#C8434A" : "#4E9A5B", x + Math.cos(a) * e, y, z + Math.sin(a) * e); } };
      const t = at(g, 1.9, -d / 2 + 1.15); box(t, 1.9, 0.09, 1.3, "#D9B98A", 0, 0.8, 0); for (const x of [-0.8, 0.8]) for (const z of [-0.5, 0.5]) box(t, 0.09, 0.8, 0.09, "#8A5A34", x, 0, z); pie(t, -0.42, 0.89, 0.12, 0.42); pie(t, 0.5, 0.89, -0.15, 0.36); trail(g, [[0.6, -d / 2 + 2.5], [-0.3, -d / 2 + 2.1]], 0.08, "#A9683C", 0.95, { h: 0.06 });
      box(g, 0.35, 0.55, 0.35, "#8A5A34", -w / 2 + 0.55, 0, -d / 2 + 0.7); for (let i = 0; i < 5; i++) add(g, UC, "#A9683C", -w / 2 + 0.6, 0.14 + (i % 3) * 0.2, -d / 2 + 1.25 + i * 0.09, 0.1, 0.7, 0.1, { rx: Math.PI / 2 });
      return row(g, [-2, 0.1, 2.2], 1.4, on, { w: 1.85, n: 2 });
    } },
  };
}
export function hallWall({ at, add, box, tint, rnd, part, turned, facing, round, mod, walked }, g, p, doors, c, name) {
  const tot = round(p), up = tint(c, 0.62, 0.6), cuts = doors.map((q) => [mod(q.s - q.gap / 2, tot), q.gap]).sort((a, b) => a[0] - b[0]), space = name === "Space", STEP = space ? 1.5 : 0.96, US = SPHERE;
  let planet = 0;
  cuts.forEach(([from, gap], i) => {
    const s0 = from + gap, L = (cuts[i + 1]?.[0] ?? cuts[0][0] + tot) - s0, n = Math.max(1, Math.round((L - 0.5) / STEP)), step = (L - 0.5) / n, ph = rnd() * 6; if (L < 0.6) return;
    for (let j = 0; j < n; j++) {
      const s = s0 + 0.25 + (j + 0.5) * step, a = part(p, tot, s - step / 2, s + step / 2), k = turned(g, a);
      if (space) {
        box(k, a.L + 0.03, 1.7, 0.6, j % 2 ? "#1D2654" : "#232D63", 0, 0, 0); box(k, a.L + 0.03, 0.09, 0.66, "#8F7BE8", 0, 1.7, 0, { glow: 0.9 });
        for (const e of [-1, 1]) for (let m = 0; m < 3; m++) { const q = 0.06 + rnd() * rnd() * 0.12, x = (rnd() - 0.5) * a.L * 0.8, y = 0.25 + rnd() * 1.25; box(k, q, q, 0.03, ["#FFFFFF", "#FFE8A8", "#A9C6F2"][m], x, y, e * 0.31, { glow: 1.5 }); if (q > 0.11) { box(k, q * 2.6, 0.025, 0.02, "#FFFFFF", x, y + q / 2 - 0.012, e * 0.31, { glow: 1.3 }); box(k, 0.025, q * 2.6, 0.02, "#FFFFFF", x, y - q * 0.8, e * 0.31, { glow: 1.3 }); } }
        if (j % 4 !== 2) continue;
        box(k, 0.09, 1.1, 0.09, "#AEB9CC", 0, 1.75, 0); const y = 3.3, what = planet++ % 6;
        if (what === 5) { add(k, ROD, "#F6F1E6", 0, y, 0, 0.32, 1.1, 0.32); add(k, TIP, "#E0457B", 0, y + 0.85, 0, 0.32, 0.6, 0.32); for (const e of [-1, 1]) box(k, 0.2, 0.55, 0.07, "#E0457B", e * 0.38, y - 0.62, 0); add(k, US, "#FF9E4A", 0, y - 0.62, 0, 0.2, 0.3, 0.2, { glow: 1.6 }); continue; }
        const [col, r] = [["#EBC27A", 0.62], ["#4F9BE8", 0.6], ["#D9572E", 0.5], ["#D9DCE2", 0.42], ["#8FD8E0", 0.56]][what]; add(k, US, col, 0, y, 0, r, r, r);
        if (what === 0) add(k, ROD, "#F2DFB0", 0, y, 0, r * 1.75, 0.05, r * 1.75, { rz: 0.35 }); if (what === 1) for (const [x, v, z] of [[0.25, 0.2, 0.42], [-0.3, -0.15, 0.4], [0.1, 0.25, -0.45], [-0.25, -0.1, -0.44]]) add(k, US, "#5FC48F", x, y + v, z, 0.24, 0.18, 0.12); if (what === 4) add(k, ROD, "#C3B8F0", 0, y, 0, r * 1.5, 0.04, r * 1.5, { rz: 1.2 });
      } else {
        box(k, a.L + 0.03, 0.16, 0.86, "#1B1F2A", 0, 0, 0); box(k, a.L - 0.05, 0.95, 0.7, "#FBF7EE", 0, 0.16, 0); if (![2, 6].includes(j % 7) && j < n - 1) box(turned(g, part(p, tot, s + step / 2 - 0.2, s + step / 2 + 0.2)), 0.5, 0.62, 0.8, "#1B1F2A", 0, 0.5, 0);
        const v = Math.round(3.2 + 2 * Math.sin(j / 2.3 + ph) + 1.2 * Math.sin(j / 0.9 + ph * 2) + rnd()), N = Math.min(7, Math.max(1, v));
        for (let m = 0; m < N; m++) box(k, a.L - 0.2, 0.31, 0.4, ["#3FC7B0", "#45CDA0", "#8AD37A", "#F2C84B", "#F5A03C", "#F0709A", "#E8508F"][m], 0, 1.22 + m * 0.39, 0, { glow: 0.85 });
      }
    }
  });
  for (const q of doors) { const k = at(g, q.x, q.z, facing(p, q)); box(k, q.gap - 0.9, 0.03, 0.34, up, 0, 0.03, 0); for (const e of [-1, 1]) { const x = e * (q.gap / 2 + 0.25); box(k, 0.16, 4.15, 0.16, "#25324A", x, 0, 0); box(k, 1, 2.9, 0.9, up, x, 0.45, 0); box(k, 1.12, 0.45, 1.02, "#25324A", x, 0, 0); } }
}
const SPHERE = new THREE.SphereGeometry(1, 18, 12), ROD = new THREE.CylinderGeometry(1, 1, 1, 16), TIP = new THREE.CylinderGeometry(0, 1, 1, 12), HEX = new THREE.CylinderGeometry(1, 1, 1, 6), WOOD = new THREE.CylinderGeometry(0.32, 1, 1, 6);
const LEAD = ["#E8503F", "#F58A3C", "#F5C542", "#6BBF59", "#3FB8AF", "#4F8FE8", "#8E6BD8", "#EE6C9F"];
export function pencils({ add, box, units, rnd }, g, on, runs, gates) {
  const pencil = (k, r, h, c) => { add(k, HEX, "#F2A9B8", 0, 0.2, 0, r * 0.96, 0.4, r * 0.96); add(k, HEX, "#C9D2DA", 0, 0.52, 0, r * 1.03, 0.26, r * 1.03); add(k, HEX, c, 0, 0.65 + h / 2, 0, r, h, r); add(k, WOOD, "#EBCB9B", 0, 0.65 + h + r * 0.8, 0, r, r * 1.6, r); add(k, TIP, c, 0, 0.65 + h + r * 1.9, 0, r * 0.32, r * 0.62, r * 0.32); };
  let j = 0; for (const { s, w } of units(runs, 1.14)) { const k = on(s, w); pencil(k, w / 2 - 0.01, 1.7 + 0.35 * Math.sin(j * 0.9) + rnd() * 0.35, LEAD[j++ % 8]); }
  gates.forEach((q, i) => { for (const e of [-1, 1]) pencil(q.post(e, 0.8), 0.82, 4.6, LEAD[(i * 3 + (e > 0 ? 1 : 0)) % 8]); });
}
export function note({ add, box }, g, x, y, z, i, s = 1, pole = true) {
  const c = ["#F0609A", "#F5C542", "#4FD0C0"][i % 3], R = 1.15 * s, H = 5 * s, o = { glow: 0.9 }; if (pole) box(g, 0.34, y, 0.34, "#26364F", x, 0, z);
  const head = (u) => add(g, SPHERE, c, x + u, y, z, R, R * 0.78, R * 0.7, { rz: 0.35, ...o }), stem = (u) => box(g, 0.34 * s, H, 0.34 * s, c, x + u + R * 0.86, y, z, o);
  if (i % 3 === 1) { head(-1.5 * s); head(1.5 * s); stem(-1.5 * s); stem(1.5 * s); box(g, 3.34 * s, 0.85 * s, 0.4 * s, c, x + R * 0.86, y + H - 0.5 * s, z, o); } else { head(0); stem(0); add(g, SPHERE, c, x + R * 0.86 + 0.75 * s, y + H - 0.9 * s, z, 0.95 * s, 0.42 * s, 0.25 * s, { rz: -0.75, ...o }); }
}
