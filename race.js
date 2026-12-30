
import { late } from "./bed.js";
import { along, lengths } from "./walk.js";
import { LAWN } from "./map3d.js";
import { HALF, KERB } from "./track.js";
import { makeGhost, Toys } from "./racekit.js";
import { RaceHud } from "./racehud.js";
export const LAPS = 3;
const TOP = 36, CRUISE = 24, PUSH = 43, MUD = 12, HURT = 14;
const SIDE = 22, YAW = 1.15;
const MINE = { s: -13, off: -3.2 }, HIS = { s: -11.4, off: 3.2 }, GRID = [-34, -3];
const LAMP = 0.6, BLOW = 3, SORE = 2, SPIN = 1.5;
const AHEAD = 70, BEHIND = 30, BACK = 12;
const KEPT = "race";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, soft = (k) => { k = clamp(k); return k * k * (3 - 2 * k); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function layout(lap) {
  const l = []; for (let i = 0; i < 5; i++) { let s = lap.L * (0.1 + i * 0.19); for (let k = 0; k < 60 && Math.abs(lap.bend(s)) > 1 / 90; k++) s += 2; [-4, 0, 4].forEach((off, j) => l.push({ kind: (i + j) % 2 ? "loaf" : "nos", s, off, gone: 0 })); }
  return l;
}
export class Rival {
  constructor(l, lap, lv, rnd = Math.random) { Object.assign(this, { l, lap, lv, rnd, s: 0, off: HIS.off, v: 0, vo: 0, want: 0, think: 0, item: "", hold: 0, boost: 0, hurt: 0, spin: 0, mode: "wait", laps: [], out: null, t: 0 }); this.top = 30.5 + 0.7 * lv; this.side = 14.5 + 0.9 * lv; }
  take(s, off = HIS.off) {
    const { l } = this; if (l.duel?.on) l.duel.stop(); if (l.hop) l.drop(); Object.assign(l, { what: "drive", mad: null, hold: null, trip: null, plan: null, way: null, hurry: false, slid: -9, race: this }); this.s = s; this.off = off; this.v = this.vo = 0; this.put(0);
  }
  corner(s, side = this.side) { let v = 99; for (let u = 0; u < 75; u += 3) v = Math.min(v, Math.sqrt(side / Math.max(1e-4, Math.abs(this.lap.bend(s + u))) + 2 * 9 * u)); return v; }
  put(dt) {
    const { l, lap } = this, q = l.auto, a = this.path || lap.at(this.s, this.off), turn = this.spin > 0 ? -Math.PI * 2 * soft(1 - this.spin / SPIN) : 0; q.x = a.x; q.z = a.z; q.ry = a.ry - (this.path ? 0 : Math.atan2(this.vo, Math.max(6, this.v))) + turn;
    const was = q.v; q.v = this.v; q.d += this.v * dt; q.bend += ((this.path ? 0 : -lap.bend(this.s)) - q.bend) * Math.min(1, dt * 8); const e = Math.min(1, dt * 6), g = dt ? (q.v - was) / dt : 0; l.dip += (clamp(-g * 0.003, -0.02, 0.028) - l.dip) * e; l.lean += (clamp(-q.bend * q.v * q.v * 0.0015, -0.035, 0.035) - l.lean) * e; [l.x, l.z] = [q.x, q.z];
  }
  step(dt, me, items = []) {
    const { lap } = this; this.t += dt; let fire = false; for (const k of ["boost", "hurt", "spin", "hold"]) this[k] = Math.max(0, this[k] - dt);
    if (this.mode === "wait") { this.v = this.vo = 0; this.put(dt); return false; }
    if (this.mode === "in") {
      const left = HIS.s - this.s, want = Math.min(20, this.corner(this.s), Math.sqrt(2 * 5 * Math.max(0, left)) + 0.2); this.v += clamp(want - this.v, -14 * dt, 7 * dt); const d = Math.min(left, this.v * dt); this.s += d; this.off += (HIS.off - this.off) * (1 - Math.exp(-dt * 1.5));
      if (left - d < 0.02) { this.mode = "wait"; this.v = 0; } this.put(dt); return false;
    }
    if (this.mode === "off") { this.leave(dt); return false; }
    let want = this.mode === "away" ? Math.min(16, this.corner(this.s, 9)) : Math.min(this.top, this.corner(this.s));
    if (me && this.mode === "run") {
      const gap = this.s - me.s; want *= gap > 60 ? 0.86 : gap > 25 ? 0.94 : gap < -60 ? 1.06 : 1;
      if ((this.think -= dt) < 0) { this.think = 0.5 + 0.7 * this.rnd(); this.want = clamp(lap.bend(this.s + 18) * 110, -3.4, 3.4); }
      const near = items.filter((q) => !(q.gone > 0)).map((q) => ({ q, d: lap.step(this.s, q.s) })).filter(({ d }) => d > 4 && d < 45).sort((a, b) => a.d - b.d || Math.abs(a.q.off - this.off) - Math.abs(b.q.off - this.off))[0]; if (near && !this.item) this.want = near.q.off;
      const d = lap.step(me.s, this.s), side = this.off - me.off; if (d < 9 && d > -16 && Math.abs(side) < 3.6) this.want = me.off + (me.off > 1.2 ? -4 : me.off < -1.2 ? 4 : side >= 0 ? 4 : -4);
      if (this.item === "nos" && this.hold <= 0 && Math.abs(lap.bend(this.s)) < 1 / 150 && this.corner(this.s + 25) > 34) { this.item = ""; this.boost = BLOW * 0.8; }
      if (this.item === "loaf" && this.hold <= 0 && this.spin <= 0 && Math.abs(gap) > 9 && Math.abs(gap) < 45) { this.item = ""; fire = true; }
    } else if (this.mode === "away") this.want = 3;
    if (this.boost > 0) want = Math.min(this.corner(this.s), this.top + 6); if (this.spin > 0) want = Math.min(want, 9); else if (this.hurt > 0) want = Math.min(want, 18);
    this.v += clamp(want - this.v, -(this.spin > 0 ? 20 : 12) * dt, (this.boost > 0 ? 14 : 8.6) * dt); this.s += this.v * dt;
    const to = clamp((clamp(this.want, -HALF + 1.6, HALF - 1.6) - this.off) * 1.3, -4.5, 4.5) * clamp(this.v / 12); this.vo += (to - this.vo) * (1 - Math.exp(-dt * 5)); this.off += this.vo * dt; this.put(dt); return fire;
  }
  leave(dt) {
    const { l } = this, w = this.out; this.v += clamp(7 - this.v, -6 * dt, 4 * dt); w.u += this.v * dt; const a = along(w.p, w.len, w.u), b = along(w.p, w.len, w.u + 1.5), c = along(w.p, w.len, w.u - 1.5); if (w.u < w.L - 2) this.path = { x: a[0], z: a[1], ry: Math.atan2(b[0] - c[0], b[1] - c[1]) }; this.put(dt);
    if (w.u >= w.L - 2) { this.free(); l.auto.v = 0; }
  }
  free() { const { l } = this; l.race = null; Object.assign(l, { what: "drive", trip: null, plan: null, wait: 0, tries: 0 }); }
}
export function wayBack({ lap, ramp }) {
  const { a, b, dir } = ramp, p0 = lap.at(ramp.s - 17, 2), c = [b[0] - dir[0] * -1.5, b[1] - dir[1] * -1.5], d = [b[0] - dir[0] * 11, b[1] - dir[1] * 11], e = [a[0] - dir[0] * 5, a[1] - dir[1] * 5], p = [];
  for (let i = 0; i <= 24; i++) { const t = i / 24, u = 1 - t; p.push([u * u * p0.x + 2 * u * t * c[0] + t * t * d[0], u * u * p0.z + 2 * u * t * c[1] + t * t * d[1]]); } for (let i = 1; i <= 12; i++) p.push([mix(d[0], e[0], i / 12), mix(d[1], e[1], i / 12)]);
  const len = lengths(p); return { p, len, L: len.at(-1), u: 0 };
}
export class Race {
  constructor(map) { Object.assign(this, { map, lap: null, toys: null, ghost: null, rival: null, items: [], air: [], hits: [], last: 0, t: 0, s: 0, off: 0, dark: 0 }); this.set(""); this.kept = this.recall(); this.hud = new RaceHud(this); }
  set(phase) { this.phase = phase; this.at = this.t || 0; }
  get active() { return ["come", "lamps", "run"].includes(this.phase); }
  get asleep() { return late(campusNow()); }
  get racing() { return this.phase === "run" || this.phase === "lamps"; }
  get car() { const { drive: d } = this.map.walk || {}; return d?.on && d.own && !d.move ? this.map.mine?.auto : null; }
  get busy() { return this.active || this.dark > 0 || !!this.map.marcel?.race || this.air.length > 0 || this.hits.length > 0; }
  cheer() { const { lap, phase: p } = this, near = (s) => Math.abs(lap.step(0, s)) < 85; return p === "lamps" || p === "done" && this.t - this.at < 6 || p === "run" && (near(this.s) || !!this.rival && near(this.rival.s)); }
  get watched() { const { walk: w } = this.map, o = this.lap?.at(0); return !!o && !!w?.on && (this.active || Math.hypot(w.x - o.x, w.z - o.z) < 70 && !!this.lap.near(w.x, w.z)); }
  recall() { try { const k = JSON.parse(localStorage.getItem(KEPT)); if (k && Number.isFinite(k.lv)) return k; } catch {  } return { lv: -4, best: null, ghost: null, L: 0, fast: null }; }
  save() { try { localStorage.setItem(KEPT, JSON.stringify(this.kept)); } catch {  } }
  reset() {
    const { map } = this, was = this.active; if (this.toys) map.actors.remove(this.toys.group); const l = map.marcel; if (l?.race) { l.race.free(); if (l.auto) l.auto.v = 0; }
    Object.assign(this, { rival: null, air: [], hits: [], dark: 0 }); this.set(""); this.lap = map.P?.track?.lap || null; if (was) toast("The campus was rearranged, this race does not count"); if (!this.lap) { this.toys = null; return; }
    this.toys = new Toys(this.lap); map.actors.add(this.toys.group); this.items = layout(this.lap); this.ghost ||= makeGhost(); this.ghost.group.visible = false; this.hud.draw();
    if (this.kept.L && Math.abs(this.lap.L / this.kept.L - 1) > 0.05) { Object.assign(this.kept, { best: null, ghost: null, fast: null }); }
    this.kept.L = this.lap.L;
  }
  grip(q, own) {
    const n = this.lap?.near(q.x, q.z), on = !!n && Math.abs(n.off) < HALF + KERB, mine = own && this.active; if (!on && !mine) return null;
    if (mine && this.phase !== "run") return { hold: true, fast: 0, cruise: 0, gas: 1, drag: 14, side: SIDE, yaw: YAW, free: true };
    const push = mine && this.boost > 0, hurt = mine && this.hurt > 0, top = hurt ? HURT : !on ? MUD : push ? PUSH : TOP;
    let aid = 0; if (on && !hurt) { const a = this.lap.at(n.s, 0), e = wrap(a.ry - q.ry); if (Math.abs(e) < 0.6) aid = e * 0.045 - 0.6 * this.lap.bend(n.s + q.v * 0.2); }
    return { push, fast: top, cruise: Math.min(top, CRUISE), gas: push ? 15 : on ? 9 : 5, drag: hurt ? 20 : !on ? 15 : 9, side: on ? SIDE : 9, yaw: YAW, free: mine, aid };
  }
  key(e) {
    const { phase: p } = this, one = !e.repeat; if (!p || e.ctrlKey || e.metaKey || e.altKey) return false;
    if (e.code === "KeyF" && (p !== "ask")) { if (one) this.stop(); return true; }
    if (e.code === "KeyE") { if (one) { if (p === "ask" || p === "done") this.go("marcel"); else if (p === "run") this.use(); } return p !== "ask" || !this.turned; }
    if (e.code === "KeyR") { if (one) { if (p === "ask") this.go("solo"); else if (p === "run") this.back(); } return true; }
    return p !== "ask" && p !== "done" && e.code === "KeyN";
  }
  go(mode) {
    const { map: m } = this, q = this.car, l = m.marcel; if (!q || this.turned) return; if (mode === "marcel" && (this.asleep || !l?.auto)) return; const again = this.phase === "done"; m.wake();
    this.mode = mode; Object.assign(this, { boost: 0, hurt: 0, item: "", from: null, clock: 0, lapAt: 0, laps: [], log: [], fresh: false, card: null, warn: 0, lost: false, wrong: 0, n: 1, air: [], hits: [] }); for (const i of this.items) i.gone = 0;
    const ready = () => { this.place(q, again); if (mode === "marcel") { this.rival = new Rival(l, this.lap, this.kept.lv, this.rnd); if (again) this.rival.take(HIS.s); else { let d = 60; while (d < 230 && l.sees?.(...((a) => [a.x, a.z])(this.lap.at(-d, HIS.off)))) d += 15; this.rival.take(-d); this.rival.mode = "in"; } } else this.rival = null; };
    this.set("come"); this.then = null; if (again || mode === "marcel" && l.shown) { this.dark = 0.6; this.then = ready; } else ready();
  }
  place(q, now) { const a = this.lap.at(MINE.s, MINE.off); this.s = this.prev = MINE.s; this.off = MINE.off; q.v = q.bend = 0; if (now) { Object.assign(q, { x: a.x, z: a.z, ry: a.ry }); this.slide = null; this.map.walk.drive.owe = 0; this.map.walk.yaw = Math.PI - a.ry; } else this.slide = { from: { x: q.x, z: q.z, ry: q.ry }, to: a, k: 0 }; }
  back() { const q = this.car; if (!q || this.then || this.map.mine.hop) return; const a = this.lap.at(this.s, clamp(this.off, -4, 4)); this.dark = 0.6; this.then = () => { Object.assign(q, { x: a.x, z: a.z, ry: a.ry, v: 0, bend: 0 }); this.map.walk.drive.owe = 0; this.map.walk.yaw = Math.PI - a.ry; this.lost = false; this.wrong = 0; }; }
  stop() { this.set(""); if (this.car) this.asked = true; Object.assign(this, { card: null, dark: 0, then: null, slide: null, boost: 0, hurt: 0, air: [] }); this.toys?.lights(0); if (this.rival) { if (this.map.marcel?.race === this.rival) this.rival.mode = "away"; this.rival = null; } if (this.ghost) this.ghost.group.visible = false; this.map.wake(); }
  arrive() {
    const { map: m, lap } = this, k = m.mine, w = m.walk, d = w.drive, l = m.marcel; if (!lap || !k?.auto) return; if (k.hop) k.drop(); const a = lap.at(MINE.s, MINE.off);
    if (l?.auto && !l.yours && !l.race && Math.hypot(l.auto.x - a.x, l.auto.z - a.z) < 12) l.settle();
    Object.assign(k.auto, { x: a.x, z: a.z, ry: a.ry, v: 0, bend: 0 }); k.board(); [k.low, k.tip] = k.rest(); k.door = 0; k.save(); Object.assign(d, { on: true, own: true, k: 1, hop: 0, move: null, want: "", owe: 0, jam: 0, pull: 0 }); [w.x, w.z] = d.at("drive"); w.yaw = Math.PI - a.ry; w.tread = w.level; w.look(); this.asked = false; m.moved();
  }
  use() {
    const { item, rival: r } = this; if (!item) return; this.item = ""; if (item === "nos") { this.boost = BLOW; return; }
    const d = r ? r.s - this.s : 1e9; if (r && d > -BEHIND && d < AHEAD) this.air.push({ me: true, s0: this.s, o0: this.off, o1: r.off, t: 0, T: clamp(Math.abs(d) / 26, 0.55, 1.7) }); else this.air.push({ me: true, s0: this.s, o0: this.off, o1: this.off, t: 0, T: 1.2, far: this.s + 60 });
    if (r && this.kept.lv > 2 && this.rnd() < 0.35) { r.want = r.off > 0 ? r.off - 4.5 : r.off + 4.5; r.think = 1; }
  }
  get rnd() { return this.dice || Math.random; }
  get high() { return (this.map.mine?.hop?.y || 0) > 1.1; }
  fly(dt) {
    const { rival: r } = this;
    for (const a of this.air) {
      const to = a.far ?? (a.me ? r?.s : this.s) ?? a.s0 + 40; a.t += dt; const k = a.t / a.T; a.s = mix(a.s0, to, Math.min(1, k)) + (k > 1 ? (a.me ? 1 : Math.sign(to - a.s0)) * 22 * (a.t - a.T) : 0); a.off = mix(a.o0, a.o1, Math.min(1, k)); a.y = Math.max(0.2, 1.9 + 3.2 * k * (1 - k) - (k > 1 ? 9 * (a.t - a.T) : 0)); a.turn = a.t * 17;
      if (k < 1 || a.done) continue; a.done = true; const it = a.me ? r : this; if (a.far != null || !it || !a.me && this.high || Math.abs(it.off - a.o1) > 2.2) continue;
      a.hit = true; this.hits.push({ s: it.s, off: it.off, t: 0, v: it.v }); if (a.me) { r.spin = SPIN; r.hurt = SPIN + 1; r.item = r.item === "nos" ? "nos" : ""; } else { this.hurt = SORE; this.boost = 0; this.map.mine.fall = 1.4; }
    }
    this.air = this.air.filter((a) => !a.hit && a.t < a.T + 0.45); for (const e of this.hits) { e.t += dt; e.s += e.v * 0.35 * dt; } this.hits = this.hits.filter((e) => e.t < 1.1);
  }
  pick(o, dt) { return this.items.find((i) => !(i.gone > 0) && Math.abs(this.lap.step(o.s, i.s)) < 2.8 + o.v * dt / 2 && Math.abs(i.off - o.off) < 2.1); }
  step(now) {
    const dt = clamp((now - (this.last || now)) / 1000, 0, 0.1), { map: m, lap } = this, q = this.car; this.last = now; this.t += dt; if (!lap || !m.marcel) return;
    if (this.dark > 0) { const was = this.dark; this.dark = Math.max(0, was - dt); if (was > 0.3 && this.dark <= 0.3 && this.then) { this.then(); this.then = null; } m.moved(); }
    if (this.phase && !q) this.stop(); const n = q && lap.near(q.x, q.z);
    if (this.phase === "" || this.phase === "ask") this.watch(q, n);
    if (this.slide) { const e = this.slide; e.k = Math.min(1, e.k + dt / 0.9); const k = soft(e.k); Object.assign(q, { x: mix(e.from.x, e.to.x, k), z: mix(e.from.z, e.to.z, k), ry: e.from.ry + wrap(e.to.ry - e.from.ry) * k, v: 0 }); if (e.k >= 1) this.slide = null; m.moved(); }
    if (this.phase === "come" && !this.then && !this.slide && !this.dark && (!this.rival || this.rival.mode === "wait")) { if (this.rival) m.marcel.wave = m.marcel.t + 1.6; this.set("lamps"); this.green = LAMP * 5 + 0.7 + 0.7 * this.rnd(); }
    if (this.phase === "lamps") { const e = this.t - this.at; this.toys.lights(e > this.green ? 0 : clamp(Math.floor(e / LAMP), 0, 5)); if (e > this.green) { this.set("run"); if (this.rival) { this.rival.mode = "run"; this.rival.hold = 0.12; } } }
    if (this.phase === "run") this.run(dt, q, n); else if (this.phase === "done") this.follow(q, n);
    const o = m.marcel.race; if (o) this.drive(o, dt);
    if (this.air.length || this.hits.length) this.fly(dt); for (const i of this.items) i.gone = Math.max(0, i.gone - dt);
    this.show(dt); this.hud.frame();
  }
  watch(q, n) {
    const s = n ? lapless(n.s, this.lap.L) : 0, inside = !!q && !!n && s > GRID[0] && s < GRID[1] && Math.abs(n.off) < HALF + 1.5 && !this.map.mine.hop, still = inside && Math.abs(q.v) < 0.2; if (!inside) this.asked = false;
    this.turned = still && Math.cos(q.ry - this.lap.at(n.s).ry) < 0.8;
    if (this.phase === "" && still && !this.asked) this.set("ask"); else if (this.phase === "ask" && (!inside || Math.abs(q.v) > 0.6)) { this.set(""); this.asked = false; }
  }
  follow(q, n) { if (!n) return false; const d = this.lap.step(this.s, n.s); if (Math.abs(d) > 35) return false; this.prev = this.s; this.s += d; this.off = n.off; this.v = q.v; return true; }
  run(dt, q, n) {
    const { rival: r, lap } = this, was = this.clock; this.clock += dt; this.boost = Math.max(0, this.boost - dt); this.hurt = Math.max(0, this.hurt - dt); this.warn = Math.max(0, this.warn - dt);
    this.lost = !this.follow(q, n); this.wrong = !this.lost && this.s < this.prev - 0.01 && q.v > 2 ? this.wrong + dt : Math.max(0, this.wrong - dt * 3); if (this.lost) this.prev = this.s;
    if (r && !this.item && !this.high) { const i = this.pick(this, dt); if (i) { this.item = i.kind; i.gone = BACK; } }
    if (this.prev < lap.L * this.n && this.s >= lap.L * this.n) { const at = was + dt * (lap.L * this.n - this.prev) / (this.s - this.prev || 1), one = at - this.lapAt; this.laps.push(one); this.lapAt = at; this.n++; this.round(one); if (r && this.laps.length === LAPS) return this.finish(at); }
    if (!r && this.log.length < 3000 && this.clock - this.lapAt >= this.log.length * 0.1) this.log.push([this.s - lap.L * (this.n - 1), this.off, wrap(q.ry - lap.at(this.s).ry), this.map.mine.hop?.y || 0].map((v) => Math.round(v * 100) / 100));
  }
  round(one) {
    const k = this.kept, key = this.rival ? "fast" : "best"; this.flash = this.t; this.fresh = !!k[key] && one < k[key]; if (!k[key] || one < k[key]) { k[key] = one; if (!this.rival) k.ghost = this.log; this.save(); } if (!this.rival) this.log = [];
  }
  finish(at) {
    const { rival: r, lap } = this, end = lap.L * LAPS, his = r.laps.length >= LAPS ? r.done : at + Math.max(0.1, (end - r.s) / Math.max(22, r.s / at)), l = r.laps.slice(0, LAPS); while (l.length < LAPS) { const left = his - l.reduce((a, b) => a + b, 0); l.push(left / (LAPS - l.length)); }
    const win = at < his; this.card = { win, gap: Math.abs(his - at), mine: this.laps.slice(), his: l, at, total: his }; this.kept.lv = clamp(this.kept.lv + (win ? 1 : -1), -5, 9); this.save(); r.mode = "away"; if (win) this.map.marcel.wave = this.map.marcel.t + 2.5; this.rival = null; this.item = ""; this.boost = 0; this.air = []; this.set("done");
  }
  drive(o, dt) {
    const { lap, map: m } = this, on = o === this.rival && this.phase === "run", q = this.car, near = !!q && (this.active || this.phase === "done"), me = near ? { s: this.s, off: this.off, v: q.v } : null, was = o.s;
    if (o.step(dt, on ? me : null, this.items)) { this.air.push({ me: false, s0: o.s, o0: o.off, o1: this.off, t: 0, T: 1.7 }); this.warn = 1.7; m.marcel.wave = m.marcel.t + 0.7; }
    if (on) {
      const i = !o.item && this.pick(o, dt); if (i) { o.item = i.kind; o.hold = 1 + 2 * this.rnd(); i.gone = BACK; }
      const n = o.laps.length + 1; if (was < lap.L * n && o.s >= lap.L * n) { const at = this.clock - dt * (o.s - lap.L * n) / Math.max(0.01, o.s - was); o.laps.push(at - (o.from || 0)); o.from = at; if (o.laps.length === LAPS) { o.done = at; o.mode = "away"; } }
    }
    if (near && !this.high && ["run", "away"].includes(o.mode)) {
      const d = lap.step(this.s, o.s), e = o.off - this.off, w = 3.2, far = 7.2; if (Math.abs(d) < far && Math.abs(e) < w) {
        if (Math.abs(d) > 5) { const k = (far - Math.abs(d)) * Math.min(1, dt * 10); if (d > 0) { o.v = Math.max(o.v, q.v - 1.5); q.v -= Math.min(Math.max(0, q.v - o.v + 1), 18 * dt); o.s += k; } else { o.v = Math.min(o.v, Math.max(0, q.v)); o.s -= k; } }
        else { const to = this.off + (e >= 0 ? w : -w); o.off += clamp(to - o.off, -11 * dt, 11 * dt); o.vo = 0; o.want = clamp(to, -HALF, HALF); }
        o.put(0);
      }
    }
    if (o.mode === "away") {
      if (o !== this.rival && !m.marcel.shown && (o.gone = (o.gone || 0) + dt) > 1) { o.free(); m.marcel.settle(); return; } if (m.marcel.shown) o.gone = 0;
      const R = m.P.track.ramp.s - 17, d = lap.step(o.s, R); if (d <= 0 && d > -Math.max(1, o.v * dt * 2) && o.v < 17 && !this.blocked()) { o.out = wayBack(m.P.track); o.path = null; o.mode = "off"; }
    }
  }
  blocked() { const { ramp } = this.map.P.track, q = this.map.mine?.auto; return !!q && Math.min(...[0, 0.5, 1].map((k) => Math.hypot(q.x - mix(ramp.a[0] - ramp.dir[0] * 5, ramp.b[0], k), q.z - mix(ramp.a[1] - ramp.dir[1] * 5, ramp.b[1], k)))) < 11; }
  shade() { const g = this.kept.ghost; if (this.mode !== "solo" || this.phase !== "run" || !g?.length) return null; const e = (this.clock - this.lapAt) * 10, i = Math.floor(e); if (i >= g.length - 1) return null; const k = e - i, a = g[i], b = g[i + 1]; return [0, 1, 2, 3].map((j) => mix(a[j], b[j], k)); }
  behind() { const g = this.kept.ghost, s = this.s - this.lap.L * (this.n - 1); if (!g?.length || s < 0) return null; let a = 0, b = g.length - 1; if (s > g[b][0]) return null; while (b - a > 1) { const c = (a + b) >> 1; if (g[c][0] <= s) a = c; else b = c; } const k = clamp((s - g[a][0]) / (g[b][0] - g[a][0] || 1)); return this.clock - this.lapAt - (a + k) / 10; }
  show() {
    const { map: m, lap, toys, ghost } = this, g = this.shade(), all = this.mode === "marcel" && this.active && this.phase !== "come";
    if (ghost && (ghost.group.visible = !!g)) { const p = lap.at(g[0], g[1]); ghost.group.position.set(p.x, LAWN + 0.05, p.z); ghost.group.rotation.set(0, p.ry + g[2], 0, "YXZ"); ghost.drive(g[0], 0, TOP, 0, 0, this.t); ghost.fly(g[3], 0, 0, 0, 0); ghost.open(0); ghost.lift(1); }
    const fire = []; if (this.boost > 0 && this.phase === "run") { const q = m.mine.auto; if (!m.mine.hop) fire.push({ x: q.x, z: q.z, ry: q.ry, low: m.mine.low }); } const o = m.marcel.race; if (o?.boost > 0 && m.marcel.auto) fire.push({ ...m.marcel.auto, low: m.marcel.low || 0 });
    toys.group.visible = !!m.walk?.on || this.active; toys.draw(this.t, { items: all ? this.items.filter((i) => !(i.gone > 0)) : [], air: this.air, hits: this.hits, boost: fire });
  }
}
const lapless = (s, L) => (s > L / 2 ? s - L : s);
