
import { late } from "./bed.js";
import { makeCat } from "./cats.js";
import { PERCH } from "./nook.js";
import { clamp, soft, wrap } from "./zoo.js";
const TAU = Math.PI * 2, S = Math.sin, C = Math.cos;
const LIFE = { lino: { r: 0.5, walk: 1.05, run: 4, top: 1.25 }, poppy: { r: 0.34, walk: 1.4, run: 4.6, top: 0.85 } };
export const NAMES = { lino: "Lino", poppy: "Poppy" };
const HOPS = { low: [-0.55, 1.8], tent: [2.75, -0.04], ball: [-1.2, 2.25] };
const BALL = { x: -1.2, y: 0.13, z: 1.6, ry: 2.3 };
const BED = { lino: { x: PERCH.low.x - 0.14, y: PERCH.low.y + 0.02, z: PERCH.low.z, ry: -0.26 }, poppy: { x: PERCH.low.x + 0.3, y: PERCH.low.y + 0.1, z: PERCH.low.z - 0.05, ry: -0.9 } };
const SEE = 11.5, REACH = 3, ROAM = 14, FAR = 24;
const LOUD = 0.16, PURR = 3.6;
export class Cats {
  constructor({ nook, land, rnd = Math.random, was = null }) {
    Object.assign(this, { nook, rnd, land, ear: was?.ear || null, purr: was?.purr || null, mute: !!was?.mute });
    const same = was && Math.hypot(was.nook.x - nook.x, was.nook.z - nook.z) < 0.01 && Math.abs(was.nook.ry - nook.ry) < 0.01;
    for (const kind of ["lino", "poppy"]) {
      const b = this[kind] = was?.[kind] || Object.assign(makeCat(kind), LIFE[kind], { where: "in", d: 0, v: 0, t0: rnd() * 40, look: 0, follow: 0, tired: 0, fat: 1, near: 99 }); b.mind = this;
      if (!same || !b.perch && !b.hop && !land.open(b.x, b.z)) { b.job = null; b.set = false; }
    }
  }
  get all() { return [this.lino, this.poppy]; }
  spot({ x, y = 0, z, ry = 0 }) { const n = this.nook, c = C(n.ry), s = S(n.ry); return { x: n.x + x * c + z * s, y, z: n.z - x * s + z * c, ry: n.ry + ry }; }
  put(b, q, perch, what) { Object.assign(b, q, { perch, what, v: 0, hop: null, goal: null }); }
  settle(b, night) { b.set = true; b.job = null; b.night = night; if (night) this.put(b, this.spot(BED[b.kind]), "low", "curl"); else if (b === this.lino) this.put(b, this.spot(PERCH.low), "low", "loaf"); else this.put(b, this.spot(PERCH.tent), "tent", "sit"); }
  *stay(b, what, secs) { b.what = what; for (const end = this.t + secs; this.t < end;) yield; }
  *go(b, to, v = b.walk, near = 0.25) {
    const g = this.land, at = typeof to === "function" ? to : () => to, start = at(); if (!start) return false;
    let way = null, ask = 0; const end = this.t + 6 + 3 * Math.hypot(start[0] - b.x, start[1] - b.z) / v;
    for (;;) {
      const q = at(); if (!q || this.t > end) return false;
      const L = Math.hypot(q[0] - b.x, q[1] - b.z); if (L < near) return true;
      if (g.clear([b.x, b.z], q, 0.3)) way = null; else if (this.t > ask) { ask = this.t + 1.5; way = g.path([b.x, b.z], q); if (!way) return false; }
      while (way?.length > 1 && Math.hypot(way[0][0] - b.x, way[0][1] - b.z) < 0.5) way.shift();
      b.what = "go"; b.want = [...(way ? way[0] : q), v * (way ? 1 : clamp(L / 0.6, 0.35, 1))]; yield;
    }
  }
  *hop(b, q, perch, up = 0.35, secs = 0.55) {
    const from = [b.x, b.y, b.z, b.ry], turn = wrap(Math.atan2(q.x - b.x, q.z - b.z) - b.ry), t0 = this.t; b.what = "look"; b.v = 0;
    while (this.t < t0 + 0.25) { b.ry = from[3] + turn * soft(clamp((this.t - t0) / 0.25, 0, 1)); yield; }
    b.hop = true; b.perch = perch; b.what = "go"; const ry = b.ry, t1 = this.t;
    for (let k = 0; k < 1;) { k = clamp((this.t - t1) / secs, 0, 1); b.x = from[0] + (q.x - from[0]) * k; b.z = from[2] + (q.z - from[2]) * k; b.y = from[1] + (q.y - from[1]) * soft(k) + up * S(k * Math.PI); b.d += 0.02; if (k < 1) yield; }
    b.hop = false; const to = q.ry === undefined ? 0 : wrap(q.ry - ry), t2 = this.t; b.what = "look";
    while (to && this.t < t2 + 0.4) { b.ry = ry + to * soft(clamp((this.t - t2) / 0.4, 0, 1)); yield; }
    if (to) b.ry = q.ry; b.y = q.y;
  }
  foot(perch) { const [x, z] = HOPS[perch === "high" ? "low" : perch], q = this.spot({ x, z }); return [q.x, q.z]; }
  *down(b) { if (!b.perch) return; if (b.perch === "high") yield* this.hop(b, this.spot(PERCH.low), "low"); const [x, z] = this.foot(b.perch); yield* this.hop(b, { x, y: 0, z }, null, b.perch === "tent" ? 0.12 : 0.2); }
  *up(b, perch, q = this.spot(PERCH[perch])) {
    if (b.perch === perch) { if (Math.hypot(b.x - q.x, b.z - q.z) > 0.05) yield* this.hop(b, q, perch, 0.05, 0.4); return; }
    if (perch === "high") { yield* this.up(b, "low"); yield* this.hop(b, q, "high"); return; }
    yield* this.down(b); const at = this.foot(perch);
    if (!(yield* this.go(b, at, b.walk * 1.3, 0.3)) && !(yield* this.go(b, at, b.run, 0.3))) { while (this.shown(b)) yield* this.stay(b, "sit", 3); }
    yield* this.hop(b, q, perch, perch === "tent" ? 0.12 : 0.4);
  }
  near(b, far = ROAM, close = 3) {
    const n = this.nook; for (let i = 0; i < 60; i++) { const a = this.rnd() * TAU, L = close + (far - close) * this.rnd(), x = n.x + S(a) * L, z = n.z + C(a) * L; if (this.zoo.free(b, x, z) && !(this.zoo.lane || []).some((q) => Math.hypot(q[0] - x, q[1] - z) < 3)) return [x, z]; }
    return null;
  }
  *lino$() {
    const b = this.lino, r = this.rnd; if (!b.perch) yield* this.up(b, "low");
    for (;;) {
      yield* this.stay(b, "loaf", 22 + 26 * r()); yield* this.stay(b, "wash", 6 + 5 * r()); const k = r();
      if (k < 0.62) {
        yield* this.stay(b, "sit", 1.2); yield* this.down(b);
        for (let i = 2 + Math.floor(r() * 2); i > 0; i--) { const q = this.near(b); if (q && (yield* this.go(b, q))) yield* this.stay(b, ["sit", "wash", "loaf", "sit"][Math.floor(r() * 4)], 5 + 6 * r()); }
        yield* this.up(b, "low");
      } else if (k < 0.8) { yield* this.up(b, "high"); yield* this.stay(b, "loaf", 20 + 20 * r()); yield* this.up2(b); }
    }
  }
  *up2(b) { yield* this.hop(b, this.spot(PERCH.low), "low", 0.15); }
  *poppy$() {
    const b = this.poppy, r = this.rnd;
    for (;;) {
      const l = this.lino; if (!l.perch && !l.hop && l.what === "go" && this.apart() < 16) { yield* this.ambush(b, l); continue; }
      const k = r();
      if (k < 0.34) { yield* this.up(b, "tent"); yield* this.until(b, r() < 0.75 ? "sit" : "loaf", 9 + 9 * r(), () => !l.perch && !l.hop && l.what === "go"); }
      else if (k < 0.62) yield* this.bat(b);
      else { yield* this.down(b); for (let i = 3 + Math.floor(r() * 3); i > 0; i--) { const q = this.near(b, 9, 2.8); if (q) yield* this.go(b, q, r() < 0.7 ? b.run : b.walk, 0.5); if (r() < 0.4) { this.wind(b); yield* this.stay(b, "pounce", 3.1); } } yield* this.stay(b, r() < 0.5 ? "sit" : "belly", 4 + 4 * r()); }
    }
  }
  apart() { const { lino: l, poppy: p } = this; return Math.hypot(l.x - p.x, l.z - p.z); }
  wind(b) { b.t0 = 3.2 - this.t % 3.2; }
  *until(b, what, secs, ok) { b.what = what; for (const end = this.t + secs; this.t < end && !ok();) yield; }
  *bat(b) { yield* this.down(b); if (!(yield* this.go(b, this.foot("ball"), b.run * 0.7, 0.25))) return; yield* this.hop(b, this.spot(BALL), "ball", 0.05, 0.4); yield* this.stay(b, "beg", 7 + 6 * this.rnd()); }
  *ambush(b, l) {
    const loose = () => !l.perch && !l.hop && !l.called, tail = (k) => [l.x - S(l.ry) * k, l.z - C(l.ry) * k]; yield* this.down(b);
    if (!(yield* this.go(b, () => (loose() ? tail(2.1) : null), 2.6, 0.45)) || !loose() || !this.land.clear([b.x, b.z], [l.x, l.z], 0.3)) { yield* this.stay(b, "sit", 2.5); return; }
    l.job = this.sniff(l); this.wind(b); const t0 = this.t; b.what = "pounce"; let hit = false; let to = null; const from = [b.x, b.z], a0 = b.ry;
    while (this.t < t0 + 2.75) {
      const u = this.t - t0, k = soft(clamp((u - 1.95) / 0.6, 0, 1)), a = Math.atan2(l.x - from[0], l.z - from[1]); if (!hit) b.ry = a0 + wrap(a - a0) * soft(clamp(u / 0.5, 0, 1));
      if (k > 0) { to ||= tail(0.95); const p = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k]; if (this.land.open(...p)) [b.x, b.z] = p; }
      if (u > 2.35 && !hit) { hit = true; if (loose()) l.job = this.startled(l, b); } yield;
    }
    yield* this.stay(b, "sit", 2); yield* this.stay(b, "belly", 4.5);
  }
  *sniff(l) { yield* this.stay(l, "look", 6); }
  *startled(l, b) {
    const a = l.ry, d = wrap(Math.atan2(b.x - l.x, b.z - l.z) - a), t0 = this.t; l.what = "look"; l.hop = true;
    for (let u = 0; u < 0.6;) { u = this.t - t0; l.y = u < 0.45 ? 0.4 * S(u / 0.45 * Math.PI) : 0; l.ry = a + d * soft(clamp(u / 0.55, 0, 1)); yield; }
    l.y = 0; l.hop = false; yield* this.stay(l, "look", 0.6); yield* this.stay(l, "sit", 2.4); yield* this.stay(l, "wash", 5); yield* this.up(l, "low");
  }
  *greet(b) {
    const end = this.t + 40, r = this.rnd; b.follow = 1; yield* this.down(b);
    const front = () => { const y = this.you; if (!y || !this.fine(y)) return null; const a = Math.atan2(b.x - y.x, b.z - y.z), f = y.yaw === undefined ? a : Math.PI - y.yaw, c = f + clamp(wrap(a - f), -0.35, 0.35), q = [y.x + S(c) * 2.2, y.z + C(c) * 2.2]; return this.land.open(...q) ? q : [y.x + S(a) * 2.2, y.z + C(a) * 2.2]; };
    let i = 0; while (this.t < end) {
      if (!(yield* this.go(b, front, b.run, 0.6))) break;
      yield* this.face(b); if (!this.beside(3.6)) continue;
      const what = ["sit", "rub", "belly", "sit"][i++ % 4]; yield* this.until(b, what, what === "belly" ? 5 : 3, () => !this.beside(4.4));
    }
    b.follow = 0; b.tired = this.t + 40 + 20 * r();
  }
  fine(y) { return !this.land.inside[this.land.cell(y.x, y.z)] && Math.hypot(y.x - this.nook.x, y.z - this.nook.z) < FAR; }
  beside(far) { const { you: y, poppy: b } = this; return !!y && this.fine(y) && Math.hypot(y.x - b.x, y.z - b.z) < far; }
  *face(b) { const y = this.you; if (!y) return; const a = b.ry, d = wrap(Math.atan2(y.x - b.x, y.z - b.z) - a), t0 = this.t; b.what = "look"; while (this.t < t0 + 0.35) { b.ry = a + d * soft(clamp((this.t - t0) / 0.35, 0, 1)); yield; } }
  *night$(b) { b.called = true; yield* this.up(b, "low", this.spot(BED[b.kind])); b.called = false; for (;;) yield* this.stay(b, "curl", 60); }
  *dodge$(b, q) { yield* this.go(b, [q.x, q.z], b.run); yield* this.stay(b, "look", 1.5); }
  *petted(b) { const asleep = b.what === "curl"; if (!b.perch) yield* this.face(b); yield* this.stay(b, asleep ? "curl" : b.perch ? "purr" : b === this.poppy && this.rnd() < 0.5 ? "belly" : "rub", PURR + 0.6); }
  at(w) {
    if (!w?.on || w.dive || w.armed || w.fly?.on || w.ride?.on || w.drive?.on) return null; let best = null, top = 0.5;
    for (const b of this.all) { const dx = b.x - w.x, dz = b.z - w.z, d = Math.hypot(dx, dz), off = Math.abs(wrap(Math.atan2(dx, -dz) - w.yaw)) * Math.min(1, d); if (d < REACH && off < top && !b.hop) { top = off; best = b; } }
    return best;
  }
  pet(b) {
    if (b.hop || b.petting > this.t) return; b.petting = this.t + PURR; b.follow = 0; b.job = this.petted(b); this.sound(b);
  }
  sound(b) {
    if (!LOUD || this.mute || typeof AudioContext === "undefined") return;
    try {
      const a = this.ear ||= new AudioContext(); if (a.state !== "running") a.resume().catch(() => {});
      this.purr ||= (() => { const e = a.createBuffer(1, a.sampleRate * PURR, a.sampleRate), l = e.getChannelData(0); let low = 0, low2 = 0; for (let i = 0; i < l.length; i++) { const t = i / a.sampleRate, u = t % 1.3, f = u < 0.62 ? 25 : 22, beat = Math.max(0, S(TAU * f * t)) ** 3, air = u < 0.62 ? S(u / 0.62 * Math.PI) : 0.75 * S((u - 0.62) / 0.68 * Math.PI); low += 0.055 * (Math.random() * 2 - 1 - low); low2 += 0.12 * (low - low2); l[i] = (low2 * 9 + 0.25 * S(TAU * 62 * t)) * beat * Math.max(0, air) * Math.min(1, t * 5, (PURR - t) * 3); } return e; })();
      const s = a.createBufferSource(), g = a.createGain(); s.buffer = this.purr; s.playbackRate.value = b === this.poppy ? 1.3 : 1; g.gain.value = LOUD * (b === this.poppy ? 0.8 : 1); s.connect(g).connect(a.destination); s.start();
    } catch { this.mute = true; }
  }
  step(zoo, b, dt, now, you, still = false, ms = campusNow()) {
    this.zoo = zoo; this.t = now; this.you = you; const night = late(ms, b === this.lino ? 0.1 : 0.5);
    if (!b.set || still && b.night !== night) return this.settle(b, night); if (still) return;
    b.near = you ? Math.hypot(you.x - b.x, you.z - b.z) : 99;
    if (night !== b.night && !b.hop) { b.night = night; b.follow = 0; b.job = null; }
    const loose = !b.perch && !b.hop && b.y < 0.01;
    if (b === this.poppy && !night && !b.follow && now > b.tired && !b.hop && b.y < 0.5 && b.near < SEE && !(b.petting > now) && this.fine(you) && !zoo.land.blocked(b.x, b.z, you.x, you.z)) b.job = this.greet(b);
    if (loose && !(b.dodge > now) && zoo.lane.some((q) => Math.hypot(q[0] - b.x, q[1] - b.z) < b.r + 2)) { zoo.aside(b, now); if (b.goal) { b.job = this.dodge$(b, b.goal); b.goal = null; b.follow = 0; } }
    b.want = null; if (b.job?.next().done !== false) { b.job = night ? this.night$(b) : b === this.lino ? this.lino$() : this.poppy$(); b.job.next(); }
    const w = b.want; let v = 0; if (w) { const d = wrap(Math.atan2(w[0] - b.x, w[1] - b.z) - b.ry); b.ry += clamp(d * 5, -6, 6) * dt; v = w[2] * clamp(1.2 - Math.abs(d), 0.05, 1); }
    b.v += (v - b.v) * (1 - Math.exp(-dt / 0.14)); if (b.v < 0.02 || !w) b.v = 0;
    if (!b.perch && !b.hop && b.y < 0.01) {
      let [x, z] = b.v ? this.land.slide(b.x, b.z, S(b.ry) * b.v * dt, C(b.ry) * b.v * dt) : [b.x, b.z];
      const hit = b.v && zoo.all.find((q) => { if (q === b || q.where === "sky" || q.perch) return false; const d = Math.hypot(q.x - x, q.z - z), far = q.mind ? 0.55 : b.r + q.r + 0.1; return d < far && d < Math.hypot(q.x - b.x, q.z - b.z); });
      if (hit) { const u = x - hit.x, k = z - hit.z, L = Math.hypot(u, k) || 1, far = hit.mind ? 0.55 : b.r + hit.r + 0.1, side = S(b.ry) * k - C(b.ry) * u > 0 ? 1 : -1; [x, z] = this.land.slide(b.x, b.z, (u / L * 0.4 + k / L * side) * b.v * dt, (k / L * 0.4 - u / L * side) * b.v * dt); if (Math.hypot(x - hit.x, z - hit.z) < Math.min(far, Math.hypot(b.x - hit.x, b.z - hit.z)) - 1e-6) [x, z] = [b.x, b.z]; }
      const l = this.lino, L = Math.hypot(x - l.x, z - l.z); if (b !== l && !l.perch && !l.hop && L < 0.6) { const k = Math.min(0.6 - L, 1.6 * dt); [x, z] = this.land.slide(x, z, (L ? (x - l.x) / L : 1) * k, (L ? (z - l.z) / L : 0) * k); }
      if (you && b.near < b.r + 0.7) { const k = (b.r + 0.7 - b.near) * Math.min(1, dt * 6); [x, z] = this.land.slide(x, z, (b.x - you.x) / (b.near || 1) * k, (b.z - you.z) / (b.near || 1) * k); }
      [x, z] = zoo.shove(b, x, z, dt, now); b.d += Math.hypot(x - b.x, z - b.z); b.x = x; b.z = z;
    }
    const ang = you && b.near < 7 && b.what !== "go" ? wrap(Math.atan2(you.x - b.x, you.z - b.z) - b.ry) : 0, to = Math.abs(ang) < 2 ? clamp(ang, -0.8, 0.8) : 0; b.look += (to - b.look) * Math.min(1, dt * 4);
    b.fat += ((b.perch || b.hop ? 1.2 : 9) - b.fat) * Math.min(1, dt * 5);
  }
  shown(b) { return b.group.visible; }
}
