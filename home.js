
import * as THREE from "./three-188c.min.js";
import { clock, U } from "./day.js";
import { CHIMNEY, DOOR, HOUSE, SPOT } from "./house.js";
import { MORE, PANES, SKINS } from "./map3d.js";
export const BACK = 22, BED = 23, WAKE = 7;
const UPSTAIRS = 150, SHORT = 45;
const EARLY = 20 / 60;
export const OPEN = 0.55, WALK = 1.3, ENTER = 2.4;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), soft = (k) => k * k * (3 - 2 * k);
const hour = (ms) => { const [h, m] = clock(ms).split(":").map(Number); return h + m / 60 + (ms % 6e4) / 36e5; };
export const asleep = (ms) => { const h = hour(ms); return h >= BACK || h < WAKE; };
export const ajar = (t) => soft(clamp(t / OPEN)) * (1 - soft(clamp((t - OPEN - WALK) / (ENTER - OPEN - WALK))));
export function mood(ms, since) {
  if (!since) return { down: false, up: false, gone: 0 };
  const h = hour(ms), gone = Math.max(0, (ms - since) / 1000);
  if (h >= WAKE - EARLY && h < WAKE) return { down: h > WAKE - EARLY / 2, up: h < WAKE - EARLY / 3, gone };
  if (h >= BACK && h < BED) return { down: gone < UPSTAIRS, up: gone > UPSTAIRS - 8, gone };
  return { down: gone < SHORT, up: gone > SHORT - 5 && gone < SHORT * 2, gone };
}
const NIGHT = [0.05, 0.075, 0.13], DAY = [0.2, 0.27, 0.34], WARM = [1.5, 0.92, 0.44];
const Q = new THREE.Quaternion(), V = new THREE.Vector3(), W = new THREE.Vector3(), M = new THREE.Matrix4(), O = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), FLAT = new THREE.Quaternion();
const canvas = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return new THREE.CanvasTexture(c); };
const glow = (stops) => canvas(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [k, c] of stops) q.addColorStop(k, c); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
const LONG = 15;
function skins() {
  if (MORE.ray) return;
  const ray = canvas(64, 128, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = 1 - y / h, s = 0.17 + u * 0.4; let a = 0; for (const o of [-0.13, 0.13]) { const d = (x / w - 0.5 - o * (1 - 0.2 * u)) / s; a += Math.exp(-d * d * 3); } [255, 214, 140, Math.min(255, a * Math.min(1, u * 6) * (1 - u) ** 1.7 * 135)].forEach((v, i) => { im.data[(y * w + x) * 4 + i] = v; }); } g.putImageData(im, 0, 0); });
  const add = (map) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: 2, side: THREE.DoubleSide });
  MORE.ray = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(0, 0, 0.5); SKINS.ray = add(ray);
  MORE.lamp = MORE.reek = new THREE.PlaneGeometry(1, 1); SKINS.lamp = add(glow([[0, "rgba(255,255,255,1)"], [0.2, "rgba(255,240,205,.7)"], [1, "rgba(255,220,160,0)"]])); SKINS.reek = add(glow([[0, "rgba(255,255,255,.55)"], [1, "rgba(255,255,255,0)"]]));
  MORE.pane = new THREE.BoxGeometry(1, 1, 1); MORE.orb = new THREE.SphereGeometry(0.5, 12, 8); SKINS.pane = SKINS.orb = new THREE.MeshBasicMaterial();
}
class Kit {
  constructor() { skins(); this.group = new THREE.Group(); this.group.visible = false; this.parts = []; }
  part(mesh, color = "#FFFFFF") { const q = { mesh, to: this.group, color: new THREE.Color(color), m: new THREE.Matrix4(), off: true }; this.parts.push(q); return q; }
}
export class Home extends Kit {
  constructor() {
    super(); this.now = { down: 0, up: 0, smoke: 0 }; this.last = 0; this.lit = false;
    this.hall = this.part("pane"); this.leaves = [-1, 1].map((s) => [this.part("cube", "#7A4E33"), this.part("cube", "#8C5C3E"), s]); this.shade = [this.part("pane", "#5A2E14"), this.part("orb", "#5A2E14")]; this.smoke = Array.from({ length: 12 }, () => this.part("reek"));
  }
  static pools(h, lit) { return h ? [[h.x + DOOR.x + 1.4, h.z + 1, 6, "255,205,150", 0.62], [h.x + SPOT.x, h.z - 2.4, 6, "255,205,150", 0.74], [h.x - 17.4, h.z - 3, 7, "255,196,130", 0.6], [h.x + 3.6, h.z + 14.4, 7, "255,196,130", 0.6], ...(lit ? [[h.x + HOUSE.x, h.z + 1.2, 8, "255,200,140", 0.2]] : [])] : []; }
  tick(now, ms, l, { seen = () => true, eye = O, still = false } = {}) {
    const h = l.home, g = this.group; if (!h) { g.visible = false; return [false, false]; }
    const dt = clamp(now / 1000 - (this.last || now / 1000), 0, 0.2), first = !this.last; this.last = now / 1000; const want = mood(ms, l.what === "home" ? l.since : 0), door = l.what === "enter" || l.what === "leave", { now: n } = this, was = n.down + n.up + n.smoke;
    if (l.what === "leave") want.down = true;
    for (const [k, to, s] of [["down", want.down, 0.35], ["up", want.up, 0.35], ["smoke", want.down || want.up, 4]]) n[k] = still || first ? +to : n[k] + clamp(to - n[k], -dt / s, dt / s);
    const dark = clamp(U.uGlow.value / 1.8), base = DAY.map((v, i) => v + (NIGHT[i] - v) * dark); [n.down, n.up, 0].forEach((k, i) => PANES[i].color.setRGB(...base.map((v, j) => v + (WARM[j] - v) * k * dark)));
    const lit = n.down > 0.5, turned = lit !== this.lit; this.lit = lit;
    g.visible = seen(h.x + HOUSE.x, h.z - 4); if (!g.visible) return [false, turned]; g.position.set(h.x, 0, h.z);
    const put = (q, x, y, z, a, b, c, rot = FLAT) => { q.off = false; q.m.compose(V.set(x, y, z), rot, W.set(a, b, c)); };
    const k = door ? ajar(l.t - l.at) : 0; this.hall.off = k < 0.01; for (const [a, b] of this.leaves) a.off = b.off = k < 0.01;
    if (k >= 0.01) { const y = 1.27, z = DOOR.z + 0.22; this.hall.color.setRGB(...[0.95, 0.56, 0.27].map((v) => v * (0.45 + 0.55 * dark))); put(this.hall, DOOR.x, y, z, 1.62, 2.45, 0.01); for (const [a, b, s] of this.leaves) { const w = 0.81 * (1 - 0.86 * k), x = DOOR.x + s * (0.81 - w / 2); put(a, x, y, z + 0.03, w, 2.45, 0.05); put(b, x, y + 0.45, z + 0.055, w * 0.64, 1.05, 0.03); } }
    const u = (want.gone % 40) - 6, on = n.up > 0.6 && u > 0 && u < 8 && !still, x = HOUSE.x - 0.5 + 0.5 * soft(clamp(u / 0.8)) + 0.55 * soft(clamp((u - 7) / 0.8)) + 0.03 * Math.sin(u * 2); for (const q of this.shade) q.off = !on;
    if (on) { const y = 5.36, z = HOUSE.z + 0.588; put(this.shade[0], x, y + 0.4, z, 0.62, 0.8, 0.012); put(this.shade[1], x, y + 1.02, z, 0.4, 0.42, 0.012); }
    const s = n.smoke * dark; Q.setFromRotationMatrix(M.lookAt(eye, V.set(h.x + CHIMNEY.x, 17, h.z + CHIMNEY.z), UP));
    this.smoke.forEach((q, i) => { const v = (now / 1000 * 0.16 + i / 12) % 1, f = s * Math.min(1, v * 6) * (1 - v) * 0.6; q.off = f < 0.01; if (q.off) return; q.color.set("#8E9BC0").multiplyScalar(f); const w = 0.7 + v * 2.4; put(q, CHIMNEY.x + v * v * 3.2 + 0.25 * Math.sin(v * 7 + i), 16.1 + v * 5.2, CHIMNEY.z + v * 0.8, w, w, w, Q); });
    return [!still && (door || on || s > 0.02 || was !== n.down + n.up + n.smoke), turned];
  }
}
export class Beams extends Kit {
  constructor(lamps = [[-0.99, 1, 2.95], [0.99, 1, 2.95]], tails = [[-0.75, 0.9, -3.5], [0.75, 0.9, -3.5]]) { super(); this.k = 0; this.far = LONG; this.ray = this.part("ray"); this.eyes = [...lamps, ...tails].map((at) => [this.part("lamp"), at]); }
  tick(now, { q, on, low = 0, road, flying = false, eye = O, still = false, shown = true }) {
    const dt = clamp(now / 1000 - (this.last || now / 1000), 0, 0.2), dark = clamp((U.uGlow.value - 0.5) / 0.7), to = on && q && !flying ? 1 : 0, was = this.k; this.last = now / 1000; this.k = still ? to : this.k + clamp(to - this.k, -dt / 0.3, dt / 0.3);
    const k = this.k * dark, g = this.group; g.visible = !!q && shown && k > 0.01; if (!g.visible) return false;
    const S = Math.sin(q.ry), C = Math.cos(q.ry); let far = LONG; if (low > -0.5 && road) { far = 2.5; while (far < LONG && road.gap(q.x + S * (3.2 + far), q.z + C * (3.2 + far)) > 0.5) far += 0.5; } this.far += (far - this.far) * (1 - Math.exp(-dt * 9));
    this.ray.off = false; this.ray.color.setScalar(k); this.ray.m.compose(V.set(q.x + S * 3.3, low + 0.09, q.z + C * 3.3), Q.setFromAxisAngle(UP, q.ry), W.set(4 + 5 * this.far / LONG, 1, this.far));
    for (const [e, [u, y, w]] of this.eyes) {
      const x = q.x + C * u + S * w, z = q.z - S * u + C * w, f = ((eye.x - x) * S + (eye.z - z) * C) * Math.sign(w); e.off = f <= 0; if (e.off) continue;
      O.set(x, y + low, z); Q.setFromRotationMatrix(M.lookAt(eye, O, UP)); V.copy(eye).sub(O).normalize().multiplyScalar(0.9).add(O); e.color.set(w > 0 ? "#FFFFFF" : "#FF2A1A").multiplyScalar(k * Math.min(1, f / 6) * (w > 0 ? 1 : 0.8)); e.m.compose(V, Q, W.set(1.5, w > 0 ? 1.5 : 0.9, 1));
    }
    return was !== this.k;
  }
}
