
import * as THREE from "./three-188c.min.js";
import { DOWN, hull, SIDES } from "./car.js";
const NEAR = 9, FAR = 32, OUT = 2.2;
export const AIR = 3.05;
const SQUAT = 0.55, GO = 2.42, HOLD = 2.1, LAST = 2.5;
const ROOM = 0.6, BEAM = 2.4;
const CREEP = 5;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), soft = (k) => k * k * (3 - 2 * k), bell = (t, a, b, c, d) => soft(clamp((t - a) / (b - a), 0, 1)) * (1 - soft(clamp((t - c) / (d - c), 0, 1)));
const RISE = [[0, 0, 0], [0.5, 2.1, 6.6], [1.1, 5.3, 2], [1.55, 5.6, -0.8], [2.05, 4.3, -4.2], [2.55, 1.6, -4.6], [2.85, 0.42, -2], [AIR, 0, -1.8]];
const lift = (t) => { let i = 0; while (i < RISE.length - 2 && RISE[i + 1][0] < t) i++; const [a, y0, v0] = RISE[i], [b, y1, v1] = RISE[i + 1], h = b - a, k = clamp((t - a) / h, 0, 1), k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * y0 + (k3 - 2 * k2 + k) * h * v0 + (3 * k2 - 2 * k3) * y1 + (k3 - k2) * h * v1; };
const clear = (p, others, far) => others.every((e) => hull(p, e.x, e.z).d > e.r + far);
const tail = (trip, at, others, far) => clear(trip.pose(Math.max(0, at - (AIR - GO) * OUT)), others, far);
const toSeg = (x, z, [a, b, c, d]) => { const u = c - a, w = d - b, k = clamp(((x - a) * u + (z - b) * w) / (u * u + w * w || 1), 0, 1); return Math.hypot(x - a - u * k, z - b - w * k); };
const under = (p, beams) => beams.some((b) => [-3.2, -1.6, 0, 1.6, 3.2].some((u) => toSeg(p.x + Math.sin(p.ry) * u, p.z + Math.cos(p.ry) * u, b) < BEAM));
export class Flight {
  constructor(o) { Object.assign(this, { t: 0, s: 0, gone: 0, rate: 1, wait: 0, more: 0, pace: 0, goal: 0, y: 0, roll: 0, pitch: 0, squat: 0, whee: 0, done: false, wide: true, side: 1 }, o); }
  slide(dt) { this.pace += (clamp((this.goal - this.more) * 2.5, -CREEP, CREEP) - this.pace) * (1 - Math.exp(-dt * 6)); this.more += this.pace * dt; }
  pose(s) {
    this.squat = 1 - clamp(s / 0.12, 0, 1); this.y = Math.max(0, lift(Math.min(s, AIR)) + 0.09 * Math.sin(this.t * 3) * (1 - clamp(Math.abs(this.rate) * 1.5, 0, 1))); this.roll = this.wide ? this.side * Math.PI * 2 * soft(clamp((s - 0.68) / 1.14, 0, 1)) : 0;
    this.pitch = -0.17 * bell(s, 0.02, 0.35, 0.7, 1.2) - 0.07 * bell(s, 2.1, 2.45, 2.75, 3.05); this.whee = bell(s, 0.66, 0.9, 1.75, 1.95); this.done = s >= AIR;
  }
  blow(gas, body, dt) {
    const { s, side } = this, low = this.t < 0 ? 0.22 * this.squat : Math.max(1 - soft(clamp((s - 0.4) / 0.2, 0, 1)), 0.95 * bell(s, 1.98, 2.15, 2.86, 3));
    if (low > 0.02) for (const p of DOWN) gas.jet(body, p, [0, -1, 0], low, dt);
    if (this.wide) for (const [k, a, b] of [[1, 0.62, 0.94], [-1, 1.52, 1.84]]) { const v = bell(s, a, a + 0.08, b - 0.08, b); if (v > 0.02) for (const z of SIDES) { gas.jet(body, [side * k * 1.5, 0.5, z], [side * k, -0.5, 0], v, dt, 13); gas.jet(body, [-side * k * 1.45, 1.05, z], [-side * k, 0.5, 0], v * 0.7, dt, 13); } }
  }
}
export class Hop extends Flight {
  static plan(trip, others, road) {
    const { u, L } = trip, beams = road.land.beams || [], land = (at) => { const p = trip.pose(at); return Math.abs(p.bend) < 0.13 && clear(p, others, 0.7) && tail(trip, at, others, 0.9) && [1, 2].every((k) => clear(trip.pose(Math.min(L, at + k)), others, 0.4)); };
    let wide = true;
    for (let d = 0; d <= FAR && u + d <= L - 1; d += 0.5) { const p = trip.pose(u + d); if (under(p, beams)) return null; wide &&= road.fits(p.x, p.z, p.ry, ROOM); if (d >= NEAR && land(u + d)) return new Hop(trip, d, wide, road); }
    return null;
  }
  constructor(trip, d, wide, road) {
    super({ trip, road, d, wide, from: trip.u, T: AIR * (1 + clamp((d - 12) / 40, 0, 0.35)), t: -SQUAT, side: trip.pose(trip.u + d / 2).bend > 0 ? -1 : 1 });
  }
  get end() { return Math.min(this.trip.L, this.from + this.d + this.goal); }
  get spot() { return this.trip.pose(this.end); }
  step(dt, others) {
    const { T, trip } = this, was = trip.u, slow = AIR / T; this.t += dt;
    if (this.t < 0) { this.squat = soft(clamp((this.t + SQUAT) / (SQUAT * 0.8), 0, 1)); return 0; }
    let want = 1;
    if (this.s > 1.8 && this.s < LAST) {
      if (this.goal - this.more > 2.5 && this.free(this.more + 2, others)) this.goal = this.more + 2;
      const there = Math.abs(this.goal - this.more) < 0.25;
      if (!there || !clear(trip.pose(this.end), others, 0.35) || !tail(trip, this.end, others, 0.2)) { want = clamp((HOLD - this.s) * 3, -1, 1); this.wait += dt; if (this.wait > 1.2 && there) this.goal = this.next(others); }
    }
    this.slide(dt);
    this.rate += (want - this.rate) * (1 - Math.exp(-dt * 12)); const s = this.s + dt * slow * this.rate;
    this.s = s; const f = this.gone = Math.max(this.gone, s), k = clamp((f - 0.28) / (GO - 0.28), 0, 1), h = (GO - 0.28) / slow, late = (AIR - GO) / slow * OUT, k2 = k * k, k3 = k2 * k;
    trip.u = Math.min(trip.L, Math.max(was, this.from + (3 * k2 - 2 * k3) * (this.d - late) + (k3 - k2) * h * OUT + Math.max(0, f - GO) / slow * OUT + this.more));
    this.pose(s); return trip.u - was;
  }
  free(g, others) { const { trip } = this, at = Math.min(trip.L, this.from + this.d + g), p = trip.pose(at); return Math.abs(p.bend) < 0.13 && clear(p, others, 0.7) && tail(trip, at, others, 0.9); }
  next(others) {
    const { trip, road } = this, at = this.from + this.d;
    for (let g = this.goal + 0.5; g <= this.goal + 20 && at + g <= trip.L - 1; g += 0.5) { const p = trip.pose(at + g); if (under(p, road.land.beams || [])) break; if (this.free(g, others)) return g; }
    return this.goal;
  }
}
const DUCK = 0.28, KEEP = 0.86, SLOW = 0.8, AWAY = 44, STOP = 14;
const LOW = 3.5, OVER = 1.4, ALL = DUCK + AIR, FLAT = DUCK + GO;
const NOSES = Array.from({ length: 10 }, (_, i) => -3.15 + i * 0.7), WIDTHS = [-1.4, -0.7, 0, 0.7, 1.4], SPOTS = (() => { const l = []; for (let e = 0; e <= AWAY; e += 0.5) for (const k of e ? [1, -1] : [1]) for (const veer of e % 2 === 0 ? [0, 0.08, -0.08, 0.18, -0.18] : e % 1 ? [0] : [0, 0.08, -0.08]) l.push([e * k, veer, e * (k < 0 ? 1.6 : 1) + Math.abs(veer) * 40]); return l.sort((a, b) => a[2] - b[2]); })();
export class Leap extends Flight {
  static reach(q) { return Math.min(AWAY, Math.abs(q.v) * AIR * KEEP); }
  static still(q) { return Leap.reach(q) <= 1; }
  static plan(q, folk, road) {
    const want = Leap.reach(q), near = folk.filter((e) => Math.hypot(e.x - q.x, e.z - q.z) < AWAY + 20); if (under(q, road.land.beams || [])) return null;
    for (const [e, veer] of SPOTS) { const D = want + e; if (D < 1 || D > AWAY) continue; const f = new Leap(q, D, road, veer); if (!f.lands(near)) continue; if (f.good(near)) return f.brace(near); f.v1 *= 0.4; if (f.good(near)) return f.brace(near); }
    return new Leap(q, 0, road).brace(near);
  }
  constructor(q, D, road, veer = 0) {
    const v = Math.abs(q.v), v1 = Math.min(v * SLOW, 3 * D / (ALL * 3 - FLAT * 2)), v0 = Math.min(v, 3 * (D - v1 * (ALL - FLAT)) / FLAT);
    super({ q: { x: q.x, z: q.z, ry: q.ry }, D, road, veer, back: q.v < 0 ? -1 : 1, v0, v1, t: -DUCK, u: 0, own: true, side: q.bend > 0 ? -1 : 1 });
  }
  at(u) { const { x, z, ry } = this.q, { D, veer, back: k } = this, S = Math.sin(ry), C = Math.cos(ry), w = D && u > 0 ? veer * u * u / (2 * D) : 0; return { x: x + k * (S * u + C * w), z: z + k * (C * u - S * w), ry: ry + (D ? veer * clamp(u / D, 0, 1) : 0) }; }
  path(t) { const { v0, v1 } = this, L = this.D - v1 * (ALL - FLAT), k = clamp(t / FLAT, 0, 1), k2 = k * k, k3 = k2 * k; return (3 * k2 - 2 * k3) * L + ((k3 - 2 * k2 + k) * v0 + (k3 - k2) * v1) * FLAT + v1 * clamp(t - FLAT, 0, ALL - FLAT); }
  get spot() { return this.at(this.D + this.more); }
  pass(p, y, spare = 0) {
    const { road } = this, { land } = road, S = Math.sin(p.ry), C = Math.cos(p.ry); if (road.slack(p) > spare) return true;
    return NOSES.every((u) => WIDTHS.every((v) => land.top(p.x + S * u + C * v, p.z + C * u - S * v) < y - OVER));
  }
  hits(folk, s, spare, more = this.more) {
    for (let e = s; e <= AIR + 0.01; e += 0.04) { if (e > 0 && lift(Math.min(e, AIR)) > LOW) continue; const p = this.at(this.path(e + DUCK) + more); if (folk.some((m) => { const d = hull(p, m.x, m.z).d; return d < m.r + spare && d < hull(this.q, m.x, m.z).d - 0.02; })) return true; }
    return false;
  }
  lands(folk, g = 0) { const { road } = this, p = this.at(this.D + g); return road.slack(p) > 0.15 && road.linked(p.x, p.z) && !under(p, road.land.beams || []) && [0, -1.4, 1.5].every((u) => clear(this.at(this.D + g + u), folk, 0.5)); }
  good(folk) {
    const { q, road } = this, beams = road.land.beams || [], low = Math.min(0, road.slack(q) - 0.05);
    for (let t = 0; t <= ALL; t += 0.06) { const p = this.at(this.path(t)); if (!this.pass(p, t < DUCK ? 0 : lift(t - DUCK), low) || under(p, beams)) return false; }
    return !this.hits(folk, -DUCK, 0.5);
  }
  brace(folk) {
    let free = 0; while (free < 14 && this.road.slack(this.at(this.D + free + 0.5)) > 0 && clear(this.at(this.D + free + 0.5), folk, 0.5)) free += 0.5; this.v1 = Math.min(this.v1, Math.sqrt(2 * STOP * free));
    return this;
  }
  step(dt, folk, car) {
    const was = this.u; this.t += dt; let now = this.t;
    if (this.t < 0) this.squat = soft(clamp((this.t + DUCK) / (DUCK * 0.8), 0, 1));
    else {
      let want = 1; const near = this.s > 1.7 && this.s < LAST ? folk.filter((e) => Math.hypot(e.x - car.x, e.z - car.z) < 40) : null;
      if (near && this.s > 1.8 && (Math.abs(this.goal - this.more) > 0.25 || this.taken(near) || this.hits(near, this.gone, 0.1))) { want = clamp((HOLD - this.s) * 3, -1, 1); this.wait += dt; if (this.wait > 1.2) { this.wait = 0.6; this.goal = this.next(near); } }
      this.slide(dt); this.rate += (want - this.rate) * (1 - Math.exp(-dt * 12)); this.s += Math.min(dt, this.t) * this.rate; this.gone = Math.max(this.gone, this.s); now = this.gone; this.pose(this.s);
    }
    this.u = this.path(now + DUCK) + this.more; const p = this.at(this.u), gone = (this.u - was) * this.back;
    car.x = p.x; car.z = p.z; car.ry = p.ry; car.d += gone; car.bend *= Math.exp(-dt * 6); car.v = this.done ? this.v1 * this.back : dt ? gone / dt : car.v;
  }
  taken(folk) { const p = this.spot; return folk.some((m) => { const d = hull(p, m.x, m.z).d; return d <= m.r + 0.35 && (d <= m.r || d < hull(this.q, m.x, m.z).d - 0.02); }); }
  next(folk) {
    const ok = (g) => this.lands(folk, g) && !this.hits(folk, this.gone, 0.2, g); if (ok(this.goal)) return this.goal;
    for (let g = 0.5; g <= 20; g += 0.5) for (const k of [1, -1]) { const to = this.more + g * k; if (!ok(to)) continue; let way = true; for (let e = 0; way && e <= g; e += 0.5) { const p = this.at(this.D + this.more + e * k); way = this.pass(p, 3.8) && !under(p, this.road.land.beams || []); } if (way) return to; }
    return this.goal;
  }
  moved(road) { this.road = road; const f = this.spot; return road.slack(f) > -0.1 && road.linked(f.x, f.z) && [0, 0.2, 0.4, 0.6, 0.8, 1].every((k) => { const t = this.gone + (AIR - this.gone) * k; return this.pass(this.at(this.path(t + DUCK) + this.more), lift(t), -0.1); }); }
}
const MOST = 620, r = Math.random;
export class Gas {
  constructor() {
    const g = this.geo = new THREE.BufferGeometry(), P = new Float32Array(MOST * 12), I = []; for (let i = 0; i < MOST; i++) { P.set([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], i * 12); I.push(...[0, 1, 2, 0, 2, 3].map((k) => i * 4 + k)); }
    g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setIndex(I); for (const k of ["at", "go"]) g.setAttribute(k, this[k] = new THREE.BufferAttribute(new Float32Array(MOST * 16), 4));
    this.color = new THREE.Color("#FFFFFF");
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { tint: { value: this.color } },
      vertexShader: `attribute vec4 at, go; varying vec2 V; varying float A;
        void main() { vec4 p = viewMatrix * vec4(at.xyz, 1.); vec2 d = (viewMatrix * vec4(go.xyz, 0.)).xy; float L = length(d); vec2 u = L > .01 ? d / L : vec2(0., 1.), n = vec2(-u.y, u.x); p.xy += u * position.y * (at.w + min(L * .055, 1.3)) + n * position.x * at.w; V = position.xy; A = go.w; gl_Position = projectionMatrix * p; }`,
      fragmentShader: `uniform vec3 tint; varying vec2 V; varying float A; void main() { float d = 1. - dot(V, V); if (d <= 0.) discard; gl_FragColor = vec4(pow(tint, vec3(1. / 2.2)) * mix(vec3(.80, .86, .91), vec3(1.), smoothstep(.0, .75, d)), min(1., A * d * 1.35)); }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; this.mesh.visible = false; this.l = []; this.owe = 0; this.floor = 0; this.dir = new THREE.Vector3(); this.from = new THREE.Vector3();
  }
  jet(joint, p, d, k, dt, V = 17) {
    this.owe += 150 * k * dt; const n = Math.floor(this.owe); this.owe -= n; if (!n) return; joint.updateWorldMatrix(true, false);
    for (let i = 0; i < n && this.l.length < MOST; i++) { const a = this.dir.set(d[0] + (r() - 0.5) * 0.2, d[1] + (r() - 0.5) * 0.2, d[2] + (r() - 0.5) * 0.2).transformDirection(joint.matrixWorld), q = this.from.set(...p).applyMatrix4(joint.matrixWorld), v = V * (0.8 + 0.4 * r()) * (0.6 + 0.4 * k), e = r() * dt; this.l.push({ f: this.floor, x: q.x + a.x * v * e, y: q.y + a.y * v * e, z: q.z + a.z * v * e, vx: a.x * v, vy: a.y * v, vz: a.z * v, t: e, life: 0.45 + 0.35 * r(), s: 0.11 + 0.05 * r(), a: 0.6 * (0.5 + 0.5 * k) }); }
  }
  ring(x, z, ry, n = 70) { const S = Math.sin(ry), C = Math.cos(ry); for (let i = 0; i < n && this.l.length < MOST; i++) { const a = i / n * 6.283 + r() * 0.1, u = Math.cos(a) * 1.5, w = Math.sin(a) * 3.2, v = 5 + 3 * r(), X = Math.cos(a), Z = Math.sin(a); this.l.push({ x: x + C * u + S * w, y: this.floor + 0.2, f: this.floor, z: z - S * u + C * w, vx: (C * X + S * Z) * v, vy: 0.3 + r() * 0.6, vz: (-S * X + C * Z) * v, t: 0, life: 0.7 + 0.5 * r(), s: 0.3 + 0.2 * r(), a: 0.42, low: true }); } }
  step(dt) {
    if (!this.l.length) { this.mesh.visible = false; return; }
    for (const q of this.l) {
      q.t += dt; const k = Math.exp(-dt * (q.low ? 3.2 : 1.6)); q.vx *= k; q.vy *= k; q.vz *= k; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      if (q.y < q.f + 0.15 && !q.low) { const v = Math.max(3, -q.vy * 0.45) * (0.6 + 0.8 * r()), a = r() * 6.283; q.low = true; q.y = q.f + 0.12 + 0.25 * r(); q.vx = q.vx * 0.5 + Math.cos(a) * v; q.vz = q.vz * 0.5 + Math.sin(a) * v; q.vy = 0.35 + 0.7 * r(); q.life = q.t + 0.45 + 0.6 * r(); q.a *= 0.75; q.s = Math.max(q.s, 0.3); }
      q.s += (q.low ? 1.15 : 0.75) * dt;
    }
    this.l = this.l.filter((q) => q.t < q.life); const { at, go } = this;
    this.l.forEach((q, i) => { const a = q.a * Math.min(1, q.t * 25) * (1 - (q.t / q.life) ** 2); for (let j = i * 4; j < i * 4 + 4; j++) { at.setXYZW(j, q.x, Math.max(q.y, q.f + 0.1), q.z, q.s); go.setXYZW(j, q.vx, q.vy, q.vz, a); } });
    this.geo.setDrawRange(0, this.l.length * 6); at.needsUpdate = go.needsUpdate = true; this.mesh.visible = !!this.l.length;
  }
}
