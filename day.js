
import * as THREE from "./three-188c.min.js";
const LAT = 50, LON = 10, RAD = Math.PI / 180, MOON = Date.UTC(2000, 0, 6, 18, 14), MONTH = 29.530588853 * 864e5;
export function altitude(ms) {
  const d = ms / 864e5 - 10957.5, g = (357.529 + 0.98560028 * d) * RAD, L = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, e = 23.439 * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L)), H = ((18.697374558 + 24.06570982441908 * d) % 24 * 15 + LON) * RAD - ra;
  return Math.asin(Math.sin(LAT * RAD) * Math.sin(dec) + Math.cos(LAT * RAD) * Math.cos(dec) * Math.cos(H)) / RAD;
}
export const phase = (ms) => (((ms - MOON) / MONTH) % 1 + 1) % 1;
const HM = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
export const clock = (ms) => HM.format(ms);
export function sunrise(ms) {
  const [hh, mm] = clock(ms).split(":").map(Number), t0 = Math.floor(ms / 6e4) * 6e4 - (hh * 60 + mm) * 6e4, out = [];
  for (let i = 1, was = altitude(t0); i < 1440; i++) { const a = altitude(t0 + i * 6e4); if ((a + 0.83) * (was + 0.83) <= 0) out.push(clock(t0 + i * 6e4)); was = a; }
  return out;
}
const AT = [
  [-9,  { sun: ["#B4C4EA", 0.13], sky: ["#8699CC", 0.21], amb: ["#96A5CC", 0.45], body: ["#A9BEF2", 0.42], top: ["#0A1430", 1], mid: ["#1A2B52", 1], low: ["#33466F", 1], far: ["#5F7BB8", 0.2], bg: "#0B1119", lamp: 2.1, star: 1 }],
  [-5,  { sun: ["#B7B4DC", 0.17], sky: ["#8E9FD2", 0.4], amb: ["#9CA6CE", 0.7], body: ["#BEC4E6", 0.55], top: ["#16254F", 1], mid: ["#40538A", 1], low: ["#B98A8C", 1], far: ["#7F8ABC", 0.38], bg: "#101722", lamp: 1.8, star: 0.35 }],
  [-1,  { sun: ["#FFB07A", 0.36], sky: ["#A9B8DE", 0.66], amb: ["#B4B8CC", 0.9], body: ["#EFD3C2", 0.74], top: ["#2C487C", 1], mid: ["#7F90B0", 1], low: ["#F7AE74", 1], far: ["#BFA6AE", 0.62], bg: "#18202A", lamp: 1.0, star: 0 }],
  [3,   { sun: ["#FFC488", 0.8], sky: ["#B4C2E2", 0.86], amb: ["#C2C2CC", 1], body: ["#FFE4C8", 0.9], top: ["#2F5487", 1], mid: ["#8FA9BE", 1], low: ["#F7D29C", 1], far: ["#EBD0B4", 0.88], bg: "#1D2728", lamp: 0.15, star: 0 }],
  [8,   { sun: ["#FFE1BC", 1], sky: ["#B4CBEA", 1], amb: ["#B9C6D4", 1], body: ["#FFFFFF", 1], top: null, mid: null, low: null, far: ["#FFFFFF", 1], bg: "#1F2A29", lamp: 0, star: 0 }],
];
const NOON = { top: [0.10, 0.24, 0.46], mid: [0.42, 0.60, 0.74], low: [0.80, 0.74, 0.62] };
const lin = (k, v) => { if (!v) return NOON[k]; const [c, p] = Array.isArray(v) ? v : [v, 1], q = new THREE.Color(c); return [q.r * p, q.g * p, q.b * p]; };
const KEYS = AT.map(([a, o]) => [a, Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" ? v : lin(k, v)]))]);
export function look(alt) {
  let i = 1; while (i < KEYS.length - 1 && KEYS[i][0] < alt) i++;
  const [a, p] = KEYS[i - 1], [b, q] = KEYS[i], k = Math.min(1, Math.max(0, (alt - a) / (b - a))), mix = (x, y) => x + (y - x) * k;
  return Object.fromEntries(Object.keys(p).map((n) => [n, typeof p[n] === "number" ? mix(p[n], q[n]) : p[n].map((v, j) => mix(v, q[n][j]))]));
}
export const U = { uSun: { value: new THREE.Color() }, uSky: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() }, uLamp: { value: null }, uBox: { value: new THREE.Vector4(0, 0, 1, 1) }, uGlow: { value: 0 } };
export const SKY = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, star: { value: 0 }, phase: { value: 0.5 } };
export const LAMP = `uniform sampler2D uLamp;uniform vec4 uBox;uniform float uGlow;
vec3 lamp(vec3 w){if(uGlow<=0.)return vec3(0.);vec3 t=texture2D(uLamp,(w.xz-uBox.xy)/(uBox.zw-uBox.xy)).rgb;return t*t*uGlow*(1.-.86*smoothstep(2.6,8.,w.y));}`;
export function lampy(mat, k = 1) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uLamp: U.uLamp, uBox: U.uBox, uGlow: U.uGlow });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vLampW;").replace("#include <project_vertex>", "#include <project_vertex>\nvec4 lampW=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nlampW=instanceMatrix*lampW;\n#endif\nvLampW=(modelMatrix*lampW).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vLampW;\n${LAMP}`).replace("#include <lights_fragment_end>", `#include <lights_fragment_end>\nreflectedLight.indirectDiffuse+=lamp(vLampW)*diffuseColor.rgb*${k.toFixed(2)};`);
  };
  mat.customProgramCacheKey = () => `lamp${k}`;
  return mat;
}
export class Day {
  constructor(ms = Date.now()) { this.now = {}; this.sig = ""; this.step(ms); }
  step(ms) { const a = altitude(ms), sig = Math.round(Math.min(8, Math.max(-9, a)) * 8); if (sig === this.sig) return false; this.sig = sig; this.set(a, ms); return true; }
  set(alt, ms) {
    const q = this.now = look(alt);
    for (const [u, k, p] of [[U.uSun, "sun", 3], [U.uSky, "sky", 2.4], [U.uAmb, "amb", 0.3]]) u.value.setRGB(...q[k].map((v) => v * p / Math.PI));
    U.uGlow.value = q.lamp; for (const k of ["top", "mid", "low"]) SKY[k].value.setRGB(...q[k]); SKY.star.value = q.star; SKY.phase.value = phase(ms);
  }
  lamps([x0, z0, x1, z1], rooms, gates = [], beds = [], pools = []) {
    const M = 14; x0 -= M; z0 -= M; x1 += M; z1 += M;
    const S = Math.min(5, 2048 / Math.max(x1 - x0, z1 - z0)), cv = this.cv ||= document.createElement("canvas"); cv.width = Math.ceil((x1 - x0) * S); cv.height = Math.ceil((z1 - z0) * S);
    const c = cv.getContext("2d"), X = (x) => (x - x0) * S, Z = (z) => (z - z0) * S;
    c.fillStyle = "#000"; c.fillRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = "lighter";
    const pool = (x, z, r, rgb, a) => { const g = c.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), r * S); for (let i = 0; i <= 8; i++) { const t = i / 8; g.addColorStop(t, `rgba(${rgb},${(a * (1 - t * t) ** 1.5).toFixed(3)})`); } c.fillStyle = g; c.fillRect(X(x - r), Z(z - r), 2 * r * S, 2 * r * S); };
    for (const o of rooms) {
      const poly = () => { c.beginPath(); o.shape.forEach(([x, z], i) => c[i ? "lineTo" : "moveTo"](X(x), Z(z))); c.closePath(); };
      c.filter = `blur(${(0.9 * S).toFixed(1)}px)`; poly(); c.fillStyle = `rgba(255,196,136,${(0.60 * o.k).toFixed(3)})`; c.fill(); c.filter = "none";
      c.save(); poly(); c.clip(); for (const [x, z] of o.seats) pool(x, z, 5, "255,206,148", 0.3 * o.k); c.restore();
    }
    for (const [x, z] of gates) pool(x, z, 8, "255,190,120", 0.42);
    for (const [x, z, k] of beds) pool(x, z, 2.6, "255,168,88", 0.34 * k);
    for (const [x, z, r, rgb, k] of pools) pool(x, z, r, rgb, k);
    c.globalCompositeOperation = "source-over";
    if (!this.tex) { this.tex = new THREE.CanvasTexture(cv); this.tex.flipY = false; this.tex.generateMipmaps = false; this.tex.minFilter = 1006; }
    if (this.size !== `${cv.width}x${cv.height}`) { this.size = `${cv.width}x${cv.height}`; this.tex.dispose(); }
    this.tex.needsUpdate = true; U.uLamp.value = this.tex; U.uBox.value.set(x0, z0, x1, z1);
  }
}
