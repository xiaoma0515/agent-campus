
import { BODY, level } from "./map3d.js";
import { along, trail } from "./walk.js";
const SIDE = 0.58, AHEAD = 5.85;
const NEAR = 2, FAR = 9.5, LOST = 18;
const WAIT = 700, PEEK = 1500;
const ROOMY = 0.5, APART = 1.15, YOU = 1.7;
const SHOW = 10000, LINES = 4;
const TOP = 70, KEPT = "walk-follow", LAST = "walk-followed";
const WIDE = 1600;
const calm = matchMedia("(prefers-reduced-motion: reduce)"), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const PLACES = [5.85, 5, 4.2, 6.8, 3.4, 2.8].flatMap((d) => [0.58, 0.44, 0.7, 0.3, 0.16, -0.58, -0.44, -0.7, -0.3].map((a) => [d, a, Math.abs(d - AHEAD) * 0.5 + Math.abs(a - SIDE) * 2.2 + (a < 0 ? 1 : 0)]))
  .concat([1.3, -1.3, 2, -2, Math.PI].flatMap((a) => [2.6, 3.5].map((d) => [d, a, 6 + Math.abs(a)]))).sort((a, b) => a[2] - b[2]);
const WAYS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"], compass = (a, n = 8) => WAYS[((Math.round(a / (Math.PI * 2) * n) % n) + n) % n * (8 / n)];
const same = (s, q) => !!s && !!q && s.host === q.host && s.id === q.id, read = (store, k) => { try { return JSON.parse(store.getItem(k)); } catch { return null; } };
const kbd = (t) => h("kbd", {}, t);
export class Follow {
  constructor(map) {
    Object.assign(this, { map, s: null, p: null, o: null, leg: null, spot: null, road: null, set: null, vx: 0, vz: 0, pace: 0, v: 0, you: null, off: 0, open: false, said: null, told: "", live: "", dialog: null, sent: 0, rects: [] });
    this.tag = h("div", { class: "sec-tag", hidden: true }, this.name = h("b", {}), this.what = h("span", {}));
    this.text = h("div", { class: "fl-text" });
    this.say = h("section", { class: "sec-say", role: "status", hidden: true }, this.text, this.tail = svg(30, 24, { class: "down", viewBox: "0 0 30 24", height: 24 }, ["path", { d: "M2 0C9 6 12 14 13 24 17 14 22 6 28 0Z", fill: "#FFF" }]));
    this.input = h("textarea", { rows: 1, "aria-label": "Say something", oninput: () => { if (this.s) drafts[this.key_] = this.input.value; this.grow(); }, onkeydown: (e) => this.typed(e) });
    this.thumb = h("div", { class: "fl-pic" }, this.img = h("img", { alt: "What you see" }), h("button", { type: "button", "aria-label": "Leave out the picture", title: "Leave out the picture", onclick: () => { this.bare = true; this.paintBox(); this.focus(); } }, icon("x", 14)));
    this.note = h("small");
    this.bar = h("div", { class: "fl-bar", hidden: true }, h("div", { class: "fl-box" }, this.thumb, h("div", { class: "fl-in" }, this.input, this.note), this.mic = globalThis.micKey?.(this.input)));
    this.el = h("div", { class: "map-report fl" }, this.tag, this.say, this.bar);
    globalThis.addEventListener("pagehide", () => this.keep());
    this.timer = setInterval(() => this.ask(), 1000);
  }
  get key_() { return talkKey(this.s.host, this.s.id); }
  get on() { return !!this.s; }
  get asks() { return !!this.dialog || !!this.s && !this.live && kind(this.s) === "blocked"; }
  get busy() { return this.live ? this.live === "busy" : !!this.s && kind(this.s) === "working"; }
  key(e) {
    const w = this.map.walk, { phone, ring } = w.hud, p = w.facing, him = p && p === this.p;
    if (e.code === "KeyV") { if (!e.repeat) p && !him ? this.call(p) : this.on ? this.go() : this.again(); return true; }
    if (!this.on || globalThis.demoOn) return false;
    if (e.key === "Enter" && !phone.up && !ring?.up && !this.map.by && !e.target.closest("a, button, summary")) { if (!e.repeat) this.asks ? this.look() : this.speak(); return true; }
    if (e.code === "KeyE" && !w.drive?.on && (!p || him) && !w.cat && (him || this.said || this.asks)) { if (!e.repeat) this.look(); return true; }
    return false;
  }
  call(p) {
    if (!p.s.id) return toast("This one can't be reached from here");
    this.go(); this.start(p.s); const w = this.map.walk;
    if (this.away(w)) toast(`“${p.s.name}” comes over when you stop`);
  }
  again() {
    const last = read(localStorage, LAST), [p] = last ? this.map.walk.find(last) : [];
    if (!p) return toast(last ? "Your last companion has left. Walk up to someone and press V" : "Nobody in front of you. Walk up to someone and press V");
    toast(`“${p.s.name}” is coming`); this.call(p);
  }
  start(s, told = null) {
    localStorage.setItem(LAST, JSON.stringify({ host: s.host, id: s.id }));
    Object.assign(this, { s, told: told ?? (["fresh", "blocked"].includes(kind(s)) ? "" : null), live: "", dialog: null, sig: null, said: null, sent: 0, asked: 0, gone: 0, from: null });
    this.name.textContent = s.name; this.wide = 0; this.join(); this.ask(); this.map.redraw = true; this.map.wake();
  }
  join() {
    const m = this.map, [p, o] = m.walk.find(this.s); if (!p) return false;
    for (const r of m.runs.values()) if (r.on && r.who === p) m.stop(r, performance.now() + 6000);
    m.fest?.guests?.has(p) && m.fest.call(p); if (p.fan) { m.fans.all.delete(p); p.fan = null; }
    Object.assign(this, { p, o, leg: null, spot: null, road: null, set: null, vx: 0, vz: 0, v: 0, fresh: true, off: 0 });
    p.led = true; p.move = null; p.mate = null; if (this.from) p.group.position.set(this.from[0], 0, this.from[1]);
    m.seat(o); return true;
  }
  go() {
    const { p, o, map: m } = this; this.shut(false); if (!this.s) return;
    Object.assign(this, { s: null, p: null, o: null, said: null, from: null, rects: [] }); sessionStorage.removeItem(KEPT); this.tag.hidden = this.say.hidden = true; m.redraw = true;
    if (!p?.led) return;
    p.led = false; const { x, z } = p.group.position; if (![...o.crew.values()].includes(p)) return;
    m.seat(o); p.desk = null;
    if (p.move && !calm.matches) {
      const at = m.walk.land().snap(x, z, 60) || [x, z], way = m.way(p, at, [p.home.x, p.home.z]);
      if (way) Object.assign(p.move, { near: false, way: far(at, [x, z]) > 0.3 ? trail([[x, z], ...way.p]) : way, s: 0, v: 6, back: true }); else m.sit(p);
    } else m.sit(p);
    m.wake();
  }
  seat(p) { const { x, z } = p.group.position; return { x, z, ry: p.group.rotation.y }; }
  lose() { const g = this.p?.group.position; if (g) this.from = [g.x, g.z]; this.p = this.o = null; }
  exit() { this.go(); }
  look() { const { s } = this; this.said = null; this.map.walk.call(s); }
  keep() {
    const w = this.map.walk; if (!this.on || !w.on) return;
    const [x, z] = w.foot(); sessionStorage.setItem(KEPT, JSON.stringify({ x, z, yaw: w.yaw, pitch: w.pitch, host: this.s.host, id: this.s.id, told: this.told, said: this.said?.at || "" }));
  }
  data() {
    const m = this.map, w = m.walk;
    if (this.kept === undefined) this.kept = read(sessionStorage, KEPT);
    const q = this.kept;
    if (q && m.came && m.P) {
      const [p] = w.find(q);
      if (p || (this.tries = (this.tries || 0) + 1) > 5) {
        this.kept = null; sessionStorage.removeItem(KEPT);
        if (p && !w.on && location.hash === "#/map") { w.enter(q.x, q.z); if (w.on) { w.yaw = q.yaw; w.pitch = q.pitch; this.start(p.s, q.said && q.said === q.told ? "" : q.told); } }
      }
    }
    if (!this.s) return;
    const [p] = w.find(this.s); if (p) { this.s = p.s; this.gone = 0; if (this.name.textContent !== p.s.name) { this.name.textContent = p.s.name; this.wide = 0; } }
    else if (m.came && (this.gone = (this.gone || 0) + 1) > 3) { toast(`“${this.s.name}” has left the campus`); this.go(); }
  }
  away(w) { return w.fly.on || !!w.dive || !!w.hud.ring?.fly || (w.ride.on || !!w.drive?.on) && this.quick > 0.5; }
  put(x, z) { const m = this.map; this.p.group.position.set(x, level(m.P, x, z) + (m.fest?.climb(x, z) || 0), z); const h = this.p.home; h.x = x; h.z = z; h.ry = this.p.group.rotation.y; this.p.top = 3.7 + this.p.group.position.y; }
  alone(x, z) {
    const m = this.map; for (const q of m.crowd.all) if (q !== this.p && Math.hypot(q.group.position.x - x, q.group.position.z - z) < APART) return false;
    return !this.things().some((q) => Math.hypot(q.x - x, q.z - z) < (q.r || 0.5) + 0.6);
  }
  things() { const m = this.map; return [...(m.marcel?.solids?.() || []), ...(m.mine?.body || []), ...(m.dorm?.solids || [])]; }
  pick(now) {
    if (this.spot && now < this.spot.next) return this.at(this.spot.q);
    const w = this.map.walk, g = w.yard(), was = this.spot?.q; let best = null, top = Infinity;
    for (const low of [false, true]) {
      for (const q of PLACES) {
        const k = q[2] - (q === was ? 0.7 : 0); if (k >= top || !low && q[2] >= 6 && !(this.quick > 1)) continue; const [x, z] = this.at(q);
        if (g.open(x, z) && g.dist(x, z) > ROOMY && !w.blocked(x, z) && this.alone(x, z) && (low || g.clear([w.x, w.z], [x, z], 0.3))) { best = q; top = k; }
      }
      if (best) break;
    }
    this.spot = { q: best, next: now + 140 }; return best && this.at(best);
  }
  at([d, a]) { const w = this.map.walk, t = w.yaw + a; return [w.x + Math.sin(t) * d, w.z - Math.cos(t) * d]; }
  step(now) {
    const m = this.map, w = m.walk; if (!this.s) return;
    const dt = Math.min(0.1, (now - (this.last || now)) / 1000); this.last = now;
    if (!m.came || !w.on || !dt) return;
    const you = [w.x, w.z], hop = this.you ? far(you, this.you) : 0; this.quick = hop > 4 ? 0 : (this.quick || 0) + (hop / dt - (this.quick || 0)) * (1 - Math.exp(-dt / 0.1)); const ux = hop > 4 || !this.you ? 0 : (w.x - this.you[0]) / dt, uz = hop > 4 || !this.you ? 0 : (w.z - this.you[1]) / dt; this.you = you;
    if ((!this.p || !this.p.led || ![...this.o.crew.values()].includes(this.p)) && !this.join()) return;
    const { p } = this, { x, z } = p.group.position; if (p.bed) return;
    if (p.hit) { this.v = this.vx = this.vz = 0; return; }
    if (this.fresh && p.desk && !this.from && Math.hypot(x - p.desk.x, z - p.desk.z) < 2) this.put(p.desk.x, p.desk.z);
    if (this.away(w)) { this.off = now; this.leg = null; this.halt(dt); return; }
    if (now - this.off < WAIT && this.off) { this.halt(dt); return; }
    const to = this.pick(now), g = w.yard(), here = [x, z], d = far(here, you);
    if (!to) { this.halt(dt); return; }
    if (d > LOST && !this.leg && now < (this.tried || 0) && !this.fresh && !this.off && this.quick < 0.6) { this.halt(dt); return; }
    if (calm.matches) { if (this.fresh || !this.fine(here, now, d)) { this.put(...to); p.group.rotation.y = Math.atan2(w.x - to[0], w.z - to[1]); } this.fresh = false; this.v = 0; return; }
    const lost = d > LOST && now > (this.tried || 0) && (!this.leg || far(this.leg.to, to) > 8); this.first = this.fresh;
    if (this.fresh || this.off || lost) { this.fresh = false; this.off = 0; this.come(here, to, d, now); return; }
    if (this.leg) {
      const l = this.leg; l.s += l.v * dt; m.stride(p, l.way, Math.min(l.s, l.way.total), l.v); this.pace += Math.min(l.v * 1.2, 11) * dt; this.v = l.v;
      const { x: a, z: b } = p.group.position; this.put(a, b); this.road = null; this.set = null;
      const on = w.land(), k = on.cell(a, b);
      if (l.s >= l.way.total || l.s > 1.5 && far([a, b], to) < LOST && g.open(a, b) && g.dist(a, b) > ROOMY && !(k >= 0 && on.inside[k])) { this.leg = null; this.vx = Math.sin(p.group.rotation.y) * l.v; this.vz = Math.cos(p.group.rotation.y) * l.v; }
      return;
    }
    if (this.set && this.quick < 0.6 && this.fine(here, now, d)) { this.halt(dt); return; }
    this.set = null;
    const ahead = [to[0] + ux * 0.3, to[1] + uz * 0.3], aim = this.quick > 0.6 && g.open(...ahead) && g.clear(to, ahead, 0.35) ? ahead : to, left = this.steer(now, g, here, aim);
    if (this.quick < 0.6 && far(here, to) < 0.35 || left.L < 0.12) { this.set = to; this.halt(dt); return; }
    const top = Math.min(19, Math.max(5.5, this.quick * 1.35 + 3.5)), v = clamp(left.L * 3.2, 0, top); let vx = left.x * v, vz = left.z * v;
    const shove = (q, R) => { const a = x - q.x, b = z - q.z, e = Math.hypot(a, b) || 0.01; if (e < R) { const k = (1 - e / R) * Math.max(4, v); vx += (a / e - b / e * 0.6) * k; vz += (b / e + a / e * 0.6) * k; } };
    for (const q of m.crowd.all) if (q !== p) shove(q.group.position, APART); for (const q of this.things()) shove(q, (q.r || 0.5) + 0.6); shove(w, YOU); const most = Math.hypot(vx, vz); if (most > top) { vx *= top / most; vz *= top / most; }
    const soon = 1 - Math.exp(-dt / 0.09); this.vx += (vx - this.vx) * soon; this.vz += (vz - this.vz) * soon;
    let [a, b] = g.slide(x, z, this.vx * dt, this.vz * dt);
    const gap = g.dist(a, b); if (gap < ROOMY) {
      const i = g.dist(a + 0.1, b) - g.dist(a - 0.1, b), j = g.dist(a, b + 0.1) - g.dist(a, b - 0.1), e = Math.hypot(i, j); if (e) [a, b] = g.slide(a, b, i / e * Math.min(ROOMY - gap, 2.5 * dt), j / e * Math.min(ROOMY - gap, 2.5 * dt));
    }
    const went = far([a, b], here) / dt; this.v += (went - this.v) * (1 - Math.exp(-dt / 0.12)); this.pace += Math.min(went * 1.2, 11) * dt;
    if (went > 0.4) p.group.rotation.y += turn(Math.atan2(a - x, b - z) - p.group.rotation.y) * (1 - Math.exp(-dt / 0.11));
    this.put(a, b);
    if (went < 0.3 && left.L > 1) { this.jam = (this.jam || 0) + dt; if (this.jam > 0.5) this.road = null; if (this.jam > 2.5) { this.jam = 0; this.come([a, b], to, LOST + 1, now); } } else this.jam = 0;
  }
  fine(here, now, d) {
    const w = this.map.walk, seen = w.shows({ x: here[0], z: here[1] }) && !w.blocked(...here); if (seen) this.saw = now;
    return d > NEAR && d < FAR && now - (this.saw || 0) < PEEK;
  }
  halt(dt) { this.v *= Math.exp(-dt / 0.06); if (this.v < 0.3) this.v = 0; this.vx = this.vz = 0; if (this.p && !this.p.bed) this.p.home.ry = this.p.group.rotation.y; }
  steer(now, g, here, to) {
    const go = (q, L) => { const e = far(here, q) || 1; return { x: (q[0] - here[0]) / e, z: (q[1] - here[1]) / e, L }; };
    if (g.clear(here, to, 0.4)) { this.road = null; return go(to, far(here, to)); }
    const r = this.road; if (!r || now - r.t > 450 || far(r.to, to) > 3) { const p = g.route(here, to, null, 40000); this.road = p ? { p, t: now, to, i: 1 } : { p: [here, to], t: now, to, i: 1 }; }
    const { p } = this.road; while (this.road.i < p.length - 1 && (far(here, p[this.road.i]) < 0.35 || g.clear(here, p[this.road.i + 1], 0.35))) this.road.i++;
    let L = far(here, p[this.road.i]); for (let i = this.road.i; i < p.length - 1; i++) L += far(p[i], p[i + 1]);
    return go(p[this.road.i], L);
  }
  come(here, to, d, now) {
    const m = this.map, { p } = this, w = m.walk, g = w.yard(), on = w.land(), hid = m.report.hidden(...here), flat = on.near(...to) && !(on.astray(...here)); p.shy = 0; this.road = this.set = this.leg = null; this.tried = now + 1500;
    const ok = (way, most) => way && way.total < most && (this.leg = { way, to, s: 0, v: clamp(way.total / 4, 5, 11) });
    if (!hid || d < 26) {
      if (flat && ok(m.way(p, here, to), hid ? 34 : 120)) return;
      const r = !flat && g.route(on.open(...here) || on.astray(...here) ? here : on.snap(...here, 6) || here, to, null, 200000); if (r && ok(trail([here, ...r]), hid ? 34 : 120)) return;
      if (!hid && !this.first) return;
    }
    const near = flat ? m.report.nook(p, to) : null; let at = near?.way.p[0];
    if (!at) for (const r of [9, 12, 16, 6]) for (let i = 0; i < 16 && !at; i++) { const a = w.yaw + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8, q = [w.x + Math.sin(a) * r, w.z - Math.cos(a) * r]; if (g.open(...q) && m.report.hidden(...q) && this.alone(...q) && g.clear([w.x, w.z], q, 0.4)) at = q; }
    this.put(...(at || to)); p.group.rotation.y = Math.atan2(to[0] - p.group.position.x, to[1] - p.group.position.z); this.vx = this.vz = 0; if (near) ok(near.way, 99);
  }
  act(p, now) {
    const m = this.map, t = calm.matches ? 0.4 : now / 1000; p.group.scale.setScalar(BODY);
    if (p.hit && !calm.matches) { p.act(t, false); return true; }
    p.eye = m.eye; if (this.v > 0.5) { p.walk(this.pace); return true; }
    m.face(p, true, m.out(p.group.position)); if (this.said && !this.open) p.report(t, calm.matches); else p.note(t, calm.matches);
    return false;
  }
  get walks() { return !!this.p && this.v > 0.5; }
  speak() {
    const m = this.map, w = m.walk; if (this.open || globalThis.demoOn || w.dive || m.by || m.hire?.up || m.site?.over) return;
    w.release(); w.auto = w.aim = null; this.open = true; this.said = null; this.bare = false; m.site?.hush();
    const text = drafts[this.key_] || "", old = text && pend(this.key_).find((p) => p.shot); this.input.value = text;
    if (old) { pend(this.key_).splice(pend(this.key_).indexOf(old), 1); this.shot = old; } else this.snap();
    this.bar.hidden = false; this.paintBox(); w.hud.held(); this.grow(); this.focus(); m.redraw = true; m.wake();
  }
  shut(settle = true) {
    if (!this.open) return; this.open = false; this.bar.hidden = true; if (this.bar.contains(document.activeElement)) document.activeElement.blur();
    const { map: m } = this; m.quiet = 0; settle ? m.walk.hud.held() : m.walk.hud.tips(); m.wake();
  }
  focus() { this.input.focus({ preventScroll: true }); }
  grow() { const e = this.input; e.style.height = "auto"; e.style.height = `${Math.min(e.scrollHeight, 168)}px`; }
  typed(e) {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (!e.repeat) this.shut(); }
    else if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) this.send(); }
  }
  paintBox() {
    const q = this.shot, pic = !this.bare && !!q; this.thumb.hidden = !pic; if (q?.url && this.img.src !== q.url) this.img.src = q.url;
    this.note.textContent = `Sent along: ${pic ? "this picture and " : ""}where you stand (${(q?.place || this.where()).text})`;
  }
  where() {
    const m = this.map, w = m.walk, at = w.hud.where(w), out = [...new Set([at.sub, at.name].filter((t) => t && t !== "Park on the grid to race"))], o = w.room && m.rooms.get(w.room), called = (r) => r.title || r.name;
    if (o) out.push(`${called(o.r)}, inside`); else if (at.id !== "office" && at.id !== "marcel") {
      const l = [...m.rooms.values()].map((q) => { const xs = q.shape.map((e) => e[0]), zs = q.shape.map((e) => e[1]), a = Math.max(Math.min(...xs) - w.x, 0, w.x - Math.max(...xs)), b = Math.max(Math.min(...zs) - w.z, 0, w.z - Math.max(...zs)); return [Math.hypot(a, b), q]; }).sort((a, b) => a[0] - b[0])[0];
      if (l && l[0] < 12) { const q = l[1], door = (q.gates || []).find((e) => Math.hypot(e.x - w.x, e.z - w.z) < 5.5), e = door || w; out.push(`${called(q.r)} ${compass(Math.atan2(e.x - q.r.x, q.r.z - e.z), 4)}${door ? " door" : " side"}`); }
    }
    out.push(`facing ${compass(w.yaw)}`); const t = w.ray?.() || {}, dot = t.p ? `looking at “${t.p.s?.name || "Marcel"}”` : t.room ? `looking at ${called(m.rooms.get(t.room).r)}` : "";
    return { text: out.join(", "), more: [`at x=${w.x.toFixed(1)} z=${w.z.toFixed(1)}`, dot].filter(Boolean).join(", ") };
  }
  snap() { this.shot = { shot: true, place: this.where() }; this.want = this.shot; const m = this.map; m.quiet = 0; m.redraw = true; m.wake(); }
  grab(canvas) {
    const q = this.want; if (!q) return; this.want = null;
    const m = this.map, k = Math.min(1, WIDE / canvas.width), c = document.createElement("canvas"), g = c.getContext("2d"), px = canvas.width / m.w * k; q.w = c.width = Math.round(canvas.width * k); q.h = c.height = Math.round(canvas.height * k); g.drawImage(canvas, 0, 0, q.w, q.h);
    const box = m.canvas.getBoundingClientRect(); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.fillStyle = "#FFF"; g.strokeStyle = "#0B0D10";
    for (const l of [m.walk.hud.signs, m.walk.hud.people]) for (const e of l.values()) if (e.out === false) { const b = e.el.getBoundingClientRect(); g.font = `600 ${Math.round(b.height * px * 0.66)}px sans-serif`; g.lineWidth = b.height * px * 0.14; const at = [(b.left + b.width / 2 - box.left) * px, (b.top + b.height / 2 - box.top) * px]; g.strokeText(e.el.textContent, ...at); g.fillText(e.el.textContent, ...at); }
    g.lineWidth = 3; g.beginPath(); g.arc(q.w / 2, q.h / 2, 7 * px, 0, 7); g.fill(); g.stroke();
    q.done = new Promise((ok) => c.toBlob((b) => { q.blob = b; if (b) q.url = URL.createObjectURL(b); if (this.shot === q && this.open) this.paintBox(); ok(); }, "image/jpeg", 0.85));
  }
  turned() { if (this.open && !this.bare) { this.snap(); this.paintBox(); } this.focus(); }
  async send() {
    const text = this.input.value.trim(); if (!text || !this.s) return;
    const { s, shot: q, bare } = this, key = this.key_, put = q?.place || this.where(), pics = [];
    if (!bare && q) { pics.push(q); if (!q.blob && !q.done) { this.want = null; pics.pop(); } }
    delete drafts[key]; this.input.value = ""; this.shot = null; this.shut();
    this.sent = Date.now(); this.live = "busy"; this.dialog = null; this.asked = 0; if (this.told === null) this.told = "";
    if (pics.length && !q.name) { await q.done; if (q.blob) upload(q, s.host); else pics.pop(); }
    const m = { text: `${text}\n\n(Said while walking the campus. I am at ${put.text}, ${put.more}. ${pics.length ? "The picture shows what I see, the white dot is where I look." : ""})`, raw: text, typed: true, pics, after: this.told, sent: 0 };
    outbox[key] = [...(outbox[key] || []), m]; const r = await (chain[key] = (chain[key] || Promise.resolve()).then(() => post(key, s.host, s.id, m)).catch((e) => ({ err: e.message })));
    if (!same(this.s, s)) return;
    if (r?.id && r.id !== s.id) { this.s = { ...this.s, id: r.id }; this.sig = null; localStorage.setItem(LAST, JSON.stringify({ host: s.host, id: r.id })); }
    if (r?.err) { this.sent = 0; this.live = ""; }
    this.asked = 0; this.ask();
  }
  async ask() {
    const { s } = this, m = this.map, t = Date.now(); if (!s?.id || !m.active || document.hidden || this.asking || m.by) return;
    if (t - (this.asked || 0) < (this.busy || this.dialog || t - this.sent < 20000 ? 2500 : 8000)) return;
    this.asking = true; this.asked = t;
    try {
      const d = await api("session?" + new URLSearchParams({ host: s.host, id: s.id, sig: JSON.stringify(this.sig ?? null), full: 1, idle: 1 }));
      if (!same(this.s, s) || t < this.sent) return;
      if (!d.error) this.heard(d);
    } catch {  } finally { this.asking = false; }
  }
  heard(d) {
    const was = this.state; if (!d.same) { this.sig = d.sig; this.items = d.items || []; }
    this.live = d.live || ""; this.dialog = d.dialog || d.sudo || null;
    const last = (this.items || []).at(-1), at = last?.at || "", mine = last?.r === "me";
    if (this.sent && (mine || at <= (this.told || "")) && Date.now() - this.sent < 20000) this.live = "busy"; else this.sent = 0;
    if (this.told === null) { this.told = at; if (this.live !== "busy") return this.paintState(was); }
    if (last?.r === "claude" && at > this.told && !["busy", "waiting"].includes(this.live) && !this.dialog && !this.map.by) { this.told = at; this.tell(last); }
    this.paintState(was);
  }
  paintState(was) { if (was !== this.state) { this.map.redraw = true; this.map.wake(); } }
  tell({ t, at }) {
    const need = /^\s*\**需要你[：:]\s*(.+?)\**\s*$/m.exec(t), body = need ? t.replace(need[0], "").trim() : t, root = md(body), words = [...root.children].filter((e) => !/^(PRE|TABLE)$/.test(e.tagName)).map((e) => e.innerText || e.textContent).join("\n").replace(/\n{2,}/g, "\n").trim();
    this.text.replaceChildren(...[words && h("p", { class: "fl-body" }, words), need && h("p", { class: "fl-need" }, `Needs you: ${need[1]}`)].filter(Boolean)); this.text.classList.toggle("both", !!need && !!words);
    this.said = { at, left: SHOW, seen: 0 }; this.size = null; this.map.redraw = true; this.map.wake();
  }
  mark() { const e = this.text.firstChild; if (!this.s || e && e.scrollHeight > e.clientHeight + 2) return; api("session?" + new URLSearchParams({ host: this.s.host, id: this.s.id, sig: JSON.stringify(this.sig ?? null), full: 1 })).catch(() => {}); }
  get state() { return this.open ? "listening" : this.asks ? (this.dialog?.kind === "question" ? "has a question" : this.dialog ? "needs approval" : "waiting for you") : this.busy ? "working on it" : this.s && kind(this.s) === "stuck" ? "stuck" : "with you"; }
  paint(now) {
    const m = this.map, w = m.walk, { p } = this, dt = now - (this.drew || now); this.drew = now; this.rects = []; let top = null;
    if (p?.led && w.on && !w.dive && !p.bed) {
      const { x, y, z } = p.group.position, d = Math.hypot(x - w.x, z - w.z); if (now >= (this.peek || 0)) { this.wall = w.blocked(x, z); this.peek = now + 150; }
      if (!this.wall && d > 0.9 && d < 40) top = w.see(x, y + 3.3, z); const W = m.w - (m.by ? 472 : 0); if (top && (top.x < -60 || top.x > W + 60 || top.y < -300 || top.y > m.hh)) top = null;
      if (top && w.hud.covers(top.x - 60, top.y - 27, top.x + 60, top.y)) top = null;
    }
    const say = !!(top && this.said && !this.open && !m.by), css = (e, x, y) => { const t = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; if (e.at !== t) e.style.transform = e.at = t; };
    if (this.tag.hidden === (!!top && !say)) this.tag.hidden = !top || say; if (this.say.hidden === say) this.say.hidden = !say;
    if (!top) return;
    const st = this.state; if (this.what.textContent !== st) { this.what.textContent = st; this.tag.classList.toggle("ask", this.asks || st === "stuck"); this.wide = 0; }
    if (!say) { this.wide ||= this.tag.offsetWidth; const y = Math.max(top.y - 25, 58); css(this.tag, clamp(top.x - this.wide / 2, 4, m.w - 4 - this.wide), y); this.rects.push([top.x - this.wide / 2, y - 2, top.x + this.wide / 2, y + 25]); return; }
    const [sw, sh] = this.size ||= [this.say.offsetWidth, this.say.offsetHeight], x = clamp(top.x - sw * 0.36, 12, m.w - 16 - sw), y = Math.max(TOP, top.y - sh - 22); css(this.say, x, y); this.rects.push([x, y, x + sw, y + sh + 20]);
    const tail = `translateX(${Math.round(clamp(top.x - x - 13, 18, sw - 48))}px)`; if (this.tail.at !== tail) this.tail.style.transform = this.tail.at = tail;
    if (document.hidden || globalThis.demoOn) return;
    const q = this.said; q.left -= Math.min(dt, 200); if (!q.seen && q.left < SHOW - 2500 && document.hasFocus()) { q.seen = 1; this.mark(); } if (q.left <= 0) { this.said = null; m.redraw = true; }
  }
}
