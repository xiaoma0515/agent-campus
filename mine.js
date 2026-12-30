
import { BASE, hull, lie, openRoad, ride, roll, spots } from "./car.js";
import { makeMine } from "./mycar.js";
const DOOR = 0.45, WING = 0.7, UP = 60 / 3.6, DOWN = 45 / 3.6;
const TALL = 1.12, KEPT = "my-car", GATE = 10;
const HIGH = 2.6;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), soft = (k) => k * k * (3 - 2 * k), toward = (v, to, d) => v + clamp(to - v, -d, d);
export class Mine {
  constructor({ road, P, was, taken = null }) {
    Object.assign(this, was || { car: makeMine(), auto: null, door: 1, wing: 0, up: false, dip: 0, lean: 0, t: 0, last: 0, yours: false, saved: 0, hop: null, gas: null, sink: 0, fall: 0, shown: false, low: 0, tip: 0 }); Object.assign(this, { road, land: road.land }); if (this.hop?.moved(openRoad(road.land) || road)) return; if (this.hop) this.drop();
    const shun = road.shun; if (taken) road.shun = this.keep = spots(taken);
    const old = this.auto || this.recall(), at = !old ? this.home(P) : this.fits(old, -0.15) ? old : road.nudge(old) || this.home(P); road.shun = shun; this.keep = null;
    if (!at) this.auto = null; else if (this.auto && at !== old) Object.assign(this.auto, at, { v: 0, bend: 0 }); else this.auto ||= { x: at.x, z: at.z, ry: at.ry, d: 0, v: 0, bend: 0 };
    if (this.auto && (!was || at !== old)) [this.low, this.tip] = this.rest();
  }
  fits(q, spare) { const { road: R, keep } = this; if (R.fits(q.x, q.z, q.ry, spare)) return true; const F = openRoad(this.land); if (!F) return false; const was = F.shun; F.shun = keep || []; const ok = F.fits(q.x, q.z, q.ry, spare); F.shun = was; return ok; }
  rest(q = this.auto) { return lie(this.land, q, this.yours ? 0.3 : 1); }
  sag(dt) { ride(this, dt); }
  recall() { try { const q = JSON.parse(localStorage.getItem(KEPT)); return [q?.x, q?.z, q?.ry].every(Number.isFinite) ? { x: q.x, z: q.z, ry: q.ry } : null; } catch { return null; } }
  save() { this.saved = this.t; const { x, z, ry } = this.auto || {}; try { if (this.auto) localStorage.setItem(KEPT, JSON.stringify({ x, z, ry })); } catch {  } }
  home(P) {
    const B = P?.buildings.find((b) => b.name === "Studio") || P?.buildings[0], H = B?.halls.find((h) => h.name === "Personal") || B?.halls[0], doors = (P?.buildings || []).flatMap((b) => [...b.gates, ...b.halls.flatMap((h) => h.doors || [])]), near = H?.doors?.length ? H.doors : B?.gates || [];
    const far = (q, l) => l.reduce((m, e) => Math.min(m, Math.hypot(e.x - q.x, e.z - q.z)), 1e9), l = this.road.berths.filter((q) => this.road.fits(q.x, q.z, q.ry)).map((q) => ({ q, d: far(q, near) + (far(q, doors) < GATE ? 1e4 : 0) })).sort((a, b) => a.d - b.d);
    return l[0]?.q || null;
  }
  get parked() { return !!this.auto && !this.auto.v && !this.hop; }
  get spot() { return this.hop?.spot || this.auto; }
  get shun() { return this.parked ? spots(this.auto) : []; }
  get body() { return this.auto ? spots(this.spot) : []; }
  hull(x, z) { return this.auto && !(this.hop?.y > HIGH) ? hull(this.auto, x, z) : null; }
  lane() { const q = this.auto, l = []; if (this.yours && q && Math.abs(q.v) > 0.5) for (let u = 1; u < 12 + 1.3 * Math.abs(q.v); u++) { const p = roll(q, u * Math.sign(q.v), q.bend); l.push([p.x, p.z]); } return l; }
  board() { this.yours = true; }
  open() { this.yours = false; }
  leave() { this.yours = false; if (this.auto) { this.auto.v = 0; this.save(); } }
  touch() { this.hop = null; this.fall = 1.9; if (this.shown) this.puff((g) => g.ring(this.auto.x, this.auto.z, this.auto.ry)); }
  puff(f) { const g = this.gas; if (!g) return; const was = g.floor; g.floor = this.low; f(g); g.floor = was; }
  drop() { const { x, z, ry } = this.hop.spot; this.hop = null; Object.assign(this.auto, { x, z, ry, v: 0 }); }
  tick(now, { seen = () => true, big = 1, still = false } = {}) {
    const q = this.auto, o = this.car.group, real = now / 1000, dt = clamp(real - (this.last || real), 0, 0.15); this.last = real; this.t += dt; if (!q) { o.visible = false; return false; }
    if (still && this.hop) this.drop(); if (!this.yours) this.sag(dt); if (!still) for (let i = 0, n = Math.ceil(dt / 0.01), h = dt / (n || 1); i < n; i++) { this.fall -= (this.sink * 210 + this.fall * 13) * h; this.sink += this.fall * h; }
    if (Math.abs(q.v) > UP) this.up = true; else if (Math.abs(q.v) < DOWN) this.up = false;
    const door = this.yours ? 0 : 1, wing = this.up ? 1 : 0, was = this.door + this.wing * 2; this.door = still ? door : toward(this.door, door, dt / DOOR); this.wing = still ? wing : toward(this.wing, wing, dt / WING);
    if (!this.yours) { const e = Math.exp(-dt * 6); this.dip *= e; this.lean *= e; } else if (this.t - this.saved > 2 && Math.abs(q.v) < 0.1 || this.t - this.saved > 5) !this.hop && this.save();
    this.shown = o.visible = [0, 3, -3].some((u) => seen(q.x + Math.sin(q.ry) * u, q.z + Math.cos(q.ry) * u, 4)); if (!o.visible) return false;
    o.position.set(q.x, this.low, q.z); o.rotation.set(this.tip, q.ry, 0, "YXZ"); o.scale.setScalar(Math.min(big, TALL)); this.car.drive(q.d, clamp(Math.atan(BASE * q.bend), -0.6, 0.6), q.v, this.lean, this.dip, this.t); const f = this.hop; this.car.fly(f?.y, f?.roll, f?.pitch, clamp((f?.squat || 0) * 0.13 + this.sink, -0.08, 0.17), f?.y > 0.05 ? 0.12 : 0); if (f && dt) this.puff((g) => f.blow(g, this.car.body, dt)); this.car.open(soft(this.door)); this.car.lift(soft(this.wing));
    return was !== this.door + this.wing * 2;
  }
}
