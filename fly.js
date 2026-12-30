
import * as THREE from "./three-188c.min.js";
import { level, rim } from "./map3d.js";
import { tall } from "./marks.js";
import { awning } from "./house.js";
const CRUISE = 14, FAST = 26, LIFT = 9;
const HIGHER = 45, TWICE = 2.2;
const TOP = 85;
const PICK = 0.32, STOP = 0.45, SOFT = 2.4;
const OVER = 5.8, AWAY = 8;
const CLIMB = 24;
const UNDER = 3;
const STREAKS = 70, BOX = 26;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t), across = (k) => ease(clamp(k / 0.85, 0, 1));
export class Fly {
  constructor(walk) { Object.assign(this, { walk, on: false, vy: 0, trip: null }); }
  get high() { return this.on && this.walk.up > 3; }
  get busy() { return this.on && !!(this.trip || this.vy); }
  start() { this.walk.map.wand?.toggle(false); Object.assign(this, { on: true, trip: null, vy: Math.max(0, this.walk.rise) }); Object.assign(this.walk, { leap: false, rise: 0, auto: null, aim: null }); }
  stop() { Object.assign(this, { on: false, trip: null, vy: 0 }); if (this.dress) this.dress.visible = false; }
  under(x, z) {
    const m = this.walk.map, h = this.walk.yard().top(x, z), roof = awning(m.P?.home, x, z);
    if (roof && this.walk.up > UNDER) return [roof, false];
    if (h < Infinity) return [h, true];
    const q = m.marks?.find((q) => q.r && q.host && Math.hypot(q.x - x, q.z - z) < q.r);
    if (q) return [tall(q.kind), false];
    return [OVER, false];
  }
  floor() { const w = this.walk, q = this.under(w.x, w.z); return q[0] <= w.up + 0.05 ? q : [0, true]; }
  free(x, z) {
    const w = this.walk;
    return rim(w.map.P, x, z) > 0.3 && (this.under(x, z)[0] <= w.up + 0.05 || this.tight && w.yard().near(x, z)) && !w.bump(x, z);
  }
  drift(dx, dz) {
    const w = this.walk, n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2));
    for (let i = 0; i < n; i++) { this.tight = this.under(w.x, w.z)[0] > w.up + 0.05; const u = w.x + dx / n, v = w.z + dz / n; if (this.free(u, v)) { w.x = u; w.z = v; } else if (this.free(u, w.z)) w.x = u; else if (this.free(w.x, v)) w.z = v; else return; }
  }
  to(x, z, look = null) {
    const w = this.walk, at = w.yard().snap(x, z, 20);
    if (!at) return toast("You can't land there");
    const d = Math.hypot(at[0] - w.x, at[1] - w.z, w.up);
    if (w.calm.matches) { [w.x, w.z] = at; w.still(); if (look) w.yaw = Math.atan2(look[0] - w.x, w.z - look[1]); w.look(); w.map.moved(); return; }
    const s = clamp(d / 26, 1.1, 6), n = Math.max(60, Math.ceil(d * 4)), wait = Math.ceil(0.15 / s * n), slope = CLIMB * s / n, over = [], h = [];
    for (let i = 0; i <= n; i++) { const a = across(i / n), y = this.under(w.x + (at[0] - w.x) * a, w.z + (at[1] - w.z) * a)[0]; over.push(y ? y + 0.3 : 0); }
    for (let i = 0; i <= n; i++) h.push(Math.max(w.up * (1 - ease(clamp((i / n - 0.15) / 0.85, 0, 1))), ...over.slice(Math.max(0, i - wait), i + wait + 1)));
    for (let i = 1; i <= n; i++) h[i] = Math.max(h[i], h[i - 1] - slope);
    for (let i = n; i > 0; i--) h[i - 1] = Math.max(h[i - 1], h[i] - slope);
    this.trip = { from: [w.x, w.z, w.up], at, look, t: 0, s, h, n, before: Math.max(0, h[0] - w.up) / CLIMB, after: h[n] / CLIMB }; w.vx = w.vz = this.vy = 0; w.map.wake();
  }
  step(dt) {
    const w = this.walk, h = w.held;
    if (this.trip && ["go", "back", "left", "right", "up", "down"].some((k) => h.has(k))) this.trip = null;
    if (this.trip) {
      const q = this.trip, u = (q.t += dt) - q.before, k = clamp(u / q.s, 0, 1), a = across(k), i = k * q.n, j = Math.floor(i);
      w.x = q.from[0] + (q.at[0] - q.from[0]) * a; w.z = q.from[1] + (q.at[1] - q.from[1]) * a;
      const up = u < 0 ? q.from[2] + q.t * CLIMB : k < 1 ? q.h[j] + (q.h[j + 1] - q.h[j]) * (i - j) : Math.max(0, q.h[q.n] - (u - q.s) * CLIMB);
      w.up += (up - w.up) * (1 - Math.exp(-dt / 0.08));
      if (u >= q.s + q.after && w.up < 0.03) { w.up = 0; this.stop(); if (q.look) w.aim = q.look; }
      return;
    }
    const go = h.has("go") - h.has("back"), side = h.has("right") - h.has("left"), n = Math.hypot(go, side) || 1, S = Math.sin(w.yaw), C = Math.cos(w.yaw), more = Math.min(TWICE, 1 + w.up / HIGHER), v = (h.has("run") ? FAST : CRUISE) * more;
    const k = 1 - Math.exp(-dt / (go || side ? PICK : STOP));
    w.vx += ((S * go + C * side) / n * v - w.vx) * k; w.vz += ((S * side - C * go) / n * v - w.vz) * k;
    if (!go && !side && Math.hypot(w.vx, w.vz) < 0.05) w.vx = w.vz = 0;
    if (w.vx || w.vz) this.drift(w.vx * dt, w.vz * dt);
    const lift = h.has("up") - h.has("down"), [low, flat] = this.floor(), room = lift > 0 ? (TOP - w.up) * SOFT : (w.up - low) * SOFT + 1;
    const want = lift * Math.min(LIFT * more, Math.max(0, room));
    this.vy += (want - this.vy) * (1 - Math.exp(-dt / (lift ? PICK : STOP / 2))); if (!lift && Math.abs(this.vy) < 0.05) this.vy = 0;
    const roofed = w.up <= UNDER && awning(w.map.P?.home, w.x, w.z); w.up = Math.min(roofed ? Math.max(1.4, w.up - 4 * dt) : TOP, w.up + this.vy * dt);
    if (w.up <= low) {
      w.up = low; this.vy = Math.max(0, this.vy);
      if (lift < 0) {
        if (flat) { this.stop(); return; }
        const at = w.yard().snap(w.x, w.z, AWAY, (x, z) => !awning(w.map.P?.home, x, z));
        if (at) { const d = Math.hypot(at[0] - w.x, at[1] - w.z) || 1, e = Math.min(d, 4 * dt); w.x += (at[0] - w.x) / d * e; w.z += (at[1] - w.z) / d * e; }
      }
    }
  }
  paint(now, dt) {
    const w = this.walk;
    if (!this.on) { if (this.dress) this.dress.visible = false; return; }
    if (!this.dress) this.make();
    this.dress.visible = true;
    const [low] = this.floor(), h = Math.max(0, w.up - low), r = 0.75 + h * 0.022;
    this.spot.position.set(w.x, low + 0.14 + level(w.map.P, w.x, w.z), w.z); this.spot.scale.setScalar(r); this.spot.material.opacity = 0.5 * clamp(h / 1.2, 0, 1) * clamp(1.25 - h / 90, 0.45, 1);
    const v = this.pace ||= new THREE.Vector3(), to = this.want ||= new THREE.Vector3(); to.set(w.vx, this.vy, w.vz); v.lerp(to, 1 - Math.exp(-dt / 0.15));
    const s = v.length(), a = w.calm.matches ? 0 : clamp((s - 16) / 26, 0, 1) * 0.5, p = this.wind.geometry.attributes.position;
    this.wind.visible = a > 0.01; this.wind.material.opacity = a; if (!this.wind.visible) return;
    const eye = [w.x, w.eye, w.z], long = 0.045;
    const c = new THREE.Vector3(), d = new THREE.Vector3();
    this.at.forEach((q, i) => {
      for (let j = 0; j < 3; j++) q[j] = eye[j] + ((q[j] - eye[j] + BOX) % (BOX * 2) + BOX * 2) % (BOX * 2) - BOX;
      d.set(q[0] - eye[0], q[1] - eye[1], q[2] - eye[2]); const far = d.length(), wide = far < 5 ? 0 : far * 0.0011;
      c.crossVectors(d, v).normalize().multiplyScalar(wide);
      [[0, 1], [0, -1], [1, 1], [1, -1]].forEach(([e, f], n) => p.setXYZ(i * 4 + n, q[0] + v.x * long * e + c.x * f, q[1] + v.y * long * e + c.y * f, q[2] + v.z * long * e + c.z * f));
    });
    p.needsUpdate = true;
  }
  make() {
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, "rgba(16,20,30,1)"); g.addColorStop(0.55, "rgba(16,20,30,.8)"); g.addColorStop(1, "rgba(16,20,30,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    this.spot = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); this.spot.rotation.x = -Math.PI / 2;
    this.at = Array.from({ length: STREAKS }, () => [0, 0, 0].map(() => (Math.random() - 0.5) * BOX * 2));
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(STREAKS * 12), 3)); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(this.at.flatMap((_, i) => [0, 1, 2, 1, 3, 2].map((n) => i * 4 + n))), 1));
    this.wind = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.wind.frustumCulled = false;
    this.dress = new THREE.Group(); this.dress.add(this.spot, this.wind); this.walk.map.actors.add(this.dress);
  }
}
