
import * as THREE from "./three-188c.min.js";
import { LAMP, U } from "./day.js";
const SUNS = 15, SKIES = 29, CAST = 2, AREA = 46, CHUNK = 4e6, RG = 1030, RED = 1028;
export const vdc = (i, b) => { let r = 0, f = 1 / b; while (i) { r += f * (i % b); i = Math.floor(i / b); f /= b; } return r; };
const RAYS = Array.from({ length: SUNS + SKIES }, (_, i) => {
  const a = vdc(i + 1, 2), b = vdc(i + 1, 3), v = new THREE.Vector3();
  if (i < SUNS) return { v: v.set(-0.62 + (a - 0.5) * 0.16, 1, -0.42 + (b - 0.5) * 0.16).normalize(), k: [1 / SUNS, 0] };
  const f = a * Math.PI * 2, c = Math.sqrt(1 - b * 0.93), s = Math.sqrt(1 - c * c);
  return { v: v.set(Math.cos(f) * s, c, Math.sin(f) * s), k: [0, c / Math.max(c, 0.25) / SKIES] };
});
const LIT = `uniform vec3 uSun, uSky, uAmb;${LAMP}vec3 lit(vec3 c,vec2 e,vec3 w){vec3 l=e.r*uSun+e.g*uSky+uAmb+lamp(w)*(.3+.7*e.g);return c*l+l*.012;}`;
const SOLID = { vertexColors: true,
  vertexShader: `attribute vec3 lm;uniform sampler2D light;varying vec3 C, W;varying vec2 L, E;varying float F;void main(){C=color;W=(modelMatrix*vec4(position,1.)).xyz;L=lm.xy;F=lm.z;E=F>.5?vec2(0.):textureLod(light,lm.xy,0.).rg;gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`,
  fragmentShader: `uniform sampler2D light;varying vec3 C, W;varying vec2 L, E;varying float F;${LIT}void main(){vec2 t=texture2D(light,L).rg;gl_FragColor=vec4(lit(C,F>.5?t:E,W),1.);}` };
const FLOOR = {
  vertexShader: "uniform vec2 rep;uniform vec4 rect;varying vec2 U, L;varying vec3 W;void main(){U=uv*rep;vec4 p=modelMatrix*vec4(position,1.);W=p.xyz;L=(p.xz-rect.xy)/(rect.zw-rect.xy);gl_Position=projectionMatrix*viewMatrix*p;}",
  fragmentShader: `uniform sampler2D map, light;varying vec2 U, L;varying vec3 W;${LIT}void main(){gl_FragColor=vec4(lit(texture2D(map,U).rgb,texture2D(light,L).rg,W),1.);}` };
