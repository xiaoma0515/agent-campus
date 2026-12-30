
export function unwrap({ P, N, C, I, cell, limit = 8192 }) {
  const nt = I.length / 3, ids = new Map(), at = new Int32Array(P.length / 3), num = (m, k, v) => { const o = m.get(k); if (o !== undefined) return o; m.set(k, v); return v; };
  for (let i = 0; i < at.length; i++) at[i] = num(ids, `${Math.round(P[i * 3] * 500)},${Math.round(P[i * 3 + 1] * 500)},${Math.round(P[i * 3 + 2] * 500)}`, ids.size);
  const up = Int32Array.from({ length: nt }, (_, i) => i), top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, seen = new Map(), nn = new Float32Array(nt * 3), area = new Float32Array(nt);
  for (let t = 0; t < nt; t++) {
    const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1, q = `${Math.round(x / l * 200)},${Math.round(y / l * 200)},${Math.round(z / l * 200)}`;
    nn[t * 3] = x / l; nn[t * 3 + 1] = y / l; nn[t * 3 + 2] = z / l; area[t] = l / 2;
    for (const v of [a, b, c]) { const o = num(seen, `${at[v / 3]}|${q}`, t); if (o !== t) up[top(t)] = top(o); }
  }
  const sheets = new Map();
  for (let t = 0; t < nt; t++) { const r = top(t), o = sheets.get(r) || sheets.set(r, { a: 0, l: [] }).get(r); o.a += area[t]; o.l.push(t); }
  const flat = [], loose = [];
  for (const [r, o] of sheets) {
    const n = [nn[r * 3], nn[r * 3 + 1], nn[r * 3 + 2]], dot = (p, q) => P[p] * q[0] + P[p + 1] * q[1] + P[p + 2] * q[2];
    if (o.a < 0.05 || n[1] < -0.9) { loose.push(...o.l); continue; }
    let best = 0, u = null;
    for (const t of o.l.slice(0, 40)) for (let e = 0; e < 3; e++) {
      const a = I[t * 3 + e] * 3, b = I[t * 3 + (e + 1) % 3] * 3, d = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], l = Math.hypot(...d), k = l * (d.filter((x) => Math.abs(x) > 1e-4).length === 1 ? 3 : 1);
      if (k > best) { best = k; u = d.map((x) => x / l); }
    }
    const w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const t of o.l) for (let e = 0; e < 3; e++) { const a = I[t * 3 + e] * 3, x = dot(a, u), y = dot(a, w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (Math.min(x1 - x0, y1 - y0) < 0.06 || Math.max(x1 - x0, y1 - y0) < 0.3) { loose.push(...o.l); continue; }
    flat.push({ l: o.l, u, w, n, d: dot(I[o.l[0] * 3] * 3, n), x0, y0, W0: x1 - x0, H0: y1 - y0, dot });
  }
  const idx = new Uint32Array(I.length), src = [], own = new Map();
  const vert = (m, a) => { let v = m.get(a); if (v === undefined) { v = src.length; m.set(a, v); src.push(a); } return v; };
  for (const t of loose) for (let e = 0; e < 3; e++) idx[t * 3 + e] = vert(own, I[t * 3 + e]);
  const nd = src.length;
  for (const c of flat) { const m = new Map(); c.v0 = src.length; for (const t of c.l) for (let e = 0; e < 3; e++) idx[t * 3 + e] = vert(m, I[t * 3 + e]); c.v1 = src.length; }
  let wide, tall, dots;
  for (let k = cell; ; k *= 1.25) {
    for (const c of flat) { c.c = Math.max(k, c.W0 / 2000, c.H0 / 2000, Math.sqrt(c.W0 * c.H0 / 4e5)); c.W = Math.ceil(c.W0 / c.c) + 3; c.H = Math.ceil(c.H0 / c.c) + 3; }
    flat.sort((a, b) => b.H - a.H);
    wide = Math.min(4096, Math.max(64, flat.reduce((a, c) => Math.max(a, c.W), 0), Math.ceil(Math.sqrt(flat.reduce((a, c) => a + c.W * c.H, nd)))));
    let x = 0, y = 0, row = 0;
    for (const c of flat) { if (x + c.W > wide) { x = 0; y += row; row = 0; } c.x = x; c.y = y; x += c.W; row = Math.max(row, c.H); }
    dots = y + row; tall = dots + Math.max(1, Math.ceil(nd / wide));
    if (tall <= limit || k > cell * 20) break;
  }
  const n = src.length, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), lm = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let j = 0, a = src[i] * 3; j < 3; j++) { pos[i * 3 + j] = P[a + j]; nor[i * 3 + j] = N[a + j]; col[i * 3 + j] = C[a + j]; }
  for (let i = 0; i < nd; i++) { lm[i * 3] = (i % wide + 0.5) / wide; lm[i * 3 + 1] = (dots + Math.floor(i / wide) + 0.5) / tall; }
  const qp = [], qn = [], ql = [], qi = [];
  for (const c of flat) {
    for (let i = c.v0; i < c.v1; i++) { const a = src[i] * 3; lm[i * 3] = (c.x + (c.dot(a, c.u) - c.x0) / c.c + 1.5) / wide; lm[i * 3 + 1] = (c.y + (c.dot(a, c.w) - c.y0) / c.c + 1.5) / tall; lm[i * 3 + 2] = 1; }
    const b = qp.length / 3;
    for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const s = c.x0 + (i * c.W - 1.5) * c.c, t = c.y0 + (j * c.H - 1.5) * c.c;
      for (let k = 0; k < 3; k++) { qp.push(c.u[k] * s + c.w[k] * t + c.n[k] * c.d); qn.push(c.n[k]); }
      ql.push((c.x + i * c.W) / wide, (c.y + j * c.H) / tall, 1);
    }
    qi.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  return { wide, tall, nd, src: Uint32Array.from(src), pos, nor, col, lm, idx, quads: { pos: Float32Array.from(qp), nor: Float32Array.from(qn), lm: Float32Array.from(ql), idx: Uint32Array.from(qi) } };
}
if (typeof WorkerGlobalScope !== "undefined") onmessage = ({ data }) => {
  const out = data.map((x) => x && unwrap(x));
  postMessage(out, out.flatMap((x) => (x ? [x.src, x.pos, x.nor, x.col, x.lm, x.idx, ...Object.values(x.quads)].map((a) => a.buffer) : [])));
};
