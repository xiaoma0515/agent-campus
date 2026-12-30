
import * as THREE from "./three-188c.min.js";
import { MORE } from "./map3d.js";
import { alive, four, HILL, joint, pose4, show, two } from "./zoo.js";
MORE.puff = new THREE.SphereGeometry(1, 22, 16); MORE.catEar = (() => { const g = new THREE.SphereGeometry(1, 18, 12), p = g.attributes.position, R = [1, 0.93, 0.8, 0.63, 0.43, 0.2, 0]; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = (p.getY(i) + 1) / 2, L = Math.hypot(x, z), u = y * 6, n = Math.min(5, Math.floor(u)), k = L < 1e-6 ? 0 : (R[n] + (R[n + 1] - R[n]) * (u - n)) / L; p.setXYZ(i, x * k, y, z * k); } g.computeVertexNormals(); return g; })();
MORE.catLeg = (() => { const g = new THREE.SphereGeometry(1, 16, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), L = Math.hypot(p.getX(i), p.getZ(i)), k = L < 1e-6 ? 0 : Math.min(1, Math.pow(1 - Math.abs(y) ** 5, 0.5)) / L * 0.5; p.setXYZ(i, p.getX(i) * k, y * 0.5, p.getZ(i) * k); } g.computeVertexNormals(); return g; })();
const s = Math.sin, c = Math.cos, soft = (k) => k * k * (3 - 2 * k), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const plume = (r, to, n, len, w, col, x, y, z) => { const l = []; let at = to; for (let i = 0; i < n; i++) { const j = joint(at, ...(i ? [0, 0, -len] : [x, y, z])), k = w(i / (n - 1)); r.put(j, "puff", col(i), 0, 0, -len / 2, k, k, len * 0.85); l.push(j); at = j; } return l; };
function moves(r, o) {
  const { trunk, legs, neck, head } = r, [bw, bh, bl] = r.o.body, [lw, leg] = r.o.leg, [ny, nz] = r.o.neck, root = r.tail[0].position.clone();
  for (const q of r.parts) if (legs.includes(q.to) && q.mesh === "box") q.mesh = "catLeg";
  r.pose = (w, t, d, v, look) => {
    const base = { wash: "sit", loaf: "lie", purr: "lie", curl: "sleep", pounce: "look", belly: "look", rub: "look", play: "sit" }[w] || w; pose4(r, base, t, d, v, look); neck.position.set(0, ny, nz); r.knot?.position.set(0, base === "sit" ? 0.0 : -0.035, base === "sit" ? 0.217 : 0.145); r.tail[0].position.copy(root);
    if (w === "go") r.tail.forEach((j, i) => { j.rotation.set(i ? -0.16 : o.up, 0.12 * s(t * 3 - i * 0.6), 0); });
    if (base === "sit") { trunk.position.y += o.seat; r.tail[0].position.set(0, bh * 0.42 - o.seat * 0.8, root.z * 0.86); for (const i of [2, 3]) { legs[i].position.set((i % 2 ? 1 : -1) * bw * 0.4, lw * 0.5, -bl * 0.02); legs[i].rotation.set(-1.5, (i % 2 ? 1 : -1) * 0.3, 0); } }
    if (base === "sit") r.tail.forEach((j, i) => { j.rotation.set(i ? 0 : r.o.sit - 0.04, i ? 0.34 : 0.5 + (i > 3 ? 0.2 * s(t * 1.6) : 0), 0); });
    if (w === "sit") { neck.rotation.x -= o.chin; head.rotation.x -= o.chin * 0.6; }
    if (w === "wash") { const u = s(t * 5.2); legs[1].position.y += o.paw[0]; legs[1].position.z += o.paw[1]; legs[1].rotation.set(-1.95 + 0.14 * u, -0.5, 0); neck.rotation.x += 0.28; head.rotation.set(0.28 + 0.13 * u, 0.38, 0.12); show(r.eye, true); r.lick.off = u < 0; } else r.lick.off = true;
    if (w === "loaf") { legs.forEach((j) => { j.position.y -= 0.02; }); r.tail.forEach((j, i) => { j.rotation.set(i ? 0 : -0.1, i ? 0.42 : 0.5, 0); }); show(r.eye, r.slow = HILL(t, 5, 1.4) > 0.3); }
    if (w === "purr") { legs.forEach((j) => { j.position.y -= 0.02; }); head.rotation.set(-0.16 + 0.05 * s(t * 2.2), 0.25 * s(t * 1.1), 0.24 * s(t * 1.1 + 0.6)); trunk.position.y += 0.004 * s(t * 60); r.tail.forEach((j, i) => { j.rotation.set(i ? 0 : -0.1, i ? 0.42 : 0.5 + 0.2 * s(t * 1.8), 0); }); show(r.eye, true); }
    if (w === "curl") { trunk.rotation.set(0, 0, -0.18); neck.rotation.set(0.35, 1.25, 0); head.rotation.set(0.3 + 0.03 * s(t * 1.4), 0.35, 0.35); legs.forEach((j, i) => { j.position.set((i % 2 ? 1 : 0.4) * bw * 0.32, lw * 0.5, (i < 2 ? 0.16 : -0.2) * bl); j.rotation.set(-1.5, i < 2 ? 0.7 : 0.9, 0); }); r.tail.forEach((j, i) => { j.rotation.set(i ? 0 : -0.12, i ? 0.52 : 0.75, 0); }); }
    if (w === "pounce") {
      const u = t % 3.2, low = u < 1.9 ? soft(clamp(u / 0.5, 0, 1)) : 1 - soft(clamp((u - 1.9) / 0.16, 0, 1)), j = u > 1.95 && u < 2.55 ? s((u - 1.95) / 0.6 * Math.PI) : 0, wig = u > 0.8 && u < 1.9 ? s(t * 17) : 0;
      trunk.position.y -= leg * 0.55 * low; trunk.rotation.set(0.2 * low - 0.35 * j * c((u - 1.95) / 0.6 * Math.PI), 0.12 * wig, 0.05 * wig); trunk.position.y += 0.42 * j; trunk.position.z += 0.25 * j;
      legs.forEach((q, i) => { q.position.y += 0.42 * j - leg * 0.3 * low; q.position.z += 0.25 * j; q.rotation.x = i < 2 ? -0.5 * low - 1.2 * j : 0.55 * low * (0.8 + 0.4 * wig) + 0.9 * j; }); neck.rotation.x = -0.25 * low; head.rotation.set(0.1, 0, 0);
      r.tail.forEach((q, i) => { q.rotation.set(i ? -0.12 : 0.5 + 0.5 * low, (0.25 + 0.2 * low) * s(t * 8 - i * 0.7), 0); });
    }
    if (w === "belly") {
      const roll = -2.75 - 0.22 * s(t * 1.7); trunk.rotation.set(0, 0, roll); trunk.position.y = bh * 0.5; neck.position.y = -0.14; head.rotation.set(0.3, -0.35 + 0.2 * s(t * 1.3), -0.25); neck.rotation.set(0.1, 0, 0);
      legs.forEach((q, i) => { const side = i % 2 ? 1 : -1; q.position.set(-side * bw * 0.2, bh * 0.82, q.position.z); q.rotation.set(Math.PI + (i < 2 ? -0.35 : 0.45) + 0.4 * s(t * 5 + i * 1.7), 0, side * 0.3); });
      r.tail.forEach((q, i) => { q.rotation.set(i ? 0 : 0.1, 0.4 * s(t * 2.4 - i * 0.5), 0); });
    }
    if (w === "rub") { const u = s(t * 1.8); trunk.rotation.set(0, 0.1 * u, 0.12); head.rotation.set(-0.25, 0.35 * u, 0.42); neck.rotation.z = 0.15; show(r.eye, true); r.tail.forEach((q, i) => { q.rotation.set(i ? -0.1 : 1.45, 0.12 * s(t * 3 - i * 0.6), 0); }); }
  };
}
export const CATS = {
  lino() {
    const G = "#DDAE6C", D = "#A98350", B = "#7A5C3C", L = "#EFCF9C", W = "#FBF5EA", P = "#F1BDB5", r = four({ body: [0.6, 0.54, 0.98], leg: [0.17, 0.2], coat: G, round: 1, neck: [0.17, 0.36, 0.05, 0.05], eat: [0.75, 0.16], sit: 0.82, raise: 0.02, nod: 0.4, run: 5, drop: 0.15, wag: 1.2 }), { head, neck, put, trunk, legs } = r;
    put(trunk, "puff", D, 0, 0.045, -0.07, 0.25, 0.242, 0.445); put(trunk, "puff", G, 0, 0.02, 0.24, 0.27, 0.25, 0.25); put(trunk, "puff", W, 0, -0.03, 0.34, 0.2, 0.22, 0.2);
    for (const k of [-1, 1]) { put(trunk, "puff", G, k * 0.17, -0.07, -0.24, 0.155, 0.2, 0.22); for (const [z, h] of [[-0.33, 0.1], [-0.14, 0.13], [0.04, 0.11]]) put(trunk, "puff", D, k * 0.25, 0.08, z, 0.05, h, 0.028, 0, 0, k * 0.25, 1); }
    legs.forEach((j, i) => { put(j, "puff", i < 2 ? L : G, 0, -0.178, 0.035, 0.108, 0.07, 0.132); });
    put(neck, "puff", G, 0, 0.02, 0, 0.23, 0.2, 0.2); put(neck, "puff", W, 0, -0.06, 0.1, 0.17, 0.15, 0.14);
    put(head, "puff", G, 0, 0.09, 0.02, 0.315, 0.265, 0.26); put(head, "puff", "#C79A5E", 0, 0.13, -0.03, 0.252, 0.232, 0.24); for (const k of [-1, 1]) { put(head, "puff", G, k * 0.16, 0, 0.08, 0.175, 0.165, 0.18); put(head, "puff", W, k * 0.062, -0.045, 0.262, 0.086, 0.066, 0.062); put(head, "puff", L, k * 0.115, 0.115, 0.195, 0.1, 0.092, 0.07); }
    put(head, "puff", W, 0, -0.105, 0.185, 0.155, 0.075, 0.12); put(head, "puff", "#CB9A5C", 0, 0.07, 0.25, 0.046, 0.085, 0.05); put(head, "puff", "#E7837E", 0, 0.012, 0.318, 0.036, 0.025, 0.02);
    put(head, "arc", "#6B4A35", 0, -0.078, 0.312, 0.042, 0.028, 0.03, 0, 0, 0, 1);
    for (const [x, a] of [[-0.075, 0.18], [0, 0], [0.075, -0.18]]) put(head, "puff", B, x, 0.268, 0.158, 0.013, 0.07, 0.045, -0.7, 0, a, 1);
    for (const k of [-1, 1]) for (const [y, a] of [[0.0, 0.12], [-0.03, -0.05], [-0.06, -0.22]]) put(head, "cube", "#FFFFFF", k * 0.27, y - 0.02, 0.24, 0.3, 0.006, 0.006, 0, k * 0.45, k * a, 1);
    const open = two((k) => [put(head, "puff", "#4A3A28", k * 0.132, 0.095, 0.236, 0.073, 0.072, 0.045, 0, k * 0.3), put(head, "puff", "#A9B85E", k * 0.134, 0.095, 0.246, 0.062, 0.062, 0.043, 0, k * 0.3), put(head, "puff", "#14161A", k * 0.133, 0.095, 0.258, 0.046, 0.05, 0.036, 0, k * 0.3), put(head, "puff", "#FFFFFF", k * 0.133 + 0.017, 0.118, 0.289, 0.013, 0.014, 0.01, 0, 0, 0, 1)]).flat();
    r.eye = { open, shut: two((k) => put(head, "arc", "#4A3A28", k * 0.134, 0.115, 0.272, 0.055, 0.04, 0.045, 0, k * 0.3, Math.PI)) };
    r.ears = two((k) => { const j = joint(head, k * 0.185, 0.235, 0); j.rotation.set(0.05, k * 0.3, -k * 0.5); put(j, "catEar", G, 0, -0.03, 0, 0.115, 0.2, 0.05); put(j, "catEar", P, 0, -0.02, 0.026, 0.084, 0.16, 0.034); put(j, "puff", B, 0, 0.168, 0, 0.009, 0.014, 0.008, 0, 0, 0, 1); return j; });
    r.lick = put(head, "puff", "#EE8C93", 0, -0.09, 0.33, 0.03, 0.045, 0.02); r.tail = plume(r, trunk, 7, 0.13, (u) => 0.088 - 0.012 * u, (i) => (i === 6 ? "#3E3026" : i % 2 ? D : G), 0, 0.03, -0.42);
    moves(r, { up: 0.75, seat: 0.13, chin: 0.1, paw: [0.12, 0.03] }); r.joints.push(...r.ears); return r;
  },
  poppy() {
    const C = "#F6EBD8", K = "#3B2A25", T = "#A58D7B", W = "#FFFFFF", Y = "#F0D27C", r = four({ body: [0.38, 0.35, 0.56], leg: [0.1, 0.17], coat: C, sock: T, round: 1, neck: [0.12, 0.2, 0.05, 0.03], eat: [0.75, 0.14], sit: 0.85, raise: 0.03, nod: 0.4, run: 5, drop: 0, wag: 2.2 }), { head, neck, put, trunk, legs } = r;
    for (const [x, y, z, k] of [[0, 0.03, 0.14, 0.175], [0, 0.03, -0.14, 0.18], [0.09, -0.04, 0.16, 0.12], [-0.09, -0.04, 0.16, 0.12], [0.1, -0.05, -0.15, 0.135], [-0.1, -0.05, -0.15, 0.135]]) put(trunk, "puff", C, x, y, z, k, k, k); put(trunk, "puff", "#E9D8BC", 0, 0.085, -0.06, 0.13, 0.11, 0.24); put(trunk, "puff", W, 0, -0.02, 0.22, 0.12, 0.13, 0.11);
    legs.forEach((j) => { put(j, "puff", W, 0, -0.158, 0.022, 0.07, 0.05, 0.084); });
    put(neck, "puff", Y, 0, 0.0, 0.0, 0.155, 0.032, 0.14, 0.25); const knot = r.knot = joint(neck, 0, -0.035, 0.145); put(knot, "puff", Y, 0, 0, 0, 0.028, 0.026, 0.024); for (const k of [-1, 1]) put(knot, "cube", k < 0 ? Y : "#E2BF62", k * 0.02, -0.08, 0.012, 0.03, 0.15, 0.008, -0.12, 0, k * 0.16);
    put(head, "puff", C, 0, 0.09, 0.02, 0.232, 0.205, 0.2); for (const k of [-1, 1]) { put(head, "puff", W, k * 0.12, 0.02, 0.06, 0.12, 0.115, 0.125); put(head, "puff", C, k * 0.09, 0.19, 0.03, 0.1, 0.075, 0.1); }
    put(head, "puff", "#CDB59C", 0, 0.05, 0.135, 0.112, 0.105, 0.09); put(head, "puff", "#7A5E4E", 0, 0.02, 0.175, 0.068, 0.082, 0.065); put(head, "puff", K, 0, -0.012, 0.205, 0.052, 0.045, 0.046); put(head, "puff", "#120D0C", 0, 0.008, 0.248, 0.022, 0.015, 0.012); put(head, "puff", "#E6D6C2", 0, -0.055, 0.17, 0.065, 0.035, 0.06);
    for (const k of [-1, 1]) for (const [y, a] of [[0.0, 0.14], [-0.03, -0.1]]) put(head, "cube", "#FFFFFF", k * 0.16, y, 0.19, 0.2, 0.005, 0.005, 0, k * 0.4, k * a, 1);
    const open = two((k) => [put(head, "puff", "#20304E", k * 0.094, 0.075, 0.196, 0.041, 0.043, 0.026, 0, k * 0.35), put(head, "puff", "#0C0E14", k * 0.094, 0.075, 0.206, 0.027, 0.031, 0.02, 0, k * 0.35), put(head, "puff", "#FFFFFF", k * 0.094 + 0.012, 0.092, 0.222, 0.01, 0.011, 0.008, 0, 0, 0, 1)]).flat();
    r.eye = { open, shut: two((k) => put(head, "arc", K, k * 0.094, 0.085, 0.212, 0.036, 0.026, 0.034, 0, k * 0.35, Math.PI)) };
    r.ears = two((k) => { const j = joint(head, k * 0.158, 0.205, 0.035); j.rotation.set(0.08, k * 0.25, -k * 0.55); put(j, "catEar", K, 0, -0.03, 0, 0.118, 0.255, 0.042); put(j, "catEar", "#9C8172", 0, -0.02, 0.022, 0.08, 0.185, 0.03); return j; });
    r.lick = put(head, "puff", "#EE8C93", 0, -0.05, 0.235, 0.02, 0.03, 0.014); r.tail = plume(r, trunk, 5, 0.085, (u) => 0.05 - 0.02 * u, (i) => (i ? K : "#8F7567"), 0, 0.03, -0.27);
    moves(r, { up: 1.15, seat: 0.04, chin: 0.26, paw: [0.08, 0.02] }); r.joints.push(...r.ears, knot); return r;
  },
};
export const makeCat = (kind) => alive(kind, CATS[kind]());