const geo = (o, idx) => { const g = new THREE.BufferGeometry(); for (const k in o) g.setAttribute(k, new THREE.BufferAttribute(o[k], 3)); if (idx) g.setIndex(new THREE.BufferAttribute(idx, 1)); return g; };
const isFloor = (e) => !!e.material.map && !e.material.isMeshBasicMaterial, isSolid = (e) => e.material.vertexColors && !e.material.isMeshBasicMaterial;
const equal = (a, b) => { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
export const release = (e) => { const l = e.userData.lit; if (l) { l.t.dispose(); l.mat.dispose(); e.userData.lit = null; } };
const OPEN = new THREE.ShaderMaterial({ vertexColors: true, uniforms: U, vertexShader: "attribute vec3 lm;varying vec3 C, W;varying vec2 E;void main(){C=color;W=(modelMatrix*vec4(position,1.)).xyz;E=lm.xy;gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}", fragmentShader: `varying vec3 C, W;varying vec2 E;${LIT}void main(){gl_FragColor=vec4(lit(C,E,W),1.);}` });
export function open(tops) {
  tops?.traverse((e) => {
    if (!e.isMesh || !isSolid(e) || e.material === OPEN) return;
    const n = e.geometry.attributes.normal.array, lm = new Float32Array(n.length);
    for (let i = 0; i < n.length; i += 3) for (const { v, k } of RAYS) { const c = Math.max(0, n[i] * v.x + n[i + 1] * v.y + n[i + 2] * v.z); lm[i] += k[0] * c; lm[i + 1] += k[1] * c; }
    e.geometry.setAttribute("lm", new THREE.BufferAttribute(lm, 3)); e.material = OPEN;
  });
}
export class Light {
  static able(R) { return R.extensions.has("EXT_color_buffer_float") && typeof Worker === "function"; }
  constructor(R, scene, C, to, wake) {
    Object.assign(this, { R, scene, C, to, burst: 1, all: new Set(), worn: 0, queue: [], job: null, rest: 0, best: 35, spent: null, gl: R.getContext() });
    this.worker = new Worker("unwrap.js", { type: "module" });
    this.worker.onmessage = ({ data }) => { this.cut(this.queue.shift(), data); wake(); };
    this.worker.onerror = (e) => { console.error(e); this.dead = true; for (const x of [...this.all]) if (x.later) { x.spots = []; this.wear(x); } wake(); };
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 460); this.cam.layers.set(CAST); this.flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.dark = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
    const u = this.u = { shade: { value: null }, to: { value: new THREE.Matrix4() }, ray: { value: new THREE.Vector3() }, k: { value: new THREE.Vector2() }, size: { value: 1 }, bias: { value: 0 } };
    const add = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      vertexShader: "attribute vec3 lm;varying vec3 P, N;void main(){P=position;N=normal;gl_PointSize=1.;gl_Position=vec4(lm.xy*2.-1.,0.,1.);}",
      fragmentShader: `uniform highp sampler2D shade;uniform mat4 to;uniform vec3 ray;uniform vec2 k;uniform float size, bias;varying vec3 P, N;
void main(){vec3 n=normalize(N);float c=dot(n,ray);if(c<=0.)discard;vec3 s=(to*vec4(P+n*.04,1.)).xyz*.5+.5;vec2 q=s.xy*size-.5,f=fract(q);ivec2 i=ivec2(floor(q));
vec4 d=vec4(texelFetch(shade,i,0).r,texelFetch(shade,i+ivec2(1,0),0).r,texelFetch(shade,i+ivec2(0,1),0).r,texelFetch(shade,i+ivec2(1,1),0).r),v=step(vec4(s.z-bias),d);
if(any(greaterThan(abs(s-.5),vec3(.499))))v=vec4(1.);
gl_FragColor=vec4(k*c*mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y),0.,0.);}` });
    this.quads = new THREE.Mesh(new THREE.BufferGeometry(), add); this.dots = new THREE.Points(new THREE.BufferGeometry(), add); this.quads.frustumCulled = this.dots.frustumCulled = false;
    this.a = new THREE.Scene().add(this.quads); this.b = new THREE.Scene().add(this.dots);
    const warm = new THREE.Scene(), g = new THREE.PlaneGeometry(1, 1);
    warm.add(new THREE.Mesh(g, this.solid(null)), new THREE.Mesh(g, this.floor(null, null, new THREE.Vector4())), new THREE.Mesh(g, add), new THREE.Points(g, add), new THREE.Mesh(g, this.dark));
    R.setRenderTarget(to); R.compileAsync(warm, C, scene).then(() => { this.warm = true; wake(); }); R.setRenderTarget(null);
  }
  solid(t) { return new THREE.ShaderMaterial({ ...SOLID, uniforms: { ...U, light: { value: t } } }); }
  floor(map, t, rect) { return new THREE.ShaderMaterial({ ...FLOOR, uniforms: { ...U, map: { value: map }, rep: { value: map?.repeat }, light: { value: t }, rect: { value: rect } } }); }
  get ready() { return !this.dead && this.worn > 0 && ![...this.all].some((e) => !e.later); }
  get busy() { return !this.dead && (!!this.job || [...this.all].some((e) => e.spots && !e.done)); }
  clear() { for (const e of [...this.all]) this.scrap(e); this.job = this.spent = null; this.worn = 0; }
  put(slot, group, box, cell, clip) {
    if (this.dead) return false;
    for (const e of this.all) if (e.slot === slot) this.scrap(e);
    const later = !!slot.lit;
    slot.lit = later;
    if (later) open(group.userData.tops);
    if (later && this.reuse(slot.group, group)) return false;
    group.updateMatrixWorld(true);
    const meshes = []; group.traverse((e) => { if (e.isMesh) { if (later) e.layers.set(CAST); if (e.castShadow) e.layers.enable(CAST); else if (later) e.layers.disable(CAST); if (isFloor(e) || isSolid(e)) meshes.push(e); } });
    if (later) { slot.group.traverse((e) => e.layers.disable(CAST)); this.scene.add(group); }
    const e = { slot, group, box, cell, clip, meshes, later }; this.all.add(e); this.queue.push(e);
    this.worker.postMessage(meshes.map((m) => (isSolid(m) ? { P: m.geometry.attributes.position.array, N: m.geometry.attributes.normal.array, C: m.geometry.attributes.color.array, I: m.geometry.index.array, cell, limit: Math.min(8192, this.R.capabilities.maxTextureSize) } : null)));
    return later;
  }
  scrap(e) { this.all.delete(e); e.dead = true; for (const s of e.spots || []) { s.t.dispose(); s.mat.dispose(); s.g?.dispose(); s.quads?.dispose(); s.dots?.dispose(); } if (e.later) this.free(e.group); }
  reuse(old, group) {
    const lit = (g) => { const l = []; g.traverse((e) => { if (e.isMesh && (isFloor(e) || isSolid(e) || e.userData.lit)) l.push(e); }); return l; }, a = lit(old), b = lit(group);
    if (a.length !== b.length || !a.every((e, i) => e.userData.lit && !!e.userData.lit.src === isSolid(b[i]) && equal(e.userData.lit.base, b[i].geometry.attributes.position.array))) return false;
    a.forEach((e, i) => {
      const { src } = e.userData.lit, n = b[i];
      if (src) { const to = e.geometry.attributes.color, from = n.geometry.attributes.color.array; for (let v = 0; v < src.length; v++) for (let j = 0; j < 3; j++) to.array[v * 3 + j] = from[src[v] * 3 + j]; to.needsUpdate = true; }
      e.onBeforeRender = n.onBeforeRender; e.onAfterRender = n.onAfterRender; n.parent.add(e); n.removeFromParent(); n.geometry.dispose();
    });
    group.traverse((e) => { if (e.castShadow) e.layers.enable(CAST); });
    return true;
  }
  target(w, h) { return new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: RG, depthBuffer: false }); }
  cut(e, data) {
    if (!e || e.dead || !this.all.has(e)) return;
    e.spots = e.meshes.map((m, i) => {
      const x = data[i], base = m.geometry.attributes.position.array;
      if (x) {
        const t = this.target(x.wide, x.tall), g = geo({ position: x.pos, normal: x.nor, color: x.col, lm: x.lm }, x.idx), part = (a) => a.subarray(0, x.nd * 3);
        return { m, t, g, base, src: x.src, px: x.wide * x.tall, quads: geo({ position: x.quads.pos, normal: x.quads.nor, lm: x.quads.lm }, x.quads.idx), dots: x.nd ? geo({ position: part(x.pos), normal: part(x.nor), lm: part(x.lm) }) : null, mat: this.solid(t.texture) };
      }
      const b = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox), q = b.clone().applyMatrix4(m.matrixWorld), [cx0, cz0, cx1, cz1] = e.clip || [-1e9, -1e9, 1e9, 1e9], r = [Math.max(q.min.x, cx0), Math.max(q.min.z, cz0), Math.min(q.max.x, cx1), Math.min(q.max.z, cz1)];
      const c = Math.max(e.cell, (r[2] - r[0]) / 4096, (r[3] - r[1]) / 4096), w = Math.ceil((r[2] - r[0]) / c), h = Math.ceil((r[3] - r[1]) / c), t = this.target(w, h), y = q.max.y + 0.005, map = m.material.map;
      const quads = geo({ position: Float32Array.of(r[0], y, r[1], r[2], y, r[1], r[0], y, r[3], r[2], y, r[3]), normal: Float32Array.of(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0), lm: Float32Array.of(0, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1) }, Uint32Array.of(0, 1, 2, 2, 1, 3));
      return { m, t, base, px: w * h, quads, mat: this.floor(map, t.texture, new THREE.Vector4(...r)) };
    });
    e.meshes = null;
  }
  next(cam) {
    const l = [...this.all].filter((e) => !e.done);
    if (!l.length || !(this.ready ? l.some((e) => e.spots) : l.every((e) => e.spots))) return null;
    const far = (e) => (e.clip ? (this.worn ? 0 : 1e9) : Math.hypot((e.box[0] + e.box[2]) / 2 - cam.x, (e.box[1] + e.box[3]) / 2 - cam.z)), can = l.filter((e) => e.spots).sort((a, b) => far(a) - far(b)), es = [can[0]];
    let box = can[0].box;
    if (!can[0].clip) for (const e of can.slice(1)) { const b = [Math.min(box[0], e.box[0]), Math.min(box[1], e.box[1]), Math.max(box[2], e.box[2]), Math.max(box[3], e.box[3])]; if (!e.clip && Math.hypot(b[2] - b[0], b[3] - b[1]) < AREA) { es.push(e); box = b; } }
    const chunks = []; let px = Infinity;
    for (const e of es) for (const s of e.spots) { if (px + s.px > CHUNK) { chunks.push([]); px = 0; } chunks.at(-1).push([e, s]); px += s.px; }
    const r = Math.hypot(box[2] - box[0], box[3] - box[1]) / 2 + 3, size = r > 14 ? 4096 : 2048;
    if (this.map?.width !== size) { this.map?.depthTexture.dispose(); this.map?.dispose(); this.map = new THREE.WebGLRenderTarget(size, size, { format: RED, depthTexture: new THREE.DepthTexture(size, size), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); }
    return { es, chunks, r, size, x: (box[0] + box[2]) / 2, z: (box[1] + box[3]) / 2, i: 0, c: 0 };
  }
  step(now, cam) {
    if (this.dead || !this.warm || now < this.rest) return false;
    const { gl } = this;
    if (this.sync) {
      if (gl.getSyncParameter(this.sync, gl.SYNC_STATUS) !== gl.SIGNALED) return false;
      gl.deleteSync(this.sync); this.sync = null;
      const took = now - this.sent; this.best = Math.min(this.best, took);
      if (took < this.best + 4) this.burst = Math.min(12, this.burst + 0.25);
      else if (took > this.best + 20) { if (this.burst < 2) this.rest = now + Math.min(200, took); this.burst = Math.max(1, this.burst / 2); }
      if (this.rest > now) return false;
    }
    let worn = false, i = 1;
    for (; i <= this.burst && !worn; i++) worn = this.one(now, cam);
    if (this.worked) { this.sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); this.sent = now; this.worked = false; }
    return worn;
  }
  one(now, cam) {
    if (this.job?.es.every((e) => e.dead)) this.job = null;
    const j = this.job ||= this.next(cam);
    if (!j) return false;
    this.worked = true; this.spent ||= { t: now, steps: 0 }; this.spent.steps++;
    const { R, scene, u } = this;
    if (!j.c) this.shadow(j);
    for (const [e, s] of j.chunks[j.c]) {
      if (e.dead) continue;
      R.setRenderTarget(s.t); if (!j.i) { R.setClearColor(0, 1); R.clear(); }
      this.quads.geometry = s.quads; R.render(this.a, this.flat);
      if (s.dots) { this.dots.geometry = s.dots; R.render(this.b, this.flat); }
    }
    R.setRenderTarget(null);
    if (++j.c < j.chunks.length) return false;
    j.c = 0;
    if (++j.i < RAYS.length) return false;
    this.job = null;
    for (const e of j.es) if (!e.dead) { e.done = true; for (const s of e.spots) { s.quads.dispose(); s.dots?.dispose(); s.quads = s.dots = null; } this.wear(e); }
    if (!this.all.size) { this.map.depthTexture.dispose(); this.map.dispose(); this.map = null; u.shade.value = null; }
    if (this.ready && !this.spent.told) { this.spent.told = true; window.slowAdd?.("light", { ms: Math.round(now - this.spent.t), steps: this.spent.steps, mp: Math.round(this.pixels() / 1e6) }); }
    return true;
  }
  shadow(j) {
    const { R, scene, cam, u } = this, { v, k } = RAYS[j.i], bg = scene.background;
    Object.assign(cam, { left: -j.r, right: j.r, top: j.r, bottom: -j.r }); cam.position.set(j.x, 0, j.z).addScaledVector(v, 230); cam.lookAt(j.x, 0, j.z); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    scene.overrideMaterial = this.dark; scene.background = null; R.setRenderTarget(this.map); R.clear(); R.render(scene, cam); scene.overrideMaterial = null; scene.background = bg;
    u.shade.value = this.map.depthTexture; u.to.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.ray.value.copy(v); u.k.value.set(...k); u.size.value = j.size; u.bias.value = Math.max(0.03, j.r / j.size * 2) / 459;
  }
  wear(e) {
    this.all.delete(e); this.worn++; e.slot.lit = true; open(e.group.userData.tops);
    for (const s of e.spots) { s.m.material = s.mat; if (s.g) { s.m.geometry.dispose(); s.m.geometry = s.g; } s.m.userData.lit = { t: s.t, mat: s.mat, src: s.src, base: e.clip ? null : s.base }; }
    if (e.later) { const old = e.slot.group; e.group.traverse((m) => m.layers.enable(0)); e.slot.group = e.group; this.free(old); }
  }
  pixels() { let n = 0; this.scene.traverse((e) => { const t = e.userData.lit?.t; if (t) n += t.width * t.height; }); return n; }
  free(g) { this.scene.remove(g); g.traverse((e) => { if (e.isMesh) { release(e); e.geometry.dispose(); } }); }
}
