
import * as THREE from "./three-188c.min.js";
import { BODY, buildGround, buildOffice, buildRoom, climb, Crowd, inside, level, makeLine, makePerson, plan, quote, RIM, ring, roomShape, STATE_COLOR, takeSeats, tint, tintFar, veil } from "./map3d.js";
import { Light, release, vdc } from "./light.js";
import { altitude, clock, Day, sunrise } from "./day.js";
import { trail, Walk } from "./walk.js";
import { Road, spots } from "./car.js";
import { Marcel, makeHands, makeYou } from "./marcel.js";
import { Beams, Home } from "./home.js";
import { Mine } from "./mine.js";
import { Zoo } from "./zoo.js";
import { Cats, NAMES } from "./catlife.js";
import { Hire } from "./hire.js";
import { SeatPick } from "./seat.js";
import { Report } from "./report.js";
import { Follow } from "./follow.js";
import { Sites } from "./site.js";
import { Dorm } from "./bed.js";
import { Fans } from "./fans.js";
import { Race } from "./race.js";
import { buildTrack } from "./raceway.js";
import { Fest } from "./party.js";
import { Bgm } from "./bgm.js";
import { Beacon } from "./beacon.js";
import { alarm } from "./alarm.js";
const FOV = 22, TILT = 57 * Math.PI / 180, NEAR_PPM = 12.5, PEOPLE_PPM = 19, BIG_PPM = 13, DOT_PPM = 6.5;
const LIGHTS = 44, SLOW_LIGHTS = 15, TALL = { top: 104, side: 36, bottom: 28 };
const LINES = ["#E4FF5A", "#FFFFFF", "#FF9E6B", "#7DF0FF", "#FFB3F0", "#C9B8FF"];
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const key = (host, dir) => `${host}\n${dir}`;
const rank = (st) => (st === "done" ? 9 : KIND_ORDER.indexOf(st));
const who = (s) => [s.host, s.id || s.ticket || s.name].join("\n");
const TELL = 3600, DESK = [[-1.5, 2.7], [1.5, 2.7], [0, 4]];
const sentBy = (r, s, at = r.call ? r.m.to : r.m.from) => s.name === at || at.length >= 6 && (s.id || "").startsWith(at);
const PEOPLE = 50;
const KIDS = 6, KID = 0.62, KID_COLOR = "#9CC6FF";
const hang = (r) => {
  const a = r.rot * Math.PI / 180, back = r.shape === "h" ? r.w * 0.433 : /[oe]/.test(r.shape) ? r.w / 2 : r.d / 2, p = (x) => [r.x + x * Math.cos(a) + back * Math.sin(a), r.boss ? 6.8 : r.shape === "open" ? 0.5 : 1.5, r.z + x * Math.sin(a) - back * Math.cos(a)];
  return { mid: p(0), left: /^r$/i.test(r.shape) ? p(0.55 - r.w / 2) : null };
};
const team = (n) => h("em", { class: "team" }, svg(11, 24, { fill: "currentColor" }, ["path", { d: "M12 2.5a4.6 4.6 0 1 1 0 9.2 4.6 4.6 0 0 1 0-9.2ZM3.5 21.5c0-5 3.6-8 8.5-8s8.5 3 8.5 8Z" }]), n);
const HOLD = 200, FILL = 500;
const called = (r) => r.title || r.name;
const mounted = (from) => h("em", { class: "map-mount" }, svg(12, 24, { stroke: "currentColor", "stroke-width": 2.4 }, ["path", { d: "M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4L12 18.4" }]), `from ${from}, mounted`);
const same = (a, b) => a.trim().toLowerCase() === b.toLowerCase();
export const chiefs = (hosts, all) => new Map(hosts.flatMap((x) => x.rooms.filter((r) => r.boss && r.home).flatMap((r) => {
  const [s] = all.filter((s) => s.host === x.name && s.dir === r.home && same(s.name, r.boss)).sort((a, b) => rank(kind(a)) - rank(kind(b)) || b.t - a.t);
  if (s) s.boss = true; return s ? [[s, key(x.name, r.dir)]] : [];
})));
const face = (color, ...kids) => () => { const e = svg(20, 24, { stroke: "currentColor", "stroke-width": 2 }, ...kids); e.style.color = color; return e; };
const SKIES = {
  sun: face("#FFC95C", ["circle", { cx: 12, cy: 12, r: 4.6, fill: "currentColor" }], ["path", { d: "M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" }]),
  low: face("#FF9E6B", ["path", { d: "M6.5 16a5.5 5.5 0 0 1 11 0Z", fill: "currentColor" }], ["path", { d: "M2.5 20h19M2.8 16h1.4M19.8 16h1.4M12 4.5v3M5 8.8l1.7 1.7M19 8.8l-1.7 1.7" }]),
  moon: face("#C9D6FF", ["path", { d: "M19.5 14.6A8.2 8.2 0 0 1 9.4 4.5a8.2 8.2 0 1 0 10.1 10.1Z", fill: "currentColor" }]),
};
const helpers = (s) => (s.agents?.length ? `${s.agents.length} sub-agents at work` : "");
const mins = (t, now) => { const s = Math.max(0, now - t); return s < 3600 ? `${Math.max(1, Math.floor(s / 60))} min` : s < 86400 ? `${Math.floor(s / 3600)} h` : `${Math.floor(s / 86400)} d`; };
export class MapView {
  constructor() {
    this.canvas = h("canvas", { "aria-hidden": "true" });
    this.labels = h("div", { class: "map-labels" });
    this.tip = h("div", { class: "map-tip", hidden: true });
    this.find = h("input", { type: "text", placeholder: "Find a session or a project", "aria-label": "Find a session or a project", autocomplete: "off", spellcheck: "false", oninput: () => this.search(), onfocus: () => this.search(),
      onkeydown: (e) => {
        if (e.isComposing) return;
        if (e.key === "Escape") { e.stopPropagation(); this.find.value = ""; this.search(); this.find.blur(); }
        if (e.key === "Enter") this.hits.querySelector("button")?.click();
        if (e.key === "ArrowDown") { e.preventDefault(); this.hits.querySelector("button")?.focus(); }
      } });
    this.hits = h("div", { class: "map-hits", hidden: true });
    this.asks = h("nav", { class: "map-asks", "aria-label": "Sessions waiting for you" });
    this.day = new Day(); this.times = [h("div", { class: "sky-now" }), h("div", { class: "sky-now" })];
    this.panel = h("section", { class: "map-panel", hidden: true });
    this.count = h("p", { class: "map-count", hidden: true });
    this.note = h("p", { class: "map-note", role: "status" }, "Building the campus");
    const zoom = (k) => () => this.fly({ ...this.cam, d: this.cam.d * k }, 250);
    this.el = h("main", { class: "map", "aria-label": "Map" }, this.canvas, this.labels, this.tip,
      h("div", { class: "map-top" }, h("div", { class: "map-find" }, h("label", { class: "find" }, icon("find", 16), this.find, h("kbd", {}, "Ctrl+K")), this.hits),
        h("a", { class: "icon", href: "#/new", "aria-label": "New session", title: "New session" }, icon("plus", 20)), this.asks, this.times[0]),
      h("div", { class: "map-zoom", role: "group", "aria-label": "Zoom" },
        h("button", { type: "button", "aria-label": "Zoom in", title: "Zoom in (+)", onclick: zoom(0.7) }, icon("plus", 18)),
        h("button", { type: "button", "aria-label": "Zoom out", title: "Zoom out (-)", onclick: zoom(1.4) }, svg(18, 24, { stroke: "currentColor", "stroke-width": 2 }, ["path", { d: "M5 12h14" }])),
        h("button", { type: "button", "aria-label": "See everything", title: "See everything (Esc)", onclick: () => this.select(null) }, svg(18, 24, { stroke: "currentColor", "stroke-width": 2 }, ["path", { d: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" }]))),
      this.go = h("button", { class: "map-enter", type: "button", "aria-pressed": "false", "aria-label": "Walk in", title: "Walk around the campus yourself. You can also press and hold a spot on the map", onclick: () => this.aim(!this.aiming) }, svg(20, 24, { stroke: "currentColor", "stroke-width": 2 }, ["path", { d: "M13 7.5 10 13l3.5 3v5M10 13l-2.5 8M13 7.5 8.5 9 7 12.5M13 7.5l2 3.5 3 1" }], ["circle", { cx: 14, cy: 3.8, r: 1.6 }]), h("span", {}, "Walk in")),
      this.ghost = h("div", { class: "map-ghost", style: `--fill: ${FILL}ms`, hidden: true }, svg(84, 84, { height: 56, viewBox: "0 0 84 56" }, ["ellipse", { cx: 42, cy: 28, rx: 38, ry: 24, fill: "rgba(255,255,255,.3)", stroke: "#FFF", "stroke-width": 3 }], ["path", { d: "M42 13l9 14H33Z", fill: "#FFF" }], ["path", { class: "fill", d: "M42 4a38 24 0 0 1 0 48a38 24 0 0 1 0-48", pathLength: 1 }]), this.ghostText = h("span", {})),
      this.count, this.panel, this.nib = h("i", { class: "map-nib", hidden: true }), this.note);
    this.rooms = new Map();
    this.signs = []; this.runs = new Map(); this.pairs = new Map(); this.ends = []; this.told = new Set(); this.leaving = new Set();
    this.by = this.met = null;
    this.turn = {};
    this.cam = null; this.sel = null; this.hover = null; this.active = false; this.w = this.hh = 0;
    this.sum = 0; this.mix = 0; this.n = LIGHTS; this.moving = null; this.dirty = true;
    this.tilt = TILT; this.fov = FOV; this.aiming = false; this.bgm = new Bgm(); this.beacon = new Beacon(this); this.walk = new Walk(this); this.race = new Race(this); this.report = new Report(this); this.follow = new Follow(this); this.site = new Sites(this); this.hire = new Hire(this); this.seatPick = new SeatPick(this); this.el.append(this.seatPick.el, this.walk.hud.el, this.report.el, this.follow.el, this.hire.el, this.hire.say, this.site.el);
    this.events();
    this.eye = 0; this.soon = 1; this.quiet = 0; this.gaps = [];
    for (const t of ["keydown", "input", "compositionupdate", "pointerdown", "wheel"]) document.addEventListener(t, (e) => this.hush(e), { capture: true, passive: true });
  }
  hush(e) {
    if (!this.active) return;
    if (e.type === "pointerdown" || e.type === "wheel" || e.key === "Enter" || e.key === "Escape") { if (this.quiet) { this.quiet = 0; this.wake(); } } else if (e.target.matches?.("input, textarea")) this.quiet = performance.now() + 1500;
  }
  pace(now, moved) {
    const g = this.gaps, last = this.pacedAt;
    if (moved) { if (now - last < 1000) g.push(now - last); this.pacedAt = now; return; }
    if (!g.length || now - last < 300) return;
    const l = g.splice(0).sort((a, b) => a - b), at = (k) => Math.round(l[Math.min(l.length - 1, Math.floor(l.length * k))]);
    if (l.length >= 15 && at(0.5) > 40) this.slow = true;
    const zoom = this.zoomed, js = Math.round(this.js || 0); this.zoomed = false; this.js = 0;
    if (l.length >= 15) window.slowAdd?.(this.walk?.on ? "walk" : zoom ? "zoom" : "drag", { js, ms: at(0.5), bad: at(0.95), max: at(1), frames: l.length, size: [this.w, this.hh, this.pr], ppm: Math.round(this.ppm), people: this.crowd.all.size, slow: !!this.slow, lit: !!this.light?.ready });
  }
  status() {
    const gl = this.R?.getContext(), x = gl?.getExtension("WEBGL_debug_renderer_info");
    return { drawing: this.active && performance.now() - this.drawnAt < 400, gpu: this.gpu ??= x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : "" };
  }
  start() {
    this.hold();
    const R = this.R = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: "high-performance" });
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false; R.autoClear = false;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color("#1F2A29");
    this.actors = new THREE.Scene();
    const s1 = new THREE.HemisphereLight("#FFFFFF", "#8A8478", 2.4), s2 = new THREE.DirectionalLight("#FFF1DC", 1.6); s2.position.set(-0.6, 1, 0.3); this.actors.add(s1, s2); this.bodies = []; this.bask(s1, s2);
    this.crowd = new Crowd(this.actors); this.dorm = new Dorm(this, who); this.fest = new Fest(this, who); this.fans = new Fans(this, who);
    this.C = new THREE.PerspectiveCamera(FOV, 1, 5, 1500);
    const L = this.L = new THREE.DirectionalLight("#fff", 1); L.castShadow = true; L.shadow.mapSize.set(4096, 4096); L.shadow.normalBias = 0.05; L.shadow.bias = -0.0004;
    this.sky = new THREE.HemisphereLight("#B4CBEA", "#000", 0); this.sky.groundColor.copy(this.sky.color).multiplyScalar(-0.3); this.amb = new THREE.AmbientLight("#B9C6D4", 0.3);
    this.scene.add(L, L.target, this.sky, this.amb); this.daub();
    this.scene.add(this.tall = new THREE.Group()); this.tall.visible = false;
    const type = R.extensions.has("EXT_color_buffer_float") && R.extensions.has("EXT_float_blend") ? THREE.FloatType : THREE.HalfFloatType;
    const rt = (o) => new THREE.WebGLRenderTarget(4, 4, o);
    this.fast = rt({ type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) }); this.one = rt({ type: THREE.HalfFloatType, samples: 4 }); this.acc = rt({ type, depthBuffer: false });
    const vs = "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}";
    const quad = (o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: vs, depthTest: false, depthWrite: false, ...o })), s = new THREE.Scene(); m.frustumCulled = false; s.add(m); s.u = m.material.uniforms; return s; };
    this.flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.addUp = quad({ uniforms: { t: { value: this.one.texture }, k: { value: 1 / LIGHTS } }, fragmentShader: "uniform sampler2D t;uniform float k;varying vec2 u;void main(){gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(6.))*k,1.);}",
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
    this.still = rt({ depthBuffer: false }); this.glow = rt({ type: THREE.HalfFloatType, depthBuffer: false });
    this.paste = quad({ depthTest: true, depthWrite: true, depthFunc: 1, uniforms: { a: { value: this.still.texture }, z: { value: this.fast.depthTexture } }, fragmentShader: "uniform sampler2D a,z;varying vec2 u;void main(){gl_FragColor=texture2D(a,u);gl_FragDepth=texture2D(z,u).r;}" });
    const both = { a: { value: this.fast.texture }, b: { value: this.acc.texture }, m: { value: 0 } }, at = "uniform sampler2D a,b;uniform float m;varying vec2 u;vec3 at(vec2 q){return m<=0.?texture2D(a,q).rgb:m>=1.?texture2D(b,q).rgb:mix(texture2D(a,q).rgb,texture2D(b,q).rgb,m);}";
    this.halfway = quad({ uniforms: { ...both, px: { value: new THREE.Vector2() } }, fragmentShader: `${at}uniform vec2 px;
void main(){vec3 g=vec3(0.);float w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 o=vec2(i,j);float k=exp(-dot(o,o)/3.);g+=max(min(at(u+o*px*5.),vec3(6.))-1.2,0.)*k;w+=k;}gl_FragColor=vec4(g/w,1.);}` });
    this.finish = quad({ uniforms: { ...both, g: { value: this.glow.texture } }, fragmentShader: `${at}uniform sampler2D g;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=aces((at(u)+texture2D(g,u).rgb*.35)*.9);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.08);gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}` });
    if (Light.able(R)) this.light = new Light(R, this.scene, this.C, this.fast, () => (this.light.dead ? this.moved() : this.wake()));
  }
  bask(...lights) { this.bodies.push(...lights.flatMap((l) => [l.color, l.groundColor]).filter(Boolean).map((c) => [c, c.clone()])); this.tan(); }
  tan() { const [r, g, b] = this.day.now.body; for (const [c, o] of this.bodies) c.setRGB(o.r * r, o.g * g, o.b * b); }
  daub() {
    const q = this.day.now; this.sun = new THREE.Color(...q.sun); this.sky.color.setRGB(...q.sky); this.sky.groundColor.copy(this.sky.color).multiplyScalar(-0.3); this.amb.color.setRGB(...q.amb); this.scene.background.setRGB(...q.bg);
    this.tan(); tintFar(q.far);
  }
  tock() {
    const ms = campusNow(), hm = clock(ms);
    if (hm !== this.hm) {
      this.hm = hm; const a = altitude(ms), k = a > 5 ? "sun" : a > -5 ? "low" : "moon", [up, down] = sunrise(ms);
      for (const e of this.times) { e.title = `Campus time. Today: sunrise ${up}, sunset ${down}`; e.replaceChildren(SKIES[k](), h("b", {}, hm), h("span", {}, "Campus")); }
      if (this.walk.on) this.walk.hud.data();
      if (this.P?.home) this.wake();
    }
    if (!this.R || !this.day.step(ms)) return;
    this.daub(); if (this.P) this.lamps(); this.moved();
  }
  lamps() {
    if (!this.day.now.lamp) return;
    const on = [...this.rooms.values()].filter((o) => o.all.length).map((o) => {
      const crew = [...o.crew.values()], busy = crew.filter((p) => kind(p.s) !== "done"), z = crew.reduce((n, p) => n + (p.bed ? p.bed.part : p.late ? 1 : 0), 0) / Math.max(1, crew.length - busy.length);
      return { shape: o.shape, k: +(o.live.length ? 1 - 0.45 * Math.min(1, z) : 0.6 - 0.42 * Math.min(1, z)).toFixed(3), seats: busy.map((p) => [p.home.x, p.home.z]) };
    }), beds = [...(this.dorm?.beds || [])].filter((b) => b.part).map((b) => [(b.x + b.pillow.x) / 2, (b.z + b.pillow.z) / 2, b.part]);
    if (this.P.office) { const { x, z, w = 32, d } = this.P.office; on.push({ shape: [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], k: 1, seats: [] }); }
    const gates = this.P.buildings.flatMap((B) => [...B.gates, ...B.halls.flatMap((h) => h.doors || [])]).map((q) => [q.x, q.z]), pools = [...(this.fest?.pools() || []), ...Home.pools(this.P.home, this.nest?.lit)], sig = JSON.stringify([on, gates, beds, pools]);
    if (sig === this.lampSig) return;
    this.lampSig = sig; this.day.lamps(this.P.box, on, gates, beds, pools); this.dirty = true;
  }
  size() {
    const w = this.el.clientWidth, hh = this.el.clientHeight, pr = this.slow ? 1 : Math.min(2, window.devicePixelRatio || 1);
    if (!w || !hh || (w === this.w && hh === this.hh && pr === this.pr)) return false;
    Object.assign(this, { w, hh, pr, homeD: 0 });
    this.R.setPixelRatio(pr); this.R.setSize(w, hh, false);
    for (const t of [this.fast, this.still, this.glow]) { const k = t === this.glow ? pr / 4 : pr; t.setSize(Math.ceil(w * k), Math.ceil(hh * k)); }
    this.halfway.u.px.value.set(1 / w / pr, 1 / hh / pr);
    this.C.aspect = w / hh; this.C.updateProjectionMatrix();
    if (this.P && this.fitted) this.cam = this.home();
    this.fitCount(); this.moved();
    return true;
  }
  update(map, state) {
    this.state = state; this.map = map;
    const sig = JSON.stringify([map.hosts, map.office?.x, map.office?.z], (k, v) => (k === "n" ? undefined : v));
    if (sig !== this.sig) { this.sig = sig; this.rebuild(map.hosts, map.office); }
    if (!this.P) { this.note.textContent = map.ready ? "No projects yet" : "Loading projects"; this.note.hidden = false; return; }
    this.note.hidden = true;
    const by = new Map(), names = new Map();
    for (const x of map.hosts) for (const r of x.rooms) names.set(`${x.name}\n${r.name}`, [...(names.get(`${x.name}\n${r.name}`) || []), key(x.name, r.dir)]);
    const sent = state?.sessions || [], seen = new Set(sent.map(who));
    const every = [...sent, ...(map.more || []).filter((s) => !seen.has(who(s)))], chief = chiefs(map.hosts, every);
    for (const s of every) {
      const boss = chief.get(s) || "", hit = boss ? [boss] : s.dir ? [key(s.host, s.dir)] : names.get(`${s.host}\n${s.project}`) || [];
      if (hit.length) by.set(hit[0], [...(by.get(hit[0]) || []), s]);
    }
    const count = new Map(map.hosts.flatMap((x) => x.rooms.map((r) => [key(x.name, r.dir), r.n || 0])));
    for (const [k, o] of this.rooms) {
      o.all = (by.get(k) || []).sort((a, b) => rank(kind(a)) - rank(kind(b)) || b.t - a.t);
      o.live = o.all.filter((s) => kind(s) !== "done");
      const hot = ["blocked", "stuck"].find((k) => o.live.some((s) => kind(s) === k)), sg = JSON.stringify([!!o.live.length, hot]);
      const build = () => {
        const { group, ...rest } = buildRoom(o.r, o.live.length > 0, hot, o.sat || []), xs = o.shape.map((q) => q[0]), zs = o.shape.map((q) => q[1]);
        Object.assign(o, rest); this.show(o, group, [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]);
        if (k === this.sel || k === this.hover) { const h = this.hover; this.hover = undefined; this.point(h); }
      };
      if (sg !== o.sig) { o.sig = sg; build(); }
      this.seat(o);
      if (o.flex) {
        const sat = [...o.crew.values()].map((p) => p.seat).filter((i) => i < o.own).sort((a, b) => a - b);
        if (sat.join() !== (o.sat || []).join()) { o.sat = sat; build(); }
      }
      o.left = Math.max(count.get(k), o.all.length) - o.crew.size;
    }
    this.keepSeats(map); if (alarm?.d) this.beacon.data(alarm.all, alarm.d.at); this.quoteAll(); this.lamps();
    if (this.sec) this.paintOffice(map.office);
    if (this.anew) { this.anew = false; this.walk.reset(); }
    if (this.walk.on) { this.walk.look(); this.walk.hud.data(); }
    this.paintLabels(); this.paintAsks(); this.paintCount();
    if (this.sel) this.paintPanel();
    this.hire.look();
    if (this.tipFor) { const s = (state?.sessions || []).find((x) => who(x) === this.tipFor), k = s && this.roomOf(s); if (k && k === this.sel) this.tipOn(k, s); else this.tipAt(); }
    this.came = true;
    this.follow.data();
    this.wake();
    try { this.talk(map); } catch (e) { console.error(e); }
  }
  veil() {
    if (demoOn) {
      const { hud, on } = this.walk, v = this.report.visit;
      this.hire.close(false); this.follow.shut(false); this.site.close(true); this.site.hush(); if (on) { hud.phone.toggle(false); this.walk.lead(null); }
      if (v && v.phase !== "leave") { if (v.phase !== "aside") this.report.done(v.items, "later"); this.report.go("later"); }
      this.find.value = ""; this.search(); this.select(null, false); this.tipAt(); this.point(null);
    }
    veil(); this.wall?.draw();
    for (const o of this.rooms.values()) if (o.sign) o.sig = "";
    if (this.P && this.map && this.state) this.update(this.map, this.state);
    if (this.walk.on) { this.walk.hud.face = this.walk.hud.miniSig = ""; this.walk.hud.data(); }
    if (this.R) this.moved();
  }
  quoteAll() {
    for (const B of this.P.buildings) for (const h of B.halls) if (h.kline) {
      const n = (o, ...k) => o.all.filter((s) => k.includes(kind(s))).length;
      if (quote(`${B.name}\n${h.name}`, [...this.rooms.values()].filter((o) => o.host === B.name && o.r.group === h.name).map((o) => ({ name: called(o.r), run: n(o, "working"), wait: n(o, "blocked"), stuck: n(o, "stuck") }))) && this.walk.on) this.dirty = true;
    }
  }
  keepSeats(map) {
    if (!map.seats) return;
    const rooms = [];
    for (const [k, o] of this.rooms) if (!o.r.boss) {
      const was = map.seats[k] || {}, l = [...o.crew.values()].filter((p) => p.s.id && was[p.s.id]?.[0] !== p.seat);
      if (l.length) rooms.push({ host: o.host, dir: o.dir, seats: Object.fromEntries(l.map((p) => [p.s.id, [p.seat, was[p.s.id]?.[0] ?? null]])) });
    }
    const sig = rooms.length ? JSON.stringify(rooms) : "";
    if (sig === this.seatSig) return;
    this.seatSig = sig;
    if (sig) api("seats", { rooms }).then((r) => { map.seats = r.seats; }).catch(() => { this.seatSig = ""; });
  }
  seat(o) {
    const old = o.crew, crew = takeSeats(old, o.all.slice(0, o.fits(Math.min(PEOPLE, o.all.length))), o.chairs, kind, this.hire?.book(o, this.map?.seats?.[key(o.host, o.dir)]) ?? this.map?.seats?.[key(o.host, o.dir)], () => o.fits(Infinity));
    for (const p of crew.values()) {
      const was = p.home, st = kind(p.s); if (p.party && st !== "done") this.fest.call(p); if (p.fan && st !== "done") this.fans.call(p);
      const q = o.spot(p.seat), stand = st === "blocked" || st === "fresh";
      p.chair = q.chair; p.wear(st);
      const c = Math.cos(q.ry), n = Math.sin(q.ry), dx = stand && q.chair && !q.bench ? 0.95 : 0, dz = stand && q.chair ? (q.bench ? 0.75 : q.chair === "boss" ? -0.05 : 0.35) : 0;
      p.home = { x: q.x + dx * c + dz * n, z: q.z - dx * n + dz * c, ry: q.ry + (!stand && q.chair && !["front", "boss"].includes(q.chair) ? Math.PI : 0) };
      if (p.led) { p.desk = p.home; p.home = this.follow.seat(p); p.top = 3.7 + p.group.position.y; this.crowd.all.add(p); continue; }
      if (p.party) p.home = this.fest.seat(p);
      if (p.fan) { p.home = this.fans.seat(p); p.top = 3.7 + p.group.position.y; this.crowd.all.add(p); continue; }
      this.settleIn(p, was, o);
      p.top = (stand ? 3.7 : st === "done" ? (q.chair ? 3.4 : 2.9) : q.chair ? 3.2 : 2.6) + this.climb(p.home.x, p.home.z);
      if (p.party) p.top = this.fest.top(p);
      if (p.bed) p.top = p.bed.top;
      this.crowd.all.add(p);
    }
    for (const [k, p] of old) if (!crew.has(k)) this.goOut(p, o.gates);
    o.crew = crew; this.pals([...crew.values()]);
    this.seatKids(o);
  }
  pals(crew) {
    const idle = crew.filter((p) => p.state === "done" && !p.party && !p.fan && !p.led), all = [], ang = (p, q) => { const d = Math.atan2(q.home.x - p.home.x, q.home.z - p.home.z) - p.home.ry; return Math.atan2(Math.sin(d), Math.cos(d)); };
    idle.forEach((p, i) => idle.slice(i + 1).forEach((q) => { const L = Math.hypot(p.home.x - q.home.x, p.home.z - q.home.z); if (L < 4.2 && Math.abs(ang(p, q)) < 1.9 && Math.abs(ang(q, p)) < 1.9) all.push([L - (p.mate?.pal === q ? 1 : 0), p, q]); }));
    const met = new Map();
    for (const [, p, q] of all.sort((a, b) => a[0] - b[0])) if (!met.has(p) && !met.has(q)) { const off = (p.phase + q.phase) * 7; met.set(p, { pal: q, yaw: ang(p, q), side: 0, off }); met.set(q, { pal: p, yaw: ang(q, p), side: 1, off }); }
    for (const p of crew) p.mate = met.get(p) || null;
  }
  seatKids(o) {
    const old = o.kids, kids = o.kids = new Map(), crew = [...o.crew.values()], seat = (p) => p.desk || p.home, homes = crew.map(seat), far = (q, l, d) => l.every((e) => Math.hypot(e.x - q.x, e.z - q.z) > d);
    const named = (p) => { const n = new Map(); return (p.s.agents || []).map((a) => { const k = [who(p.s), a.t, a.d].join("\n"), i = n.get(k) || 0; n.set(k, i + 1); return [`${k}\n${i}`, a]; }); };
    const bosses = crew.filter((p) => p.s.agents?.length && !o.spot(p.seat).bench), jobs = new Map(bosses.map((p) => [p, named(p)]));
    for (const [p, l] of jobs) for (const [k] of l) {
      const c = old.get(k);
      if (c && c.boss === p && far(c.home, homes, 1.3) && Math.hypot(c.home.x - seat(p).x, c.home.z - seat(p).z) < 4.7) { kids.set(k, c); c.s = p.s; }
    }
    for (const [p, l] of jobs) {
      const rest = l.filter(([k]) => !kids.has(k)), room = KIDS - (l.length - rest.length);
      if (!rest.length || room < 1) continue;
      o.around(seat(p), homes, [...kids.values()].map((c) => c.home), Math.min(room, rest.length)).forEach((q, i) => {
        const [k, a] = rest[i], c = old.get(k) || makePerson(a.d || p.s.name, "");
        c.wear("working", KID_COLOR); Object.assign(c, { kid: a, s: p.s, boss: p, home: q, chair: false });
        c.group.position.set(q.x, this.climb(q.x, q.z), q.z); c.group.rotation.y = q.ry;
        kids.set(k, c); this.crowd.all.add(c);
      });
    }
    for (const [k, c] of old) if (!kids.has(k)) {
      const still = [...jobs.values()].some((l) => l.some(([x]) => x === k));
      if (still || calm.matches || !this.active) this.crowd.all.delete(c); else this.goOut(c, o.gates);
    }
  }
  settleIn(p, was, o) {
    const g = p.group, h = p.home, m = p.move, come = !was || !!m?.come;
    if (m?.come && !m.way) was = null;
    if (p.on || was && was.x === h.x && was.z === h.z && was.ry === h.ry) return;
    p.move = null;
    if (calm.matches || !this.active || !this.came) { g.position.set(h.x, this.climb(h.x, h.z), h.z); g.rotation.y = h.ry; return; }
    const from = was ? { x: g.position.x, z: g.position.z, ry: g.rotation.y } : { ...o.gates[0], ry: Math.PI };
    p.move = { from, come, room: was ? null : o, near: !!was && Math.hypot(h.x - from.x, h.z - from.z) < 1.1, t0: 0 };
  }
  goOut(p, gates) {
    p.led = false; if (calm.matches || !this.active || p.on) { this.crowd.all.delete(p); return; }
    p.on = { from: { x: p.group.position.x, z: p.group.position.z }, gates, t0: 0 }; this.leaving.add(p);
  }
  way(p, from, to) {
    const others = [...this.crowd.all].filter((q) => q !== p && q.home && !q.on && !(q === this.sec && this.tour)).map((q) => q.home).concat(this.dorm?.solids || [], this.zoo && this.marcel ? [...this.marcel.solids(), ...this.mine.body] : []), way = this.walk.land().path(from, to, others);
    return way && trail(way);
  }
  wayOut(p, seat, gates) {
    const l = gates.map((q) => this.way(p, seat, [q.x, q.z])).filter(Boolean).sort((a, b) => a.total - b.total);
    return l[0] || trail([seat, [gates[0].x, gates[0].z]]);
  }
  arrive(p, { gates, shape }) {
    const seat = [p.home.x, p.home.z], on = this.walk.on, hid = ([x, z]) => this.report.hidden(x, z), far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    const own = () => ({ way: trail(this.wayOut(p, seat, gates).p.reverse()), s: 0, v: 4.5 }), B = this.P.buildings.find((b) => inside(seat, b.out));
    const from = (at) => {
      const back = this.way(p, seat, at); if (!back) return null;
      const way = trail(back.p.reverse()), door = Math.max(0, way.p.findIndex((q) => inside(q, shape))), left = (i) => way.len[door] - way.len[i];
      const l = way.p.map((q, i) => i).filter((i) => i <= door && left(i) >= 4 && (!on || left(i) <= 55) && hid(way.p[i])), i = l.filter((i) => left(i) >= 10).at(-1) ?? l[0];
      return { way, s: i === undefined ? 0 : way.len[i], hid: i !== undefined };
    };
    const go = (r) => ({ ...r, v: on ? clamp((r.way.total - r.s) / 9, 4.5, 7) : clamp((r.way.total - r.s) / 8, 4.5, 14) });
    const main = B?.gates.slice().sort((a, b) => far(a, gates[0]) - far(b, gates[0]))[0], r = main && from([main.x, main.z]);
    if (r?.hid || r && !on) return go(r);
    if (!on) return own();
    const w = this.walk, g = w.land(), l = [];
    for (const d of [6, 9, 12, 16, 22, 30]) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, x = w.x + Math.sin(a) * d, z = w.z - Math.cos(a) * d; if (g.open(x, z) && !g.inside[g.cell(x, z)] && hid([x, z]) && this.report.alone(x, z)) l.push([far({ x, z }, gates[0]), [x, z]]); }
    for (const [, q] of l.filter(([d]) => d > 5).sort((a, b) => a[0] - b[0]).slice(0, 5)) { const back = this.way(p, seat, q); if (back && back.total < 60) return go({ way: trail(back.p.reverse()), s: 0 }); }
    return own();
  }
  before(o, [x, z]) { const a = o.r.rot * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); return [o.r.x + x * c - z * n, o.r.z + x * n + z * c]; }
  doorOf(o) { if (o.r.boss) return this.before(o, DESK[0]); const g = this.walk.land(); return g.door(o, [...o.crew.values(), ...(o.kids?.values() || [])].map((p) => p.home)) || g.door(o) || [o.exit.x, o.exit.z]; }
  stride(p, { p: l, len, total }, s, v, back = false, ry = null) {
    let i = 1; while (i < len.length - 1 && len[i] < s) i++;
    const [a, b] = [l[i - 1], l[i] || l[0]], k = clamp((s - len[i - 1]) / (len[i] - len[i - 1] || 1), 0, 1), g = p.group, x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k;
    const dir = Math.atan2(b[0] - a[0], b[1] - a[1]) + (back ? Math.PI : 0), S = Math.sin(dir), C = Math.cos(dir), land = this.walk.land(), room = (e) => land.dist(x - C * e, z + S * e) > 0.55;
    let want = 0, best = Infinity; const turn = (p.shy || 0) + 0.3;
    const meet = (q, need, far, still) => { const dx = q.x - x, dz = q.z - z, on = dx * S + dz * C, side = dz * S - dx * C; if (on > -0.9 && on < far && on < best && Math.abs(side) < need) { best = on; const both = [side + need, side - need].sort((a, b) => Math.abs(a - turn) - Math.abs(b - turn)), l = still && Math.abs(side) > 0.3 ? [side > 0 ? side - need : side + need] : both; want = l.find(room) ?? l.map((e) => e / 2).find(room) ?? 0; } };
    for (const q of this.crowd.all) if (q !== p) {
      const goes = q.on || q.move && !q.move.near || q === this.sec && this.tour, e = q.group;
      if (goes && Math.cos(e.rotation.y - dir) > 0.3) { const on = (e.position.x - x) * S + (e.position.z - z) * C; if (on < 1 && (on < -1 || q.phase > p.phase)) continue; }
      meet(q.group.position, goes ? 1.05 : 0.7, goes ? 2 + v * 0.45 : 1.6, !goes);
    }
    if (this.inside) meet(this.walk, 0.95, 3);
    p.shy = (p.shy || 0) + (want - (p.shy || 0)) * 0.14;
    const e = p.shy * clamp(Math.min(s, total - s) / 1.2, 0, 1), to = ry !== null && (back ? s : total - s) < 0.7 ? ry : dir;
    const u = x - C * e, w = z + S * e; g.position.set(u, this.climb(u, w), w); g.rotation.y += Math.atan2(Math.sin(to - g.rotation.y), Math.cos(to - g.rotation.y)) * 0.25;
  }
  climb(x, z) { return climb(this.P, x, z) + (this.fest?.climb(x, z) || 0); }
  sit(p) { p.move = null; p.group.position.set(p.home.x, this.climb(p.home.x, p.home.z), p.home.z); p.group.rotation.y = p.home.ry; }
  walkIn(p, now) {
    const m = p.move, g = p.group, h = p.home, sec = (now - (m.t0 ||= now)) / 1000;
    if (m.near) {
      const k = sec / 0.5, e = ease(k); if (k >= 1) { this.sit(p); return true; }
      const x = m.from.x + (h.x - m.from.x) * e, z = m.from.z + (h.z - m.from.z) * e; g.position.set(x, this.climb(x, z), z); g.rotation.y = m.from.ry + Math.atan2(Math.sin(h.ry - m.from.ry), Math.cos(h.ry - m.from.ry)) * e;
      return true;
    }
    if (!m.way) {
      const a = [m.from.x, m.from.z], b = [h.x, h.z]; Object.assign(m, { s: 0, v: p.dash || 4.5 }); p.dash = 0; g.rotation.y = m.from.ry; p.shy = 0;
      if (m.room) { m.t0 = this.lastIn = Math.max(now, (this.lastIn || 0) + 700); Object.assign(m, this.arrive(p, m.room)); } else m.way = this.way(p, a, b) || trail([a, b]);
    }
    const s = m.s + Math.max(0, now - m.t0) / 1000 * m.v;
    if (s >= m.way.total) { this.sit(p); return true; }
    this.stride(p, m.way, s, m.v, false, h.ry); p.run((s - m.s) * 2, false);
    return false;
  }
  leave(now) {
    for (const c of this.leaving) {
      const e = c.on, u = (now - (e.t0 ||= now)) / 1000 * 4.5;
      if (!e.way) { e.way = this.wayOut(c, [e.from.x, e.from.z], e.gates); c.shy = 0; }
      if (u >= e.way.total) { this.leaving.delete(c); this.crowd.all.delete(c); this.redraw = true; continue; }
      this.stride(c, e.way, u, 4.5);
      c.group.scale.setScalar(BODY * (c.kid ? KID : 1)); c.run(u * 2, false);
    }
    return this.leaving.size > 0;
  }
  raise(o, tops) { if (o.tops) this.drop(o.tops); o.tops = tops || null; if (tops) this.tall.add(tops); }
  drop(g) { this.changed = true; g.removeFromParent(); g.traverse((e) => { if (e.geometry) { release(e); e.geometry.dispose(); } }); }
  show(slot, group, box) {
    if (this.light?.put(slot, group, box, 0.035)) return;
    if (slot.group) this.drop(slot.group);
    slot.group = group; this.scene.add(group); this.dirty = true; this.restart();
  }
  rebuild(hosts, office) {
    this.came = false;
    this.point(null); this.light?.clear();
    for (const o of this.rooms.values()) if (o.group) this.drop(o.group);
    this.fest.drop(); this.fans.reset(); if (this.circuit) { this.drop(this.circuit); this.circuit = null; }
    if (this.ground) { this.drop(this.ground); this.raise(this.yard, null); this.drop(this.movers); }
    if (this.sec) { if (this.sec.room.group) this.drop(this.sec.room.group); this.sec = null; }
    this.follow.lose(); this.dorm.clear(); this.crowd.all.clear(); this.leaving.clear(); this.herd = this.zoo || this.herd; this.zoo = null; this.crowd.pets = [];
    for (const q of this.pairs.values()) this.actors.remove(q.line);
    this.rooms.clear(); this.runs.clear(); this.pairs.clear(); this.ends = []; this.signs = [];
    this.labels.replaceChildren();
    this.P = hosts.length ? plan(hosts, office) : null; this.homeD = 0;
    if (!this.P) { this.race?.reset(); return; }
    const g = buildGround(this.P); if (this.P.track) { this.circuit = buildTrack(this.P).group; this.scene.add(this.circuit); } this.race?.reset();
    this.ground = g.group; this.scene.add(g.group); this.raise(this.yard = {}, g.tops); this.anew = true; const [x0, z0, x1, z1] = this.P.box; this.light?.put({ group: g.group }, g.group, this.P.box, 0.1, [x0 - 30, z0 - 30, x1 + 30, z1 + 30]); this.props = g.props; this.trees = g.trees; this.marks = g.marks; this.nook = g.nook; this.movers = g.movers; this.actors.add(g.movers); this.fest.reset();
    for (const x of hosts) for (const r of x.rooms) {
      const k = key(x.name, r.dir), shape = roomShape(r);
      const el = h("button", { class: "map-room", type: "button", onclick: () => this.select(k), onfocus: () => this.point(k), onblur: () => this.point(null) });
      this.rooms.set(k, { r, host: x.name, dir: r.dir, shape, top: hang(r), short: x.rooms.map((q) => called(q)).filter((n) => /^[-_ ]./.test(called(r).slice(n.length)) && called(r).startsWith(n)).map((n) => called(r).slice(n.length + 1)).sort((a, b) => a.length - b.length)[0], el, tags: [], live: [], all: [], crew: new Map(), kids: new Map(), left: 0, cut: "" });
      this.labels.append(el);
    }
    if (this.P.office) this.openOffice();
    this.P.buildings.forEach((B) => {
      const el = h("button", { class: "map-house", type: "button", title: `Go closer to ${B.name}`, onclick: () => this.near(B.box) });
      const top = B.out.reduce((a, p) => (p[1] < a[1] ? p : a));
      this.signs.push({ el, host: B.name, x: B.box[0] + 3, z: top[1], up: true, left: true, y: g.marks.some((q) => q.kind === "candles" && inside([q.x, q.z], B.out) && q.z < top[1] + 12) ? 13 : 2.6 });
      this.labels.append(el);
      for (const q of B.halls) {
        const s = h("button", { class: `map-hall${q.open ? " open" : ""}`, type: "button", title: `Go closer to ${q.name}`, onclick: () => this.near(q.box) }, q.name === "Ungrouped" ? "Lobby" : q.name);
        if (!q.open) { s.style.background = tint(q.color, 0.62, 0.23); s.style.color = tint(q.color, 0.8, 0.9); }
        const x = q.rug === q.out ? q.box[0] + Math.min(3.2, (q.box[2] - q.box[0]) * 0.2) : Math.min(...q.rug.map((p) => p[0])) + 2.4, mid = (q.box[1] + q.box[3]) / 2, z = q.rug.filter((p) => p[1] < mid).reduce((a, p) => (Math.abs(p[0] - x) < Math.abs(a[0] - x) ? p : a))[1];
        this.signs.push({ el: s, hall: q, x, y: q.bare ? 0 : 2.3, z, one: q.bare && !q.open ? [...this.rooms.values()].find((o) => o.host === B.name && o.r.group === q.name) : null }); this.labels.append(s);
        for (const m of q.mounts || []) { const e = mounted(m.from); this.signs.push({ el: e, base: m, x: m.box[0] + 1.6, z: m.box[3] - 0.25 }); this.labels.append(e); }
      }
    });
    if (this.sel && !this.rooms.has(this.sel)) { this.sel = null; this.panel.hidden = true; this.fitCount(); }
    if (!this.cam || this.fitted) { this.cam = this.home(); this.fitted = true; }
    this.dirty = true; this.moved();
  }
  place(c = this.cam) {
    if (this.walk?.on && c === this.cam) return this.walk.place();
    this.walk?.lens(FOV, 5); this.C.rotation.order = "XYZ";
    this.C.position.set(c.x, Math.sin(TILT) * c.d, c.z + Math.cos(TILT) * c.d); this.C.lookAt(c.x, 0, c.z); this.C.updateMatrixWorld();
    this.ppm = this.hh / (2 * Math.tan(FOV / 2 * Math.PI / 180) * c.d);
  }
  frame([x0, z0, x1, z1], pad, max = Infinity) {
    const W = this.w - pad.side * 2, H = this.hh - pad.top - pad.bottom, pts = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], c = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, d: 200 };
    for (let i = 0; i < 12; i++) {
      this.place(c);
      const q = pts.map(([x, z]) => this.at(x, 0, z)), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys);
      c.x += ((l + r) / 2 - this.w / 2) / this.ppm; c.z += ((t + b) / 2 - (pad.top + H / 2)) / this.ppm / Math.sin(TILT);
      c.d = clamp(c.d * Math.max((r - l) / W, (b - t) / H), 45, max);
    }
    if (this.cam) this.place();
    return c;
  }
  home() { const { core: [x0, z0, x1, z1], home: h } = this.P; return this.frame([x0 - 3, z0 - 5, Math.max(x1, h ? h.x + 19 : x1) + 3, Math.max(z1, h ? h.z + 6 : z1) + 3], TALL); }
  near(b) { this.fitted = false; this.fly(this.frame(b, { top: 110, side: 60, bottom: 60 })); }
  limit(c) { const [x0, z0, x1, z1] = this.P.box, far = (this.homeD ||= this.home().d) * 1.35, [a, b, u, v] = this.P.track?.lap.box || this.P.box; return { x: clamp(c.x, Math.min(a, x0), Math.max(u, x1)), z: clamp(c.z, Math.min(b, z0), Math.max(v, z1)), d: clamp(c.d, 40, far) }; }
  fly(to, ms = 700) {
    if (!this.cam) return;
    to = this.limit(to);
    if (calm.matches) { this.cam = to; return this.moved(); }
    this.moving = { from: { ...this.cam }, to, t0: performance.now(), ms }; this.wake();
  }
  moved() { this.dirty = true; this.restart(); this.wake(); }
  restart() {
    this.sum = 0; this.mix = 0; this.n = this.light && !this.light.dead ? 0 : this.slow ? SLOW_LIGHTS : LIGHTS;
    if (this.n && this.R) for (const t of [this.one, this.acc]) t.setSize(this.still.width, this.still.height);
  }
  ground0(px, py, c = this.cam) {
    this.place(c);
    const v = new THREE.Vector3(px / this.w * 2 - 1, 1 - py / this.hh * 2, 0.5).unproject(this.C).sub(this.C.position), t = -this.C.position.y / v.y;
    return [this.C.position.x + v.x * t, this.C.position.z + v.z * t];
  }
  at(x, y, z) {
    if (this.walk?.on) { const q = this.walk.see(x, y, z); return q ? [q.x, q.y] : [-1e5, -1e5]; }
    const v = new THREE.Vector3(x, y, z).project(this.C); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.hh];
  }
  out(q) { if (this.walk?.on) return !this.walk.shows(q); const [x, y] = this.at(q.x, 1, q.z); return x < -60 || y < -60 || x > this.w + 60 || y > this.hh + 90; }
  wake() { if (this.active && !this.frameId && this.P && !this.site?.on) this.frameId = requestAnimationFrame((t) => { this.frameId = 0; this.tick(t); }); }
  shine(dir, color, power, sky, moving) {
    const L = this.L, c = this.walk?.on ? this.walk : this.cam, r0 = this.w / this.ppm * 0.62 + 12, r = Math.min(moving ? 1.2 ** Math.ceil(Math.log(r0) / Math.log(1.2)) : r0, 260), step = moving ? r * 0.05 : 0.001, x = Math.round(c.x / step) * step, z = Math.round(c.z / step) * step, sg = moving && [r, x, z, this.scene.children.length].join();
    L.color.set(color); L.intensity = power; this.sky.intensity = sky;
    if (this.light?.ready) { L.position.copy(L.target.position).addScaledVector(dir, 200); return; }
    if (sg && sg === this.shade && !this.changed) return;
    this.shade = sg; this.changed = false;
    L.target.position.set(x, 0, z); L.target.updateMatrixWorld(); L.position.copy(L.target.position).addScaledVector(dir, 200);
    if (L.shadow.camera.right !== r) { Object.assign(L.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 460 }); L.shadow.camera.updateProjectionMatrix(); }
    this.R.shadowMap.needsUpdate = true;
  }
  peek({ at, to }) {
    const { R, walk: w } = this, was = { x: w.x, z: w.z, yaw: w.yaw, pitch: w.pitch, up: w.up, tread: w.tread }, k = w.ride.k, c = w.drive.k, pull = w.drive.pull; w.ride.k = w.drive.k = w.drive.pull = 0;
    Object.assign(w, at, { up: 0, tread: level(this.P, at.x, at.z) }); this.place(); this.shade = null; this.shine(new THREE.Vector3(-0.62, 1, -0.42).normalize(), this.sun, 3, 1.45, true); this.shoot(this.fast);
    this.finish.u.m.value = 0; R.setRenderTarget(this.glow); R.render(this.halfway, this.flatCam); R.setRenderTarget(this.still); R.render(this.finish, this.flatCam);
    R.setRenderTarget(null); R.clear(); R.render(this.paste, this.flatCam); this.crowd.place((p) => !this.out(p), true); R.render(this.actors, this.C); w.hud.ring.keep(to);
    Object.assign(w, was); w.ride.k = k; w.drive.k = c; w.drive.pull = pull; this.shade = null; this.dirty = true;
  }
  shoot(to) { this.R.setRenderTarget(to); this.R.clear(); this.R.render(this.scene, this.C); }
  tick(now) {
    if (!this.active) return;
    if (this.size()) this.quiet = 0;
    const m = this.moving, R = this.R;
    if (now < this.quiet && !m && !this.walk?.dive && this.drawnAt) { clearTimeout(this.resume); this.resume = setTimeout(() => this.wake(), this.quiet - now + 10); return; }
    if (m?.wheel) {
      const left = Math.log(m.to.d / this.cam.d), k = 1 - Math.exp(-clamp(now - m.last, 4, 50) / 60), d = Math.abs(left) < 0.004 ? m.to.d : this.cam.d * Math.exp(left * k);
      m.last = now; this.cam = this.limit({ x: m.g[0] - m.u[0] * d, z: m.g[1] - m.u[1] * d, d });
      if (d === m.to.d) this.moving = null;
      this.dirty = true; this.restart();
    } else if (m) {
      const t = clamp((now - m.t0) / m.ms, 0, 1), e = ease(t);
      this.cam = { x: m.from.x + (m.to.x - m.from.x) * e, z: m.from.z + (m.to.z - m.from.z) * e, d: m.from.d * (m.to.d / m.from.d) ** e };
      if (t >= 1) this.moving = null;
      this.dirty = true; this.restart();
    }
    if (this.walk?.on) this.walk.move(now);
    if (this.P && this.mine) this.race.step(now);
    const ring = this.walk?.on && !this.walk.dive && this.walk.hud.ring, there = ring && ring.plan(now); if (there) this.peek(there);
    this.place();
    const wand = this.walk?.on && !this.walk.dive && this.wand || null; wand?.step(now);
    this.fair = this.fest?.step(now, calm.matches) || "";
    this.cheers = this.fans?.step(now, calm.matches);
    this.folding = this.dorm?.step(now, calm.matches);
    this.follow?.step(now);
    const moved = this.dirty;
    this.pace(now, moved); if (m) this.zoomed = true;
    const began = performance.now();
    if (moved) {
      this.shine(new THREE.Vector3(-0.62, 1, -0.42).normalize(), this.sun, 3, 1.45, true);
      this.shoot(this.fast);
      this.dirty = false; this.settle = now;
      this.putLabels();
    } else if (this.sum < this.n && now - this.settle > 120) {
      const n = this.n, sun = Math.round(n / 3), i = this.sum++, a = vdc(i + 1, 2), b = vdc(i + 1, 3), v = new THREE.Vector3();
      if (i < sun) { v.set(-0.62 + (a - 0.5) * 0.16, 1, -0.42 + (b - 0.5) * 0.16).normalize(); this.shine(v, this.sun, 3 * n / sun, 0); }
      else { const f = a * Math.PI * 2, c = Math.sqrt(1 - b * 0.93), s = Math.sqrt(1 - c * c); v.set(Math.cos(f) * s, c, Math.sin(f) * s); this.shine(v, this.sky.color, 2.4 / Math.max(c, 0.25) * c * n / (n - sun), 0); }
      this.shoot(this.one);
      R.setRenderTarget(this.acc);
      if (!i) { R.setClearColor(0, 1); R.clear(); }
      this.addUp.u.k.value = 1 / n; R.render(this.addUp, this.flatCam);
      if (this.sum === n) this.fadeAt = now;
    } else if (now - this.settle > 120 && this.light?.step(now, this.cam)) {
      this.dirty = true;
      if (this.light.ready) { this.L.shadow.map?.dispose(); this.L.shadow.map = this.shade = null; }
    }
    if (moved && this.walk?.on && this.light?.step(now, this.walk)) this.dirty = true;
    if (this.n && this.sum === this.n && this.mix < 1) this.mix = calm.matches ? 1 : clamp((now - this.fadeAt) / 260, 0, 1);
    const stirred = this.stir(now), lash = wand?.busy(now) || "", running = [this.run(now), this.leave(now), stirred === "move", this.fair === "move", lash === "move", !calm.matches && !!(this.marcel?.hop && this.marcel.shown || this.marcel?.duel?.on || this.marcel?.duel?.bits.length)].includes(true), stir = [stirred, this.fair, this.cheers, lash, this.sec ? this.serve(now) : "", this.sway(now), this.graze(now), this.beacon.step(now)], busy = running || ["awake", "asleep"].find((x) => stir.includes(x));
    if (moved || this.mix !== this.shown || !this.drawnAt || ring?.live || now - this.drawnAt > (running ? (this.slow ? 30 : 12) : busy === "awake" ? (this.slow ? 48 : 30) : 120) || this.redraw) {
      if (moved || this.mix !== this.shown) {
        this.finish.u.m.value = this.shown = this.mix;
        R.setRenderTarget(this.glow); R.render(this.halfway, this.flatCam); R.setRenderTarget(this.still); R.render(this.finish, this.flatCam);
      }
      R.setRenderTarget(null); R.clear(); R.render(this.paste, this.flatCam);
      const n = this.crowd.place((p) => !this.out(p), this.ppm > 15); this.seatPick.paint();
      if (n || running || lash || this.beacon.on || this.halo || this.seatPick.group || this.walk?.line || this.walk?.fly.on || this.movers?.children.length || this.race?.busy) R.render(this.actors, this.C);
      this.follow?.grab(this.canvas); wand?.draw();
      const more = ring?.live && ring.draw(now);
      if (this.walk?.on && !this.walk.dive) this.walk.hud.frame(now);
      this.drawnAt = now; this.redraw = !!more;
    }
    if (this.sec) this.report.paint(now);
    this.follow?.paint(now);
    if (this.site?.ask) this.site.paint();
    if (moved) this.js = Math.max(this.js || 0, performance.now() - began);
    if (this.moving || this.dirty || this.sum < this.n || (this.n && this.mix < 1) || busy || this.redraw || this.light?.busy || this.walk?.busy || this.walk?.on && this.race?.busy) this.wake();
  }
  paintLabels() {
    const now = this.state?.now || 0;
    for (const [k, o] of this.rooms) {
      const x = o.live[0], st = x && kind(x), al = this.beacon.flag(o), sig = JSON.stringify([al, o.star, k === this.sel, o.all.findIndex((s) => who(s) === this.by), o.left, o.crew.size, o.all.slice(0, PEOPLE).map((s) => [kind(s), s.name, s.id, s.agents?.length]), x && (st === "blocked" || st === "stuck") ? mins(x.t, now) : ""]);
      o.star = !!this.stars?.has(k);
      o.rank = al || st === "blocked" ? 0 : st === "stuck" ? 1 : x ? 2 : o.star ? 3 : 4;
      if (sig === o.labelSig) continue;
      o.labelSig = sig;
      const hot = st === "blocked" || st === "stuck";
      o.dot = null; o.el.style.setProperty("--dot", STATE_COLOR[st] || "");
      o.el.className = `map-room${al ? ` alarm ${al.tone}` : ""}${hot ? ` ${st}` : x ? " on" : o.star ? " fav" : ""}`;
      o.signed = null; o.plain = !al && !hot && !o.star && !(o.left > 0) && !o.all.some((s) => s.agents?.length); o.el.classList.toggle("plain", o.plain);
      o.agents = o.all.reduce((n, s) => n + (s.agents?.length || 0), 0);
      o.el.replaceChildren(...[o.star && svg(11, 24, { fill: hot ? "#1A1204" : "#FFD166" }, ["path", { d: STAR }]), h("span", {}, called(o.r)), o.short && h("span", { class: "short" }, `…${o.short}`), o.agents > 0 && team(o.agents), o.left > 0 && h("i", { class: "left" }, `and ${o.left} more`), al && h("em", {}, al.text), hot && h("b", {}, `${st === "blocked" ? "waiting" : "stuck"} ${mins(x.t, now)}`)].filter(Boolean));
      o.el.setAttribute("aria-label", `${called(o.r)}, ${o.host}${o.r.mount ? `, from ${o.r.mount}, mounted` : ""}${x ? `, ${o.live.length} sessions, ${WORD[st]}` : ", nobody is working"}${o.agents ? `, ${o.agents} sub-agents at work` : ""}`);
      for (const t of o.tags) t.remove();
      o.tags = o.all.slice(0, o.crew.size).map((s) => h(link(s) ? "a" : "span", { class: `map-who ${kind(s)}${who(s) === this.by ? " by" : ""}`, href: link(s), title: s.text || WORD[kind(s)] }, s.name, s.agents?.length > 0 && team(s.agents.length)));
      this.labels.append(...o.tags);
      o.size = null;
    }
    for (const s of this.signs) if (s.host) {
      const mine = (this.state?.sessions || []).filter((x) => x.host === s.host), n = KIND_ORDER.map((k) => [k, mine.filter((x) => kind(x) === k).length]).filter(([, c]) => c), err = (this.state?.hosts || []).find((x) => x.name === s.host)?.error;
      const sig = JSON.stringify([n, err]);
      if (sig === s.sig) continue;
      s.sig = sig;
      s.el.replaceChildren(...[h("span", {}, s.host), ...n.map(([k, c]) => h("i", { class: k }, mark[k](), h("span", { class: "hide" }, WORD[k]), c)), err && h("i", { class: "off" }, "offline")].filter(Boolean));
    }
    this.placeLabels = true; this.dirty ||= !this.R; if (this.cam && this.w) { this.place(); this.putLabels(); }
  }
  putLabels() {
    if (this.walk?.on) { this.hire.place(); return this.float(); }
    this.aimAt();
    const near = this.ppm >= NEAR_PPM, people = this.ppm >= PEOPLE_PPM, taken = [];
    for (const o of this.rooms.values()) if (o.agents) {
      const e = o.el.querySelector(".team");
      if (e && e.classList.contains("near") !== people) { e.classList.toggle("near", people); o.size = null; }
    }
    const going = !!this.moving, whole = (v) => (going ? v.toFixed(1) : Math.round(v));
    const put = (el, x, y, k = 1) => { el.style.transform = `translate(${whole(x)}px, ${whole(y)}px)${k === 1 ? "" : ` scale(${k.toFixed(3)})`}`; };
    const free = (r) => !taken.some((q) => r[0] < q[2] && q[0] < r[2] && r[1] < q[3] && q[1] < r[3]);
    const font = (o, f, same) => { const px = Math.round(f); if (going && o.f && same) return (o.k = f / o.f); if (o.f !== px || !same) { o.el.style.fontSize = `${o.f = px}px`; o.size = null; } if (!o.size && o.cut) { o.el.style.maxWidth = o.cut = ""; o.el.classList.remove("cut"); } return (o.k = 1); };
    const measure = (o) => { const [w, hh] = (o.size ||= [o.el.offsetWidth, o.el.offsetHeight]), k = o.k || 1; return [w * k, hh * k]; };
    if (this.sec) {
      const { x: X, z: Z, d } = this.P.office, [x, y] = this.at(X, 3.6, Z - d / 2), w = this.secEl.offsetWidth, hh = this.secEl.offsetHeight;
      put(this.secEl, x - w / 2, y - hh - 8); taken.push([x - w / 2, y - hh - 8, x + w / 2, y - 8]);
    }
    for (const s of this.signs) if (s.hall) font(s, clamp(this.ppm * 1.5, 13, 20), true); else if (!going && !s.base) s.size = null;
    for (const s of this.signs) {
      if (s.base) {
        const [w, hh] = measure(s), [l, y] = this.at(s.x, 0, s.z), mid = this.at((s.base.box[0] + s.base.box[2]) / 2, 0, s.z)[0], x = Math.min(l, mid - w / 2), out = 2 * (mid - this.at(s.base.box[0], 0, s.z)[0]) < w + 12 || x < -w || y < 60 || x > this.w || y > this.hh;
        s.el.classList.toggle("gone", out);
        if (!out) { put(s.el, x, y - hh / 2); taken.push([x, y - hh / 2, x + w, y + hh / 2]); }
        continue;
      }
      const [w, hh] = measure(s), top = s.one?.sign, [x, y] = top ? this.lift(top) : this.at(s.x, s.y, s.z);
      let r = [x, y - hh - 2, x + w, y - 2];
      if (s.hall) {
        const [x0, , x1, z1] = s.hall.box, right = this.at(x1, 0, z1)[0], end = this.at(x0, 0, z1)[1], y0 = y - hh * (s.hall.bare ? 1 : 0.55);
        const l = x < 16 ? clamp(right - w - 16, x, 16) : x, t = y0 < 66 ? clamp(end - hh - 8, y0, 66) : y0;
        r = [l, t, l + w, t + hh];
        const out = right < 40 || end < 90 || x > this.w || y > this.hh; s.el.classList.toggle("gone", out); if (s.one) s.one.beside = null;
        if (out) continue;
      }
      put(s.el, r[0], r[1], s.k); taken.push(r); if (s.one) s.one.beside = top && r[0] === x && Math.abs(r[3] - y) < 1 ? r : null;
    }
    const dots = !near && (this.ppm < DOT_PPM || this.cam.d > (this.homeD ||= this.home().d) * 0.85), f = clamp(9.5 + this.ppm * 0.34, 12, 18);
    const list = [], shown = [];
    for (const o of [...this.rooms.values()].sort((a, b) => a.rank - b.rank)) {
      const mine = key(o.host, o.dir) === this.sel, dot = dots && o.rank > 1 && !mine, show = near || mine || (dot ? o.rank === 2 : o.rank < 4), [x, y] = this.at(...o.top.mid);
      if (!show || x < -150 || y < -20 || x > this.w + 150 || y > this.hh + 60) { o.el.classList.add("gone"); continue; }
      const same = o.dot === dot; if (!same) o.el.classList.toggle("dot", o.dot = dot);
      const signed = !!o.sign && near; if (o.signed !== signed) { o.el.classList.toggle("signed", o.signed = signed); o.size = null; }
      font(o, f, same); if (dot) o.k = 1;
      shown.push({ o, dot, x, y });
    }
    for (const { o, dot, x, y } of shown) {
      const [w, hh] = measure(o), up = this.beacon.over(o, true), [lx, ly] = up ? this.at(...up) : o.sign ? this.lift(o.sign) : o.top.left ? this.at(...o.top.left) : [x, y], t = Math.min(y, ly) - hh + (near ? -3 : 4), left = (w) => (up ? lx : o.top.left ? Math.min(lx, x - w / 2) : x - w / 2);
      list.push({ o, dot, x, y, w, hh, t, left, l: left(w) });
    }
    for (const q of list) {
      const { o, dot, x, y, hh, t } = q, k = o.k, wide = Math.max(84, Math.round((o.r.w + 1.6) * this.ppm));
      const cut = near && o.rank > 1 && q.w > wide && list.some((p) => p !== q && p.l < q.l + q.w && q.l < p.l + p.w && p.t < t + hh && t < p.t + p.hh) ? `${Math.round(wide / k)}px` : "";
      if (o.cut !== cut) { o.el.style.maxWidth = o.cut = cut; o.el.classList.toggle("cut", !!cut); }
      const w = cut ? wide : q.w, l = q.left(w);
      if (o.signed && o.plain) { o.el.classList.remove("gone"); put(o.el, l, t, k); continue; }
      const go = o.r.w * this.ppm * 0.3, b = o.sign && o.beside, spot = (dot ? [0, go, -go].map((v) => [x + v - w / 2, y - hh / 2]) : [...(b ? [[b[2] + 6, b[3] - hh]] : []), [l, t], [x - w / 2, t], [2 * x - l - w, t], [l, t + hh], [l, t + hh * 1.7], [l, t - hh], [x, t], [x - w, t]]).map(([a, b]) => [a, b, a + w, b + hh]).find(free) || (dot ? [x - w / 2, y + hh, x + w / 2, y + 2 * hh] : o.rank < 2 ? [l, t, l + w, t + hh] : null);
      o.el.classList.toggle("gone", !spot);
      if (spot) { put(o.el, spot[0], spot[1], k); taken.push(spot); }
    }
    this.names(put, (o) => people || o.r.annex && this.ppm >= BIG_PPM);
    this.taken = taken; this.placeEnds(); this.float(); this.hire.place();
  }
  lift(sign) { const [x, y] = this.at(...sign[0]); return [x, y - 5]; }
  names(put, show) {
    for (const o of this.rooms.values()) if (!show(o)) for (const t of o.tags) t.classList.add("gone");
    const used = [], all = [...this.rooms.values()].filter(show).flatMap((o) => [...o.crew.values()].map((p, i) => ({ p, big: !!o.r.annex, t: o.tags[i], n: rank(p.state) }))).filter((x) => x.t).sort((a, b) => a.n - b.n);
    for (const { p, t, n, big } of all) {
      const [x, y] = this.at(p.home.x, p.top, p.home.z), off = big && this.ppm < 30 && n > (this.ppm < 24 ? 1 : 5) || x < -90 || y < 40 || x > this.w + 90 || y > this.hh + 20, w = off ? 0 : (t.wide ||= t.offsetWidth), hh = 21;
      const spots = off ? [] : [0, -hh - 2, -2 * hh - 4].map((d) => [x - w / 2, y - hh + d, x + w / 2, y + d]), r = spots.find((r) => !used.some((q) => r[0] < q[2] && q[0] < r[2] && r[1] < q[3] && q[1] < r[3])) || (n < (big ? 2 : 5) ? spots[0] : null);
      t.classList.toggle("gone", !r);
      if (r) { put(t, r[0], r[1]); used.push(r); }
    }
  }
  lineEnds() {
    const want = new Map();
    for (const q of this.pairs.values()) if (q.on) {
      const { a, b, from, to } = q.on.m, mine = q.on.flip !== q.on.call ? [[b, to], [a, from]] : [[a, from], [b, to]];
      mine.forEach(([r, name], i) => { const id = `${key(...r)}\n${name}`, old = want.get(id); want.set(id, { name, host: r[0], q, i, color: old ? "#FFFFFF" : q.color }); });
    }
    const sig = JSON.stringify([...want].map(([k, e]) => [k, e.color]));
    if (sig !== this.endSig) {
      this.endSig = sig;
      for (const e of this.ends) { e.dot.remove(); e.el.remove(); }
      this.ends = [...want.values()].map((e) => {
        const dot = h("i", { class: "map-dot" }), el = h("span", { class: "map-end" }, h("i", {}), h("span", {}, e.name), h("em", {}, `in ${e.host}`));
        dot.style.background = el.firstChild.style.background = el.style.borderColor = e.color;
        this.labels.append(dot, el);
        return { ...e, dot, el };
      });
    }
    this.placeEnds();
  }
  placeEnds() {
    if (this.walk?.on) return;
    const taken = [...(this.taken || [])], W = this.w, H = this.hh, seen = ([x, y]) => x > 4 && x < W - 4 && y > 62 && y < H - 6;
    const box = (el) => { if (!el.hidden) taken.push([el.offsetLeft, el.offsetTop, el.offsetLeft + el.offsetWidth, el.offsetTop + el.offsetHeight]); };
    if (this.ends.length) { box(this.el.querySelector(".map-zoom")); if (!this.count.classList.contains("gone")) box(this.count); if (!this.panel.hidden) { const l = (W - this.panel.offsetWidth) / 2; taken.push([l, this.panel.offsetTop, l + this.panel.offsetWidth, H]); } }
    for (const e of this.ends) {
      const p = e.i ? [...e.q.path.p].reverse() : e.q.path.p, at = p.findIndex((v) => seen(this.at(v[0], 0.1, v[1])));
      e.dot.classList.toggle("gone", at !== 0); e.el.classList.toggle("gone", at < 0); e.el.classList.toggle("far", at > 0);
      if (at < 0) continue;
      const [x, y] = this.at(p[at][0], 0.1, p[at][1]), w = e.el.offsetWidth, hh = e.el.offsetHeight;
      const spots = [[16, -hh / 2], [-w - 16, -hh / 2], [-w / 2, -hh - 14], [-w / 2, 14], [16, -hh - 10], [-w - 16, -hh - 10], [16, 14], [-w - 16, 14], [-w / 2, 40], [-w / 2, -hh - 40]].map(([dx, dy]) => { const l = clamp(x + dx, 6, W - w - 6), t = clamp(y + dy, 64, H - hh - 6); return [l, t, l + w, t + hh]; });
      const hit = (r) => taken.reduce((n, q) => n + Math.max(0, Math.min(r[2], q[2]) - Math.max(r[0], q[0])) * Math.max(0, Math.min(r[3], q[3]) - Math.max(r[1], q[1])), 0);
      const r = spots.find((v) => !hit(v)) || spots.reduce((a, b) => (hit(b) < hit(a) ? b : a));
      taken.push(r);
      e.dot.style.transform = `translate(${Math.round(x - 6)}px, ${Math.round(y - 6)}px)`;
      e.el.style.transform = `translate(${Math.round(r[0])}px, ${Math.round(r[1])}px)`;
    }
  }
  point(k) {
    if (k === this.hover) return;
    this.hover = k;
    const o = this.rooms.get(k), sel = this.rooms.get(this.sel);
    if (this.halo) { this.actors.remove(this.halo); this.halo = null; }
    if (o || sel) {
      this.halo = new THREE.Group();
      const around = (q, c, y) => { const [a, b] = q.r.shape === "open" ? [0.15, 0.45] : RIM, k = q.hot ? b - a + 0.06 : 0; return ring(q.r, q.gaps, c, a + k, b + k, y); };
      if (sel) this.halo.add(around(sel, "#FF7FB0", 0.09));
      if (o && k !== this.sel) this.halo.add(around(o, "#FFFFFF", 0.09));
      this.actors.add(this.halo);
    }
    this.canvas.style.cursor = o ? "pointer" : "";
    this.redraw = true; this.wake();
  }
  tipAt(x, y, ...kids) {
    if (globalThis.demoOn) kids = [];
    this.tip.hidden = !kids.length; this.tipFor = null;
    if (!kids.length) return;
    this.tip.replaceChildren(...kids);
    const w = this.tip.offsetWidth, hh = this.tip.offsetHeight;
    this.tip.style.transform = `translate(${Math.round(clamp(x - w / 2, 8, this.w - w - 8))}px, ${Math.round(y + 22 + hh > this.hh ? y - hh - 14 : y + 22)}px)`;
  }
  roomAt(px, py) {
    const p = this.ground0(px, py);
    this.place();
    for (const [k, o] of this.rooms) if (o.sign && inside([px, py], o.sign.map((q) => this.at(...q)))) return k;
    return [...this.rooms].find(([, o]) => inside(p, o.shape))?.[0] || null;
  }
  reach(p, px, py) { const q = p.group.position, [a, b] = this.at(q.x, p.kid ? 0.9 : 1.6, q.z); return Math.hypot(a - px, b - py); }
  touch(p, px, py, least) { return this.reach(p, px, py) < Math.max(least, this.ppm * (p.on ? 1.7 : p.kid ? 0.75 : 1.1)); }
  personAt(px, py, o) { return this.ppm > 10 && (o ? [...o.crew.values(), ...o.kids.values()] : [...this.fest?.guests.keys() || []]).filter((p) => !p.on && this.touch(p, px, py, 0)).sort((a, b) => this.reach(a, px, py) - this.reach(b, px, py))[0]; }
  look(px, py) {
    if (globalThis.demoOn) { this.point(null); this.canvas.style.cursor = ""; return; }
    const r = [...this.runs.values()].filter((x) => x.on).find((x) => this.touch(x.who, px, py, 16));
    if (r) {
      this.point(null);
      return this.tipAt(px, py, h("b", {}, `${r.m.from} wrote to ${r.m.to}`), h("span", {}, `${ago(r.m.t, this.map.now)}${ago(r.m.t, this.map.now) === "just now" ? "" : " ago"}: ${r.m.text}`));
    }
    const wait = this.map?.office?.waiting;
    if (this.officeAt(px, py)) { this.point(null); this.canvas.style.cursor = "pointer"; return this.tipAt(px, py, h("b", {}, "Assistant's office"), h("span", {}, `${wait ? `${wait} things need your decision\n` : ""}Click for the overview`)); }
    this.canvas.style.cursor = "";
    const k = this.roomAt(px, py), o = this.rooms.get(k), p = this.personAt(px, py, o);
    this.point(k);
    if (!o && !p) return this.tipAt();
    const more = link(p?.s || {}) && h("span", { class: "hint" }, p.kid ? "Double-click to open the session that sent it" : "Double-click to talk");
    if (p?.kid) return this.tipAt(px, py, h("b", {}, p.kid.d || "Sub-agent"), h("span", {}, `${p.s.name} sent it out, running for ${mins(p.kid.t, this.state.now)}`), more);
    if (p) return this.tipAt(px, py, ...this.card(p.s), more);
    const n = o.live.length;
    this.tipAt(px, py, h("b", {}, called(o.r)), h("span", {}, (o.r.mount ? `from ${o.r.mount}, mounted\n` : "") + (n ? o.live.slice(0, 3).map((s) => `${s.name}, ${WORD[kind(s)]}`).join("\n") + (n > 3 ? `\nand ${n - 3} more` : "") : "nobody is working")));
  }
  card(s) {
    const st = kind(s), t = ago(s.t, this.state.now);
    return [h("b", {}, s.name), h("span", {}, `${WORD[st]}${st === "done" || st === "fresh" ? `, ${t}${t === "just now" ? "" : " ago"}` : ""}${s.agents?.length ? `, ${helpers(s)}` : ""}${s.text ? `\n${s.text.slice(0, 120)}` : ""}`)];
  }
  tipOn(k, s) {
    const p = [...this.rooms.get(k).crew.values()].find((p) => who(p.s) === who(s));
    if (!p) return this.tipAt();
    this.place(this.moving?.to || this.cam);
    const [x, y] = this.at(p.home.x, this.climb(p.home.x, p.home.z), p.home.z);
    this.place();
    this.tipAt(x, y, ...this.card(s)); this.tipFor = who(s);
  }
  events() {
    const c = this.canvas;
    let drag = null;
    const over = (e) => !this.walk.on && !e.target.closest(".map-top, .map-zoom, .map-panel, .map-enter, .hire"), xy = (e) => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    this.el.addEventListener("pointerdown", (e) => {
      if (e.button || !this.cam || !over(e)) return;
      const [x, y] = xy(e);
      if (this.moving) this.dirty = true;
      this.moving = null; drag = { x, y, g: this.ground0(x, y), far: false, bare: e.target === c }; this.hits.hidden = true;
      if (this.el.contains(document.activeElement)) document.activeElement.blur();
      if (!this.aiming) this.sink(x, y, e.target.closest(".map-room, .map-who"));
    });
    this.el.addEventListener("pointermove", (e) => {
      if (!this.cam) return;
      const [x, y] = xy(e);
      if (this.walk.on) return;
      if (this.aiming) { this.aimed = over(e) ? [x, y] : null; this.aimAt(); if (!drag) return; }
      if (!drag) {
        if (this.seatPick.hover(over(e) && e.target === c ? [x, y] : null)) { this.point(null); this.tipAt(); c.style.cursor = "pointer"; return; }
        if (!over(e)) { this.point(null); return this.tipAt(); }
        const el = e.target.closest(".map-room");
        if (el) { this.tipAt(); return this.point([...this.rooms].find(([, o]) => o.el === el)?.[0] || null); }
        return e.target === c ? this.look(x, y) : (this.point(null), this.tipAt());
      }
      if (!drag.far && Math.hypot(x - drag.x, y - drag.y) < 5) return;
      this.unsink(); if (!drag.far) c.setPointerCapture(e.pointerId);
      drag.far = true; this.point(null); this.tipAt(); c.style.cursor = "grabbing";
      const g = this.ground0(x, y);
      this.cam = this.limit({ x: this.cam.x + drag.g[0] - g[0], z: this.cam.z + drag.g[1] - g[1], d: this.cam.d }); this.fitted = false; this.moved();
    });
    let last = null, second = null, soon = 0, eat = false;
    const up = (e) => {
      this.unsink(); const d = drag, tag = e.target.closest?.(".map-who"); drag = null; if (!this.walk.on) c.style.cursor = "";
      if (this.aiming && d && !d.far && e.type === "pointerup") { const g = this.ground0(...xy(e)); this.place(); this.aim(false); this.walk.enter(...g); return; }
      if (!d || d.far || e.type !== "pointerup" || !d.bare && (!tag || e.ctrlKey || e.metaKey || e.shiftKey)) return;
      if (globalThis.demoOn) return;
      const [x, y] = xy(e);
      if (!tag && this.seatPick.tap(x, y)) return this.hire.focus();
      if (!tag && this.officeAt(x, y)) { location.hash = "#/sec"; return; }
      const [k, o] = (tag ? [...this.rooms].find(([, r]) => r.tags.includes(tag)) : [this.roomAt(x, y), this.rooms.get(this.roomAt(x, y))]) || [];
      const s = tag ? o?.all[o.tags.indexOf(tag)] : ([...this.runs.values()].find((r) => r.on && this.touch(r.who, x, y, 16))?.who || this.personAt(x, y, o))?.s;
      const go = () => { if (k && this.hire.up && k === this.hire.where()) this.hire.focus(); else if (k) this.select(k); else if (this.sel) this.select(null, false); };
      if (!s) return go();
      last = { s, x, y, t: e.timeStamp }; soon = setTimeout(go, 240);
    };
    this.el.addEventListener("pointerdown", (e) => {
      if (this.walk.on || this.aiming) return;
      const [x, y] = xy(e);
      clearTimeout(soon); eat = false;
      second = !e.button && last && e.timeStamp - last.t < 500 && Math.hypot(x - last.x, y - last.y) < 8 ? last.s : null; last = null;
      if (second) e.stopPropagation();
    }, true);
    this.el.addEventListener("pointerup", (e) => { if (second) { e.stopPropagation(); this.meet(second); second = null; eat = true; } }, true);
    this.el.addEventListener("click", (e) => {
      if (this.walk.on || this.aiming) { eat = false; if (this.aiming && over(e)) { e.preventDefault(); e.stopPropagation(); } return; }
      const tag = e.target.closest(".map-who"), job = this.by && e.target.closest("a.map-job"), newTab = e.ctrlKey || e.metaKey || e.shiftKey;
      if (eat) { eat = false; e.preventDefault(); e.stopPropagation(); return; }
      if (newTab || !tag && !job) return;
      const to = (tag || job).getAttribute("href");
      e.preventDefault();
      if (job || !e.detail) this.meet(null, to);
    }, true);
    this.el.addEventListener("pointerup", up); this.el.addEventListener("pointercancel", up);
    this.el.addEventListener("pointerleave", () => { this.unsink(); if (!drag) { this.point(null); this.tipAt(); } this.aimed = null; this.aimAt(); });
    this.el.addEventListener("wheel", (e) => this.wheel(e), { passive: false });
    this.letGo = () => { drag = null; eat = true; };
    addEventListener("blur", () => this.unsink());
    this.el.addEventListener("contextmenu", (e) => { if (this.sinking || this.walk.dive) e.preventDefault(); });
    this.canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.fail("The graphics card took the picture back. Reload the page"); });
    new ResizeObserver(() => { if (this.active && this.R && this.size()) this.wake(); }).observe(this.el);
  }
  wheel(e) {
    if (!this.cam || e.target.closest(".map-panel, .map-hits, .hire")) return;
    if (this.walk?.on) { if (e.target === this.canvas) { e.preventDefault(); this.walk.wheel(e); } return; }
    e.preventDefault(); this.unsink();
    const b = this.canvas.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top, bits = !e.deltaMode && (Math.abs(e.deltaX) + Math.abs(e.deltaY) < 20 || !!(e.deltaX && e.deltaY) || [e.wheelDeltaX, e.wheelDeltaY].some((v) => v % 120));
    const pad = this.pad = { t: e.timeStamp, on: bits || !!this.pad?.on && e.timeStamp - this.pad.t < 250 }, unit = e.deltaMode ? 30 : 1;
    this.fitted = false; this.tipAt();
    if (!e.ctrlKey && (pad.on || !e.deltaY)) {
      const g0 = this.ground0(px, py), g1 = this.ground0(px + e.deltaX * unit, py + e.deltaY * unit);
      this.moving = null; this.cam = this.limit({ x: this.cam.x + g1[0] - g0[0], z: this.cam.z + g1[1] - g0[1], d: this.cam.d }); return this.moved();
    }
    const from = this.moving?.wheel ? this.moving.to.d : this.cam.d, by = e.ctrlKey && pad.on ? clamp(e.deltaY, -60, 60) * 0.01 : clamp(e.deltaY * unit, -240, 240) * 0.0016;
    const { d } = this.limit({ ...this.cam, d: from * Math.exp(by) }), g = this.ground0(px, py), u = [(g[0] - this.cam.x) / this.cam.d, (g[1] - this.cam.z) / this.cam.d];
    const to = this.limit({ x: g[0] - u[0] * d, z: g[1] - u[1] * d, d });
    if (calm.matches) { this.cam = to; return this.moved(); }
    this.moving = { wheel: true, g, u, to, last: this.moving?.last ?? performance.now() }; this.wake();
  }
  aim(on) {
    this.aiming = on; this.aimed = null; this.go.setAttribute("aria-pressed", String(on)); this.el.classList.toggle("aiming", on);
    this.point(null); this.tipAt(); this.aimAt(); this.ghostText.textContent = "Click to walk in here";
  }
  sink(x, y, tag) {
    this.unsink();
    const o = tag ? [...this.rooms.values()].find((o) => o.el === tag || o.tags.includes(tag)) : this.rooms.get(this.roomAt(x, y));
    this.sinking = setTimeout(() => {
      this.point(null); this.tipAt();
      this.ghostText.textContent = `Keep holding to ${globalThis.demoOn ? "walk in here" : o ? `walk into ${called(o.r)}` : !tag && this.officeAt(x, y) ? "walk into the assistant's office" : "walk in here"}`;
      this.ghost.classList.add("filling"); this.ghost.hidden = false; this.ghost.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      this.sinking = setTimeout(() => { const g = tag && o ? [o.r.x, o.r.z] : this.ground0(x, y); this.unsink(); this.letGo(); this.place(); this.walk.enter(...g); }, FILL);
    }, HOLD);
  }
  unsink() {
    if (!this.sinking) return false;
    clearTimeout(this.sinking); this.sinking = 0;
    const shown = this.ghost.classList.contains("filling"); this.ghost.classList.remove("filling"); this.ghost.hidden = true;
    return shown;
  }
  aimAt() {
    if (!this.ghost) return;
    this.ghost.hidden = !this.aiming || !this.aimed;
    if (!this.ghost.hidden) this.ghost.style.transform = `translate(${Math.round(this.aimed[0])}px, ${Math.round(this.aimed[1])}px)`;
  }
  keydown(e) {
    if (this.unsink() && e.key === "Escape") return true;
    if (!this.walk?.on && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { if (globalThis.demoOn) return true; this.find.focus(); this.find.select(); return true; }
    const turn = e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && { KeyJ: ["ask", -1], KeyK: ["ask", 1], KeyU: ["fresh", -1], KeyI: ["fresh", 1] }[e.code];
    if (turn && this.cam) { this.step(...turn); return true; }
    if (e.ctrlKey || e.metaKey || e.altKey || !this.cam) return false;
    if (this.walk?.on) return this.walk.key(e);
    if (e.key === "Escape" && this.aiming) { this.aim(false); return true; }
    if (e.key === "Escape" && this.hire.up) { this.hire.esc(); return true; }
    if (e.key === "Escape" && this.by) { this.panel.hidden ? closeBeside() : this.fold(); return true; }
    if (e.key === "Escape") { this.find.value = ""; this.search(); this.select(null); return true; }
    if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return false;
    const step = 140 / this.ppm, go = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key], base = this.moving?.to || this.cam;
    if (go || /^[+=-]$/.test(e.key)) this.tipAt();
    if (go) { this.fitted = false; this.fly({ x: base.x + go[0], z: base.z + go[1], d: base.d }, 180); return true; }
    if (/^[+=-]$/.test(e.key)) { this.fitted = false; this.fly({ ...base, d: base.d * (e.key === "-" ? 1.4 : 0.7) }, 220); return true; }
    return false;
  }
  asking() { return globalThis.demoOn ? [] : (this.state?.sessions || []).filter((s) => ["blocked", "stuck"].includes(kind(s))).sort((a, b) => KIND_ORDER.indexOf(kind(a)) - KIND_ORDER.indexOf(kind(b)) || b.t - a.t); }
  step(what, d) {
    if (globalThis.demoOn) return;
    const all = what === "ask" ? this.asking() : (this.state?.sessions || []).filter((s) => kind(s) === "fresh").sort((a, b) => b.t - a.t);
    const list = all.map((s) => [this.roomOf(s), s]).filter(([k]) => k), was = this.turn[what];
    if (!list.length) return toast(what === "ask" ? "Nobody is waiting or stuck" : "Nothing new is finished");
    let i = was ? list.findIndex(([, s]) => who(s) === was.who) : -1;
    i = i >= 0 ? i + d : was ? was.i - (d < 0) : d < 0 ? -1 : 0;
    i = (i + list.length) % list.length;
    const [k, s] = list[i];
    this.turn[what] = { who: who(s), i };
    if (this.walk?.on) return this.walk.visit(s);
    if (k === this.sel) { this.tipAt(); this.approach(this.rooms.get(k)); } else this.select(k, true, 250);
    const row = [...this.panel.querySelectorAll("a.map-job")].find((a) => a.getAttribute("href") === link(s));
    if (row) { row.focus({ preventScroll: true }); row.scrollIntoView({ block: "nearest" }); } else document.activeElement?.blur();
    this.tipOn(k, s);
  }
  meet(s, href = link(s)) {
    if (globalThis.demoOn) return;
    if (!href) return toast("This one was started in a terminal and can't be opened here");
    const to = href.replace(/^#\/s\//, "#/beside/");
    if (location.hash !== to) { location.hash = to; return; }
    this.met = null; this.greet(); view?.input?.focus();
  }
  greet() {
    if (!this.by || this.met === this.by || !this.P) return;
    if (this.walk?.on) { if (!this.walk.dive) { this.met = this.by; this.put = null; this.float(); } return; }
    const [k, o] = [...this.rooms].find(([, o]) => o.all.some((s) => who(s) === this.by)) || [];
    if (!o) return;
    this.met = this.by; this.spotKey = this.sel = k; this.done = null; this.panelSig = ""; this.hover = undefined; this.point(null);
    this.hits.hidden = true; this.tipAt(); this.panel.hidden = true; this.side = 1; this.put = null; this.paintLabels();
    const [x, y] = this.at(...this.stands(o));
    if (this.ppm < 10 || x < 30 || x > this.w - 30 || y < 80 || y > this.hh - 30) this.approach(o);
    this.fitCount();
  }
  stands(o) {
    const p = [...o.crew.values()].find((p) => who(p.s) === this.by);
    return p ? [p.home.x, 1.6, p.home.z] : [o.r.x, 0, o.r.z];
  }
  float() {
    const o = this.by && this.met === this.by && this.rooms.get(this.spotKey), box = desk?.page.parentElement;
    if (this.walk?.on && this.by && box) {
      const W = Math.min(440, this.w - 100), H = clamp(this.hh - 88, 300, 560), q = this.put || { x: this.w - W - 16, y: 72 };
      for (const [k, v] of Object.entries({ x: clamp(q.x, 16, this.w - W - 16), y: clamp(q.y, 14, Math.max(14, this.hh - H - 16)) + this.el.offsetTop, w: W, h: H })) box.style.setProperty(`--f${k}`, `${Math.round(v)}px`);
      this.nib.hidden = true;
      return;
    }
    if (!o || !box) return;
    const [px, py] = this.at(...this.stands(o)), W = Math.min(440, this.w - 100), top = 66, low = this.hh - 16 - (this.panel.hidden ? 0 : this.panel.offsetHeight + 16), H = clamp(low - top, 300, 540);
    const near = this.ppm * 1.3 + 30, L = 16, R = this.w - 72, edge = (s) => { const xs = o.shape.map((p) => this.at(p[0], 0, p[1])[0]); return clamp(s > 0 ? Math.max(...xs) - px + 26 : px - Math.min(...xs) + 26, near, 360); };
    const room = (s) => (s > 0 ? R - W - px : px - W - L), fits = (s) => room(s) >= near;
    if (!fits(this.side) && fits(-this.side)) this.side *= -1;
    const s = this.side, gap = Math.min(edge(s), Math.max(near, room(s))), at = this.put || { x: s > 0 ? px + gap : px - gap - W, y: py - H * 0.35 };
    const x = Math.round(clamp(at.x, L, R - W)), y = Math.round(clamp(at.y, top, Math.max(top, low - H)));
    for (const [k, v] of Object.entries({ x, y: y + this.el.offsetTop, w: W, h: H })) box.style.setProperty(`--f${k}`, `${v}px`);
    const right = x > px, tip = clamp(py, y + 30, y + H - 30);
    this.nib.hidden = !!this.put || !(right ? x - px >= near - 2 : px - x - W >= near - 2) || Math.abs(tip - py) > 60 || px < 0 || px > this.w;
    if (!this.nib.hidden) { this.nib.className = `map-nib${right ? "" : " r"}`; this.nib.style.transform = `translate(${right ? x - 9 : x + W - 9}px, ${Math.round(tip - 9)}px) rotate(45deg)`; }
  }
  hold() {
    const box = desk.page.parentElement; let d = null;
    box.addEventListener("pointerdown", (e) => {
      if (!this.by || e.button || !e.target.closest("#page > .bar") || e.target.closest("a, button")) return;
      const b = box.getBoundingClientRect(), m = this.el.getBoundingClientRect();
      d = { x: e.clientX - b.left + m.left, y: e.clientY - b.top + m.top, x0: e.clientX, y0: e.clientY }; box.setPointerCapture(e.pointerId);
    });
    box.addEventListener("pointermove", (e) => {
      if (!d || !this.put && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 5) return;
      this.put = { x: e.clientX - d.x, y: e.clientY - d.y }; this.float();
    });
    for (const t of ["pointerup", "pointercancel"]) box.addEventListener(t, () => { d = null; });
  }
  fold() {
    const had = this.panel.contains(document.activeElement);
    this.panel.hidden = true; this.fitCount();
    if (had) view?.input?.focus();
  }
  select(k, back = true, wait = 0) {
    if (globalThis.demoOn) k = null;
    const o = this.rooms.get(k), was = this.sel; this.hire.close(false);
    this.sel = o ? k : null; this.hover = undefined; this.point(null);
    this.hits.hidden = true; this.tipAt(); this.paintLabels();
    if (!this.by) history.replaceState(null, "", o ? `#/map/${encodeURIComponent(o.host)}/${encodeURIComponent(o.dir)}` : "#/map");
    if (!o) {
      const inPanel = this.panel.contains(document.activeElement);
      this.panel.hidden = true; this.fitCount();
      if (inPanel) this.rooms.get(was)?.el.focus({ preventScroll: true });
      if (back && this.P) { this.fitted = true; this.fly(this.home()); }
      return;
    }
    this.fitted = false; this.done = null; this.panelSig = "";
    this.paintPanel(); this.panel.hidden = false; this.fitCount();
    this.approach(o);
    clearTimeout(this.asked);
    this.asked = setTimeout(() => { if (this.sel === k) api("project?" + new URLSearchParams({ host: o.host, dir: o.r.home || o.dir })).then((r) => { if (this.sel === k && !r.loading) { this.done = r; this.paintPanel(); } }).catch((e) => { if (this.sel === k && e.code !== 401) toast(e.message); }); }, wait);
  }
  approach(o) {
    let { x, z, w, d } = o.r, m = Math.max(w, d) / 2 + 9;
    if (o.r.annex) {
      const [xs, zs] = [0, 1].map((i) => o.shape.map((p) => p[i])), [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
      x = (x0 + x1) / 2; z = (z0 + z1) / 2; m = Math.max((x1 - x0) / 2.6, (z1 - z0) / 2) + 3;
    }
    this.fitted = false;
    this.fly(this.frame([x - m * 1.3, z - m, x + m * 1.3, z + m], { top: 80, side: 40, bottom: this.panel.offsetHeight + 50 }, this.hh / (2 * Math.tan(FOV / 2 * Math.PI / 180) * (o.r.annex ? BIG_PPM : PEOPLE_PPM)) * 0.95));
  }
  paintPanel() {
    const o = this.rooms.get(this.sel), now = this.state?.now || 0, d = this.done;
    if (!o) return;
    const { boss } = o.r, old = (d?.sessions || []).filter((s) => kind(s) === "done" && (!boss || same(s.name, boss)) && !o.live.some((x) => x.id === s.id)), few = old.slice(0, Math.max(0, 3 - o.live.length));
    const with_ = (this.map.links || []).flatMap((l) => { const [a, b] = [key(...l.a), key(...l.b)]; return a === this.sel ? [[b, l]] : b === this.sel ? [[a, l]] : []; }).filter(([k]) => this.rooms.has(k)).sort((a, b) => b[1].t - a[1].t).slice(0, 4);
    const sig = JSON.stringify([this.sel, o.r.group, o.r.mount, this.groups, o.live, few, d?.total, with_, Math.floor(now / 30)]);
    if (sig === this.panelSig || this.panelSig && later(this.panel, () => this.paintPanel())) return;
    this.panelSig = sig;
    const href = `#/p/${encodeURIComponent(o.host)}/${encodeURIComponent(o.r.home || o.dir)}`, more = d && !boss ? d.total - o.live.length - few.length : 0;
    const row = (s) => h(link(s) ? "a" : "div", { class: `map-job ${kind(s)}`, href: link(s) }, mark[kind(s)](), h("span", { class: "mid" }, h("span", { class: "name" }, s.name), h("span", { class: "sub" }, !["blocked", "stuck"].includes(kind(s)) && helpers(s) ? `${helpers(s)}: ${s.agents.map((a) => a.d).filter(Boolean).join(", ")}` : s.text || (link(s) ? WORD[kind(s)] : "started in a terminal"))), h("time", {}, ago(s.t, now)));
    const at = this.panel.contains(document.activeElement) && document.activeElement.getAttribute("href"), top = this.panel.querySelector(".map-jobs")?.scrollTop || 0;
    this.panel.setAttribute("aria-label", called(o.r));
    this.panel.replaceChildren(
      h("div", { class: "map-about" }, h("div", {}, h("h1", {}, called(o.r)), h("p", { class: "at" }, `${o.host}${o.r.mount ? `, from ${o.r.mount}, mounted` : ""}`, boss ? null : groupButton({ host: o.host, dir: o.dir, name: called(o.r), group: o.r.group }, this.groups || [], (g) => { o.r.group = g; this.regrouped = this.sel; this.paintPanel(); })), h("p", { class: "path", title: o.r.home || o.dir }, d?.project?.path || o.r.home || o.dir)),
        with_.length ? h("div", { class: "map-links" }, h("p", {}, "In touch this week"), with_.map(([k, l]) => h("button", { type: "button", title: `${l.n} messages, the last one ${ago(l.t, now)}${ago(l.t, now) === "just now" ? "" : " ago"}`, onclick: () => this.select(k) }, called(this.rooms.get(k).r)))) : null,
        boss && (o.all.length || few.length) ? null : h("button", { class: "go", type: "button", onclick: () => this.hire.open(this.sel) }, boss ? `New session “${boss}”` : "Hire an agent")),
      h("div", { class: "map-jobs" }, o.live.map(row), few.map(row), !o.live.length && !few.length && h("p", { class: "fine" }, !d ? "Loading sessions" : boss ? `No session called “${boss}” yet` : "No sessions yet"),
        more > 0 && h("a", { class: "more", href }, `and ${more} more sessions`)),
      h("button", { class: "icon", type: "button", "aria-label": "Close", title: "Close (Esc)", onclick: () => (this.by ? this.fold() : this.select(null)) }, icon("x", 20)));
    this.panel.querySelector(".map-jobs").scrollTop = top;
    if (at) [...this.panel.querySelectorAll("a")].find((a) => a.getAttribute("href") === at)?.focus({ preventScroll: true });
  }
  roomOf(s) { return [...this.rooms].find(([, o]) => o.all.includes(s))?.[0]; }
  paintAsks() {
    const now = this.state?.now || 0, list = this.asking(), sig = JSON.stringify(list.map((s) => [s.id, s.name, kind(s), mins(s.t, now)]));
    if (sig + this.w === this.askSig) return;
    this.askSig = sig + this.w;
    const one = (s) => h("button", { type: "button", class: kind(s), title: s.text, onclick: () => { const k = this.roomOf((this.state.sessions || []).find((x) => x.host === s.host && x.id === s.id && x.name === s.name) || s); k ? this.select(k) : link(s) && (location.hash = link(s)); } },
      mark[kind(s)](), h("b", {}, s.name), h("span", {}, `${kind(s) === "blocked" ? "waiting" : "stuck"} ${mins(s.t, now)}`));
    for (let n = Math.min(5, list.length); n >= 0; n--) {
      this.asks.replaceChildren(...list.slice(0, n).map(one), ...(list.length > n ? [h("span", { class: "rest" }, `${n ? "and" : "waiting:"} ${list.length - n} more`)] : []));
      if (this.asks.offsetHeight < 60) break;
    }
  }
  paintCount() {
    const st = this.state, here = this.map.hosts, sum = (xs, f) => xs.reduce((n, x) => n + f(x), 0);
    this.count.hidden = !st;
    if (!st) return;
    const staff = st.sessions.filter((s) => s.id && (s.state !== "done" || s.fresh)).length + st.done_total;
    const out = st.hosts.filter((x) => !here.some((y) => y.name === x.name)), off = out.filter((x) => x.error).map((x) => x.name), wait = out.filter((x) => !x.error && !x.ready).map((x) => x.name);
    const say = [off.length && `Not counted: ${off.join(", ")}, ${off.length > 1 ? "they are" : "it is"} offline`, wait.length && `Still loading ${wait.join(", ")}`].filter(Boolean);
    const now = [sum(here, (x) => x.rooms.filter((r) => !r.boss).length), staff, ...say], sig = now.join("\n");
    if (sig === this.countSig) return;
    this.countSig = sig;
    this.count.replaceChildren(h("b", {}, now[0]), h("span", {}, "projects"), h("b", {}, now[1]), h("span", {}, "agents"), ...say.map((t) => h("small", {}, t)));
    this.fitCount();
  }
  fitCount() {
    this.count.classList.toggle("gone", !this.panel.hidden && (this.el.clientWidth - this.panel.offsetWidth) / 2 < this.count.offsetLeft + this.count.offsetWidth + 8);
    this.float();
  }
  search() {
    const q = this.find.value.trim().toLowerCase(), out = [];
    if (q) for (const [k, o] of this.rooms) {
      const s = o.all.filter((x) => hasWords(q, x.name));
      if (hasWords(q, o.r.name, o.r.title || "")) out.unshift([k, o, null]); else if (s.length) out.push([k, o, s[0]]);
    }
    this.hits.hidden = !q;
    this.hits.replaceChildren(...(out.length ? out.slice(0, 8).map(([k, o, s]) => h("button", { type: "button", onclick: () => { this.find.value = ""; this.select(k); } }, h("b", {}, s ? s.name : called(o.r)), h("span", {}, s ? `${called(o.r)}, ${o.host}` : o.host))) : [h("p", { class: "fine" }, "Nothing found")]));
  }
  talk(map) {
    if (calm.matches) return;
    const first = !this.heard; this.heard = true;
    const want = new Map([...map.runs].sort((a, b) => b.t - a.t).filter((m) => this.rooms.has(key(...m.a)) && this.rooms.has(key(...m.b))).slice(0, 14).map((m) => [`${m.a.join("\n")}\n${m.b.join("\n")}`, m]));
    for (const [k, r] of this.runs) if (!want.has(k)) { if (r.on) this.stop(r, 0); this.runs.delete(k); }
    for (const [k, q] of this.pairs) if (![...this.runs.values()].some((r) => r.pair === q)) { this.actors.remove(q.line); q.line.geometry.dispose(); this.pairs.delete(k); }
    let i = 0;
    for (const [k, m] of want) {
      let r = this.runs.get(k);
      if (!r) {
        const a = key(...m.a), b = key(...m.b), pk = [a, b].sort().join("\n");
        let pair = this.pairs.get(pk);
        if (!pair) {
          const path = this.way(null, this.doorOf(this.rooms.get(a)), this.doorOf(this.rooms.get(b)));
          if (!path) continue;
          let n = 0; while ([...this.pairs.values()].some((q) => q.n === n)) n++;
          pair = { n, a, path, color: LINES[n % LINES.length], on: null };
          pair.line = makeLine(path, pair.color, [-1, 1, 0, -2, 2][n % 5], this.P); this.actors.add(pair.line); this.pairs.set(pk, pair);
        }
        const call = !!this.rooms.get(a).r.boss, home = call ? b : a, flip = pair.a !== home;
        r = { pair, flip, call, home, desk: call ? a : this.rooms.get(b).r.boss ? b : null,
           path: flip ? trail([...pair.path.p].reverse()) : pair.path, who: null, on: false, next: performance.now() + 600 + 1700 * i++, m };
        this.runs.set(k, r);
      }
      if (!this.told.has(m.id)) { this.told.add(m.id); if (!first && map.now - m.t < 120) Object.assign(r, { mail: true, next: 0 }); }
      r.m = m;
    }
    this.ring(performance.now(), 0);
  }
  ring(now, least) {
    clearTimeout(this.alarm);
    const soon = Math.min(...[...this.runs.values()].filter((r) => !r.on && this.goes(r)).map((r) => r.next));
    if (soon < Infinity) this.alarm = setTimeout(() => this.wake(), Math.max(least, soon - now) + 5);
  }
  goes(r) { const s = r.mail || this.rooms.get(r.home)?.all.find((x) => sentBy(r, x)); return s === true || !!s && kind(s) !== "done"; }
  sender(r) {
    return [...this.rooms.get(r.home).crew.values()].find((p) => !p.led && sentBy(r, p.s));
  }
  whole(r) {
    const me = r.who, at = r.path.p[0]; if (!me.home) return Object.assign(r, { way: r.path, lead: 0 });
    const seat = [me.home.x, me.home.z], out = this.way(me, seat, at) || trail([seat, at]), o = r.slot && this.rooms.get(r.desk);
    const go = o && this.way(me, at, this.before(o, DESK[r.slot])) || r.path;
    const way = trail([...out.p, ...go.p.slice(1)]);
    Object.assign(r, { way, lead: way.total - r.path.total });
  }
  stop(r, next) {
    const p = r.who;
    if (r.call && r.bubble) { r.bubble.remove(); r.bubble = null; }
    if (p) { p.on = null; if (p.home) this.sit(p); else this.crowd.all.delete(p); }
    Object.assign(r, { on: false, next, who: null });
    r.pair.on = null; r.pair.line.visible = false; this.redraw = true; this.lineEnds();
  }
  run(now) {
    let busy = false; const tells = new Map(), LOUD = { beckon: 1, hear: 2, say: 3 }, tell = (r, what) => { const [p] = this.rooms.get(r.desk).crew.values(); if (p && LOUD[what] > (LOUD[tells.get(p)] || 0)) tells.set(p, what); };
    const wide = clamp(this.ppm * 0.27 + 1.9, 3.7, 5.5);
    for (const r of this.runs.values()) {
      if (!r.on) {
        if (now < r.next || !this.goes(r)) continue;
        const p = this.sender(r), clash = [r.pair.on, p?.on].filter(Boolean);
        if (clash.length && !r.mail) continue;
        if (r.desk) {
          const used = [...this.runs.values()].filter((q) => q !== r && q.on && q.desk === r.desk && !clash.includes(q)).map((q) => q.slot), slot = DESK.findIndex((_, i) => !used.includes(i));
          if (slot < 0) { r.next = now + 700; busy = true; continue; }
          r.slot = slot;
        }
        for (const q of new Set(clash)) this.stop(q, now + 6000);
        const who = p || makePerson(r.call ? r.m.to : r.m.from, "done");
        if (!p) this.crowd.all.add(who);
        const mates = [...this.runs.values()].filter((q) => q !== r && q.on && !q.back && q.home === r.home).map((q) => q.t0 + 220);
        who.move = null; who.on = r; Object.assign(r, { who, on: true, t0: Math.max(now, ...mates), fast: r.mail, mail: false, back: false }); who.shy = 0; this.whole(r);
        r.pair.line.visible = true; r.pair.on = r; this.lineEnds();
        if (r.fast) this.say(r);
      }
      const me = r.who, g = me.group, v = r.fast ? 13 : 7.5, u = (now - r.t0) / 1000 * v, L = r.way.total;
      if (u >= L) {
        if (!r.back) { Object.assign(r, { back: true, t0: now + (r.desk ? TELL : 900) }); me.shy = 0; this.whole(r); if (r.desk) tell(r, r.call ? "say" : "hear"); continue; }
        this.stop(r, now + 6000 + Math.random() * 9000);
        this.ring(now, 45);
        continue;
      }
      busy = true;
      if (r.desk) {
        const o = this.rooms.get(r.desk), chief = [...o.crew.values()][0], here = r.back && u < 0; if (here) tell(r, r.call ? "say" : "hear"); else if (r.call && r.fast && !r.back) tell(r, "beckon");
        if (r.call && r.bubble && r.back && !here) { r.bubble.remove(); r.bubble = null; }
        if (r.bubble && r.call) { const at = chief?.group.position || o.r, [x, y] = this.at(at.x, (this.inside ? 3.15 : 4.1) + this.climb(at.x, at.z), at.z); r.bubble.style.visibility = [...this.runs.values()].find((q) => q.call && q.bubble) === r ? "" : "hidden";
          r.bubble.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`; }
        if (here) { const e = chief?.home || o.r, to = Math.atan2(e.x - g.position.x, e.z - g.position.z) - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(to), Math.cos(to)) * 0.25; me.stand(r.call ? "hear" : "say", now / 1000); continue; }
      }
      const s = r.back ? L - Math.max(0, u) : Math.max(0, u);
      Object.entries({ px: 1 / this.ppm, wide, flip: +r.flip, head: r.back ? r.path.total : Math.max(0, s - r.lead) }).forEach(([k, v]) => { r.pair.line.material.uniforms[k].value = v; });
      this.stride(me, r.way, s, v, r.back, r.back && me.home ? me.home.ry : null);
      g.scale.setScalar(BODY * clamp(14 / this.ppm, 1, 2.1));
      me.run(u * 1.35, r.call ? r.back : !r.back);
      if (r.bubble && !r.call) { const [x, y] = this.at(g.position.x, 4 + g.position.y, g.position.z); r.bubble.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`; }
    }
    for (const o of this.rooms.values()) if (o.r.boss) for (const p of o.crew.values()) p.tell = tells.get(p) || "";
    return busy;
  }
  face(p, you, now = false) {
    const w = this.walk, g = p.group, d = (you && this.inside ? Math.atan2(w.x - g.position.x, w.z - g.position.z) : p.home.ry) - g.rotation.y;
    g.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * (now ? 1 : this.soon); p.eye = this.eye; p.to = this.inside ? Math.atan2(w.x - g.position.x, w.z - g.position.z) : 0;
  }
  sway(now) {
    if (!this.movers) return "";
    this.movers.userData.move(calm.matches ? 0 : now / 1000);
    const inside = this.walk?.on, seen = (p) => { const [x, y] = this.at(p.x, p.y || 12, p.z), pad = inside ? 400 : 7 * this.ppm; return x > -pad && x < this.w + pad && (inside || y > -pad && y < this.hh + pad); };
    return calm.matches || ![...this.movers.children.map((e) => e.position), ...(inside ? this.movers.userData.heads : [])].some(seen) ? "" : inside || this.ppm > 15 ? "awake" : "asleep";
  }
  graze(now) {
    if (!this.came) return "";
    if (!this.zoo) this.stock();
    const on = this.walk.on, folks = [...[...this.runs.values()].filter((r) => r.on && r.who).map((r) => r.who.group), ...[...this.leaving].map((q) => q.group), ...((this.tour || this.report.busy) && this.sec ? [this.sec.group] : []), ...(this.follow.walks ? [this.follow.p.group] : [])].map((g) => ({ x: g.position.x, z: g.position.z, ry: g.rotation.y, r: 0.5, run: true }));
    const { ride } = this.walk, h = on && ride.v > 1 && ride.horse;
    if (h) for (const k of [0, 6]) folks.push({ x: h.x + Math.sin(h.ry) * k, z: h.z + Math.cos(h.ry) * k, ry: h.ry });
    const you = on && !this.walk.dive && !this.walk.fly.high && !this.walk.drive.on ? this.walk : null, awake = this.stroll(now, you, folks), { marcel } = this;
    if (!marcel.inside && marcel.v > 0.3) folks.push({ x: marcel.x, z: marcel.z, ry: marcel.ry });
    const n = this.zoo.tick(now, { you, big: on ? 1 : clamp(14 / this.ppm, 1, 2.2), still: calm.matches, folks, solids: [...marcel.solids(), ...this.mine.body, ...this.dorm.solids], lane: [...marcel.lane(), ...this.mine.lane()],
      seen: (b) => { if (on) return b.rider || b.kind === "dragon" || this.walk.shows({ x: b.x, z: b.z }); const [x, y] = this.at(b.x, b.y, b.z), pad = (b.rig.long || 3) * this.ppm + 20; return x > -pad && x < this.w + pad && y > -pad && y < this.hh + pad; } });
    if (!on) this.nameCats();
    return calm.matches || !n && !awake ? "" : on || this.ppm > 15 || awake && marcel.what === "drive" ? "awake" : "asleep";
  }
  nameCats() {
    let last = null; const big = clamp(14 / this.ppm, 1, 2.2);
    for (const { b, el } of this.catEls) {
      const show = b.group.visible && this.ppm > 6; el.classList.toggle("gone", !show); if (!show) continue;
      const wide = el.wide ||= el.offsetWidth, [x, v] = this.at(b.x, b.y + b.top * Math.min(big, b.fat), b.z); let y = v - 21; if (last && Math.abs(last[0] - x) < 52 && Math.abs(last[1] - y) < 23) y = last[1] - 23; last = [x, y];
      el.style.transform = `translate(${(x - wide / 2).toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
  }
  stock() {
    const land = this.walk.land(); this.zoo = new Zoo({ land, P: this.P, marks: this.marks, was: this.herd }); this.cats = this.nook ? new Cats({ nook: this.nook, land, was: this.cats }) : null; if (this.cats) this.zoo.all.push(...this.cats.all); const was = this.marcel, road = new Road(land), k = this.mine = new Mine({ road, P: this.P, was: this.mine, taken: was?.auto }); road.shun = k.shun; const l = this.marcel = new Marcel({ land, was, road, home: this.P.home }); if (!was) { this.actors.add(l.gas.mesh); this.bask(l.gas); } k.gas = l.gas;
    this.crowd.pets = [...(this.fest ? [this.fest.show] : []), ...this.zoo.all, l.me, ...(l.duel ? [l.duel.men.soldier, l.duel.men.mime] : []), l.car, k.car, ...(this.race.ghost ? [this.race.ghost] : []), this.nest ||= new Home(), this.rays ||= new Beams(), this.beams ||= new Beams(), this.hands ||= makeHands(), this.self ||= makeYou()]; this.marcelEl = h("span", { class: "map-who map-marcel gone", "aria-hidden": "true" }, "Marcel"); this.labels.prepend(this.marcelEl);
    this.catEls = (this.cats?.all || []).map((b) => { const el = h("span", { class: "map-who map-marcel gone", "aria-hidden": "true" }, NAMES[b.kind]); this.labels.prepend(el); return { b, el }; });
  }
  stroll(now, you, folks) {
    const { marcel: l, walk: w } = this, on = w.on, others = [...folks, ...this.zoo.all.filter((b) => b.where !== "sky").map((b) => ({ x: b.x, z: b.z, r: b.r, pet: true }))]; if (this.sec) others.push({ x: this.sec.group.position.x, z: this.sec.group.position.z, r: 0.5 });
    const { mine: k } = this; l.road.shun = k.shun; l.sky = !!k.hop; if (k.auto) others.push(...spots(k.spot, 0.3).map((e) => ({ ...e, car: true })));
    const near = on && l.duel?.on ? (w.around || []).flatMap((o) => [...o.crew.values()].filter((p) => p.group.visible)).map((p) => ({ x: p.group.position.x, z: p.group.position.z, r: 0.35 })) : [];
    if (on && !w.dive && (w.armed || w.target?.p?.friend) && now - (this.aimedAt || 0) > 120) { this.aimedAt = now; w.look(); }
    const seen = (x, z, pad = 2) => { if (on) return w.shows({ x, z }); const [u, v] = this.at(x, 0, z), k = pad * this.ppm + 20; return u > -k && u < this.w + k && v > -k && v < this.hh + k; };
    l.sees = (x, z) => seen(x, z) && !(on && w.blocked(x, z));
    const flee = w.drive.on && !!l.duel?.on;
    const r = l.tick(now, { you: flee ? { x: w.x, z: w.z } : you, flee, hush: !you || !w.armed || !!(this.by || this.hire?.up || this.site?.ask || this.site?.over), climb: (x, z) => this.climb(x, z), others: near.length ? [...others, ...near] : others, big: on ? 1 : clamp(14 / this.ppm, 1, 1.9), still: calm.matches, seen: (x, z, pad) => on && l.high || seen(x, z, pad) });
    const moved = k.tick(now, { seen, big: on ? 1 : clamp(14 / this.ppm, 1, 1.9), still: calm.matches }); w.drive.paint(this.hands, this.self);
    if (w.drive.on && l.lost) { l.lost = false; toast(w.land().lawn(l.auto.x, l.auto.z) ? "Marcel does not drive on grass. Press E to take the wheel" : l.inside ? "Too narrow for Marcel. Press E to take the wheel" : "Marcel can't get here. Press E to take the wheel"); }
    if (!on) {
      const e = this.marcelEl, [x, y] = this.at(l.me.group.position.x, l.top, l.me.group.position.z); e.classList.toggle("gone", !r || l.high); if (r) { const wide = e.wide ||= e.offsetWidth; e.style.transform = `translate(${(x - wide / 2).toFixed(1)}px, ${(y - 21).toFixed(1)}px)`; }
    }
    const eye = this.C.position, still = calm.matches, [busy, turned] = this.nest.tick(now, campusNow(), l, { seen: (x, z) => seen(x, z, 14), eye, still }); if (turned) { this.lamps(); this.moved(); }
    const a = this.rays.tick(now, { q: l.auto, on: l.inside || l.yours === "drive", low: l.low, road: l.road, flying: !!l.hop, eye, still, shown: l.car.group.visible }), b = this.beams.tick(now, { q: k.auto, on: k.yours, low: k.low, road: l.road, flying: !!k.hop, eye, still, shown: k.shown });
    return r || moved || busy || a || b;
  }
  stir(now) {
    let r = "", moving = false;
    this.inside = !!this.walk?.on && !this.walk.dive?.out;
    this.soon = calm.matches ? 1 : 1 - Math.exp(-clamp(now - (this.stirred || now), 0, 100) / 170); this.stirred = now;
    this.eye += (this.inside - this.eye) * this.soon;
    const far = clamp(14 / this.ppm, 1, 1.9);
    for (const p of this.crowd.all) if (!p.on && p !== this.sec) {
      if (p.fan && !p.hit) { p.group.scale.setScalar(BODY); this.fans.act(p, now); r = "awake"; continue; }
      if (p.led && !p.bed) { if (this.follow.act(p, now)) moving = true; else r = "awake"; continue; }
      const stand = p.state === "blocked" || p.state === "fresh" || p.state === "stuck", off = this.out(p.home) && !(p.move?.back && !this.out(p.group.position)) && !(p.move?.way && this.fest?.spot && !this.out(p.group.position)) && !(p.move?.come && this.inside && Math.hypot(p.home.x - this.walk.x, p.home.z - this.walk.z) < 45);
      if (off) { if (p.bed) { if (p.bed.jump) this.dorm.lie(p, now / 1000, calm.matches); continue; } if (p.move) this.sit(p); this.face(p, p.state === "blocked", true); continue; }
      if (p.bed) {
        p.group.scale.setScalar(BODY); this.dorm.lie(p, now / 1000, calm.matches); if (p.bed.k < 1) moving = true; else r ||= "asleep"; continue;
      }
      p.group.scale.setScalar(BODY * (p.kid ? KID : 1) * (stand ? far : Math.min(far, 1.25)));
      if (p.move && !this.walkIn(p, now)) { moving = true; continue; }
      if (!p.move) this.face(p, p.state === "blocked" || !!p.party && !p.party.sit && this.by === who(p.s));
      if (p.party && !p.move && !p.hit) this.fest.act(p, calm.matches ? 0.4 : now / 1000, this.by === who(p.s)); else p.act(calm.matches ? 0.4 : now / 1000, p.party ? p.party.sit : p.chair, calm.matches);
      if (p.move) moving = true; else if (p.state !== "done" || this.ppm > 15 && !/^(nap|slump)/.test(p.key)) r = "awake"; else r ||= "asleep";
    }
    return calm.matches ? "" : moving || this.folding ? "move" : r;
  }
  openOffice() {
    const o = this.P.office, p = this.sec = makePerson("Assistant", "blocked", true);
    p.home = { x: o.x, z: o.z - 1.75, ry: 0 }; p.room = {};
    p.group.position.set(p.home.x, 0, p.home.z); this.crowd.all.add(p); this.tour = null; this.todo = []; this.report?.reset();
    this.secN = h("b", {});
    this.secEl = h("a", { class: "map-sec", href: "#/sec", title: "Overview (Alt+S)" }, svg(20, 100, { stroke: "#1F0A13", "stroke-width": 11 }, ["path", { d: "M50 28V8M50 72v20M28 50H8M72 50h20M34 34L20 20M66 34l14-14M34 66L20 80M66 66l14 14" }]), h("span", {}, "Assistant's office"), this.secN);
    this.labels.append(this.secEl);
  }
  paintOffice(o) {
    this.report.data(o.today);
    const p = this.sec, sig = JSON.stringify(o.sites || []);
    this.secN.hidden = !o.waiting; this.secN.textContent = `${o.waiting} waiting`;
    if (sig !== p.sig) { p.sig = sig; const { x, z, w, d } = this.P.office, room = buildOffice(this.P.office, o.sites || []); p.solids = room.userData.solids; this.show(p.room, room, [x - w / 2 - 4, z - d / 2 - 4, x + w / 2 + 4, z + d / 2 + 4]); }
    const fresh = o.visits.filter((v) => v.t > (this.seenVisit ?? this.map.now - 20) && this.rooms.has(key(v.host, v.dir)));
    this.seenVisit = Math.max(this.seenVisit ?? this.map.now - 20, ...o.visits.map((v) => v.t));
    if (!calm.matches) this.todo = [...this.todo, ...fresh.map((v) => key(v.host, v.dir))].slice(-3);
  }
  get wall() { return this.sec?.room.group?.userData.wall; }
  officeAt(px, py) {
    const o = this.P?.office, [x, z] = o ? this.ground0(px, py) : [];
    this.place();
    return !!o && Math.abs(x - o.x) < o.w / 2 && Math.abs(z - o.z) < o.d / 2;
  }
  serve(now) {
    const come = this.report?.step(now); if (come != null) return come;
    const p = this.sec, g = p.group, t = calm.matches ? 0.4 : now / 1000, { x, z } = p.home;
    if (!this.tour && this.todo.length) {
      const o = this.rooms.get(this.todo.shift()), way = o && this.way(p, [x, z], [o.exit.x, o.exit.z]);
      if (way) { const end = Math.max(0, way.total - 1.2); this.tour = { way: { ...way, total: end }, end, t0: now, speed: Math.max(6, end / 14) }; p.shy = 0; }
    }
    const q = this.tour, out = this.out(g.position); p.eye = this.eye;
    g.scale.setScalar(BODY * 1.18 * clamp(14 / this.ppm, 1, q ? 1.9 : 1.5));
    if (!q) {
      const wave = this.map.office.waiting && now / 1000 % 10 < 3.5;
      g.position.set(x, 0, z); this.face(p, wave, out);
      if (!out) wave ? p.act(t, false, calm.matches) : p.note(t, calm.matches);
      return out || calm.matches ? "" : wave ? "awake" : "asleep";
    }
    const go = q.end / q.speed, s = (now - q.t0) / 1000, STAY = 4;
    if (s >= go * 2 + STAY) { this.tour = null; return "awake"; }
    const stay = s > go && s < go + STAY, back = s > go && !stay, u = stay ? q.end : back ? q.end - (s - go - STAY) * q.speed : s * q.speed;
    if (stay) { g.rotation.y += (0 - g.rotation.y) * 0.2; p.note(t); return "awake"; }
    this.stride(p, q.way, u, q.speed, back, back ? p.home.ry : null);
    p.walk(u * 1.2);
    return "awake";
  }
  say(r) {
    const el = r.bubble = h("div", { class: r.call ? "map-say chief" : "map-say" }, h("b", {}, `${r.m.from} → ${r.m.to}`), h("span", {}, r.m.text));
    this.labels.append(el);
    setTimeout(() => { el.remove(); if (r.bubble === el) r.bubble = null; }, r.call ? 20000 : 7000);
  }
  fail(text) { this.note.textContent = text; this.note.hidden = false; this.active = false; }
  open(hash, by) {
    if (this.walk.on && /^#\/map\/./.test(hash)) this.walk.exit(true);
    if (!this.R) {
      try { this.start(); } catch (e) { console.error(e); return this.fail("Your browser can't show 3D. Check that graphics acceleration is turned on"); }
    }
    const turn = !!by !== !!this.by || !this.active;
    clearInterval(this.ticking); this.ticking = setInterval(() => this.tock(), 5000); this.tock();
    this.active = true; if (this.walk.on) this.bgm.enter(); this.by = by ? who(by) : null; if (!by) this.met = null;
    this.size();
    if (by) { this.hire.close(false); this.follow.shut(false); } else this.hire.attach();
    if (turn) this.paintLabels();
    if (!by) this.nib.hidden = true;
    this.greet();
    const p = /^#\/map\/([^/]+)\/(.+)$/.exec(hash), k = p && key(decodeURIComponent(p[1]), decodeURIComponent(p[2]));
    if (k && k !== this.sel) { if (this.rooms.has(k)) this.select(k); else this.wanted = k; }
    if (this.R && this.P) { this.redraw = true; this.wake(); }
    if (turn) this.walk.mouse.settle();
  }
  close() { this.bgm.exit(); this.hire.close(false); this.follow.shut(false); this.site.close(true); clearInterval(this.ticking); this.walk.release(); this.walk.mouse.free(); this.unsink(); this.aim(false); this.active = false; cancelAnimationFrame(this.frameId); this.frameId = 0; clearTimeout(this.alarm); this.tipAt(); }
  data(map, state, board) {
    this.groups = board?.groups || [];
    const was = this.regrouped && this.rooms.get(this.regrouped)?.r;
    this.stars = new Set((board?.hosts || []).flatMap((x) => x.groups.flatMap((g) => g.items.filter((p) => p.star).map((p) => key(x.name, p.dir)))));
    this.update(map, state);
    if (was) {
      const o = this.rooms.get(this.regrouped);
      if (!o || o.r.x !== was.x || o.r.z !== was.z) { if (o && this.sel === this.regrouped) this.approach(o); this.regrouped = null; }
    }
    if (this.wanted && this.rooms.has(this.wanted)) { const k = this.wanted; this.wanted = null; this.select(k); }
    this.greet();
  }
}
