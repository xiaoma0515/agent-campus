
import { AXLE, bump, hull, openRoad, roll, speedo, spots } from "./car.js";
import { Leap } from "./hop.js";
import * as THREE from "./three-188c.min.js";
const CRUISE = 16, FAST = 24, BACK = 4, BEND = 7.5;
const GAS = 6, BRAKE = 8, IDLE = 3, SIDEWAYS = 8;
const TIGHT = 1 / 4.4, HAND = 0.16;
const EYE = 2.34, STAND = 2.43, DIP = -0.12, SEATS = { drive: [0.54, -0.98], side: [-0.54, -0.38] };
const LOW = 2.08, SILL = 0.12, AJAR = 0.7;
const SWING = 2.2;
const REACH = 3, CALL = 40, HOP = 560, SWAP = 600;
const BEHIND = 10.5, CLOSE = 4, ASIDE = 2.2, OUT = 6.2, IN = 5.3, HOME = 2.72, ARC = 1.6;
const V = new THREE.Vector3(), W = new THREE.Vector3(), A = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4();
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export class Drive {
  constructor(walk) { Object.assign(this, { walk, on: false, own: false, k: 0, move: null, want: "", jam: 0, hop: 0, slip: 1, owe: 0, pin: 0, pull: 0, tall: 0, room: BEHIND, lean: 1 }); }
  get marcel() { return this.walk.map.marcel; }
  get mine() { return this.walk.map.mine; }
  get rig() { return this.own ? this.mine : this.marcel; }
  get car() { return this.own ? this.mine?.auto : this.marcel?.auto; }
  get lift() { return this.rig?.low || 0; }
  get road() { const l = this.marcel; return openRoad(l.land) || l.road; }
  get seat() { return !this.on ? "" : this.own ? "drive" : this.marcel?.yours || ""; }
  get gap() { const { x, z } = this.walk; return this.marcel?.hull(x, z)?.d ?? 1e9; }
  get free() { const w = this.walk; return !this.on && !!this.car && !w.fly.on && !w.ride.on; }
  get rolls() { return this.marcel.what === "drive" && this.car.v > 0.3; }
  get fight() { return !!this.marcel?.duel?.on; }
  get near() { return this.free && !this.marcel.mad && !this.marcel.hop && this.gap < REACH && !this.rolls && this.marcel.what !== "out" && !this.walk.blocked(this.car.x, this.car.z); }
  get coming() { const { car: q, walk: w } = this; return this.free && this.rolls && !this.marcel.hold && !this.marcel.mad && Math.hypot(q.x - w.x, q.z - w.z) < CALL && w.shows(q) && !w.blocked(q.x, q.z); }
  get close() { const w = this.walk, q = this.mine?.auto, d = q && !this.on && !w.fly.on && !w.ride.on ? hull(q, w.x, w.z).d : 1e9; return d < REACH && !w.blocked(q.x, q.z) ? d : 1e9; }
  get offer() {
    const w = this.walk, b = w.ride.near && w.ride.horse;
    const own = this.close; if (own < 1e9 && !(this.near && this.gap < own)) return b && Math.hypot(b.x - w.x, b.z - w.z) - 0.8 < own ? "" : "mine";
    if (this.near) return b && Math.hypot(b.x - w.x, b.z - w.z) - 0.8 < this.gap ? "" : this.marcel.inside ? "board" : "drive";
    return !b && this.coming ? "hail" : "";
  }
  get rise() { const e = ease(this.k); return ((this.own ? LOW : EYE) - STAND) * e + (this.own ? SILL : 0.45) * Math.sin(this.hop * Math.PI); }
  get busy() { return !!(this.on && (this.move || this.want || this.car?.v || this.rig?.hop || this.pull || this.seat === "side")); }
  get flying() { return this.seat === "drive" && !!this.rig?.hop; }
  get away() { return this.on && this.pull > 0.04; }
  at(seat, q = this.car) { const [v, u] = SEATS[seat], S = Math.sin(q.ry), C = Math.cos(q.ry); return [q.x + S * u + C * v, q.z + C * u - S * v]; }
  key() {
    const { offer } = this; this.walk.map.wake();
    if (this.on) { this.ask("off"); return true; }
    if (offer === "hail") this.marcel.hail(this.walk.x, this.walk.z); else if (offer === "mine") this.board("drive", true); else if (offer) this.board(offer === "drive" ? "drive" : "side");
    return !!offer;
  }
  swap() {
    if (this.own) return true;
    if (this.fight) return this.on;
    if (this.marcel?.housed && (this.on || this.offer === "drive")) { toast("Marcel is home for the night. The wheel is yours"); return true; }
    if (this.on) { this.ask("swap"); this.walk.map.wake(); return true; }
    if (this.offer !== "drive") return false;
    this.board("side"); return true;
  }
  ask(what) { if (this.move && !this.move.swap) return; this.want = what; if (!this.own && this.marcel.what === "drive" && this.car.v) this.marcel.halt(); }
  board(seat, own = false) {
    this.own = own; const w = this.walk, q = this.car; w.lash?.(false); w.auto = w.aim = null; w.vx = w.vz = w.spin = 0;
    if (own) this.mine.board(); else this.marcel.board(seat); Object.assign(this, { on: true, k: 0, want: "", jam: 0, owe: 0 }); this.move = { t0: 0, ms: HOP, from: [w.x, w.z], yaw: w.yaw, pitch: w.pitch, to: () => this.at(seat, q) }; w.look(); w.map.wake();
  }
  off() { if (this.own) this.mine.open(); const w = this.walk, at = this.beside(); this.move = { t0: 0, ms: HOP, from: [w.x, w.z], to: () => at, out: true }; }
  beside() {
    const g = this.walk.yard(), q = this.car, S = Math.sin(q.ry), C = Math.cos(q.ry), k = this.seat === "side" ? -1 : 1, folk = this.folk();
    for (const [v, u] of [[2.35, -0.45], [-2.35, -0.45], [2.35, 1.2], [-2.35, 1.2], [2.2, -2.6], [-2.2, -2.6], [0, -4.4], [0, 4.4]]) {
      const at = [q.x + S * u + C * v * k, q.z + C * u - S * v * k], i = g.cell(...at);
      if (!g.inside[i] && g.open(...at) && bump(this.walk.map, ...at).d > 0.3 && !folk.some((e) => Math.hypot(e.x - at[0], e.z - at[1]) < e.r + 0.4)) return at;
    }
    return g.snap(q.x, q.z, 60, (x, z) => bump(this.walk.map, x, z).d > 0.4) || [q.x, q.z];
  }
  drop() { if (!this.on) return; const w = this.walk; if (this.flying) this.rig.drop(); if (this.car) { const at = this.beside(); [w.x, w.z] = at; } this.quit(); }
  quit() { Object.assign(this, { on: false, k: 0, hop: 0, move: null, want: "", pull: 0, tall: 0, room: BEHIND }); if (this.own) this.mine?.leave(); else this.marcel?.leave(); this.own = false; }
  jet() {
    const { rig: l, walk: w } = this; if (this.seat !== "drive" || this.move || this.want || l.hop) return;
    if (w.calm?.matches) return toast("Your system asks for less motion, so the car stays on the ground");
    if (Leap.still(this.car)) return toast("Get moving first, then press Space to take off");
    const o = this.own && this.marcel; if (o?.hop && Math.hypot(o.auto.x - this.car.x, o.auto.z - this.car.z) < 45) return toast("Marcel is in the air. Wait until he lands");
    const f = this.over(() => Leap.plan(this.car, this.under(), this.road)); if (!f) return toast("No take-off under a gate. Drive out first");
    l.hop = f; this.jam = 0; w.map.wake(); if (this.pull) return;
    const { car: q, road: R } = this, S = Math.sin(q.ry), C = Math.cos(q.ry), open = (k) => [3, 5, 7].reduce((n, v) => n + clamp(R.soft(q.x + C * v * k - S * 5, q.z - S * v * k - C * 5), 0, 4), 0); this.lean = open(1) >= open(-1) ? 1 : -1;
  }
  under() { const { marcel: l, mine: k } = this, e = this.own ? l.auto && (l.hop?.spot || l.auto) : k?.auto; return [...l.ahead(this.folk()), ...(e ? spots(e) : [])]; }
  over(f) { const { road: R } = this, was = R.shun; R.shun = []; try { return f(); } finally { R.shun = was; } }
  soar(dt) { const l = this.rig, f = l.hop, e = Math.exp(-dt * 6); this.over(() => f.step(dt, this.under(), this.car)); l.dip *= e; l.lean *= e; if (f.done) l.touch(); }
  trail(dt) {
    const f = this.flying ? this.rig.hop : null, out = f && f.s < HOME ? 1 : 0, y = f?.y || 0; if (!out && !this.pull) return;
    this.pull += (out - this.pull) * (1 - Math.exp(-dt * (out ? OUT : IN))); if (!out && this.pull < 0.012) { this.pull = this.tall = 0; this.room = BEHIND; return; }
    this.tall += (y - this.tall) * (1 - Math.exp(-dt * 6.5));
    let r = BEHIND; while (r > CLOSE && !this.sees(r)) r -= 0.5; this.room += (r - this.room) * (1 - Math.exp(-dt * (r < this.room ? 14 : 3)));
  }
  behind(r, q = this.car) { const S = Math.sin(q.ry), C = Math.cos(q.ry), v = this.lean * ASIDE * r / BEHIND; return [q.x - S * r + C * v, q.z - C * r - S * v]; }
  sees(r) { const { car: q } = this, g = this.walk.land(), [x, z] = this.behind(r + 0.6); return !g.blocked(q.x, q.z, x, z) && !g.gated(q.x, q.z, x, z); }
  film(C) {
    const { pull: k, car: q, tall: y } = this; if (!this.on || !k || !q) return;
    const [x, z] = this.behind(this.room), near = (BEHIND - this.room) * 0.42, S = Math.sin(q.ry), D = Math.cos(q.ry); A.copy(C.position); A.y += this.rig.hop?.y || 0; V.set(x, this.lift + 3.6 + near + y * 0.45, z); W.set(q.x + S * 2, this.lift + 1.5 + y * 0.72, q.z + D * 2);
    C.position.lerpVectors(A, V, k); C.position.y += 4 * k * (1 - k) * ARC; Q.setFromRotationMatrix(M.lookAt(C.position, W, C.up)); C.quaternion.slerp(Q, k); C.updateMatrixWorld();
  }
  folk() {
    const w = this.walk, l = this.marcel, sec = w.map.sec;
    return [...l.others.filter((e) => !e.car), ...(w.around || []).flatMap((o) => [...o.crew.values()].filter((p) => !p.on).map((p) => ({ x: p.group.position.x, z: p.group.position.z, r: 0.5 }))), ...(l.inside ? [] : [{ x: l.x, z: l.z, r: 0.5 }]), ...(sec ? [{ x: sec.group.position.x, z: sec.group.position.z, r: 0.5 }] : [])];
  }
  step(now, dt) {
    if (!this.on) return false;
    const w = this.walk, l = this.marcel, q = this.car, { own } = this;
    if (!q || !own && !l.yours) { this.quit(); const at = w.yard().snap(w.x, w.z, 60); if (at) [w.x, w.z] = at; return false; }
    const ry = q.ry; if (this.seat === "drive" && !this.move) { if (this.rig.hop) this.soar(dt); else this.steer(dt); } else if (l.yours === "side") l.live(now, { others: l.others });
    if (this.seat === "drive") this.rig.sag(dt);
    this.trail(dt); this.owe += wrap(q.ry - ry); const swing = clamp(this.owe, -SWING * dt, SWING * dt), m = this.move; this.owe -= swing; w.yaw -= swing;
    if (m) {
      const u = w.calm?.matches ? 1 : clamp((now - (m.t0 ||= now)) / m.ms, 0, 1), e = ease(u), to = m.to(); this.hop = u; if (!m.swap) this.k = m.out ? 1 - u : u;
      w.x = m.from[0] + (to[0] - m.from[0]) * e; w.z = m.from[1] + (to[1] - m.from[1]) * e;
      if (m.yaw != null) { w.yaw = m.yaw + wrap(Math.PI - q.ry - m.yaw) * e; w.pitch = m.pitch + (DIP - m.pitch) * e; }
      if (u >= 1) { this.move = null; this.hop = 0; if (m.out) this.quit(); else if (!own && l.yours === "side") l.ready(); }
      return true;
    }
    if (own && this.want && !this.mine.hop && Math.abs(q.v) < 0.1) { q.v = 0; this.mine.open(); if (this.mine.door > AJAR || w.calm?.matches) { this.want = ""; this.off(); return true; } }
    if (!own && this.want && !l.hop && Math.abs(q.v) < 0.1 && l.what !== "in" && l.what !== "out") {
      const what = this.want; this.want = ""; l.freeze();
      if (what === "off") this.off(); else { l.swap(); this.move = { t0: 0, ms: SWAP, from: [w.x, w.z], to: () => this.at(l.yours), swap: true }; }
      return true;
    }
    [w.x, w.z] = this.at(this.seat); return true;
  }
  steer(dt) {
    const { marcel, walk: w, car: q } = this, l = this.own ? this.mine : marcel, h = w.held, R = this.road, shun = R.shun, stop = !!this.want, z = w.map.race?.grip(q, this.own) || null, go = stop || z?.hold ? 0 : z?.push ? 1 : h.has("go") - h.has("back"), turn = clamp(h.has("left") + h.has("ccw") - h.has("right") - h.has("cw"), -1, 1), was = q.v, sign = Math.sign(q.v || go || 1);
    R.shun = !this.own ? this.mine?.shun || [] : marcel.high || marcel.race || !marcel.auto ? [] : spots(marcel.auto);
    const run = h.has("run") || z?.push, top = go > 0 ? (z ? (run ? z.fast : z.cruise) : run ? FAST : CRUISE) : go < 0 ? -BACK : 0, want = turn && top > BEND && !(z && (z.free || run)) ? BEND : top;
    const rate = stop || go * q.v < 0 ? (z ? 14 : BRAKE) : !go ? (z?.hold ? z.drag : IDLE) : Math.abs(want) < Math.abs(q.v) ? (z ? z.drag : Math.abs(q.v) > FAST + 1 ? 14 : 5) : z ? z.gas : GAS; q.v += clamp(want - q.v, -rate * dt, rate * dt);
    const most = z ? Math.min(TIGHT, z.side / Math.max(1, q.v * q.v), z.yaw / Math.max(1, Math.abs(q.v))) : Math.min(TIGHT, SIDEWAYS / Math.max(1, q.v * q.v)); q.bend += ((turn ? turn * most : go > 0 && z?.aid ? clamp(z.aid, -most * 0.7, most * 0.7) : 0) - q.bend) * (1 - Math.exp(-dt / HAND)); q.bend = clamp(q.bend, -TIGHT, TIGHT);
    const see = q.v * q.v / (2 * BRAKE) + 2.5, near = this.folk().filter((e) => Math.hypot(e.x - q.x, e.z - q.z) < see + 7), push = this.jam > 1.5; let cap = 99, pet = false;
    for (let u = 0.3; u <= see && near.length; u += 0.4) {
      const p = roll(q, u * sign, q.bend), e = near.find((e) => !(push && e.pet) && hull(p, e.x, e.z).d < e.r + 0.25 && hull(p, e.x, e.z).d < hull(q, e.x, e.z).d - 0.02); if (!e) continue;
      cap = Math.sqrt(2 * BRAKE * 0.9 * Math.max(0, u - 0.7)); pet = !!e.pet; break;
    }
    if (Math.abs(q.v) > cap) q.v = sign * Math.max(cap < 0.6 ? 0 : cap, Math.abs(q.v) - BRAKE * 1.8 * dt);
    this.jam = pet && go && Math.abs(q.v) < 0.5 ? this.jam + dt : push && go && near.some((e) => e.pet) ? this.jam : 0; if (push) q.v = clamp(q.v, -1.2, 1.2);
    if (!go && Math.abs(q.v) < 0.05) q.v = 0;
    const d = q.v * dt, n = Math.max(1, Math.ceil(Math.abs(d) / 0.12)); let gone = 0;
    const move = (bend) => {
      let p = roll(q, d / n, bend); if (R.slack(p) < 0) { const e = R.push(p); if (R.slack(e) > R.slack(p)) p = e; }
      const bad = R.slack(p) < Math.min(-0.05, R.slack(q) - 1e-4) || near.some((e) => { const a = hull(p, e.x, e.z).d; return !(push && e.pet) && a < e.r + 0.05 && a < hull(q, e.x, e.z).d - 1e-4; });
      return { p, go: bad ? -1 : ((p.x - q.x) * Math.sin(q.ry) + (p.z - q.z) * Math.cos(q.ry)) * Math.sign(d) };
    };
    if (d) for (let i = 0; i < n; i++) {
      let m = move(q.bend); const least = Math.abs(d) / n * 0.3;
      if (m.go < least) for (const k of [0.1, -0.1, TIGHT, -TIGHT]) { const e = move(k * this.slip); if (e.go > least) { m = e; if (k < 0) this.slip = -this.slip; break; } }
      if (m.go < 0) { q.v = 0; break; }
      gone += m.go * Math.sign(d); q.x = m.p.x; q.z = m.p.z; q.ry = m.p.ry;
    }
    if (d && Math.abs(gone) < Math.abs(d) * 0.98) q.v += (gone / dt - q.v) * Math.min(1, dt * 10);
    this.pin = go && Math.abs(gone) < 0.3 * dt && Math.max(R.slack(roll(q, 0.3, 0)), R.slack(roll(q, -0.3, 0))) < 0 && !near.some((e) => hull(q, e.x, e.z).d < e.r + 1.5) ? this.pin + dt : 0;
    if (this.pin > 0.5) { const e = R.loosen(q, 0.5 * dt); if (e) Object.assign(q, e); }
    R.shun = shun; q.d += gone; const a = dt ? (q.v - was) / dt : 0, e = Math.min(1, dt * 6); l.dip += (clamp(-a * 0.004, -0.02, 0.028) - l.dip) * e; l.lean += (clamp(-q.bend * q.v * q.v * 0.005, -0.03, 0.03) - l.lean) * e;
  }
  paint(hands, you) {
    const l = this.rig, q = this.car, at = this.seat === "drive" && this.k > 0.6 && !this.move?.out && !this.walk.dive, out = at && this.pull > 0.25, on = hands.group.visible = at && !out; if (this.on && q) speedo(q.v);
    if (you && (you.group.visible = out)) { l.car.seat.getWorldPosition(you.group.position); l.car.seat.getWorldQuaternion(you.group.quaternion); you.steer(l.t, clamp(Math.atan(3.7 * q.bend), -0.6, 0.6), 0, 0, l.hop?.whee || 0); }
    if (!on) return;
    l.car.seat.getWorldPosition(hands.group.position); if (l.hop) l.car.seat.getWorldQuaternion(hands.group.quaternion); else hands.group.rotation.set(0, q.ry, 0); hands.steer(l.t, clamp(Math.atan(3.7 * q.bend), -0.6, 0.6));
  }
}
