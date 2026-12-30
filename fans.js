
import { along, trail } from "./walk.js";
import { LAWN } from "./map3d.js";
import { late } from "./bed.js";
const REST = 600, PACE = 5, RUN = 8, EACH = 260, BENCH = 0.42;
const soft = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); }, S = Math.sin;
export class Fans {
  constructor(map, who) { this.map = map; this.who = who; this.all = new Map(); this.next = 0; this.looked = 0; }
  get stand() { return this.map.P?.track?.lap.stand || null; }
  reset() { for (const p of this.all.keys()) p.fan = null; this.all.clear(); }
  idle(p, now, ms) { return p.state === "done" && !p.s.agents?.length && !p.on && !p.move && !p.hit && !p.tell && !p.bed && !p.party && !p.fan && !p.led && now > (p.upTill || 0) && ms / 1000 - (p.s.t || 0) > REST && this.map.by !== this.who(p.s); }
  seat(p) { const q = p.fan.seat; return { x: q.x, z: q.z, ry: q.ry }; }
  path(q) { const g = this.stand, u = (q.u > 0 ? 1 : -1) * (3 + Math.abs(q.u) % 4), at = (a, b) => { const e = g.to(a, b); return [e.x, e.z]; }, side = q.u + 0.9; return trail([at(u, -14), at(u, -7), at(u, -2.4), at(side, -2.4), at(side, -1.6 + q.r * 1.9), [q.x, q.z]]); }
  send(p, seat, r) { p.fan = { seat, way: this.path(seat), s: 0, v: PACE, back: false, y: LAWN }; this.all.set(p, r); p.home = this.seat(p); p.mate = null; p.move = null; this.put(p); }
  put(p) { const f = p.fan, g = p.group, [x, z] = along(f.way.p, f.way.len, f.s); g.position.set(x, LAWN + this.stand.height(x, z), z); }
  call(p) { const f = p.fan; if (!f || f.back) return; f.back = true; f.v = p.state === "done" ? PACE : RUN; }
  free(p) { const r = this.all.get(p); this.all.delete(p); p.fan = null; if ([...r.crew.values()].includes(p)) { this.map.seat(r); this.map.sit(p); } }
  step(now, still = false, ms = Date.now()) {
    const m = this.map, g = this.stand, { race } = m; if (!g || !race || !m.came) return ""; const dt = Math.min(0.1, (now - (this.last || now)) / 1000); this.last = now;
    if (now - this.looked > 200) {
      this.looked = now; const come = race.watched && !late(ms); if (come || this.all.size) {
        for (const [p, r] of this.all) if (![...r.crew.values()].includes(p)) { this.all.delete(p); p.fan = null; } else if (!come || p.state !== "done" || p.s.agents?.length || p.bed) this.call(p);
        if (come && now > this.next && this.all.size < g.seats.length) {
          this.next = now + EACH; const used = new Set([...this.all.keys()].map((p) => p.fan.seat)), free = g.seats.find((q) => !used.has(q)), l = [...m.rooms.values()].filter((r) => !r.r.boss).flatMap((r) => [...r.crew.values()].filter((p) => this.idle(p, now, ms) && m.out(p.home)).map((p) => [p.s.t || 0, p, r])).sort((a, b) => b[0] - a[0])[0];
          if (free && l) { this.send(l[1], free, l[2]); if (still) l[1].fan.s = l[1].fan.way.total; }
        }
      }
    }
    if (!this.all.size) return ""; const seen = !m.out(g);
    for (const p of [...this.all.keys()]) { const f = p.fan; f.s = Math.max(0, Math.min(f.way.total, f.s + (f.back ? -f.v : f.v) * dt)); if (f.back && (f.s <= 0 || still || !seen && m.out(p.group.position))) this.free(p); else this.put(p); }
    return seen ? "awake" : "";
  }
  act(p, now) {
    const f = p.fan, r = p.rig, t = now / 1000, g = p.group;
    if (f.s < f.way.total) { const a = along(f.way.p, f.way.len, Math.max(0, f.s - 0.3)), b = along(f.way.p, f.way.len, f.s + 0.3), ry = Math.atan2(b[0] - a[0], b[1] - a[1]) + (f.back ? Math.PI : 0); g.rotation.y += Math.atan2(S(ry - g.rotation.y), Math.cos(ry - g.rotation.y)) * 0.25; p.run(f.s * 2, false); return; }
    g.rotation.y = f.seat.ry; const { race } = this.map, i = Math.floor(p.phase * 53), up = race.cheer(), b = t * 2 + p.phase * 0.6, bob = Math.abs(S(b * Math.PI)), side = S(b * Math.PI); r.begin(up ? "cheer" : "watch", t, false); r.reset();
    if (up) { r.hip.position.y = 0.6 + 0.12 * bob; r.lean(0, 0.12 * side, 0.06 * side); for (const j of [0, 1]) if (i % 3 !== 1 || j) r.arm(j, 0, 2.35 + 0.35 * side * (j ? 1 : -1), 0, 0.3); r.head.rotation.set(-0.06, 0.25 * S(t * 0.8 + i), 0.05 * side); r.face("happy", S(t * 11 + i) > 0 ? "talk" : "grin", "up", t); }
    else { g.position.y += BENCH - 0.02; r.hip.position.set(0, 0.03, -0.5); for (const j of r.legs) j.rotation.x = -1.4; r.shadow.off = true; r.lean(0.08, 0.1 * S(t * 0.5 + i), 0); for (const j of [0, 1]) r.reach(j, 0.2, 0.42, 0.1); r.head.rotation.set(0.04, 0.5 * soft(S(t * 0.4 + i) * 2) - 0.25, 0); r.face("open", "smile", "calm", t); r.plant?.(); }
    r.blend(t);
  }
}
