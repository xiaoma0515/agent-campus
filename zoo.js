
import * as THREE from "./three-188c.min.js";
import { sink } from "./ride.js";
const TAU = Math.PI * 2, s = Math.sin, c = Math.cos;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), soft = (k) => k * k * (3 - 2 * k), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const INK = "#1E1E22", BLEND = 0.45, HIGH = 9, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), A = new THREE.Vector3(), B = new THREE.Vector3();
export const joint = (to, x = 0, y = 0, z = 0) => { const j = new THREE.Object3D(); j.position.set(x, y, z); to?.add(j); return j; }, two = (f) => [-1, 1].map(f);
export const HILL = (t, every, long) => { const k = (t % every) / long; return k < 1 ? s(k * Math.PI) : 0; };
function rig() {
  const g = joint(null), parts = [];
  const put = (to, mesh, color, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0, fine = 0) => { const q = { mesh, to, fine, color: new THREE.Color(color), m: M.clone().compose(A.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), B.set(sx, sy, sz)) }; parts.push(q); return q; };
  const eyes = (to, x, y, z, r, out = 0) => ({ open: two((k) => put(to, "ball", INK, k * x, y, z, r * (out ? 0.6 : 1), r * 1.25, r, 0, 0, 0, 1)).concat(two((k) => put(to, "ball", "#FFFFFF", k * (x + (out ? r * 0.5 : r * 0.25)), y + r * 0.5, z + r * 0.7, r * 0.32, r * 0.32, r * 0.32, 0, 0, 0, 1))), shut: two((k) => put(to, "arc", INK, k * x, y, z, r * 1.2, r * 0.8, r * 1.2, 0, k * out, Math.PI, 1)) });
  return { g, parts, put, eyes };
}
export const chain = (r, to, n, len, w, col, x, y, z) => { const l = []; let at = to; for (let i = 0; i < n; i++) { const j = joint(at, ...(i ? [0, 0, -len] : [x, y, z])), k = 1 - i / n * 0.35; r.put(j, "box", typeof col === "function" ? col(i) : col, 0, 0, -len / 2, w * k, w * k, len * 1.25); l.push(j); at = j; } return l; };
export function four(o) {
  const r = rig(), { g, put } = r, [w, h, l] = o.body, [lw, leg] = o.leg, trunk = joint(g, 0, leg + h * 0.4, 0), hx = w / 2 - lw * 0.55, hz = l / 2 - lw * 0.75;
  if (o.round) put(trunk, "ball", o.coat, 0, 0, 0, w / 2, h / 2, l / 2); else { put(trunk, "box", o.coat, 0, 0, 0, w, h, l); if (o.belly) put(trunk, "box", o.belly, 0, -h * 0.13, 0.02, w * 0.9, h * 0.8, l * 0.9); }
  const legs = [[1, -1], [1, 1], [-1, -1], [-1, 1]].map(([f, k]) => { const j = joint(g, k * hx, leg + 0.04, f * hz); put(j, "box", o.sock || o.coat, 0, -leg / 2 + 0.03, 0, lw, leg + 0.16, lw); if (o.hoof) put(j, "box", o.hoof, 0, -leg + 0.05, 0.02, lw * 1.12, leg * 0.2 + 0.05, lw * 1.16); return j; });
  const neck = joint(trunk, 0, o.neck[0], o.neck[1]), head = joint(neck, 0, o.neck[2] || 0, o.neck[3] || 0);
  put(g, "shade", "#000", 0, 0.05, 0, w * 0.62, 0.01, l * 0.55);
  Object.assign(r, { trunk, legs, neck, head, joints: [trunk, ...legs, neck, head], o, tail: [] });
  return r;
}
const hay = (r, z) => [[0, 0, 0.3], [0.2, 0.1, 0.2], [-0.22, 0.05, 0.22], [0.05, -0.2, 0.2]].flatMap(([x, u, k], i) => [r.put(r.g, "ball", ["#7FA64B", "#98B95A", "#6E9642", "#A9C267"][i], x, k * 0.25, z + u, k, k * 0.5, k)]).concat([-0.7, 0, 0.7].map((a) => r.put(r.g, "cone", "#B4CC6C", a * 0.2, 0.2, z, 0.05, 0.3, 0.05, 0, 0, a)));
const DOWN = new THREE.Vector3(0, -1, 0), T1 = new THREE.Vector3(), T2 = new THREE.Vector3(), T3 = new THREE.Vector3();
const reach = (arm, fore, a, b, to, out) => {
  const u = T1.copy(to).sub(arm.position), L = clamp(u.length(), 0.05, a + b - 0.002), x = (a * a - b * b + L * L) / (2 * L); u.normalize();
  const e = T2.copy(out).addScaledVector(u, -out.dot(u)).normalize().multiplyScalar(Math.sqrt(Math.max(0, a * a - x * x))).addScaledVector(u, x);
  arm.quaternion.setFromUnitVectors(DOWN, T3.copy(e).divideScalar(a)); fore.quaternion.setFromUnitVectors(DOWN, T3.copy(u).multiplyScalar(L).sub(e).normalize()).premultiply(Q.copy(arm.quaternion).invert());
};
export const show = (e, shut) => { for (const q of e.open) q.off = shut; for (const q of e.shut) q.off = !shut; };
export function pose4(r, w, t, d, v, look) {
  const { trunk, legs, neck, head, o } = r, [bw, bh, bl] = o.body, [lw, leg] = o.leg, y0 = leg + bh * 0.4, hz = bl / 2 - lw * 0.75, fold = (front, back, low) => legs.forEach((j, i) => { const f = i < 2; j.rotation.x = f ? front : back; if (low[f ? 0 : 1]) j.position.y = lw * 0.8; });
  trunk.position.set(0, y0, 0); trunk.rotation.set(0, 0, 0); neck.rotation.set(0, 0, 0); head.rotation.set(0, look, 0); legs.forEach((j, i) => { j.position.set(j.position.x, leg + 0.04, i < 2 ? hz : -hz); j.rotation.set(0, 0, 0); });
  let shut = (t * 0.27) % 1 < 0.03, wag = 0.35 * s(t * 2.1), up = o.tailUp || 0; const flat = Math.max(0, (o.drop ?? 0.5) - 0.02);
  if (w === "go") {
    const run = o.run && v > o.run * 0.6, stride = run ? leg * 3.6 : leg * 1.9 + 0.12, a = d / stride * TAU, k = clamp(v * 2, 0, 1);
    if (o.hop) { const u = (d / 0.95) % 1, j = s(Math.min(1, u / 0.7) * Math.PI); trunk.position.y += 0.34 * j * k; trunk.rotation.x = -0.35 * c(Math.min(1, u / 0.7) * Math.PI) * k; legs.forEach((q, i) => { q.position.y += 0.32 * j * k; q.rotation.x = (i < 2 ? -0.7 : 1) * j * k; }); }
    else if (run) { legs.forEach((j, i) => { j.rotation.x = 0.85 * s(a + (i < 2 ? 0 : 2.2) + (i % 2) * 0.45); }); trunk.position.y += 0.1 * Math.abs(s(a)); trunk.rotation.x = 0.09 * c(a); neck.rotation.x = -0.1 * c(a); up += 0.5; }
    else { legs.forEach((j, i) => { j.rotation.x = 0.5 * s(a + (i === 0 || i === 3 ? 0 : Math.PI)) * k; }); trunk.position.y += 0.03 * Math.abs(c(a)) * k; trunk.rotation.z = 0.035 * s(a) * k; neck.rotation.x = 0.05 * s(a * 2) * k; }
  } else if (w === "eat") { const m = 0.05 * s(t * 7); trunk.rotation.x = o.eat[1]; trunk.position.y -= o.eat[2] || 0; neck.rotation.x = o.eat[0] + m; head.rotation.set(-o.eat[0] * 0.35, 0.25 * s(t * 0.6), 0); }
  else if (w === "sit" || w === "beg") {
    const q = o.sit || 0.62, z = hz * 0.9; trunk.rotation.x = -q; trunk.position.set(0, y0 - s(q) * z + (o.raise || 0), z * (1 - c(q))); fold(0, -1.45, [0, 1]); for (const j of legs.slice(2)) j.position.z = -hz * 0.75;
    neck.rotation.x = q * 0.85; head.rotation.set(0.05 * s(t * 1.3), look || 0.5 * s(t * 0.5), 0.1 * s(t * 0.9)); wag = 0.6 * s(t * (o.wag || 3)); up += q + flat;
    if (w === "beg") { legs[0].rotation.x = legs[1].rotation.x = -1.2 + 0.25 * s(t * 9); legs[0].position.y = legs[1].position.y = y0 + 0.06; }
  } else if (w === "lie" || w === "sleep") {
    trunk.position.y = bh * 0.46 + 0.02 * s(t * 1.6); fold(-1.5, -1.5, [1, 1]); wag *= w === "sleep" ? 0.2 : 1; up += flat;
    if (w === "sleep") { neck.rotation.x = o.nod || 0.35; neck.rotation.y = 0.3; head.rotation.set(0.12 + 0.03 * s(t * 1.6), 0, 0.12); shut = true; } else { const y = o.yawn ? HILL(t, 6, 1.8) : 0; neck.rotation.x = -0.3 * y; head.rotation.set(-0.25 * y, look || 0.5 * s(t * 0.45), 0); shut ||= y > 0.4; }
  } else head.rotation.set(0.06 * s(t * 1.1), look || 0.75 * s(t * 0.55), 0.06 * s(t * 0.8));
  r.tail.forEach((j, i) => { j.rotation.set(i ? (o.curl || 0) : up - (o.drop ?? 0.5), wag * (0.5 + i * 0.35), 0); });
  for (const q of r.hay || []) q.off = w !== "eat"; r.extra?.(w, t, d, v); show(r.eye, shut);
}
const MAKE = {
  rat() {
    const G = "#8B93A5", r = four({ body: [0.44, 0.42, 0.66], leg: [0.11, 0.1], coat: G, round: 1, sock: "#E9B7B4", neck: [0.05, 0.27], eat: [0.3, 0.1], sit: 0.95, raise: 0.17, drop: 0.1, wag: 2 }), { head, put, trunk } = r;
    put(trunk, "ball", "#D9DCE4", 0, -0.05, 0.05, 0.18, 0.16, 0.27); put(head, "ball", G, 0, 0.03, 0.06, 0.17, 0.16, 0.2); put(head, "ball", "#D9DCE4", 0, -0.02, 0.2, 0.09, 0.08, 0.11); put(head, "ball", "#E88B93", 0, 0.01, 0.31, 0.035, 0.03, 0.03);
    for (const k of [-1, 1]) { put(head, "ball", G, k * 0.17, 0.2, 0, 0.145, 0.15, 0.045); put(head, "ball", "#EFB3B2", k * 0.17, 0.2, 0.026, 0.1, 0.105, 0.035); for (const y of [0, 0.05]) put(head, "cube", "#F4F1EA", k * 0.14, y - 0.01, 0.23, 0.16, 0.008, 0.008, 0, 0, k * (y * 4 - 0.1), 1); }
    r.eye = r.eyes(head, 0.085, 0.075, 0.21, 0.032); r.tail = chain(r, trunk, 6, 0.14, 0.055, "#E9A9A8", 0, -0.08, -0.3);
    const bite = [put(r.g, "cube", "#F7C93E", 0, 0.42, 0.36, 0.2, 0.15, 0.13, -0.2, 0.3), put(r.g, "ball", "#D99F2B", 0.03, 0.45, 0.42, 0.025, 0.025, 0.025, 0, 0, 0, 1)];
    r.extra = (w, t) => { for (const q of bite) q.off = w !== "sit"; if (w === "sit") { r.head.rotation.x += 0.12 + 0.07 * s(t * 14); r.legs[0].rotation.x = r.legs[1].rotation.x = -1.3; r.legs[0].position.y = r.legs[1].position.y = 0.38; r.legs[0].position.z = r.legs[1].position.z = 0.2; } };
    return r;
  },
  ox() {
    const C = "#8C5B3E", r = four({ body: [1.25, 1.15, 2.1], leg: [0.36, 0.72], coat: C, belly: "#A87553", hoof: "#3A2E28", neck: [0.28, 0.85], eat: [0.95, 0.12], sit: 0.4, nod: 0.5, drop: 1.25 }), { head, neck, put, trunk } = r;
    put(neck, "box", C, 0, 0, 0.2, 0.8, 0.8, 0.8); head.position.set(0, 0.16, 0.6); put(head, "box", C, 0, 0, 0.05, 0.72, 0.7, 0.72); put(head, "box", "#F1E4D3", 0, 0.05, 0.36, 0.22, 0.6, 0.14); put(head, "box", "#E9C6AC", 0, -0.24, 0.45, 0.6, 0.38, 0.42);
    for (const k of [-1, 1]) { put(head, "ball", "#7A4A45", k * 0.14, -0.2, 0.655, 0.05, 0.06, 0.03, 0, 0, 0, 1); put(head, "ball", C, k * 0.48, 0.14, -0.05, 0.2, 0.1, 0.07, 0, 0, -k * 0.35); put(head, "cone", "#F3E9D2", k * 0.42, 0.42, 0, 0.1, 0.4, 0.1, 0, 0, -k * 1.1); put(head, "cone", "#DCCBA4", k * 0.6, 0.62, 0, 0.075, 0.38, 0.075, 0, 0, k * 0.12); }
    put(head, "arc", "#E8B94A", 0, -0.36, 0.67, 0.1, 0.1, 0.1, 0, 0, Math.PI); r.eye = r.eyes(head, 0.3, 0.1, 0.4, 0.065);
    put(trunk, "box", "#A87553", 0, 0.35, 0.72, 0.8, 0.6, 0.6); r.tail = chain(r, trunk, 4, 0.24, 0.1, (i) => (i === 3 ? "#4A2F22" : C), 0, 0.4, -1); put(r.tail[3], "ball", "#4A2F22", 0, 0, -0.24, 0.1, 0.1, 0.16); r.hay = hay(r, 1.85);
    return r;
  },
  tiger() {
    const C = "#E9933B", K = "#2B2420", W = "#FBF3E4", r = four({ body: [0.95, 0.82, 1.7], leg: [0.32, 0.5], coat: C, belly: W, sock: C, neck: [0.24, 0.86], eat: [0.5, 0.1], sit: 0.6, raise: 0.13, nod: 0.4, yawn: 1, drop: 0.3, curl: 0.28, wag: 1.6 }), { head, put, trunk } = r;
    for (const [z, k] of [[-0.62, 0.9], [-0.36, 1], [-0.1, 0.92], [0.16, 1], [0.42, 0.9]]) put(trunk, "box", K, 0, 0.14, z, 0.98, 0.62 * k, 0.1);
    for (const j of r.legs) { put(j, "box", W, 0, -0.44, 0.03, 0.35, 0.16, 0.38); put(j, "box", K, 0, -0.16, 0, 0.335, 0.07, 0.335); }
    put(head, "box", C, 0, 0.16, 0.12, 0.95, 0.82, 0.72); for (const k of [-1, 1]) { put(head, "ball", W, k * 0.17, -0.06, 0.46, 0.21, 0.17, 0.14); put(head, "ball", W, k * 0.38, 0, 0.3, 0.16, 0.2, 0.17); put(head, "ball", C, k * 0.36, 0.6, 0.05, 0.17, 0.17, 0.09); put(head, "ball", W, k * 0.36, 0.59, 0.1, 0.1, 0.1, 0.06); for (const y of [0.12, 0.28]) put(head, "cube", K, k * 0.42, y, 0.26, 0.13, 0.055, 0.2, 0, 0, k * 0.15); }
    put(head, "ball", "#D9707A", 0, 0.07, 0.58, 0.085, 0.06, 0.05); for (const [y, w] of [[0.5, 0.3], [0.41, 0.24], [0.32, 0.32]]) put(head, "cube", K, 0, y, 0.47, w, 0.045, 0.03); put(head, "cube", K, 0, 0.41, 0.475, 0.05, 0.2, 0.03);
    r.eye = r.eyes(head, 0.24, 0.2, 0.47, 0.062); r.tail = chain(r, trunk, 6, 0.22, 0.16, (i) => (i % 2 ? K : C), 0, 0.2, -0.8);
    return r;
  },
  rabbit() {
    const C = "#F7F3EC", r = four({ body: [0.56, 0.56, 0.78], leg: [0.15, 0.14], coat: C, round: 1, neck: [0.2, 0.28], eat: [0.35, 0.12], sit: 0.55, raise: 0.13, hop: 1 }), { head, put, trunk } = r;
    put(head, "ball", C, 0, 0.08, 0.06, 0.24, 0.23, 0.23); for (const k of [-1, 1]) { put(head, "ball", "#FFFFFF", k * 0.065, 0, 0.25, 0.08, 0.065, 0.06); put(head, "ball", "#F4B9BE", k * 0.15, 0.02, 0.21, 0.05, 0.035, 0.03, 0, 0, 0, 1); put(trunk, "ball", C, k * 0.2, -0.12, -0.14, 0.15, 0.2, 0.25); } put(head, "ball", "#E8808C", 0, 0.05, 0.295, 0.032, 0.024, 0.02);
    r.eye = r.eyes(head, 0.115, 0.12, 0.235, 0.036); put(trunk, "ball", "#FFFFFF", 0, 0.02, -0.4, 0.13, 0.13, 0.12);
    const ears = two((k) => { const j = joint(head, k * 0.1, 0.24, 0); put(j, "ball", C, 0, 0.26, 0, 0.082, 0.3, 0.055); put(j, "ball", "#F4B9BE", 0, 0.26, 0.026, 0.05, 0.23, 0.04); return j; }), root = [0.22, 0.24]; r.joints.push(...ears);
    const root2 = [put(trunk, "cone", "#EE8A3A", 0, -0.04, 0.5, 0.06, 0.3, 0.06, 2.1), put(trunk, "ball", "#6DA653", 0, 0.05, 0.37, 0.07, 0.07, 0.07)];
    r.extra = (w, t, d, v) => { ears.forEach((j, i) => { const k = i ? 1 : -1; j.rotation.set(-0.12 - (w === "go" ? 0.7 : 0) + 0.12 * s(t * 1.7 + i) - 0.8 * HILL(t + i * 1.7, 4.3, 0.5), 0, -k * 0.16); }); for (const q of root2) q.off = w !== "sit"; if (w === "sit") head.rotation.x += 0.1 + 0.05 * s(t * 15); };
    return r;
  },
  horse() {
    const C = "#B0663A", K = "#3B2318", r = four({ body: [0.86, 0.92, 1.8], leg: [0.25, 1.1], coat: C, hoof: "#2E2320", neck: [0.24, 0.72, 0.92, 0.34], eat: [1.75, 0.16, 0.05], sit: 0.3, nod: 0.6, run: 7, drop: 1.15 }), { head, neck, put, trunk } = r;
    put(neck, "box", C, 0, 0.4, 0.17, 0.46, 1.25, 0.56, 0.35); for (let i = 0; i < 6; i++) put(neck, "box", K, 0, 0.05 + i * 0.19, -0.14 + i * 0.072, 0.17, 0.3, 0.24, 0.35);
    put(head, "box", C, 0, 0.06, 0.1, 0.46, 0.5, 0.58); put(head, "box", C, 0, -0.06, 0.48, 0.36, 0.36, 0.56, 0.18); put(head, "box", "#F6EBDD", 0, 0.1, 0.42, 0.14, 0.2, 0.62, 0.25); put(head, "box", "#8F6A58", 0, -0.13, 0.72, 0.37, 0.28, 0.2); put(head, "box", K, 0, 0.34, 0.16, 0.18, 0.2, 0.34, 0.3);
    for (const k of [-1, 1]) { put(head, "cone", C, k * 0.15, 0.42, -0.02, 0.08, 0.28, 0.06); put(head, "ball", K, k * 0.1, -0.1, 0.825, 0.035, 0.045, 0.02, 0, 0, 0, 1); } r.eye = r.eyes(head, 0.225, 0.1, 0.28, 0.06, 1);
    for (const j of r.legs) put(j, "box", "#F6EBDD", 0, -0.82, 0, 0.27, 0.24, 0.27);
    r.tail = chain(r, trunk, 5, 0.26, 0.2, K, 0, 0.32, -0.86); r.hay = hay(r, 1.95);
    const R = "#B3363C", G = "#E9B949", L = "#4A2A1C"; put(trunk, "box", R, 0, 0.07, -0.08, 0.92, 0.84, 0.86); put(trunk, "box", G, 0, 0.07, -0.49, 0.935, 0.85, 0.07); put(trunk, "box", G, 0, 0.07, 0.33, 0.935, 0.85, 0.07);
    put(trunk, "ball", L, 0, 0.5, -0.1, 0.34, 0.13, 0.42); put(trunk, "ball", L, 0, 0.6, -0.44, 0.3, 0.17, 0.12); put(trunk, "ball", L, 0, 0.6, 0.27, 0.1, 0.17, 0.1);
    put(head, "box", R, 0, -0.07, 0.56, 0.41, 0.41, 0.08, 0.18); put(head, "box", R, 0, 0.1, 0.02, 0.485, 0.53, 0.08); put(head, "box", R, 0, 0.24, 0.3, 0.485, 0.08, 0.14);
    const rein = two((k) => { put(head, "ball", G, k * 0.215, -0.1, 0.56, 0.05, 0.05, 0.05, 0, 0, 0, 1); return [0, 1, 2, 3, 4].map(() => put(trunk, "box", R, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1)); }), P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), P2 = new THREE.Vector3(), AT = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
    r.extra = () => { const k = r.rider || 0; neck.rotation.x += 0.62 * k; head.rotation.x -= 0.42 * k; };
    r.after = () => {
      const u = r.rider || 0; neck.updateMatrix(); head.updateMatrix();
      rein.forEach((l, j) => { const k = j ? 1 : -1; P0.set(k * 0.23, -0.1, 0.56).applyMatrix4(head.matrix).applyMatrix4(neck.matrix); P2.set(k * (0.1 + 0.06 * u), 0.62 + 0.16 * u, 0.3 - 0.14 * u); P1.set(k * 0.52, 0.76, 1);
        const at = (e, v) => v.set(0, 0, 0).addScaledVector(P0, (1 - e) ** 2).addScaledVector(P1, 2 * e * (1 - e)).addScaledVector(P2, e * e);
        l.forEach((q, i) => { at(i / 5, A); at((i + 1) / 5, AT); const n = A.distanceTo(AT); Q.setFromRotationMatrix(M.lookAt(AT, A, UP)); q.m.compose(A.lerp(AT, 0.5), Q, B.set(0.035, 0.05, n * 1.08)); }); });
    };
    return r;
  },
  goat() {
    const W = "#F4EFE3", F = "#5A4A42", r = four({ body: [0.7, 0.6, 1.1], leg: [0.2, 0.52], coat: W, sock: F, hoof: "#2E2623", round: 1, neck: [0.2, 0.55], eat: [0.85, 0.12], sit: 0.4, nod: 0.4, drop: 0.2 }), { head, put, trunk } = r;
    for (const [x, y, z, k] of [[0, 0.2, 0.3, 0.4], [0, 0.22, -0.3, 0.4], [0.26, 0.02, 0.3, 0.34], [-0.26, 0.02, 0.3, 0.34], [0.27, 0.02, -0.28, 0.35], [-0.27, 0.02, -0.28, 0.35], [0.24, 0.12, 0, 0.35], [-0.24, 0.12, 0, 0.35], [0, -0.05, 0.5, 0.28], [0, 0.05, -0.55, 0.28]]) put(trunk, "ball", W, x, y, z, k, k * 0.95, k);
    put(head, "box", F, 0, 0.12, 0.28, 0.38, 0.42, 0.6, 0.35); put(head, "ball", W, 0, 0.36, 0.1, 0.27, 0.2, 0.25); put(head, "box", "#75625A", 0, -0.02, 0.52, 0.28, 0.2, 0.16, 0.35);
    for (const k of [-1, 1]) { put(head, "ball", F, k * 0.34, 0.16, 0.1, 0.17, 0.075, 0.06, 0, 0, -k * 0.4); put(head, "arc", "#CDB083", k * 0.27, 0.26, 0.06, 0.17, 0.19, 0.3, 0, Math.PI / 2, 0); put(head, "arc", "#BFA071", k * 0.31, 0.26, 0.06, 0.13, 0.15, 0.26, 0, Math.PI / 2, Math.PI); }
    r.eye = r.eyes(head, 0.17, 0.2, 0.39, 0.045, 1); r.tail = chain(r, trunk, 1, 0.2, 0.2, W, 0, 0.1, -0.72); r.hay = hay(r, 1.05);
    return r;
  },
  dog() {
    const C = "#E2B676", L = "#F6E6CB", D = "#B98345", r = four({ body: [0.58, 0.54, 1.02], leg: [0.19, 0.4], coat: C, belly: L, sock: L, neck: [0.2, 0.5], eat: [0.8, 0.12], sit: 0.72, raise: 0.04, nod: 0.45, run: 5, wag: 11, drop: -0.5, curl: 0.2, tailUp: 0 }), { head, put, trunk } = r;
    put(trunk, "box", L, 0, -0.02, 0.4, 0.46, 0.46, 0.36); put(r.neck, "box", "#D8473F", 0, 0.03, 0.04, 0.44, 0.12, 0.4, 0.25); put(r.neck, "ball", "#F2C54B", 0, -0.07, 0.26, 0.06, 0.06, 0.05);
    put(head, "box", C, 0, 0.26, 0.14, 0.56, 0.5, 0.48); put(head, "box", L, 0, 0.15, 0.42, 0.29, 0.23, 0.3); put(head, "ball", INK, 0, 0.24, 0.575, 0.06, 0.045, 0.04); const tongue = put(head, "box", "#EE7F8B", 0, 0.03, 0.53, 0.1, 0.16, 0.04, 0.2);
    for (const k of [-1, 1]) put(head, "box", D, k * 0.3, 0.24, 0.08, 0.12, 0.38, 0.24, 0, 0, k * 0.14); r.eye = r.eyes(head, 0.14, 0.32, 0.378, 0.042); r.tail = chain(r, trunk, 3, 0.18, 0.16, (i) => (i === 2 ? L : C), 0, 0.16, -0.48);
    r.extra = (w, t) => { tongue.off = w === "sleep" || w === "eat"; };
    return r;
  },
  pig() {
    const C = "#F2A9B0", D = "#E58793", r = four({ body: [0.98, 0.86, 1.34], leg: [0.24, 0.26], coat: C, hoof: "#A85F68", neck: [0.08, 0.6], eat: [0.4, 0.1], sit: 0.4, nod: 0.3 }), { head, put, trunk } = r;
    put(head, "box", C, 0, 0.08, 0.12, 0.78, 0.7, 0.56); put(head, "box", D, 0, -0.02, 0.45, 0.36, 0.27, 0.2); for (const k of [-1, 1]) { put(head, "ball", "#9C4A56", k * 0.08, -0.02, 0.55, 0.035, 0.05, 0.015); put(head, "cone", D, k * 0.27, 0.45, 0.16, 0.14, 0.26, 0.07, 0.5, 0, -k * 0.25); put(head, "ball", "#F7C3C6", k * 0.27, 0, 0.37, 0.09, 0.06, 0.04, 0, 0, 0, 1); }
    r.eye = r.eyes(head, 0.2, 0.17, 0.4, 0.045); const curl = joint(trunk, 0, 0.14, -0.7); put(curl, "arc", D, 0, 0, -0.02, 0.1, 0.1, 0.16); put(curl, "arc", D, 0, 0, -0.06, 0.1, 0.1, 0.16, 0, 0, Math.PI); r.joints.push(curl); r.extra = (w, t) => { curl.rotation.z = 0.5 * s(t * (w === "go" ? 9 : 2)); };
    return r;
  },
  monkey() {
    const r = rig(), { g, put } = r, C = "#8E5F3E", F = "#F3D2AE", hip = joint(g, 0, 0.5, 0), head = joint(hip, 0, 0.72, 0.02), arms = two((k) => joint(hip, k * 0.27, 0.5, 0)), fore = arms.map((j) => joint(j, 0, -0.32, 0)), legs = two((k) => joint(hip, k * 0.14, 0.02, 0));
    put(hip, "box", C, 0, 0.28, 0, 0.52, 0.62, 0.4); put(hip, "ball", F, 0, 0.26, 0.1, 0.19, 0.24, 0.13); put(head, "ball", C, 0, 0.16, 0, 0.32, 0.3, 0.29); for (const k of [-1, 1]) { put(head, "ball", F, k * 0.1, 0.21, 0.17, 0.135, 0.135, 0.13); put(head, "ball", C, k * 0.33, 0.17, 0, 0.12, 0.13, 0.06); put(head, "ball", F, k * 0.34, 0.17, 0.03, 0.075, 0.085, 0.045); } put(head, "ball", F, 0, 0.06, 0.2, 0.19, 0.13, 0.13); put(head, "ball", C, 0, 0.46, -0.02, 0.09, 0.09, 0.09);
    put(head, "arc", "#7A3B35", 0, 0.045, 0.325, 0.07, 0.045, 0.07, 0, 0, Math.PI, 1); r.eye = r.eyes(head, 0.1, 0.21, 0.295, 0.036);
    arms.forEach((j, i) => { put(j, "box", C, 0, -0.15, 0, 0.16, 0.42, 0.16); put(fore[i], "box", C, 0, -0.14, 0, 0.14, 0.38, 0.14); put(fore[i], "ball", F, 0, -0.34, 0, 0.09, 0.09, 0.09); put(legs[i], "box", C, 0, -0.24, 0, 0.18, 0.5, 0.18); put(legs[i], "box", F, 0, -0.46, 0.07, 0.18, 0.1, 0.3); });
    const BEND = 2.6, SEG = 0.075, ENDS = [0.36, 0.285, 0.21], hold = joint(fore[1], 0, -0.34, 0), along = (u) => [s(BEND * u) / BEND, (1 - c(BEND * u)) / BEND];
    const fruit = [-0.0975, -0.0225, 0.0525, 0.1175, 0.1725, 0.2475, 0.3225].map((u, i) => { const [y, z] = along(u), w = [0.045, 0.076, 0.084, 0.086, 0.084, 0.078, 0.064][i]; return put(hold, "cube", i ? "#F5CF45" : "#8A6A2F", 0, y, z, w, SEG * 1.12, w, BEND * u); });
    const flesh = ENDS.slice(1).concat(0.135).map((u) => { const [y, z] = along(u); return put(hold, "ball", "#FFF6D6", 0, y, z, 0.044, 0.03, 0.044, BEND * u); }), gape = put(head, "ball", "#7A3B35", 0, 0.035, 0.3, 0.065, 0.055, 0.035), LIPS = new THREE.Vector3(0, 0.76, 0.355), REST = new THREE.Vector3(0.25, 0.34, 0.5), BACK = new THREE.Vector3(0.42, -0.04, -0.16), ELBOW = new THREE.Vector3(0.7, -0.7, -0.2), hand = new THREE.Vector3(), bite = new THREE.Vector3(); let was = "", since = 0;
    const munch = (o) => {
      const p = o % 6.8, n = Math.floor(p / 1.7), u = p - n * 1.7, up = (a, b) => soft(clamp((u - a) / (b - a), 0, 1)); let near = 0, tilt = -0.1, turn = 0.5, size = clamp(o / 0.3, 0.01, 1), left = n;
      if (n < 3) {
        near = up(0.45, 1) - up(1.25, 1.65); if (u > 1.22) left++;
        const end = ENDS[n], lean = 1.15 - BEND * end, [y, z] = along(end), push = 0.07 * (up(1, 1.2) - up(1.25, 1.4)), f = y * s(lean) + z * c(lean);
        bite.set(s(0.35) * f, z * s(lean) - y * c(lean), c(0.35) * f).add(LIPS); bite.y += push * c(1.15); bite.z -= push * s(1.15) * c(0.35); bite.x -= push * s(1.15) * s(0.35);
        hand.copy(REST).lerp(bite, near); tilt += (lean - tilt) * near; turn += (0.35 - turn) * near;
      } else { const e = up(0.2, 0.8) - up(0.95, 1.55); hand.copy(REST).lerp(BACK, e); hand.x += 0.16 * s(e * Math.PI); tilt -= 1.1 * e; size = clamp(Math.abs(u - 0.87) / 0.15, 0.01, 1); if (u > 0.87) left = 0; }
      reach(arms[1], fore[1], 0.32, 0.34, hand, ELBOW); hold.quaternion.setFromEuler(E.set(tilt, Math.PI + turn, 0, "YXZ")).premultiply(Q.copy(arms[1].quaternion).multiply(fore[1].quaternion).invert()); E.order = "XYZ"; hold.scale.setScalar(size);
      fruit.forEach((q, i) => { q.off = i > 6 - left; }); flesh.forEach((q, i) => { q.off = i !== left - 1; }); gape.off = near < 0.6 || u > 1.3;
      return [near, n < 3 ? (n > 0 && u < 0.6) || u > 1.35 : u < 0.5];
    };
    const tail = r.tail = chain(r, hip, 7, 0.17, 0.09, C, 0, 0.06, -0.18); put(g, "shade", "#000", 0, 0.05, 0, 0.36, 0.01, 0.34);
    r.joints = [hip, head, ...arms, ...fore, ...legs, hold];
    r.pose = (w, t, d, v, look) => {
      if (w !== was || t < since) { was = w; since = t; }
      hip.position.set(0, 0.5, 0); hip.rotation.set(0.12, 0, 0); head.rotation.set(-0.1, look, 0); for (const q of [...fruit, ...flesh, gape]) q.off = true; let shut = (t * 0.31) % 1 < 0.03; for (const j of [...arms, ...fore, ...legs]) j.rotation.set(0, 0, 0); arms.forEach((j, i) => { j.rotation.z = (i ? 1 : -1) * 0.14; });
      if (w === "go") { const a = d / 1.15 * TAU, k = clamp(v * 2, 0, 1); legs.forEach((j, i) => { j.rotation.x = 0.7 * s(a + i * Math.PI) * k; }); arms.forEach((j, i) => { j.rotation.x = -0.9 * s(a + i * Math.PI) * k; fore[i].rotation.x = -0.5; }); hip.rotation.set(0.22, 0, 0.1 * s(a) * k); hip.position.y += 0.05 * Math.abs(c(a)); }
      else if (w === "sit") { hip.position.y = 0.26; legs.forEach((j, i) => { j.rotation.set(-1.45, (i ? 1 : -1) * 0.45, 0); }); arms[0].rotation.x = -0.5; const [near, chew] = munch(t - since); head.rotation.set(chew ? 0.045 * s(t * 14) * (1 - near) : 0, (look || 0.4 * s(t * 0.5)) * (1 - near), 0); shut ||= near > 0.9; }
      else if (w === "scratch") { arms[1].rotation.set(-0.3, 0, 2.5); fore[1].rotation.set(0, 0, -1.55 + 0.2 * s(t * 15) * -1); arms[0].rotation.z = -0.5; fore[0].rotation.x = -1.2; hip.rotation.z = -0.08; head.rotation.set(0.05, 0.3 * s(t * 0.8), 0.22); }
      else if (w === "flip") { const u = (t % 2.6) / 2.6, k = u < 0.12 ? 0 : u < 0.55 ? soft((u - 0.12) / 0.43) : 1, h = s(clamp((u - 0.12) / 0.43, 0, 1) * Math.PI); hip.rotation.x = 0.12 - TAU * k; hip.position.y = 0.5 + 1.05 * h - 0.14 * HILL(u, 1, 0.12) + 0.3 * h * s(k * Math.PI); legs.forEach((j) => { j.rotation.x = -1.3 * h; }); arms.forEach((j, i) => { j.rotation.set(-1.4 * h, 0, (i ? 1 : -1) * (k === 1 ? 2.4 : 0.3)); }); }
      else { head.rotation.y = look || 0.8 * s(t * 0.7); arms.forEach((j) => { j.rotation.x = -0.3; }); }
      tail.forEach((j, i) => { j.rotation.set(i ? 0.42 : 0.35, 0.2 * s(t * 1.8 - i * 0.5), 0); }); show(r.eye, shut);
    };
    return r;
  },
  rooster() {
    const r = rig(), { g, put } = r, W = "#FBF6EA", R = "#D93A35", Y = "#F0B23C", trunk = joint(g, 0, 0.66, 0), neck = joint(trunk, 0, 0.16, 0.26), head = joint(neck, 0, 0.42, 0.08), legs = two((k) => joint(g, k * 0.13, 0.46, 0)), wings = two((k) => joint(trunk, k * 0.3, 0.1, 0.1));
    put(trunk, "ball", W, 0, 0, 0, 0.33, 0.32, 0.45); put(trunk, "ball", "#C9682F", 0, 0.12, -0.14, 0.26, 0.24, 0.3); put(neck, "ball", W, 0, 0.12, 0, 0.2, 0.33, 0.2, 0.2); put(neck, "ball", "#E7A64A", 0, 0.02, 0, 0.245, 0.17, 0.225, 0.2); put(head, "ball", W, 0, 0.04, 0.02, 0.17, 0.18, 0.17); put(head, "cone", Y, 0, 0.03, 0.25, 0.065, 0.19, 0.055, Math.PI / 2);
    for (const [y, z, k] of [[0.24, 0.1, 0.075], [0.27, 0, 0.09], [0.23, -0.1, 0.075]]) put(head, "ball", R, 0, y, z, 0.04, k, k * 0.8); for (const k of [-1, 1]) put(head, "ball", R, k * 0.05, -0.12, 0.16, 0.045, 0.085, 0.04); r.eye = r.eyes(head, 0.125, 0.08, 0.115, 0.03, 1);
    const plume = ["#1F5E5C", "#2B7C74", "#23495E", "#2B7C74", "#1F5E5C"].map((q, i) => { const j = joint(trunk, (i - 2) * 0.07, 0.14, -0.34); j.rotation.set(0, (i - 2) * 0.16, 0); put(j, "ball", q, 0, 0.26, -0.12, 0.06, 0.32, 0.11, -0.35); put(j, "ball", q, 0, 0.5, -0.36, 0.055, 0.12, 0.24, 0.45); return j; });
    wings.forEach((j, i) => put(j, "ball", "#E9D9BC", (i ? 1 : -1) * 0.02, -0.08, -0.12, 0.07, 0.2, 0.31)); legs.forEach((j) => { put(j, "box", Y, 0, -0.22, 0, 0.065, 0.46, 0.065); put(j, "box", Y, 0, -0.43, 0.06, 0.2, 0.05, 0.24); }); put(g, "shade", "#000", 0, 0.05, 0, 0.32, 0.01, 0.4);
    r.joints = [trunk, neck, head, ...legs, ...wings];
    r.pose = (w, t, d, v, look) => {
      trunk.position.set(0, 0.66, 0); trunk.rotation.set(0, 0, 0); neck.rotation.set(0, 0, 0); head.rotation.set(0, look, 0); for (const j of legs) j.rotation.set(0, 0, 0); let flap = 0; const shut = (t * 0.33) % 1 < 0.03;
      if (w === "go") { const a = d / 0.8 * TAU, k = clamp(v * 2, 0, 1); legs.forEach((j, i) => { j.rotation.x = 0.6 * s(a + i * Math.PI) * k; }); neck.rotation.x = 0.22 * s(a * 2) * k; head.rotation.x = -0.22 * s(a * 2) * k; trunk.rotation.z = 0.05 * s(a) * k; }
      else if (w === "eat") { const k = clamp(s(t * 5) * 2, 0, 1) * (s(t * 0.9) > -0.3 ? 1 : 0); trunk.rotation.x = 0.75; neck.rotation.x = 1.0 + 0.35 * k; head.rotation.x = -0.3; }
      else if (w === "crow") { const k = HILL(t, 4.4, 2.4), e = clamp(k * 1.6, 0, 1); trunk.rotation.x = -0.45 * e; neck.rotation.x = -0.1 * e; head.rotation.set(-0.5 * e, 0, 0.05 * s(t * 30) * e); flap = 1.3 * e * (0.5 + 0.5 * s(t * 18)); }
      else head.rotation.set(0, look || 0.7 * Math.sign(s(t * 1.3)) * soft(clamp(Math.abs(s(t * 1.3)) * 4, 0, 1)), 0.1);
      wings.forEach((j, i) => { j.rotation.set(0, 0, (i ? 1 : -1) * flap); }); plume.forEach((j, i) => { j.rotation.x = 0.05 * s(t * 2 + i); }); show(r.eye, shut);
    };
    return r;
  },
  snake() {
    const r = rig(), { g, put } = r, C = "#6FA84F", D = "#3F7440", Y = "#EBD98A", N = 20, head = joint(g), segs = Array.from({ length: N }, (_, i) => { const j = joint(g), k = 0.17 * (i < 3 ? 0.8 + i * 0.07 : 1) * (1 - Math.max(0, i - 11) / 11); put(j, "ball", C, 0, k, 0, k, k * 0.95, 0.16); put(j, "ball", Y, 0, k * 0.72, 0, k * 0.92, k * 0.72, 0.15); if (i % 2) put(j, "ball", D, 0, k * 1.35, 0, k * 0.72, k * 0.68, 0.1); return j; });
    put(head, "ball", C, 0, 0.17, 0.08, 0.2, 0.15, 0.26); put(head, "ball", Y, 0, 0.11, 0.1, 0.18, 0.11, 0.24); for (const k of [-1, 1]) put(head, "ball", C, k * 0.1, 0.27, 0.12, 0.07, 0.07, 0.08); r.eye = r.eyes(head, 0.12, 0.29, 0.17, 0.036);
    const tongue = [put(head, "cube", "#E0405A", 0, 0.12, 0.42, 0.025, 0.012, 0.18), ...two((k) => put(head, "cube", "#E0405A", k * 0.025, 0.12, 0.53, 0.018, 0.012, 0.09, 0, k * 0.5))]; r.joints = [];
    r.body = { gap: 0.17, wave: (u, d) => 0.24 * Math.min(1, u * 1.1) * s((d - u) * 3.6), segs };
    r.pose = (w, t, d, v, look) => {
      r.lift = (r.lift || 0) + ((w === "rise" ? 1 : 0.12) - (r.lift || 0)) * 0.08; const h = 0.95 * r.lift, q = s(t * 1.5) * 0.12 * r.lift;
      const base = segs[7].position, up = Math.max(0, r.lift - 0.12); segs.forEach((j, i) => { const u = Math.max(0, 1 - i / 7), k = 0.72 * up * s(u * 2.1); j.position.y = h * soft(u); if (i < 7) { j.position.x += (base.x - j.position.x) * k + q * u; j.position.z += (base.z - j.position.z) * k; j.rotation.x = -1.35 * up * s(Math.min(1, u * 1.25) * Math.PI); } });
      head.position.set(segs[0].position.x + s(r.yaw) * 0.12, h + 0.02, segs[0].position.z + c(r.yaw) * 0.12); head.rotation.set(0.1 * r.lift, r.yaw + (look || (w === "go" ? 0 : 0.5 * s(t * 0.9))), 0); const out = (t % 2.2) < 0.5 && s(t * 25) > -0.5; for (const e of tongue) e.off = !out; show(r.eye, (t * 0.2) % 1 < 0.02);
    };
    return r;
  },
  dragon() {
    const r = rig(), { g, put } = r, C = "#2E8C78", D = "#1F6A5E", Y = "#F0D28A", O = "#E9743B", H = "#EBC05A", N = 26, head = joint(g), segs = Array.from({ length: N }, (_, i) => {
      const j = joint(g), k = 0.46 * Math.min(1, 0.72 + i * 0.07) * (1 - Math.max(0, i - 12) / 17); put(j, "ball", C, 0, 0, 0, k, k, 0.42); put(j, "ball", Y, 0, -k * 0.3, 0, k * 0.88, k * 0.78, 0.4); put(j, "ball", D, 0, k * 0.55, 0.1, k * 0.62, k * 0.52, 0.2); put(j, "cone", O, 0, k * 1.15, -0.05, 0.07, 0.26 + k * 0.5, 0.17, -0.5);
      if (i === N - 1) for (const a of [-0.5, 0, 0.5]) put(j, "ball", O, s(a) * -0.3, 0.05, -0.5, 0.1, 0.13, 0.46, 0, a); return j; });
    const legs = [5, 13].flatMap((n) => two((k) => { const j = joint(segs[n], k * 0.36, -0.14, 0); put(j, "box", C, k * 0.1, -0.2, -0.05, 0.24, 0.5, 0.26, 0.4); put(j, "box", D, k * 0.12, -0.5, 0.1, 0.18, 0.2, 0.4); for (const q of [-1, 0, 1]) put(j, "cone", H, k * 0.12 + q * 0.07, -0.55, 0.36, 0.035, 0.2, 0.035, Math.PI / 2); return j; }));
    put(head, "box", C, 0, 0.1, 0.2, 0.86, 0.72, 0.85); put(head, "box", C, 0, 0.02, 0.78, 0.62, 0.36, 0.66); put(head, "ball", D, 0, 0.24, 1.02, 0.2, 0.13, 0.13); for (const k of [-1, 1]) { put(head, "ball", C, k * 0.2, 0.2, 1.02, 0.12, 0.11, 0.12); put(head, "ball", INK, k * 0.2, 0.2, 1.12, 0.045, 0.045, 0.03, 0, 0, 0, 1); put(head, "cone", "#FFF8E8", k * 0.22, -0.2, 0.98, 0.05, 0.2, 0.05, Math.PI); }
    const jaw = joint(head, 0, -0.18, 0.35); put(jaw, "box", Y, 0, -0.08, 0.35, 0.54, 0.16, 0.66); put(jaw, "box", "#C93F4B", 0, 0.01, 0.35, 0.36, 0.06, 0.5); put(jaw, "ball", O, 0, -0.24, 0.55, 0.1, 0.24, 0.1, 0.4);
    for (const k of [-1, 1]) {
      put(head, "ball", "#FFFFFF", k * 0.27, 0.42, 0.46, 0.15, 0.16, 0.14); put(head, "box", O, k * 0.29, 0.6, 0.46, 0.34, 0.09, 0.16, 0, 0, k * 0.3); put(head, "box", H, k * 0.24, 0.72, -0.05, 0.12, 0.62, 0.12, -0.6, 0, -k * 0.25); put(head, "box", H, k * 0.33, 0.98, -0.3, 0.09, 0.34, 0.09, -1.1, 0, -k * 0.3); put(head, "box", H, k * 0.36, 0.86, -0.04, 0.09, 0.28, 0.09, 0.4, 0, -k * 0.4);
      for (let i = 0; i < 4; i++) put(head, "ball", O, k * (0.42 + 0.03 * i), 0.36 - i * 0.2, -0.16, 0.13, 0.17, 0.4, 0.2 - i * 0.12, k * -0.35);
    }
    r.eye = r.eyes(head, 0.28, 0.42, 0.575, 0.062); const beard = two((k) => { const l = []; let at = joint(head, k * 0.3, 0.06, 1); for (let i = 0; i < 6; i++) { put(at, "box", H, 0, 0, -0.13, 0.055 - i * 0.005, 0.055 - i * 0.005, 0.32); l.push(at); at = joint(at, 0, 0, -0.26); } return l; });
    r.dark = segs.map((_, n) => { const j = joint(g), w = 0.8 * Math.min(1, 0.6 + n * 0.1) * (1 - Math.max(0, n - 12) / 17); put(j, "band", "#000", 0, 0, 0, w, 0.01, 0.44); return [j, segs[n]]; }); r.joints = []; r.body = { gap: 0.42, wave: (u, d) => 0.85 * Math.min(1, u * 0.35) * s((d - u) * 0.85), rise: (u, d) => 0.5 * Math.min(1, u * 0.4) * s((d - u) * 0.62 + 1), segs }; r.long = N * 0.42;
    r.pose = (w, t, d) => {
      const e = 0.12 * s(t * 1.6); head.position.set(segs[0].position.x + s(r.yaw) * 0.42, segs[0].position.y + 0.16, segs[0].position.z + c(r.yaw) * 0.42); head.rotation.set(e, r.yaw + 0.12 * s(t * 0.9), 0); jaw.rotation.x = 0.18 + 0.3 * HILL(t, 7, 1.6);
      beard.forEach((l, k) => l.forEach((j, i) => { j.rotation.set(i ? 0.1 * s(t * 2.4 - i * 0.7) : -0.25, (k ? 1 : -1) * (i ? 0.18 * s(t * 2 - i * 0.8) : -0.75), 0); })); legs.forEach((j, i) => { j.rotation.x = 0.35 + 0.35 * s(t * 1.8 + i * 1.6); }); show(r.eye, (t * 0.21) % 1 < 0.025);
    };
    return r;
  },
};
const WAYS = {
  rat: [0.35, 1.5, 4.5, "in", ["sit", "look", "sit"], 5], ox: [1.2, 0.7, 1.6, "in", ["eat", "eat", "look", "lie"], 14], tiger: [0.8, 1.3, 3, "in", ["lie", "sit", "look", "sleep"], 12], rabbit: [0.4, 1.7, 4.5, "in", ["sit", "eat", "look", "sit"], 6], dragon: [1, 3.2, 3.2, "sky", ["go"], 1],
  snake: [0.45, 0.9, 1.4, "in", ["rise", "look", "rise"], 7], horse: [1.1, 1.5, 6, "in", ["eat", "look", "eat"], 9], goat: [0.75, 1, 2.6, "in", ["eat", "look", "lie", "eat"], 9], monkey: [0.5, 1.6, 3.6, "in", ["sit", "scratch", "flip", "look", "sit"], 7], rooster: [0.45, 1, 2.6, "in", ["eat", "crow", "look", "eat"], 7],
  dog: [0.5, 1.7, 5, "in", ["sit", "look", "lie", "sit"], 7], pig: [0.7, 0.9, 2.2, "in", ["sleep", "eat", "look", "sleep"], 12],
};
const SIZE = { rat: 1.45, rabbit: 1.35, rooster: 1.12, snake: 1.2, monkey: 1.08 };
const SHY = new Set(["rat", "rabbit"]);
export const KINDS = Object.keys(WAYS);
export const makeBeast = (kind) => alive(kind, MAKE[kind]());
export function alive(kind, r) {
  r.joints.push(...r.tail || []); const old = r.joints.map(() => [new THREE.Quaternion(), new THREE.Vector3()]); let key = "", from = -9;
  const act = (w, t, d = 0, v = 0, look = 0, still = false) => {
    if (w !== key) { if (key && !still) { r.joints.forEach((j, i) => { old[i][0].copy(j.quaternion); old[i][1].copy(j.position); }); from = t; } key = w; }
    (r.pose || ((...a) => pose4(r, ...a)))(w, t, d, v, look);
    const k = (t - from) / BLEND; if (k >= 0 && k < 1) r.joints.forEach((j, i) => { const e = soft(k); Q.copy(j.quaternion); j.quaternion.copy(old[i][0]).slerp(Q, e); A.copy(j.position); j.position.copy(old[i][1]).lerp(A, e); });
    r.after?.();
  };
  return { kind, group: r.g, parts: r.parts, rig: r, act };
}
export class Zoo {
  constructor({ land, P, marks, was, rnd = Math.random }) {
    Object.assign(this, { land, P, marks, rnd, all: [], last: was?.last || 0 }); const n = new Map(P.buildings.map((B) => [B, 0]));
    for (const kind of KINDS) {
      const [r, walk, run, where, acts, stay] = WAYS[kind], home = where === "in" ? [...n].reduce((a, q) => (q[0].rooms.length ** 1.5 / (q[1] + 1) > a[0].rooms.length ** 1.5 / (a[1] + 1) ? q : a))[0] : null;
      const old = was?.all.find((q) => q.kind === kind);
      if (old && (old.rider || this.free(old, old.x, old.z))) { Object.assign(old, { home, goal: null, way: null, fast: false }); this.all.push(old); if (home) n.set(home, n.get(home) + 1); continue; }
      const b = Object.assign(makeBeast(kind), { r, walk, run, where, acts, stay, home, d: 0, v: 0, ry: rnd() * TAU, t0: rnd() * 40, look: 0, goal: null, way: null, what: "look", until: 0, follow: 0, tired: 0, ask: 0 }), at = this.start(b);
      if (at) { [b.x, b.z] = at; b.y = where === "sky" ? HIGH : 0; this.trail(b); this.all.push(b); if (home) n.set(home, n.get(home) + 1); }
    }
  }
  free(b, x, z) {
    if (b.where === "in") { const g = this.land, k = g.cell(x, z); return k >= 0 && g.part[k] === g.main && ![k, k - 1, k + 1, k - g.nx, k + g.nx].some((q) => g.inside[q]) && g.far[k] >= Math.min(b.r, 0.95); }
    const [x0, z0, x1, z1] = this.P.box; return x > x0 && x < x1 && z > z0 && z < z1 && this.marks.every((q) => Math.hypot(q.x - x, q.z - z) > (q.r || 2) + 4);
  }
  turf(b, you) { const g = this.land; return g.astray && (b.kind === "horse" || b.kind === "dog") && (g.astray(b.x, b.z) || you && b.follow && g.astray(you.x, you.z)) ? g.wild : g; }
  clear(b, x, z) { const L = Math.hypot(x - b.x, z - b.z), n = Math.ceil(L / 0.4); for (let i = 1; i <= n; i++) if (!this.free(b, b.x + (x - b.x) * i / n, b.z + (z - b.z) * i / n)) return false; return true; }
  start(b) {
    const [x0, z0, x1, z1] = (b.home || this.P).box; let best = null, far = -1;
    for (let i = 0; i < 3000 && (!best || i < 400); i++) { const x = x0 + this.rnd() * (x1 - x0), z = z0 + this.rnd() * (z1 - z0); if (!this.free(b, x, z)) continue; const d = this.all.reduce((m, q) => (q.where === "sky" ? m : Math.min(m, Math.hypot(q.x - x, q.z - z))), 40) * (0.6 + 0.4 * this.rnd()); if (d > far) { far = d; best = [x, z]; } }
    return best;
  }
  roam(b, from) {
    let best = null, top = -Infinity; const long = b.where === "sky" ? 60 : 14, H = b.home?.box;
    for (let i = 0; i < 16; i++) {
      const a = b.ry + (this.rnd() - 0.5) * (i < 8 ? 2.6 : TAU), L = long * (0.3 + 0.7 * this.rnd()), x = b.x + s(a) * L, z = b.z + c(a) * L;
      if (!this.clear(b, x, z)) continue;
      const k = this.rnd() * 3 + (from ? 2 * Math.hypot(x - from.x, z - from.z) : Math.min(4, this.all.reduce((m, q) => (q === b || q.where === "sky" ? m : Math.min(m, Math.hypot(q.x - x, q.z - z))), 9))) - (H && (x < H[0] || x > H[2] || z < H[1] || z > H[3]) ? 5 : 0) - (this.you && SHY.has(b.kind) && Math.hypot(x - this.you.x, z - this.you.z) < 7 ? 6 : 0);
      if (k > top) { top = k; best = { x, z }; }
    }
    b.goal = best; b.fast = !!from || b.kind === "horse" && this.rnd() < 0.35; if (!best) b.ry += 1 + this.rnd() * 2; return best;
  }
  aside(b, now) {
    const g = this.land, ok = this.free(b, b.x, b.z);
    for (let L = 1; L <= 14; L++) for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16, x = b.x + s(a) * L, z = b.z + c(a) * L; if (!this.free(b, x, z) || this.lane.some((q) => Math.hypot(q[0] - x, q[1] - z) < b.r + 2.3) || !(ok ? this.clear(b, x, z) : g.clear([b.x, b.z], [x, z], 0.2)) || this.all.some((q) => q !== b && q.where !== "sky" && Math.hypot(q.x - x, q.z - z) < b.r + q.r + 0.3)) continue;
      Object.assign(b, { goal: { x, z }, fast: true, dodge: now + 4, way: null, follow: 0, tired: Math.max(b.tired, now + 8) }); return;
    }
  }
  rest(b, now, w) { b.goal = null; b.what = w || b.acts[Math.floor(this.rnd() * b.acts.length)]; b.until = now + b.stay * (0.5 + this.rnd()); }
  trail(b) { if (b.rig.body) { b.path = Array.from({ length: 130 }, (_, i) => [b.x - s(b.ry) * i * 0.1, b.z - c(b.ry) * i * 0.1, b.y]); b.left = 0; } }
  room(x, z) { return this.land.inside[this.land.cell(x, z)]; }
  here(b, now) { Object.assign(b, { called: false, follow: 0, way: null, goal: null, fast: false, v: 0, what: "look", until: now + 20 }); }
  step(b, dt, now, you) {
    const near = you ? Math.hypot(you.x - b.x, you.z - b.z) : 99;
    if (b.rider) return;
    if (b.called && !you) b.called = false;
    if (b.kind === "horse" && you && near < 7 && !b.called && !(b.dodge > now) && b.what !== "eat") { b.goal = null; b.fast = false; b.what = "look"; b.until = Math.max(b.until, now + 2); }
    let v = 0, want = null;
    if (b.where === "in" && you && near < 4 && SHY.has(b.kind) && !b.fast) this.roam(b, you);
    if (b.kind === "dog" && you) {
      if (!b.follow && now > b.tired && near < 60) b.follow = now + 60;
      if (b.follow && now > b.follow) { b.follow = 0; b.tired = now + 60; b.way = null; }
    } else if (b.called) { b.follow = 1; } else if (b.follow) { b.follow = 0; b.way = null; }
    if (!b.follow && !b.way && b.where === "in" && !b.goal && now > b.until && !this.free(b, b.x, b.z)) { const at = this.start(b), p = at && this.turf(b).path([b.x, b.z], at); if (p) b.way = p; }
    if (b.where === "in" && !b.called && !(b.dodge > now && b.goal) && this.lane.some((q) => Math.hypot(q[0] - b.x, q[1] - b.z) < b.r + 2)) this.aside(b, now);
    if (b.follow) {
      b.goal = null;
      if (near > (b.what === "go" || b.called ? 4.3 : 5.6) || b.called && this.land.blocked(b.x, b.z, you.x, you.z)) {
        if (b.called ? this.clear(b, you.x, you.z) : this.turf(b, you).clear([b.x, b.z], [you.x, you.z], 0.3)) b.way = null; else if (now > b.ask) { b.ask = now + 2; b.way = this.turf(b, you) === this.land ? this.land.path([b.x, b.z], [you.x, you.z]) : this.land.route([b.x, b.z], [you.x, you.z]); if (!b.way) b.called = false; }
        want = [you.x, you.z]; v = clamp((near - 3.6) * 1.6, b.walk, b.called ? 16 : 9); b.what = "go";
      } else if (b.called) this.here(b, now); else { b.what = "sit"; b.until = now + 3; b.way = null; }
    }
    if (b.way) { while (b.way.length > 1 && Math.hypot(b.way[0][0] - b.x, b.way[0][1] - b.z) < 0.7) b.way.shift(); want = b.way[0]; b.what = "go"; v ||= b.walk * 1.5; if (!b.follow && (this.free(b, b.x, b.z) && this.land.far[this.land.cell(b.x, b.z)] > 0.9 || Math.hypot(want[0] - b.x, want[1] - b.z) < 0.5)) { b.way = want = null; this.rest(b, now, "look"); } }
    else if (b.follow) ;
    else if (b.goal) { want = [b.goal.x, b.goal.z]; v = b.fast ? b.run : b.walk; if (Math.hypot(want[0] - b.x, want[1] - b.z) < (b.where === "sky" ? 5 : 0.4)) { want = null; b.fast = false; if (b.where === "sky") this.roam(b); else this.rest(b, now); } else b.what = "go"; }
    else if (now > b.until) { if (!this.roam(b)) this.rest(b, now, "look"); }
    if (want) {
      const d = wrap(Math.atan2(want[0] - b.x, want[1] - b.z) - b.ry), turn = b.where === "sky" ? 0.45 : b.fast || b.follow ? 5 : 2.2; b.ry += clamp(d * 3, -turn, turn) * dt; if (b.where !== "sky") v *= clamp(1.25 - Math.abs(d), 0.05, 1);
    } else v = 0;
    if (b.where === "sky") v = b.walk;
    b.v += (v - b.v) * (1 - Math.exp(-dt / 0.18)); if (b.v < 0.02) b.v = 0;
    let x = b.x + s(b.ry) * b.v * dt, z = b.z + c(b.ry) * b.v * dt;
    const bump = b.where !== "sky" && this.all.some((q) => { if (q === b || q.where === "sky") return false; const d = Math.hypot(q.x - x, q.z - z); return d < b.r + q.r + 0.2 && d < Math.hypot(q.x - b.x, q.z - b.z) - 1e-6; });
    if (b.called && this.room(x, z) && this.room(x, z) === this.room(you.x, you.z)) { x = b.x; z = b.z; this.here(b, now); }
    else if (b.follow || b.way) [x, z] = this.turf(b, you).slide(b.x, b.z, x - b.x, z - b.z); else if (b.where !== "sky" && (bump || this.free(b, b.x, b.z) && !this.free(b, x, z))) { x = b.x; z = b.z; b.v = 0; b.goal = null; b.fast = false; b.until = now + 0.3; b.what = "look"; }
    if (you && b.where === "in" && near < b.r + 0.7) { const k = (b.r + 0.7 - near) * Math.min(1, dt * 6), u = x + (b.x - you.x) / (near || 1) * k, w = z + (b.z - you.z) / (near || 1) * k; if (this.turf(b).open(u, w)) { x = u; z = w; } }
    [x, z] = this.shove(b, x, z, dt, now);
    b.d += Math.hypot(x - b.x, z - b.z); b.x = x; b.z = z;
    if (b.y || b.kind === "horse" || b.kind === "dog") { if (b.where !== "sky") sink(b, this.land, dt); }
    if (b.where === "sky") b.y = HIGH + 1.2 * s(b.d * 0.09);
    const ang = you && near < 7 && b.where !== "sky" && !b.fast ? wrap(Math.atan2(you.x - b.x, you.z - b.z) - b.ry) : 0, to = Math.abs(ang) < 2 ? clamp(ang, -1, 1) : 0; b.look += (to - b.look) * Math.min(1, dt * 4);
    if (b.path) { const h = b.path[0], L = Math.hypot(b.x - h[0], b.z - h[1]); for (let u = 0.1; u <= L; u += 0.1) { b.path.unshift([h[0] + (b.x - h[0]) * u / L, h[1] + (b.z - h[1]) * u / L, h[2] + (b.y - h[2]) * u / L]); b.path.pop(); } }
  }
  shove(b, x, z, dt, now) {
    for (const p of b.where === "in" ? this.folks : []) {
      const dx = b.x - p.x, dz = b.z - p.z, on = dx * s(p.ry) + dz * c(p.ry), off = dx * c(p.ry) - dz * s(p.ry), room = b.r + 0.8;
      if (on < -b.r || on > 6 || Math.abs(off) > room) continue;
      for (const k of off < 0 ? [-1, 1] : [1, -1]) { const u = b.x + c(p.ry) * k * 4 * dt, w = b.z - s(p.ry) * k * 4 * dt; if (this.land.open(u, w) && !this.land.inside[this.land.cell(u, w)]) { x = u; z = w; b.goal = null; b.what = "go"; b.v = Math.max(b.v, b.walk); b.until = now + 0.5; break; } }
      break;
    }
    for (const q of b.where === "in" ? this.solids : []) {
      const u = x - q.x, w = z - q.z, L = Math.hypot(u, w) || 1, far = b.r + q.r; if (L < far) { const k = Math.min(far - L, 5 * dt), g = this.turf(b), to = g.slide(x, z, u / L * k, w / L * k); if (!g.inside[g.cell(...to)]) [x, z] = to; if (b.goal && L < far - 0.05) { b.goal = null; b.until = now; } }
    }
    return [x, z];
  }
  place(b, now, big, still) {
    const g = b.group, t = now + b.t0, { body } = b.rig; g.position.set(b.x, b.y, b.z); g.scale.setScalar(big * (SIZE[b.kind] || 1));
    if (body) {
      const h = b.path[0], off = Math.hypot(b.x - h[0], b.z - h[1]), p = (u) => { u = Math.max(0, (u - off) / 0.1); const i = Math.min(b.path.length - 2, Math.floor(u)), k = Math.min(1, u - i), a = i || u ? b.path[i] : h, q = b.path[i + 1]; return u ? [a[0] + (q[0] - a[0]) * k, a[1] + (q[1] - a[1]) * k, a[2] + (q[2] - a[2]) * k] : [b.x, b.z, b.y]; }, l = body.segs.map((_, i) => { const u = i * body.gap, a = p(u), q = p(u + 0.3), L = Math.hypot(a[0] - q[0], a[1] - q[1]) || 1, w = body.wave(u, b.d); return [a[0] - (a[1] - q[1]) / L * w - b.x, a[2] - b.y + (body.rise?.(u, b.d) || 0), a[1] + (a[0] - q[0]) / L * w - b.z]; });
      l.forEach((q, i) => { const j = body.segs[i], n = l[Math.max(0, i - 1)], m = l[Math.min(l.length - 1, i + 1)]; j.position.set(...q); j.rotation.order = "YXZ"; j.rotation.set(-Math.atan2(n[1] - m[1], Math.hypot(n[0] - m[0], n[2] - m[2])), Math.atan2(n[0] - m[0], n[2] - m[2]), 0); });
      b.rig.yaw = body.segs[0].rotation.y; for (const [j, q] of b.rig.dark || []) { j.position.set(q.position.x, 0.06 - b.y / big, q.position.z); j.rotation.y = q.rotation.y; }
    } else g.rotation.y = b.ry;
    b.act(b.what, t, b.d, b.v, b.look, still);
  }
  tick(now, { you = null, folks = [], solids = [], lane = [], seen = () => true, big = 1, still = false } = {}) {
    this.you = you; this.folks = folks; this.solids = solids; this.lane = lane; const t = now / 1000, dt = clamp(t - (this.last || t), 0, 0.15); this.last = t; let n = 0;
    for (const b of this.all) { if (b.mind) b.mind.step(this, b, dt, t, you, still); else if (!still) this.step(b, dt, t, you); b.group.visible = seen(b); if (b.group.visible) { n++; this.place(b, t, Math.min(big, b.fat || 9), still); } }
    return n;
  }
}
