
const NORMAL = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }, OTHER = { n: "s", s: "n", w: "e", e: "w" };
const THIN = [1, 0.85, 0.7, 0.55, 0.45], ACROSS = 24, SIGHT = 60, DEEP = 9, MOVE = 0.12, NEAR = 1.2, STEP = 0.25, BESIDE = 5.5;
export function faceDoors(halls, lone, yard, gates, { inside, nearest }) {
  const out = halls.map(() => ({})), more = halls.map(() => []), all = [...halls, ...lone, ...yard], flat = (f) => (NORMAL[f][0] ? 0 : 1);
  const hit = (h, x, z, k) => h.rooms.some((r, i) => { const b = h.around[i]; return x > b[0] - k && x < b[2] + k && z > b[1] - k && z < b[3] + k && (inside([x, z], r) || nearest(r, [x, z]).d < k); });
  const look = (h, f) => {
    if ((h.faces ||= {})[f]) return h.faces[f];
    h.around ||= h.rooms.map((r) => [0, 1].map((c) => Math.min(...r.map((q) => q[c]))).concat([0, 1].map((c) => Math.max(...r.map((q) => q[c])))));
    const i = flat(f) ? 0 : 1, [nx, nz] = NORMAL[f], sign = NORMAL[f][1 - i], from = Math.floor(h.box[i]), l = [];
    for (let t = from; t <= h.box[i + 2]; t += STEP) {
      let far = -Infinity; h.out.forEach((a, k) => { const b = h.out[(k + 1) % h.out.length]; if (a[i] > t !== b[i] > t) far = Math.max(far, sign * (a[1 - i] + (b[1 - i] - a[1 - i]) * (t - a[i]) / (b[i] - a[i]))); });
      const x = i ? sign * far : t, z = i ? t : sign * far;
      l.push({ x, z, ok: [0.8, 1.8, 2.8].every((d) => !h.shut(x + nx * d, z + nz * d)) && [0.8, 1.6, 2.4].every((d) => inside([x - nx * d, z - nz * d], h.out) && !hit(h, x - nx * d, z - nz * d, 0.5)) });
    }
    return (h.faces[f] = { from, l });
  };
  const can = (h, f, t, gap) => {
    const { from, l } = look(h, f), c = Math.round((t - from) / STEP), n = Math.ceil(gap / 2 / STEP), q = l[c], [nx, nz] = NORMAL[f]; if (!q || !l[c - n] || !l[c + n]) return null;
    for (let k = c - n; k <= c + n; k++) { if (!l[k].ok) return null; if (k < c + n) { const u = l[k + 1].x - l[k].x, v = l[k + 1].z - l[k].z; if (Math.abs(flat(f) ? u : v) / Math.hypot(u, v) < 0.93) return null; } }
    if (q.v === undefined) { q.v = Math.min(...[-1.1, 0, 1.1].map((u) => { let v = 2.4; while (v < DEEP && !hit(h, q.x - nx * v + nz * u, q.z - nz * v + nx * u, 0.4)) v += 0.4; return v; })); q.s = nearest(h.out, [q.x, q.z]).s; }
    return { s: q.s, x: q.x, z: q.z, d: 0, gap, side: f, v: q.v };
  };
  const open = (a, b, skip) => { const x0 = Math.min(a.x, b.x) - 0.5, x1 = Math.max(a.x, b.x) + 0.5, z0 = Math.min(a.z, b.z) - 0.5, z1 = Math.max(a.z, b.z) + 0.5; return !all.some((h) => !skip.includes(h) && h.box[0] < x1 && x0 < h.box[2] && h.box[1] < z1 && z0 < h.box[3]); };
  const span = (f, a, b) => { const i = flat(f) ? 0 : 1, l = []; for (let t = Math.ceil(Math.max(a[i], b[i])); t <= Math.min(a[i + 2], b[i + 2]); t += 0.5) l.push(t); return l; };
  const across = (f, a, b) => { const [nx, nz] = NORMAL[f]; return nx > 0 ? b[0] - a[2] : nx < 0 ? a[0] - b[2] : nz > 0 ? b[1] - a[3] : a[1] - b[3]; };
  const room = (i, f, p) => p && [out[i][f], ...more[i].filter((q) => q.side === f)].every((q) => !q || Math.hypot(q.x - p.x, q.z - p.z) - (q.gap + p.gap) / 2 > BESIDE) && p;
  const pairs = halls.flatMap((a, i) => halls.flatMap((b, j) => (j > i ? "nswe".split("").map((f) => ({ i, j, f, d: across(f, a.box, b.box) })) : []))).filter((p) => p.d > 0 && p.d < ACROSS).sort((p, q) => p.d - q.d);
  for (const { i, j, f } of pairs) {
    const a = halls[i], b = halls[j], g = OTHER[f], l = span(f, a.box, b.box); if (!l.length || [[i, f], [j, g]].some(([k, q]) => out[k][q] && !halls[k].many)) continue;
    const wants = [a.front === f && a.want, b.front === g && b.want].filter(Number.isFinite), mid = wants.length ? wants.reduce((m, v) => m + v, 0) / wants.length : (l[0] + l.at(-1)) / 2;
    for (const k of THIN) {
      let best = null, top = -Infinity;
      for (const t of l) { const p = room(i, f, can(a, f, t, a.wide(f) * k)), q = p && room(j, g, can(b, g, t, b.wide(g) * k)), v = q ? Math.min(p.v, q.v) + (p.v + q.v) * 0.25 - Math.abs(t - mid) * MOVE : -Infinity; if (v > top && open(p, q, [a, b])) { top = v; best = [p, q]; } }
      if (best) { [[i, f], [j, g]].forEach(([n, q], e) => { if (out[n][q]) more[n].push(best[e]); else out[n][q] = best[e]; }); break; }
    }
  }
  halls.forEach((h, i) => {
    for (const f of "nswe") if (!out[i][f]) {
      const c = flat(f) ? 0 : 1, aims = [...gates.map((q) => ({ t: [q.x, q.z][c], box: [q.x, q.z, q.x, q.z], q })), ...lone.map((o) => ({ t: (o.box[c] + o.box[c + 2]) / 2, box: o.box, o }))].filter((e) => { const d = across(f, h.box, e.box); return d > 0 && d < (e.q ? SIGHT : ACROSS) && e.t > h.box[c] && e.t < h.box[c + 2]; }).sort((p, q) => across(f, h.box, p.box) - across(f, h.box, q.box));
      for (const { t, o, q: gate } of aims) {
        const see = (p) => open(p, gate || (flat(f) ? { x: p.x, z: (o.box[1] + o.box[3]) / 2 } : { x: (o.box[0] + o.box[2]) / 2, z: p.z }), [h, o]);
        let best = null, off = Infinity;
        for (const k of THIN.slice(0, 4)) {
          let p0 = null, e0 = Infinity;
          for (let u = Math.ceil(h.box[c]); u <= h.box[c + 2]; u += 0.5) { const e = Math.abs(u - t), p = e < e0 && can(h, f, u, h.wide(f) * k); if (p && see(p)) { e0 = e; p0 = p; } }
          if (p0 && (!best || e0 < NEAR)) { off = e0; best = p0; }
          if (off < NEAR) break;
        }
        if (best && off < 8) { out[i][f] = best; break; }
      }
    }
  });
  return out.map((set, i) => ({ set, more: more[i] }));
}
