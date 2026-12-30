
import * as THREE from "./three-188c.min.js";
import { AXLE, BASE, EASY, hull, lie, makeCar, NOSE, openRoad, ride, Road, roll } from "./car.js";
import { asleep, ENTER, OPEN, WALK } from "./home.js";
import { Gas, Hop } from "./hop.js";
import { DOOR, SPOT } from "./house.js";
import { BODY, makePerson } from "./map3d.js";
const TAU = Math.PI * 2, s = Math.sin, c = Math.cos, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, soft = (k) => k * k * (3 - 2 * k), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), A = new THREE.Vector3(), B = new THREE.Vector3();
const PACE = 2, CRUISE = 13, GAS = 4, BRAKE = 6, GRIP = 4.5;
const FIRST = [70, 130], REST = [180, 320], HOP = 0.75;
const WAIT = 2.2, HIGH = 2.4;
const HELLO = 5, AGAIN = 40;
const TALL = 1.12, SWAP = 0.6, RUN = 6;
const DOORS = [[2.35, -0.45], [-2.35, -0.45], [2.35, 1.2], [-2.35, 1.2], [2.2, -2.6], [-2.2, -2.6], [0, -4.6], [0, 4.6]];
const SPARE = 180, NAP = 600;
const TURN = [[[-15.5, 5.4], [-6.2, 5.6], [-5, 1.6], [-5, -2]], [[-15.5, 5.4], [-7.4, 7.4], [-5.2, 4], [-5, -1.5]], [[-15.5, 5.4], [-9, 6.6], [-6, 5], [-5, 0]]];
const HAIR = "#211A18", SKIN = "#E8BE9B", KNIT = "#F4F0E6", RIB = "#E2DBCD", RIM = "#1C2431";
const LOOK = { skin: SKIN, hair: HAIR, hat: "", wear: "", tone: "#33404E", pants: "#2A3140",
  style: (h) => [["ball", h, 0, 0.145, -0.05, 0.243, 0.2, 0.236], ["ball", h, 0, 0.27, 0.03, 0.2, 0.1, 0.2, -0.1], ["ball", h, 0.035, 0.31, 0.125, 0.155, 0.075, 0.1, -0.45, -0.12], ["ball", h, -0.09, 0.285, 0.12, 0.1, 0.06, 0.085, -0.4, 0.2], ["box", h, -0.222, 0.1, 0.045, 0.03, 0.14, 0.09], ["box", h, 0.222, 0.1, 0.045, 0.03, 0.14, 0.09]] };
