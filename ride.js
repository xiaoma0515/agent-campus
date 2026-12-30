
import { bump } from "./car.js";
const TROT = 14, GALLOP = 24, BACK = 2.5;
const SEAT = 0.75, SADDLE = 0.34;
const REACH = 5, SIDE = 2.6, WIDE = 0.8, SHY = 1.4;
const CAR = 1.15;
const PICK = 0.45, STOP = 0.3, BEND = 2.6, PEEK = 0.9, SWING = 520, GAIT = 9;
const SLIP = [0, 0.3, -0.3, 0.6, -0.6, 0.95, -0.95, 1.3, -1.3];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const sink = (b, land, dt) => { const y = land.lawn?.(b.x, b.z) ? land.level(b.x, b.z) : 0; b.y = Math.abs(y - b.y) < 0.004 ? y : b.y + (y - b.y) * (1 - Math.exp(-dt / 0.12)); };
export class Ride {
  constructor(walk) { Object.assign(this, { walk, on: false, k: 0, v: 0, move: null, folk: [], side: 1 }); }
  get horse() { const { zoo, herd } = this.walk.map; return (zoo || herd)?.all.find((b) => b.kind === "horse"); }
  get near() { const b = this.horse, w = this.walk; return !!b && !w.fly.on && Math.hypot(b.x - w.x, b.z - w.z) < REACH && !w.blocked(b.x, b.z); }
  get rise() { return SEAT * ease(this.k); }
  get busy() { return !!(this.on && (this.move || this.v)); }
  seat(b) { return [b.x - Math.sin(b.ry) * SADDLE, b.z - Math.cos(b.ry) * SADDLE]; }
  key() {
    const b = this.horse;
    if (!b || this.move) return;
    if (this.on) this.off(b); else if (this.near) this.mount(b); else b.called = true;
    this.walk.map.wake();
  }
  mount(b) {
    const w = this.walk; w.lash?.(false); w.auto = w.aim = null; w.vx = w.vz = w.spin = 0; Object.assign(this, { on: true, v: 0 });
    Object.assign(b, { called: false, rider: true, goal: null, way: null, follow: 0, fast: false, v: 0, what: "look" });
    this.move = { t0: 0, from: [w.x, w.z], to: () => this.seat(b) };
  }
  off(b) { const w = this.walk, at = this.beside(b); w.auto = w.aim = null; this.v = b.v = 0; b.what = "look"; this.move = { t0: 0, from: [w.x, w.z], to: () => at, out: true }; }
  beside(b) {
    const g = this.walk.yard();
    for (const far of [SIDE, SIDE * 0.75, SIDE * 0.5]) for (const a of [1.57, -1.57, 2.4, -2.4, 0.8, -0.8, 3.14, 0]) { const at = [b.x + Math.sin(b.ry + a) * far, b.z + Math.cos(b.ry + a) * far]; if (g.open(...at) && g.clear([b.x, b.z], at, 0.25)) return at; }
    return g.snap(b.x, b.z, 6) || [b.x, b.z];
  }
  drop() { const b = this.horse; Object.assign(this, { on: false, k: 0, v: 0, move: null }); if (b) { b.called = false; if (b.rider) this.leave(b); } }
  leave(b) { Object.assign(b, { rider: false, v: 0, what: "eat", until: (this.walk.map.zoo?.last || 0) + 25 }); b.rig.rider = 0; }
  settle() { const b = this.horse; if (!this.on || !b || this.free(b.x, b.z)) return; const at = this.walk.yard().snap(b.x, b.z, 60, (x, z) => this.free(x, z)); if (at) [b.x, b.z] = at; }
  free(x, z) { const g = this.walk.yard(), k = g.cell(x, z); return g.open(x, z) && !g.inside[k] && (k < 0 ? g.dist(x, z) : g.far[k]) >= WIDE; }
  crowded(x, z, b) { const { map } = this.walk, car = bump(map, x, z); return !!car && car.d < CAR && car.d < bump(map, b.x, b.z).d - 1e-6 || this.folk.some((h) => { const d = Math.hypot(x - h.x, z - h.z); return d < SHY && d < Math.hypot(b.x - h.x, b.z - h.z); }); }
  step(now, dt) {
    const w = this.walk, b = this.horse, m = this.move;
    if (!this.on) return false;
    if (!b) { this.drop(); return false; }
    if (m) {
      const u = w.calm?.matches ? 1 : clamp((now - (m.t0 ||= now)) / SWING, 0, 1), e = ease(u), q = m.to(); this.k = m.out ? 1 - u : u; b.rig.rider = ease(this.k);
      w.x = m.from[0] + (q[0] - m.from[0]) * e; w.z = m.from[1] + (q[1] - m.from[1]) * e;
      if (u >= 1) { this.move = null; if (m.out) { this.on = false; this.leave(b); } }
      return true;
    }
    const h = w.held, go = h.has("go") - h.has("back"), want = go > 0 ? (h.has("run") ? GALLOP : TROT) : go < 0 ? -BACK : 0;
    const d = wrap(Math.PI - w.yaw - b.ry), turn = go > 0 || this.v > 0.5 ? d : Math.sign(d) * Math.max(0, Math.abs(d) - PEEK), spin = clamp(turn * 5, -BEND, BEND) * dt;
    b.ry += spin;
    this.v += (want * (go > 0 ? clamp(1.3 - Math.abs(d) * 0.7, 0.15, 1) : 1) - this.v) * (1 - Math.exp(-dt / (want ? PICK : STOP))); if (!want && Math.abs(this.v) < 0.1) this.v = 0;
    const L = this.v * dt, n = Math.max(1, Math.ceil(Math.abs(L) / 0.15)), sx = Math.sin(b.ry) * L / n, sz = Math.cos(b.ry) * L / n, was = [b.x, b.z], loose = !this.free(b.x, b.z);
    this.folk = (w.around || []).flatMap((o) => [...o.crew.values()].filter((p) => !p.on).map((p) => p.group.position)); if (w.map.report?.busy && w.map.sec) this.folk.push(w.map.sec.group.position);
    const { marcel } = w.map; if (marcel && !marcel.inside) this.folk.push(marcel);
    const ok = (x, z) => (this.free(x, z) || loose && w.yard().open(x, z)) && !this.crowded(x, z, b);
    if (L) for (let i = 0; i < n; i++) {
      let to = 0; const at = (a) => [b.x + (sx * Math.cos(a) + sz * Math.sin(a)) * Math.cos(a), b.z + (sz * Math.cos(a) - sx * Math.sin(a)) * Math.cos(a)];
      while (to < 9 && !ok(...at(SLIP[to] * this.side))) to++;
      if (to > 8) { this.v *= 0.5; break; }
      if (SLIP[to] < 0) this.side = -this.side;
      [b.x, b.z] = at(Math.abs(SLIP[to]) * this.side);
    }
    const gone = Math.hypot(b.x - was[0], b.z - was[1]), pace = Math.max(dt ? gone / dt : 0, Math.min(1, dt ? Math.abs(spin) / dt * 0.5 : 0));
    b.d += gone * Math.sign(L) * Math.min(1, GAIT / pace) || pace * dt; b.v = pace; b.what = pace > 0.05 ? "go" : "look"; b.look *= Math.exp(-dt * 6);
    sink(b, w.land(), dt); [w.x, w.z] = this.seat(b); return true;
  }
}