function makeMarcel() {
  const me = makePerson("Marcel", "done", false, "marcel", LOOK), { rig } = me, { hip, head, arms, elbows, legs, part } = rig; for (const q of me.cloth) q.color.set(KNIT); me.wear = () => {};
  const off = (u, flat, r, deep) => { const k = clamp((Math.abs(u) - flat) / r, 0, 0.98); return deep * (1 - Math.sqrt(1 - k * k)); };
  for (let i = -8; i <= 8; i++) for (const k of [-1, 1]) for (const [y, h, lean] of [[0, 0.36, 0], [0.205, 0.06, -0.12], [-0.205, 0.06, 0.12], [0.255, 0.05, -0.32], [-0.255, 0.05, 0.32]]) { const x = i * 0.031; part(hip, 1, ["cube", RIB, x, 0.3 + y, k * (0.189 - off(x, 0.145, 0.145, 0.095) - off(y, 0.17, 0.17, 0.095)), 0.01, h, 0.005, k * lean]); }
  for (const k of [-1, 1]) for (let i = -3; i <= 3; i++) part(hip, 1, ["cube", RIB, k * 0.289, 0.28, i * 0.031, 0.004, 0.36, 0.01]);
  for (const k of [-1, 1]) part(hip, 0, ["ball", KNIT, k * 0.3, 0.56, 0, 0.115, 0.1, 0.115]);
  arms.forEach((j, n) => { for (const x of [-0.035, 0, 0.035]) { part(j, 1, ["cube", RIB, x, -0.1, 0.077, 0.007, 0.22, 0.004]); part(elbows[n], 1, ["cube", RIB, x, -0.1, 0.07, 0.007, 0.2, 0.004]); } part(elbows[n], 0, ["box", KNIT, 0, -0.215, 0, 0.152, 0.055, 0.152]); });
  part(hip, 0, ["box", KNIT, 0, 0.645, 0.005, 0.27, 0.1, 0.25]); part(hip, 1, ["cube", RIB, 0, 0.632, 0.131, 0.2, 0.008, 0.004]); part(hip, 0, ["box", KNIT, 0, 0.0, 0, 0.59, 0.075, 0.39]);
  part(hip, 1, ["cube", "#B9C2CF", 0, 0.47, 0.193, 0.05, 0.012, 0.004, 0, 0.12]); part(hip, 1, ["cube", "#B9C2CF", -0.008, 0.45, 0.193, 0.03, 0.022, 0.004, 0, -0.3]); part(hip, 1, ["cube", "#B9C2CF", 0.014, 0.435, 0.193, 0.046, 0.012, 0.004, 0, 0.12]);
  for (const k of [-1, 1]) {
    part(head, 0, ["ball", SKIN, k * 0.228, 0.06, 0.005, 0.035, 0.058, 0.045]);
    const x = k * 0.092, y = 0.088, z = 0.248; for (const [a, b, w, h] of [[0, 0.056, 0.125, 0.016], [0, -0.052, 0.11, 0.013], [-0.064, 0.004, 0.014, 0.098], [0.064, 0.004, 0.014, 0.098]]) part(head, 1, ["box", RIM, x + a, y + b, z, w, h, 0.018]);
    for (const a of [-1, 1]) part(head, 1, ["box", RIM, x + a * 0.057, y - 0.044, z, 0.022, 0.018, 0.018, 0, a * 0.8]);
    part(head, 1, ["cube", RIM, k * 0.202, 0.128, 0.135, 0.012, 0.016, 0.21]);
  }
  part(head, 1, ["box", RIM, 0, 0.108, 0.25, 0.05, 0.013, 0.016]); part(head, 1, ["ball", "#DDAE8A", 0, 0.045, 0.242, 0.028, 0.032, 0.03]);
  part(head, 0, ["ball", "#DDB393", 0, -0.02, 0.031, 0.2125, 0.14, 0.2135]);
  for (const i of [0, 1]) { part(legs[i], 0, ["box", "#F5F5F2", 0, -0.585, 0.045, 0.205, 0.085, 0.31]); part(legs[i], 1, ["box", "#C9CDD2", 0, -0.62, 0.045, 0.21, 0.025, 0.315]); }
  const { arm, reach, face, lean, reset, begin, blend, show, atHead } = rig;
  me.stroll = (t, d, k = 1, look = 0) => { begin("stroll", t); reset(); const a = d / 1.9 * TAU, w = s(a); legs[0].rotation.x = 0.55 * w * k; legs[1].rotation.x = -0.55 * w * k; hip.position.y = 0.62 + 0.02 * Math.abs(c(a)) * k; lean(0.03, 0.05 * w * k); arm(0, -0.42 * w * k, 0.07, -0.25 - 0.12 * Math.max(0, w)); arm(1, 0.42 * w * k, 0.07, -0.25 - 0.12 * Math.max(0, -w)); head.rotation.set(0, look || 0.35 * s(t * 0.5), 0); face("open", "smile", "calm", t); blend(t); };
  const act = {
    look(t) { lean(-0.02, 0.06 * s(t * 0.5), 0.02 * s(t * 0.8)); reach(0, 0.33, 0.6, 0.12, 0.9); reach(1, 0.33, 0.6, 0.12, 0.9); head.rotation.set(-0.05 + 0.05 * s(t * 0.9), 0.6 * s(t * 0.45), 0.03); face("open", "smile", s(t * 0.45) > 0.6 ? "up" : "calm", t); },
    hi(t) { const w = s(t * 8); lean(-0.02, 0, -0.03 + 0.02 * w); arm(1, -0.15, 2.35, -0.25, 0.3 + 0.32 * w); arm(0, 0, 0.1, -0.2); head.rotation.set(-0.04, 0, 0.08); face(s(t * 1.7) > 0.3 ? "happy" : "open", "grin", "up", t); },
    phone(t) { lean(0.04, 0, 0); const y = hip.position.y + 0.37, z = 0.43; show(rig.slab, true); rig.cell.position.set(0.12, y, z); rig.cell.rotation.set(0.85, Math.PI, 0); reach(1, 0.14, y - 0.05, z - 0.04, 0.8); arm(0, 0, 0.08, -0.15); head.rotation.set(0.34 + 0.03 * s(t * 1.2), 0.08, 0); face("open", s(t * 0.9) > 0 ? "smile" : "flat", "calm", t); },
    glasses(t) { const u = ((t - me.t0) % 3) / 3, k = u < 0.25 ? soft(u / 0.25) : u < 0.5 ? 1 : u < 0.75 ? 1 - soft((u - 0.5) / 0.25) : 0; lean(0, 0.05, 0); reach(0, 0.33, 0.6, 0.12, 0.9); if (k > 0.98) atHead(1, 0.05, 0.05, 0.3); else reach(1, mix(0.38, 0.08, k), mix(0.62, 1.42, k), mix(0.1, 0.32, k), 0.9); head.rotation.set(0.08 * k, 0.2 * (1 - k), 0); face("open", "smile", k > 0.5 ? "up" : "calm", t); },
  };
  me.stand = (what, t, look = 0) => { begin(what, t); reset(); act[what](t); if (what === "look" && Math.abs(look) > 0.02) head.rotation.y = look; blend(t); };
  me.steer = (t, turn = 0, look = 0, wave = 0, whee = 0) => {
    begin("steer", t); reset(); const w = turn * 2.6; hip.position.set(0, 0.17, 0); for (const j of legs) j.rotation.x = -1.45; rig.shadow.off = true; lean(-0.16, 0, -0.05 * turn);
    const R = 0.21 / BODY, X = 0, Y = (1.2 - 0.38) / BODY, Z = (0.42 + 0.42) / BODY - 0.02; for (const i of [0, 1]) { const k = i ? 1 : -1, a = 0.25 + k * -w, u = k * c(a) * R, v = s(0.25 - k * w) * R; if (i && wave > 0.5) arm(1, -0.2, 2.2, -0.2, 0.3 + 0.35 * s(t * 8)); else reach(i, k * (X + u), Y + v * 0.9 + 0.03, Z - v * 0.4 - 0.03, 0.9); }
    if (whee > 0.3) for (const i of [0, 1]) arm(i, -0.25, 2.55 + 0.12 * s(t * 11 + i), -0.15, 0.15);
    head.rotation.set(0.1 - 0.3 * whee, clamp(look + turn * 0.7, -1, 1), 0); rig.plant(); if (whee > 0.3) face("happy", "grin", "up", t); else face(wave > 0.5 ? "happy" : "open", wave > 0.5 ? "grin" : "smile", "calm", t); blend(t);
  };
  me.sit = (t, look = 0, whee = 0) => { begin("sit", t); reset(); hip.position.set(0, 0.17, 0); for (const j of legs) j.rotation.x = -1.45; rig.shadow.off = true; lean(-0.16, 0, 0.02 * s(t * 0.9)); arm(0, -0.55, 0.1, -0.75); arm(1, -0.55, 0.1, -0.75); if (whee > 0.3) for (const i of [0, 1]) arm(i, -0.25, 2.55 + 0.12 * s(t * 11 + i), -0.15, 0.15); head.rotation.set(0.04 - 0.24 * whee, clamp(look, -1, 1), 0); rig.plant(); if (whee > 0.3) face("happy", "grin", "up", t); else face("open", "smile", "calm", t); blend(t); };
  me.hop = (t, k) => { reset(); me.key = "hop"; const u = s(k * Math.PI); hip.position.set(0, mix(0.17, 0.62, k), 0); lean(mix(-0.1, 0.05, k) + 0.2 * u, 0, 0); legs[0].rotation.x = mix(-1.45, 0, k) - 0.5 * u; legs[1].rotation.x = mix(-1.45, 0, k); arm(0, -0.6 * u, 0.2 + 0.9 * u, -0.4); arm(1, -0.6 * u, 0.2 + 0.9 * u, -0.4); rig.shadow.off = k < 0.9; face("open", "grin", "up", t); };
  me.friend = true; me.s = { name: "Marcel" }; me.group.scale.setScalar(BODY); return me;
}
export function makeYou() {
  const me = makeMarcel(), hex = (k) => new THREE.Color(k).getHexString(), dye = { [hex(KNIT)]: "#2F4B7C", [hex(RIB)]: "#284069", [hex(HAIR)]: "#4A3224" };
  me.parts = me.parts.filter((e) => e.to !== me.rig.head || e.color.getHexString() !== hex(RIM));
  for (const e of me.parts) { const k = dye[e.color.getHexString()]; if (k) e.color.set(k); }
  me.group.visible = false; return me;
}
export function makeHands() {
  const me = makeYou(), { arms, elbows } = me.rig, mine = new Set([...arms, ...elbows]);
  me.parts = me.parts.filter((e) => mine.has(e.to)); return me;
}
export class Marcel {
  constructor({ land, was, rnd = Math.random, road = new Road(land), home = null, ms = campusNow() }) {
    const kept = was?.garaged && !was.yours;
    Object.assign(this, was || { me: makeMarcel(), car: makeCar(), gas: new Gas(), hop: null, sink: 0, fall: 0, x: 0, z: 0, ry: 0, d: 0, v: 0, what: "stand", act: "look", until: 0, t: 0, last: 0, next: 0, hello: 0, yours: "", hold: null, hurry: false, slid: -9, gaze: 0, others: [], turn: 0, wave: 0, dip: 0, lean: 0, look: 0 });
    Object.assign(this, { land, rnd, road, home, ms, way: null, plan: null, tries: 0, dark: !!home && asleep(ms) }); if (kept && home) Object.assign(this.auto, this.spot);
    const q = this.auto; if (!was) this.next = this.span(FIRST); if (this.trip?.pre?.length || this.trip?.home && (this.trip.home.x !== home?.x || this.trip.home.z !== home?.z)) { this.trip = null; q.v = 0; }
    if (this.hop?.own && !this.hop.moved(openRoad(land) || this.road)) this.drop(); const up = !!this.hop?.own;
    if (q && this.yours && !up && !this.fits(q, -0.15)) { const p = this.road.nudge(q); if (p) Object.assign(q, p, { v: 0, bend: 0 }); this.trip = null; }
    if (this.duel) { this.duel.l = this; if (this.duel.on) { if (this.land.open(this.x, this.z) && !(this.yours && !up && !this.fits(q, -0.15))) return; this.duel.stop(); } }
    if (!was && this.dark || this.housed && home) { if (!was && !this.garage()) this.settle(); else if (was && q && !this.yours && !this.fits(q, -0.15) && !this.garage()) Object.assign(q, this.road.nudge(q)); this.indoors(!was); return; }
    if (this.housed) this.what = "stand";
    const EASE = 0.15; if (q && (up || this.fits(q, -EASE))) {
      if (this.what === "drive" && !(this.trip && this.road.drivable(this.trip, this.trip.u, EASE))) { this.trip = this.hop = null; q.v = 0; } else if (this.hop) this.hop.road = this.road;
      if (this.inside || this.turf([this.x, this.z]).open(this.x, this.z)) { if (!this.inside) { this.stop("look", 1); if (this.what !== "stand") this.what = "stand"; } return; }
      this.beside(); return;
    }
    this.yours = ""; this.hop = null; this.settle();
  }
  fits(q, spare) { return this.road.fits(q.x, q.z, q.ry, spare) || !this.trip && !!openRoad(this.land)?.fits(q.x, q.z, q.ry, spare); }
  turf(...l) { const g = this.land; return g.astray && l.some((p) => g.astray(...p)) ? g.wild : g; }
  rest(q = this.auto) { return lie(this.land, q, this.yours ? 0.3 : 1); }
  sag(dt) { ride(this, dt); }
  get high() { return (this.hop?.y || 0) > 0.8; }
  get inside() { return this.what === "drive" || this.what === "in" || this.what === "out" || this.what === "side"; }
  get housed() { return this.what === "home" || this.what === "enter" || this.what === "leave"; }
  lash(map) { if (this.yours || this.race || this.housed) return; if (this.inside) this.mad = map;  }
  get prey() { return this.housed ? null : this.duel?.on ? this.duel.prey : this.inside ? (this.what === "drive" && !this.mad ? this.me : null) : this.me; }
  span([a, b]) { return this.t + a + (b - a) * this.rnd(); }
  pick(l) { return l[Math.floor(this.rnd() * l.length)]; }
  settle() {
    const { berths } = this.road; let at = null; for (let i = 0; i < 24 && !at && berths.length; i++) { const q = this.pick(berths); if (i < 12 && this.sees?.(q.x, q.z)) continue; const it = this.road.leaves(q, this.rnd); let r; do r = it.next(); while (!r.done); if (r.value) at = q; }
    this.low = this.tip = 0; this.auto = at && { ...at, d: 0, v: 0, bend: 0 }; this.trip = null; this.what = "stand";
    if (at) this.beside(); else { const p = this.somewhere(0, 1e9); [this.x, this.z] = p || this.land.at(this.land.part.indexOf(this.land.main)); }
    this.stop("look", 3);
  }
  door() {
    const q = this.auto, g = this.turf([q.x, q.z]), k = this.garaged ? -1 : 1, l = DOORS.map(([u, w]) => [u * k, w]).map(([u, w]) => [q.x + c(q.ry) * u + s(q.ry) * w, q.z - s(q.ry) * u + c(q.ry) * w]);
    return l.find(([x, z]) => { const k = g.cell(x, z); return k >= 0 && g.part[k] === g.main && !g.inside[k] && g.open(x, z); }) || g.snap(...l[0], 8) || l[0];
  }
  beside() { const at = this.door(); [this.x, this.z] = this.turf(at).snap(...at, 6) || at; this.ry = this.auto.ry + Math.PI / 2; this.what = "stand"; this.stop("look", 3); }
  stop(act, sec) { this.way = null; this.act = act; this.until = this.t + sec; this.me.t0 = this.t; }
  hull(x, z) { return this.auto && !(this.hop?.y > HIGH) ? hull(this.auto, x, z) : null; }
  body() { const q = this.hop ? this.hop.spot : this.auto; return q ? [-2.1, 0, 2.1].map((u) => ({ x: q.x + s(q.ry) * u, z: q.z + c(q.ry) * u, r: 1.7, own: true })) : []; }
  solids() { return [...this.body(), ...(this.inside ? [] : [{ x: this.x, z: this.z, r: 0.5, who: true }])]; }
  lane() { const { trip: t, auto: q } = this, l = []; if (this.yours === "drive") { if (Math.abs(q.v) > 0.5) for (let u = 1; u < 12 + 1.3 * Math.abs(q.v); u++) { const p = roll(q, u * Math.sign(q.v), q.bend); l.push([p.x, p.z]); } } else if (this.what === "drive" && t && !t.pre?.length) for (let u = 1, from = this.hop?.end ?? t.u; u < 16 + q.v; u++) l.push(t.at(Math.min(t.L, from + u))); return l; }
  somewhere(near, far) {
    const g = this.land, { cells } = this.road, { auto: q } = this;
    for (let i = 0; i < 60; i++) {
      const [x, z] = cells.length ? this.road.at(this.pick(cells)) : g.at(Math.floor(this.rnd() * g.far.length)), k = g.cell(x, z), L = Math.hypot(x - this.x, z - this.z);
      if (g.part[k] === g.main && !g.inside[k] && g.far[k] > 0.9 && L >= near && L <= far && (!q || Math.hypot(x - q.x, z - q.z) < 50 && this.body().every((e) => Math.hypot(x - e.x, z - e.z) > e.r + 0.8))) return [x, z];
    }
    return null;
  }
  walkTo(to, most = 9000) {
    const p = to && this.land.route([this.x, this.z], to, this.body().map((q) => ({ ...q, r: 2.3 })).filter((q) => Math.hypot(q.x - to[0], q.z - to[1]) > 0.5), most); if (!p || p.length < 2) return false;
    this.way = p; this.what = "walk"; this.near = 1e9; this.slow = this.t; return true;
  }
  step(dt, others) {
    const { way } = this; let v = 0;
    if (way) {
      while (way.length > 1 && Math.hypot(way[0][0] - this.x, way[0][1] - this.z) < 0.35) way.shift();
      const [tx, tz] = way[0], L = Math.hypot(tx - this.x, tz - this.z), left = way.length > 1 ? 9 : L; let a = Math.atan2(tx - this.x, tz - this.z), side = 0;
      for (const q of others) {
        if (q.own && this.yours !== "drive") continue;
        const dx = q.x - this.x, dz = q.z - this.z, on = dx * s(a) + dz * c(a), off = dx * c(a) - dz * s(a), room = q.r + 0.65;
        if (on > 0 && on < q.r + 2.4 && Math.abs(off) < room) side = (off > 0 ? -1 : 1) * Math.max(Math.abs(side), 0.4 + 0.7 * (1 - Math.abs(off) / room));
      }
      const d = wrap(a + side - this.ry), fast = this.hurry ? 2 : 1; this.ry += clamp(d * 6 * fast, -4 * fast, 4 * fast) * dt; v = (this.hurry ? RUN : PACE) * clamp(1.3 - Math.abs(d), 0.1, 1) * clamp(left * 1.5, 0.3, 1);
      const m = way.length * 100 + L; if (m < this.near - 0.3) { this.near = m; this.slow = this.t; }
      if (way.length < 2 && L < 0.3) { this.way = null; v = 0; } else if (this.t - this.slow > 4) { this.stop("look", 2); if (this.what !== "toCar" || !(this.hull(this.x, this.z)?.d < 1.2)) this.what = "stand"; v = 0; }
    }
    this.v += (v - this.v) * (1 - Math.exp(-dt / 0.15)); if (!way && this.v < 0.05) this.v = 0;
    const g = this.turf([this.x, this.z], ...(this.way?.slice(-1) || [])); let x = this.x, z = this.z; if (this.v) [x, z] = g.slide(x, z, s(this.ry) * this.v * dt, c(this.ry) * this.v * dt);
    for (const q of others) { const u = x - q.x, w = z - q.z, L = Math.hypot(u, w) || 1, far = q.r + 0.45; if (L < far) { const k = Math.min(far - L, 3 * dt); [x, z] = g.slide(x, z, u / L * k, w / L * k); } }
    const off = (u, w) => !g.inside[g.cell(u, w)] && g.open(u, w); if (!off(x, z) && off(this.x, this.z)) { if (off(x, this.z)) z = this.z; else if (off(this.x, z)) x = this.x; else return; }
    this.d += Math.hypot(x - this.x, z - this.z) * (this.hurry ? 0.55 : 1); this.x = x; this.z = z;
  }
  *seek() {
    const R = this.road; let q = this.auto, pre = null; if (this.tries || !R.ahead(q)) { pre = yield* R.unpark(q, this.rnd, [0, 0, 1.2, 2.4][this.tries % 4], this.nigh); if (pre) q = pre.at(-1); }
    const t = yield* (this.dark && !this.yours ? this.homeward(q) : this.tour(q)); if (t) t.pre = pre; return t;
  }
  *homeward(q) {
    const R = this.road, h = this.home, at = this.spot, S = s(q.ry), C = c(q.ry), A = [q.x + S * AXLE, q.z + C * AXLE]; if (!R.fits(at.x, at.z, at.ry)) return null;
    const gate = [h.x - 17, h.z + 4.9], end = [at.x + s(at.ry) * AXLE, at.z + c(at.ry) * AXLE];
    for (const far of [8, 4]) {
      const from = [A, [A[0] + S * far, A[1] + C * far]];
      const l = yield* R.route(from.at(-1), gate, [...from.at(-1), q.ry], [...gate, Math.PI / 2]); yield; if (!l || l.length < 2) continue;
      for (const turn of TURN) { const t = R.trip([...from, ...l.slice(1), ...turn.map(([u, w]) => [h.x + u, h.z + w]), end]); if (t) { t.home = h; return t; } yield; }
    }
    return null;
  }
  *tour(q) {
    const R = this.road, S = s(q.ry), C = c(q.ry), A = [q.x + S * AXLE, q.z + C * AXLE], out = [A[0] + S * 8, A[1] + C * 8];
    for (const legs of [2, 2, 1, 1, 0, 0]) {
      let pts = [A, out], dir = q.ry; if (!R.berths.length || this.what === "drive" && legs > 1 && !this.yours) continue;
      for (let i = 0, got = 0; i < 12 && got < legs; i++) {
        const to = R.at(this.pick(R.cells)), [x, z] = pts.at(-1); if (Math.hypot(to[0] - x, to[1] - z) < 35 || R.gap(...to) < EASY) continue;
        const l = yield* R.route([x, z], to, [x, z, dir]), more = l && l.length > 1 && [...pts, ...l.slice(1)]; yield;
        if (more && R.trip(more)) { pts = more; const [a, b] = l.slice(-2); dir = Math.atan2(b[0] - a[0], b[1] - a[1]); got++; }
        yield;
      }
      for (let i = 0; i < 20; i++) {
        const at = this.pick(R.berths), u = s(at.ry), w = c(at.ry), end = [at.x + u * AXLE, at.z + w * AXLE], pre = [end[0] - u * 8, end[1] - w * 8], [x, z] = pts.at(-1); if (Math.hypot(pre[0] - x, pre[1] - z) < 14 || Math.hypot(at.x - q.x, at.z - q.z) < 12) continue;
        const l = yield* R.route([x, z], pre, [x, z, dir], [...pre, at.ry]); yield;
        const t = l && l.length > 1 && R.trip([...pts, ...l.slice(1, -1), pre, end]); yield;
        if (t && t.L > (legs ? 60 : 30) && (yield* R.leaves(at, this.rnd))) return t;
      }
    }
    return null;
  }
  think() {
    if (this.boxed > 1 && !this.inside && !this.shown && !this.yours) { this.boxed = 0; this.settle(); return false; }
    if (this.trip) return true; if (!this.auto || this.t < (this.wait || 0)) return false;
    const it = this.plan ||= this.seek(); let r = it.next(); if (!r.done) r = it.next(); if (!r.done) return false;
    this.plan = null; if (r.value) { this.trip = Object.assign(r.value, { u: 0 }); if (this.hold) this.hold.u = 0; this.tries = this.turns = 0; return true; }
    this.wait = this.t + (this.yours ? 0.2 : 5); this.tries++; if (this.dark && !this.yours && this.tries > 4) this.beat = true;
    if (this.yours) { if (this.tries === 4) this.lost = true; if (this.tries > 4) this.wait = this.t + 5; return false; }
    if (this.what === "drive" && this.tries > (this.boxed ? 0 : 2)) { if (this.boxed) this.boxed = 2; this.what = "out"; this.at = this.t; this.next = this.span(REST); }
    if (this.beat) return false;
    if (this.tries > 2 && !this.shown && !this.inside && ((this.turns = (this.turns || 0) + 1) > 2 || this.road.shun.some((e) => Math.hypot(e.x - this.auto.x, e.z - this.auto.z) < 15))) { this.turns = this.tries = 0; this.settle(); return false; }
    if (this.tries > 2 && !this.shown) { this.tries = 0; this.auto.ry += Math.PI; if (!this.road.fits(this.auto.x, this.auto.z, this.auto.ry)) this.auto.ry -= Math.PI; }
    return false;
  }
  board(seat) {
    this.yours = seat; this.lost = false;
    if (seat === "drive") { this.trip = this.plan = null; this.hurry = false; if (this.what !== "side" && !this.duel?.on && !this.housed) { this.what = "stand"; this.stop("hi", 3); } }
    else if (this.inside) this.hold = { u: this.trip?.u || 0, till: 1e9 }; else this.come();
  }
  freeze() { if (this.hold) this.hold.u = this.trip?.u || 0; if (this.auto) this.auto.v = 0; }
  ready() { this.hold = null; }
  leave() {
    if (!this.yours) return; this.yours = ""; this.lost = this.hurry = false; const q = this.auto; if (!q) return;
    if (this.what === "side") { this.what = "drive"; this.slid = this.t; this.trip = this.plan = null; this.wait = this.t + 2; }
    if (this.inside) this.hold = { u: this.trip?.u || 0, till: this.t + 2 }; else { q.v = 0; this.trip = this.plan = null; this.next = this.span(REST); if (this.what !== "stand" && !this.housed) { this.what = "stand"; this.stop("look", 3); } }
  }
  swap() {
    this.lost = false;
    if (this.yours === "drive") { this.yours = "side"; this.trip = this.plan = null; this.tries = this.wait = 0; if (this.what === "side") { this.what = "drive"; this.slid = this.t; this.hold = { u: 0, till: 1e9 }; } else this.come(); return; }
    this.yours = "drive"; this.trip = this.plan = this.hold = null; this.hurry = false;
    if (this.what === "drive") { this.what = "side"; this.slid = this.t; } else { this.what = "stand"; this.stop("hi", 3); }
  }
  come() {
    this.hurry = true; this.hello = this.t + AGAIN; this.what = "stand"; this.stop("look", 0); this.miss = 0;
    const p = this.sees && !this.sees(this.x, this.z) && this.land.route([this.x, this.z], this.door(), [], 1e9); if (!p) return;
    let left = 0; for (let i = p.length - 1; i > 0 && left < 40; i--) { const [x, z] = p[i], [u, v] = p[i - 1], L = Math.hypot(u - x, v - z); for (let e = 0; e < L; e += 1) if (left + e > 16) { const a = [x + (u - x) * e / L, z + (v - z) * e / L]; if (left + e < 40 && !this.sees(...a) && this.land.open(...a)) { [this.x, this.z] = a; return; } } left += L; }
  }
  hail(x, z) {
    const { trip: t, auto: q, hop: f } = this, u0 = t ? (f?.end ?? t.u) + (f ? 4 : q.v * q.v) / (2 * BRAKE * 0.6) + 0.5 : 0; let u = u0, best = 12;
    if (t && !t.pre?.length) for (let e = u0; e < Math.min(t.L, t.u + 60); e += 0.5) { const p = t.pose(e), d = Math.hypot(p.x - x, p.z - z); if (d < best) { best = d; u = e; } }
    this.hold = { u, till: this.t + 40 }; this.wave = this.t + 2.6; this.hello = this.t + AGAIN;
  }
  halt() { const { trip: t, auto: q } = this; this.hold = { u: t ? t.u + q.v * q.v / (2 * BRAKE * 0.7) : 0, till: 1e9 }; }
  ahead(others) { return others.flatMap((e) => (e.run ? [0, 2, 4, 6, 8, 10, 12].map((k) => ({ x: e.x + s(e.ry) * k, z: e.z + c(e.ry) * k, r: e.r })) : [e])); }
  soar(dt, others) {
    const q = this.auto, t = this.trip, f = this.hop, gone = f.step(dt, this.ahead(others)), p = t.pose(t.u), e = Math.exp(-dt * 6);
    q.v = 0; q.d += gone; q.x = p.x; q.z = p.z; q.ry = p.ry; q.bend += (p.bend - q.bend) * Math.min(1, dt * 8); this.dip *= e; this.lean *= e; this.jam = 0; this.stuck = false;
    if (f.done) { q.v = 2.2; this.touch(); }
  }
  touch() { const q = this.auto; this.hop = null; this.fall = 1.9; if (this.shown) this.gas.ring(q.x, q.z, q.ry); }
  drop() { const q = this.auto, f = this.hop, p = f.spot; if (!f.own) this.trip.u = f.end; this.hop = null; Object.assign(q, { x: p.x, z: p.z, ry: p.ry, v: 0 }); if (this.inside) [this.x, this.z] = [q.x, q.z]; }
  drive(dt, others) {
    if (this.hop) return this.soar(dt, others);
    const q = this.auto, t = this.trip; let want = 0; if (this.hold && this.t > this.hold.till) this.hold = null;
    if (t?.pre?.length) return this.wiggle(dt, others); const jam = this.stuck ? (this.jam || 0) + dt : 0; this.stuck = false;
    if (t) {
      want = CRUISE; const see = q.v * q.v / (2 * BRAKE) + 9, top = (k) => Math.sqrt(GRIP / Math.max(1e-3, Math.abs(k)));
      for (let u = 0; u <= see + 6; u += 1) want = Math.min(want, Math.sqrt(top(t.pose(Math.min(t.L, t.u + u)).bend) ** 2 + 2 * BRAKE * 0.6 * u));
      want = Math.min(want, Math.sqrt(2 * BRAKE * 0.7 * Math.max(0, t.L - t.u)) + 0.25);
      if (this.hold) { const left = this.hold.u - t.u; want = Math.min(want, left > 0.03 ? Math.sqrt(2 * BRAKE * 0.7 * left) + 0.25 : 0); }
      const push = jam > 8 || this.push > this.t, near = this.ahead(others.filter((e) => !(push && e.pet) && Math.hypot(e.x - q.x, e.z - q.z) < see + 14));
      const you = near.find((e) => e.you && hull(q, e.x, e.z).d < 2); if (you) near.splice(near.indexOf(you), 1);
      if (near.length || you) for (let u = 1; u <= see + 6; u += 0.7) { const [x, z] = t.at(Math.min(t.L, t.u + u)); const p = you && t.pose(Math.min(t.L, t.u + u)); if (p && hull(p, you.x, you.z).d < 0.35 || near.some((e) => Math.hypot(e.x - x, e.z - z) < e.r + 1.85)) { const v = Math.sqrt(2 * BRAKE * 0.8 * Math.max(0, u - (NOSE - AXLE) - 1)); if (v < want) { want = v; this.stuck = v < 0.3; } break; } }
      if (jam > 8) this.push = this.t + 4; if (push) want = Math.min(want, 1.2);
    }
    if (this.mad) { const free = this.land.open(...this.door()); want = free ? 0 : Math.min(want, 3); if (q.v < 0.05 && (free || !t)) { q.v = 0; this.trip = null; this.what = "out"; this.at = this.t; this.next = this.span(REST); return; } }
    this.jam = this.stuck ? jam : 0;
    if (t && this.jam > WAIT && q.v < 0.05 && !this.yours && !this.hold && !this.mad && !this.sky && !(this.t < this.tryAt)) { this.tryAt = this.t + 0.5; this.hop = Hop.plan(t, this.ahead(others), this.road); if (this.hop) { q.v = 0; this.wave = Math.min(this.wave, this.t); return; } }
    if (t && this.jam > 9 && !this.hold && others.some((e) => e.car && Math.hypot(e.x - q.x, e.z - q.z) < 9)) {
      this.trip = null; this.jam = this.wait = 0; q.v = 0; if ((this.boxed = (this.boxed || 0) + 1) > 1) { this.beat = this.dark; this.what = "out"; this.at = this.t; this.next = this.span(REST); } return;
    }
    const was = q.v; q.v += clamp(want - q.v, -BRAKE * 1.3 * dt, GAS * dt); if (q.v > 5) this.boxed = 0; if (want < 0.05 && q.v < 0.1) q.v = 0;
    if (t) {
      const gone = Math.min(q.v * dt, t.L - t.u); t.u += gone; q.d += gone; const p = t.pose(t.u); q.x = p.x; q.z = p.z; q.ry = p.ry; q.bend += (p.bend - q.bend) * Math.min(1, dt * 8);
      if (t.L - t.u < 0.03) { q.v = 0; this.trip = null; if (this.yours) this.wait = this.t + 1.5; else if (this.dark && !t.home && !this.beat) this.wait = this.t; else { this.what = "out"; this.at = this.t; this.next = this.span(REST); } }
    } else { q.bend *= Math.exp(-dt * 3); this.think(); }
    const a = dt ? (q.v - was) / dt : 0, e = Math.min(1, dt * 6); this.dip += (clamp(-a * 0.004, -0.02, 0.028) - this.dip) * e; this.lean += (clamp(-q.bend * q.v * q.v * 0.006, -0.03, 0.03) - this.lean) * e;
  }
  wiggle(dt, others) {
    const q = this.auto, t = this.trip, { pre } = t; let n = 0; while (n < pre.length && pre[n].gear === pre[0].gear) n++;
    const e = pre[Math.min(12, n - 1)], block = others.filter((o) => { const d = hull(e, o.x, o.z).d; return d < (o.you ? 0.35 : o.r + 0.3) && d < hull(q, o.x, o.z).d; }), shut = block.length > 0, jam = this.jam = shut ? (this.jam || 0) + dt : 0, want = this.hold || this.mad ? 0 : shut ? (jam > 8 && block.every((o) => o.pet) ? 0.5 : 0) : Math.min(2, Math.sqrt(0.3 * n) + 0.15);
    if (this.mad && q.v < 0.05) { this.trip = null; return; }
    if (jam > 2 && block.some((o) => o.you || o.car) && q.v < 0.05) { this.trip = null; this.jam = 0; this.wait = 0; q.v = 0; return; }
    q.v += clamp(want - q.v, -BRAKE * dt, 2 * dt); t.last ||= { ...q }; t.r = (t.r || 0) + q.v * dt / 0.1; q.d += q.v * dt * pre[0].gear; const { bend } = pre[0];
    while (t.r >= 1 && pre.length) { t.last = pre.shift(); t.r--; }
    const a = t.last, b = pre[0] || a, k = pre.length ? t.r : 0; q.x = mix(a.x, b.x, k); q.z = mix(a.z, b.z, k); q.ry = a.ry + wrap(b.ry - a.ry) * k; q.bend += (bend - q.bend) * Math.min(1, dt * 6); this.dip *= 0.9; this.lean *= 0.9;
  }
  get spot() { const h = this.home; return h && { x: h.x + SPOT.x, z: h.z + SPOT.z, ry: SPOT.ry }; }
  get garaged() { const q = this.auto, at = this.spot; return !!q && !!at && Math.hypot(q.x - at.x, q.z - at.z) < 1; }
  get stoop() { return [this.home.x + DOOR.x, this.home.z + DOOR.z + 2.2]; }
  garage() { const at = this.spot; if (!this.road.fits(at.x, at.z, at.ry)) return false; this.auto = Object.assign(this.auto || { d: 0 }, at, { v: 0, bend: 0 }); this.low = this.tip = 0; return true; }
  indoors(old) { if (old || !this.since) this.since = this.ms - 9e5; this.what = "home"; this.trip = this.plan = this.way = this.hop = null; this.hurry = this.sleep(); }
  sleep() { [this.x, this.z] = [this.home.x + DOOR.x, this.home.z + DOOR.z - 4]; this.v = 0; }
  dwell() {
    const [x, z] = this.stoop, e = this.t - this.at, k = soft(clamp((e - OPEN) / WALK, 0, 1)), to = z - 2.9;
    if (this.what === "home") { if (this.dark) return; this.what = "leave"; this.at = this.t; this.x = x; this.z = to; this.ry = 0; this.d = 0; return; }
    if (e >= ENTER) { if (this.what === "enter") { this.what = "home"; this.since = this.ms; this.trip = this.plan = null; this.sleep(); } else { this.what = "stand"; [this.x, this.z] = [x, z]; this.since = 0; this.stop("look", 2); if (this.garaged && !this.yours) this.next = this.t + 2; } return; }
    const was = this.z; if (this.what === "enter") { this.x = mix(this.from[0], x, clamp(k * 2, 0, 1)); this.z = mix(this.from[1], to, k); this.ry += wrap(Math.PI - this.ry) * 0.3; } else this.z = mix(to, z, k); this.d += Math.abs(this.z - was); this.v = k > 0 && k < 1 ? PACE : 0;
  }
  get gone() { return this.what === "home" || (this.what === "enter" || this.what === "leave") && this.z < this.home.z + DOOR.z + 0.1; }
  tick(now, { you = null, others = [], seen = () => true, big = 1, still = false, hush = !you, climb, flee = false } = {}) {
    const q = this.auto; this.others = others; this.live(now, { you, others, still, hush, climb, flee });
    const gap = clamp(now / 1000 - (this.puffed || now / 1000), 0, 0.15), puff = () => { this.gas.floor = this.low || 0; if (this.hop && gap && this.shown) this.hop.blow(this.gas, this.car.body, gap); this.gas.step(still ? 0 : gap); }; this.puffed = now / 1000;
    if (this.duel?.on) { const on = seen(this.x, this.z, 3); this.car.group.visible = !!q && seen(q.x, q.z, 5); this.shown = on || this.car.group.visible; this.wheels(big); this.duel.place(big, on); puff(); return this.shown; }
    const { me, car } = this, on = (me.group.visible = !this.gone && seen(this.x, this.z, 2)), w = (car.group.visible = !!q && (seen(q.x, q.z, 4) || seen(q.x + s(q.ry) * 3, q.z + c(q.ry) * 3, 4) || seen(q.x - s(q.ry) * 3, q.z - c(q.ry) * 3, 4)));
    this.shown = on || w; if (this.shown) this.place(big); puff();
    return on || w && this.what === "drive";
  }
  live(now, { you = null, others = [], still = false, hush = !you, climb, flee = false, ms = campusNow() } = {}) {
    const real = now / 1000, away = this.last && real - this.last > NAP; this.ms = ms; this.dark = !!this.home && asleep(ms); if (!this.dark) this.beat = false; if (!this.dark || this.yours !== "drive") this.spare = 0;
    if (this.dark && !this.yours && !this.housed && !this.race && !this.duel?.on && (still || away)) { this.garage(); this.indoors(away); } const dt = clamp(real - (this.last || real), 0, 0.15), q = this.auto; this.last = real;
    if (still && this.hop) this.drop(); if (this.yours !== "drive") this.sag(dt);
    if (!still) for (let i = 0, n = Math.ceil(dt / 0.01), h = dt / (n || 1); i < n; i++) { this.fall -= (this.sink * 210 + this.fall * 13) * h; this.sink += this.fall * h; }
    if (still) { if (this.duel?.on) this.duel.stop(); this.mad = null; } else this.duel?.fx(dt);
    if (this.race) { this.t += dt; this.look *= Math.exp(-dt * 4); }
    else if (this.duel?.on) {
      this.t += dt; this.duel.tick(dt, { you, hush, climb, flee, others: others.filter((e) => Math.hypot(e.x - this.x, e.z - this.z) < 8) });
    } else if (!still || this.yours) {
      if (this.yours && this.inside) you = null;
      this.nigh = you; this.t += dt; const { t } = this, all = you ? [...others, { x: you.x, z: you.z, r: 0.5, you: true }] : others, near = you ? Math.hypot(you.x - this.x, you.z - this.z) : 99;
      if (this.what === "in" || this.what === "out") { if (t - this.at >= HOP) { if (this.what === "in") this.what = "drive"; else { this.what = "stand"; [this.x, this.z] = this.door(); this.ry = q.ry + Math.PI / 2; this.d = 0; this.stop("look", 4); if (this.mad) { const m = this.mad; this.mad = this.hold = null; if (you && !hush) this.lash(m); } } } }
      else if (this.what === "side") [this.x, this.z] = [q.x, q.z];
      else if (this.housed) this.dwell();
      else if (this.what === "drive") {
        this.drive(dt, all); [this.x, this.z] = [q.x, q.z];
        if (near < 15 && t > this.hello) { this.hello = t + AGAIN; this.wave = t + 2.6; }
      } else {
        if (near < HELLO && t > this.hello && !this.hurry) { this.hello = t + AGAIN; this.what = "stand"; this.stop("hi", 3.2); }
        if (this.act === "hi" && this.what === "stand" && you) { this.ry += clamp(wrap(Math.atan2(you.x - this.x, you.z - this.z) - this.ry) * 6, -5, 5) * dt; if (t > this.until - 0.1 && near < HELLO) this.stop("look", 6); }
        this.step(dt, [...all, ...this.body()]);
        const bed = this.dark && (!q || this.garaged || this.beat || this.yours === "drive" && t > (this.spare ||= t + SPARE)), step = bed && Math.hypot(this.stoop[0] - this.x, this.stoop[1] - this.z) < 1;
        const go = this.hurry || q && !this.yours && !bed && (this.dark || t > this.next) && this.think();
        if (this.what === "toCar" && !this.way) { const [x, z] = this.door(); if (Math.hypot(x - this.x, z - this.z) < 0.9 || this.hull(this.x, this.z).d < 1.2) { this.what = "in"; this.at = t; this.hurry = false; this.from = [this.x, this.z, this.ry]; } else this.what = "stand"; }
        else if (step && !this.hurry && !this.way && this.act !== "hi") { this.what = "enter"; this.at = t; this.from = [this.x, this.z]; }
        else if (this.what === "walk" && !this.way) { this.what = "stand"; this.stop(this.pick(["look", "phone", "look", "glasses"]), 4 + 7 * this.rnd()); if (this.act === "glasses") this.until = t + 3; }
        else if (this.what === "stand" && t > this.until) { if (go && this.walkTo(this.door(), 1e9)) this.what = "toCar"; else if (this.hurry) { const [x, z] = this.door(); if (Math.hypot(x - this.x, z - this.z) < 0.9) this.what = "toCar"; else { this.stop("look", 1); if (++this.miss === 3) this.lost = true; } } else if (!(bed && this.walkTo(this.stoop, 1e9)) && !this.walkTo(this.somewhere(8, 30))) this.stop("look", 2); }
      }
      const a = near < 8 && you && !this.inside ? wrap(Math.atan2(you.x - this.x, you.z - this.z) - this.ry) : 0; this.look += ((Math.abs(a) < 1.9 ? clamp(a, -1, 1) : 0) - this.look) * Math.min(1, dt * 4);
    }
  }
  wheels(big) { const { car, auto: q, t } = this; if (!q) return; const o = car.group; o.position.set(q.x, this.low || 0, q.z); o.rotation.set(this.tip || 0, q.ry, 0, "YXZ"); o.scale.setScalar(Math.min(big, TALL)); car.drive(q.d, clamp(Math.atan(BASE * q.bend), -0.6, 0.6), q.v, this.lean, this.dip, t); const f = this.hop; car.fly(f?.y, f?.roll, f?.pitch, clamp((f?.squat || 0) * 0.13 + this.sink, -0.08, 0.17), f?.y > 0.05 ? 0.12 : 0); }
  place(big) {
    const { me, car, auto: q, t } = this, g = me.group, k = Math.min(big, TALL); this.wheels(big);
    this.top = 3.1 * big;
    if (this.inside) {
      car.group.updateMatrixWorld(true); const p = car.seat.getWorldPosition(A), turn = clamp(Math.atan(BASE * q.bend), -0.6, 0.6); this.top = 2.85 * k;
      if (this.what === "drive" || this.what === "side") {
        const e = soft(clamp((t - this.slid) / SWAP, 0, 1)), drives = this.what === "drive"; g.position.copy(p).lerp(car.side.getWorldPosition(B), drives ? 1 - e : e); g.rotation.set(0, q.ry, 0); const f = this.hop; if (f) { car.seat.getWorldQuaternion(g.quaternion); this.top += f.y * k; } g.scale.setScalar(BODY * k);
        const want = this.race ? (q.v < 0.1 ? -0.7 : 0) : this.yours && t % 9 < (q.v > 1 ? 1.8 : 5) ? 1 : 0; this.gaze += (want - this.gaze) * (1 - Math.exp(-5 * Math.max(0, t - (this.gazed ?? t)))); this.gazed = t;
        if (drives) me.steer(t, turn, (this.stuck ? 0.25 * s(t * 1.3) : 0) - this.gaze, t < this.wave ? 1 : 0, f?.whee); else me.sit(t, this.gaze, f?.whee); return;
      }
      const u = clamp((t - this.at) / HOP, 0, 1), e = soft(u), out = this.what === "out", [x, z] = out ? this.door() : this.from, h = out ? e : 1 - e, ry = out ? q.ry + Math.PI / 2 : this.from[2];
      g.position.set(mix(p.x, x, h), p.y * (1 - h) + 1.25 * s(u * Math.PI), mix(p.z, z, h)); g.rotation.set(0, q.ry + wrap(ry - q.ry) * h, 0); g.scale.setScalar(BODY * mix(k, big, h)); me.hop(t, h); this.top = g.position.y + mix(2.45, 3.1, h); return;
    }
    if (this.housed) { const [, z] = this.stoop; g.position.set(this.x, 0.24 * soft(clamp((z - 0.5 - this.z) / 0.6, 0, 1)), this.z); g.rotation.set(0, this.ry, 0); g.scale.setScalar(BODY * big); if (this.v) me.stroll(t, this.d, 1); else me.stand("look", t); return; }
    g.position.set(this.x, this.land.lawn?.(this.x, this.z) ? this.land.level(this.x, this.z) : 0, this.z); g.rotation.set(0, this.ry, 0); g.scale.setScalar(BODY * big);
    if (this.v > 0.12) me.stroll(t, this.d, clamp(this.v / PACE * 1.2, 0.3, 1), this.look); else me.stand(this.act, t, this.look);
  }
}
