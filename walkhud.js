
import { inYard, ROOFS, rows } from "./house.js";
import { NAMES } from "./catlife.js";
import { ring } from "./market.js";
import * as M3 from "./map3d.js";
import { icon as badge } from "./marks.js";
import { PAINT } from "./mycar.js";
import { Phone } from "./phone.js";
import { Ring } from "./ring.js";
import { runs } from "./walk.js";
import { WALL } from "./wall.js";
const CAR = "M-7 2.500v-2.200q0-1.300 1.300-1.500l2.200-.4 2-2.100q.5-.5 1.200-.5h.8q.6 0 .9.6l1 2 2.900.5q1.700.3 1.700 1.900v1.700z";
const HORSE = "M-4.5 7.5C-4.6 3.5-3.6 .4-1.6-2.4L-2-7.4 .7-4.6C3-4.2 4.6-2.7 5.4-.6L7.6 3.2C7.6 4.8 6.4 5.6 5 5.2L2.1 3.6C1.8 5 2.4 6.2 3.2 7.5Z";
const TOP = 62, CHAT = 440 + 32, EYE_FOV = 62 * Math.PI / 180;
const SIGN_FAR = 45, SIGN_NEAR = 20, SIGN_BY = 14, SKY = 4.2;
const FONTS = [20, 30, 46];
const WHO_FAR = 14, WHO_HOT = 26, WHO_DONE = 5, WHO_MARCEL = 45;
const HAND = 510;
const EDGES = 3;
const MINI = [420, 280], PX = 8, RIM = 13;
const GRASS = "#22302E", LINE = "#E4FF5A", HOT = { blocked: "#F5A524", stuck: "#F25F5C" };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, hits = (a, b) => !!b && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const who = (s) => [s.host, s.id || s.ticket || s.name].join("\n");
const mins = (t, now) => { const s = Math.max(0, now - t); return s < 3600 ? `${Math.max(1, Math.floor(s / 60))} min` : s < 86400 ? `${Math.floor(s / 3600)} h` : `${Math.floor(s / 86400)} d`; };
const waited = (s, now) => `${kind(s) === "blocked" ? "waiting" : "stuck"} ${mins(s.t, now)}`;
const kbd = (t) => h("kbd", {}, t);
const leftButton = () => svg(18, 24, { stroke: "currentColor", "stroke-width": 1.8, viewBox: "0 0 18 24", height: 24 }, ["path", { d: "M9 1.5H8A6.5 6.5 0 0 0 1.5 8v2H9Z", fill: "currentColor", stroke: "none" }], ["rect", { x: 1.5, y: 1.5, width: 15, height: 21, rx: 7.5 }], ["path", { d: "M9 1.5V10M1.5 10h15" }]);
const arrow = (left) => svg(18, 24, { stroke: "currentColor", "stroke-width": 3 }, ["path", { d: left ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7" }]);
const press = (go) => (e) => { e.stopPropagation(); if (e.detail) e.currentTarget.blur(); go(); };
export class WalkHud {
  constructor(map) {
    this.map = map; this.on = false;
    this.asks = h("nav", { class: "walk-asks", "aria-label": "Sessions waiting for you, click to be led there" });
    this.tags = h("div", { class: "walk-tags" });
    this.edge = h("div", { class: "walk-edges" });
    this.mini = h("canvas", { role: "img", "aria-label": "Minimap: where you are, and who is waiting" });
    this.talkTo = h("span", { class: "walk-e hot", hidden: true }, kbd("E"), h("span", {}, "Talk to "), this.talkName = h("b", {}), h("span", {}, ""));
    this.petTo = h("span", { class: "walk-e", hidden: true }, kbd("E"), h("span", {}, "Pet "), this.petName = h("b", {}));
    this.site = h("button", { type: "button", hidden: true, onclick: press(() => map.site.press()) }, kbd("B"), this.siteText = h("span"));
    this.steed = h("span", {}, kbd("F"), this.steedText = h("span", {})); this.wasd = h("span", {}, ["W", "A", "S", "D"].map(kbd), this.wasdText = h("span", {}, "Walk")); this.trot = h("span", {}, kbd("W"), "Forward"); this.dash = h("span", {}, kbd("Shift"), this.dashText = h("span", {}, "Run"));
    this.click = h("span", {}, "Click the ground to go there"); this.jump = h("span", { class: "spare" }, kbd("Space"), "Jump, hold to fly"); this.rise = h("span", {}, kbd("Space"), "Up"); this.sink = h("span", {}, kbd("C"), "Down, land"); this.drag = h("span", {}, "Drag to look around"); this.look = h("span", { class: "spare turn" }, "Move the mouse to look");
    this.go = h("span", {}, leftButton(), h("span", { class: "walk-e" }, this.goText = h("span", {}, "Go there"), this.goName = h("b", {}), this.goEnd = h("span", {}, "")));
    this.beat = h("span", { hidden: true }, leftButton(), h("span", { class: "walk-e" }, this.beatText = h("span", {}), this.beatName = h("b", {}), this.beatEnd = h("span", {}, "")));
    const tip = (keys, text) => h("span", { hidden: true }, keys.map(kbd), text); this.cab = { own: tip(["F"], "Drive my car"), take: tip(["F"], "Drive this car"), call: tip(["E"], "Ride with Marcel"), board: tip(["F"], "Get in"), hail: tip(["F"], "Wave him down"), gas: tip(["W"], "Gas"), brake: tip(["S"], "Brake, reverse"), turn: tip(["A", "D"], "Steer"), fast: tip(["Shift"], "Faster"), jet: tip(["Space"], "Take off"), full: tip(["Shift"], "Full speed"), dodge: tip(["Space"], "Jump the baguette"), again: tip(["R"], "Back on track"), quit: tip(["F"], "Leave"), his: tip(["E"], "Let Marcel drive"), mine: tip(["E"], "Take the wheel"), out: tip(["F"], "Get out"), view: tip([], "Move the mouse to look around") };
    for (const k of ["own", "take", "call", "board", "hail"]) this.cab[k].classList.add("hot"); this.cab.view.classList.add("turn"); for (const k of ["gas", "turn"]) this.cab[k].classList.add("wheel");
    this.esc = h("span", {}, kbd("Esc"), this.escText = h("span", {}));
    this.enter = h("span", { class: "walk-e hot", hidden: true }, kbd("Enter"), this.enterText = h("span"), this.enterName = h("b"), this.enterEnd = h("span")); this.whole = h("span", { hidden: true }, kbd("E"), this.wholeText = h("span")); this.tow = h("span", { hidden: true }, kbd("V"), this.towText = h("span"));
    this.dot = h("div", { class: "walk-dot", hidden: true, "aria-hidden": "true" });
    this.pace = h("input", { type: "range", min: 1, max: 10, step: 0.5, oninput: () => map.walk.mouse.speed(this.pace.valueAsNumber) });
    this.card = h("div", { class: "walk-card", hidden: true }, h("button", { type: "button", onclick: press(() => map.walk.mouse.grab()) }, "Click to keep walking"), h("label", {}, h("b", {}, "Mouse speed"), "slow", this.pace, "fast"));
    this.phone = new Phone(map, () => this.held()); this.ring = new Ring(map, () => this.held()); this.bell = h("b", { class: "walk-bell" });
    const hold = (...kids) => h("button", { type: "button", class: "demo-off", onclick: press(() => this.phone.toggle()) }, kbd("Q"), ...kids);
    this.pick = h("div", { hidden: true }, h("span", {}, kbd("↑"), kbd("↓"), "Choose"), h("span", {}, kbd("Enter"), "Open"), hold("Close"));
    const tele = (text) => h("button", { type: "button", onclick: press(() => this.ring.toggle()) }, kbd("T"), text); this.cast = h("div", { hidden: true }, h("span", {}, "Press a number or click a landmark"), tele("Close"));
    this.fill = h("div", { hidden: true }, this.fillMove = h("span", {}, kbd("↑"), kbd("↓"), "Choose"), h("span", {}, kbd("Enter"), this.fillGo = h("span", {})), this.fillLine = h("span", {}, kbd("Shift+Enter"), "New line"), h("span", {}, kbd("Esc"), "Close"));
    this.keys = h("div", { class: "walk-keys" }, this.pick, this.cast, this.fill, this.chat = h("div", { hidden: true }, h("span", { class: "hot" }, kbd("Enter"), "Send"), this.aloud = h("span", {}, kbd("Alt+V"), "Use your voice"), h("span", {}, kbd("Esc"), "Never mind")), this.moves = h("div", {}, this.enter, this.talkTo, this.whole, this.tow, this.palm = hold("Phone", this.bell), this.torch = tele("Teleport"), this.staff = h("button", { type: "button", class: "demo-off", onclick: press(() => map.hire.open()) }, kbd("N"), "Hire an agent"), this.wand = h("button", { type: "button", onclick: press(() => map.walk.lash()) }, kbd("R"), this.wandText = h("span", {}, "Wand")), this.beat, this.petTo, this.site, ...Object.values(this.cab), this.steed, this.rise, this.sink, this.wasd, this.trot, this.dash, this.jump, this.look, this.drag, this.click, this.go, this.esc));
    this.zone = h("div", { class: "walk-zone", "aria-hidden": "true" }, h("b"), h("span"));
    this.el = h("div", { class: "walk-hud", hidden: true }, this.tags, this.edge, this.ring.el, this.zone,
      h("div", { class: "walk-top" }, h("button", { class: "walk-back", type: "button", onclick: press(() => map.walk.exit()) }, icon("map", 18), "Back to map", this.backKey = kbd("Esc")), this.asks, map.times?.[1]),
      this.chart = h("div", { class: "walk-mini", hidden: localStorage.getItem("walk-mini") === "off" }, this.mini), this.phone.el, this.keys, this.dot, this.card);
    for (const t of ["pointerdown", "click", "dblclick"]) this.el.addEventListener(t, (e) => { if (e.target.closest("button, .walk-mini, .phone-body, .walk-card, .ring-pad")) e.stopPropagation(); });
    this.wipe();
  }
  wipe() {
    this.signs = new Map(); this.people = new Map(); this.edges = new Map();
    this.list = []; this.askSig = this.lead = this.miniSig = ""; this.face = this.pic = this.seen = this.told = null; this.zone.classList.remove("on"); this.zoneAt = this.zoneOff = 0;
    for (const e of [this.asks, this.tags, this.edge]) e.replaceChildren();
  }
  start() {
    this.wipe(); this.on = true; this.el.hidden = false; this.data();
    document.fonts.load('600 20px "Mat Sign"').then((l) => { if (l.length && this.on) { for (const q of this.signs.values()) q.unit = null; this.map.wake(); } }, () => {});
  }
  stop() { this.on = false; this.el.hidden = true; this.phone.toggle(false); this.ring.stop(); this.wipe(); }
  chartKey() {
    if (this.phone.up || this.ring.up) return;
    const off = this.chart.hidden = !this.chart.hidden;
    localStorage.setItem("walk-mini", off ? "off" : "on"); this.fit(); this.map.wake();
  }
  held() { const a = this.phone.up, b = this.ring.up; if (a || b) this.map.walk?.lash?.(false); this.el.classList.toggle("holding", a); this.el.classList.toggle("casting", b); this.tips(); this.map.walk?.mouse?.settle(); }
  tips() {
    const a = this.phone.up, b = this.ring.up, { hire, follow } = this.map, c = !!hire?.up, d = !!follow?.open; this.pick.hidden = !a; this.cast.hidden = !b; this.fill.hidden = !c; this.chat.hidden = !d; this.moves.hidden = a || b || c || d; if (d) this.aloud.hidden = !follow.mic;
    if (c) { this.fillMove.hidden = !hire.picking; this.fillLine.hidden = hire.picking; this.fillGo.textContent = hire.picking ? "Hire here" : "Hire"; }
  }
  came() { this.seen = this.told = null; this.zoneAt = 0; this.next = this.where(this.map.walk).id; }
  data() {
    if (!this.on) return;
    const { map } = this, now = map.state?.now || 0;
    this.list = map.asking().map((s) => {
      const k = map.roomOf(s), o = map.rooms.get(k);
      return { s, id: who(s), k, o, p: o && [...o.crew.values()].find((p) => who(p.s) === who(s)), text: waited(s, now) };
    });
    for (const [k, q] of this.signs) if (map.rooms.get(k) !== q.o) { q.el.remove(); this.signs.delete(k); }
    for (const [k, o] of map.rooms) {
      const x = o.live[0], st = x && HOT[kind(x)] ? kind(x) : "", text = st ? waited(x, now) : "", name = o.r.title || o.r.name;
      let q = this.signs.get(k);
      if (!q) { this.signs.set(k, q = { o, k, sign: true, up: 0, pin: 0, hall: this.hall(o), el: h("button", { class: "walk-sign gone", type: "button", tabindex: -1, title: "Walk in", onclick: press(() => map.walk.goRoom(k)) }) }); this.tags.append(q.el); }
      if (q.sig === name + st + text) continue;
      q.sig = name + st + text; q.hot = st; q.unit = null;
      q.el.className = `walk-sign ${st}${q.out === false ? "" : " gone"}`; q.el.replaceChildren(...[h("span", {}, name), st && h("b", {}, text)].filter(Boolean));
    }
    const here = new Set([...map.rooms.values()].flatMap((o) => [...o.crew.values()]));
    for (const [p, q] of this.people) if (!here.has(p)) { q.el.remove(); this.people.delete(p); }
    const n = this.phone.count(); this.bell.textContent = n; this.bell.hidden = !n; this.phone.data(); this.ring.data();
    this.paintAsks(true); this.miniSig = "";
  }
  hall(o) { return this.map.P.buildings.find((B) => B.name === o.host)?.halls.find((q) => q.name === o.r.group)?.box; }
  over(q, w, W) {
    const { r } = q.o, d = Math.hypot(r.x - w.x, r.z - w.z), b = q.hall, mine = q.k === w.room;
    if (q.o.sign && !q.hot) {
      const a = r.rot * Math.PI / 180, front = (w.z - r.z) * Math.cos(a) - (w.x - r.x) * Math.sin(a);
      if (d < SIGN_NEAR && front > -r.d / 2) return null;
    }
    if (w.fly.high) { const at = w.see(r.x, SKY, r.z); return at && at.d < SIGN_FAR + w.up * 1.6 && !(q.o.sign && !q.hot && at.d < SIGN_FAR) ? at : null; }
    if (!q.hot && !mine && d > (b && w.x > b[0] - 5 && w.x < b[2] + 5 && w.z > b[1] - 5 && w.z < b[3] + 8 ? SIGN_FAR : SIGN_NEAR)) return null;
    const top = this.map.beacon?.over(q.o), at = top ? w.see(...top) : w.see(r.x, SKY, r.z);
    if (mine) return at || { x: W / 2, y: 0, d };
    if (!at) return null;
    if (d < SIGN_BY && at.x > -300 && at.x < W + 300) { at.x = clamp(at.x, 0, W); at.y = Math.max(at.y, 0); }
    return at;
  }
  name(p) {
    let q = this.people.get(p);
    if (!q) { this.people.set(p, q = { p, out: true, wall: false, look: 0, el: h("button", { type: "button", tabindex: -1, title: "Double-click to talk", ondblclick: (e) => { e.stopPropagation(); this.map.walk.talk(p.s); } }) }); this.tags.append(q.el); }
    const st = kind(p.s), sig = p.s.name + st;
    if (sig !== q.sig) { q.sig = sig; q.size = null; q.el.textContent = p.s.name; q.el.className = `walk-who ${st}${q.out ? " gone" : ""}`; }
    q.hot = HOT[st] ? st : ""; q.far = q.hot ? WHO_HOT : st === "done" ? WHO_DONE : WHO_FAR;
    return q;
  }
  paintAsks(force) {
    const g = this.map.walk.guide, lead = g?.s ? who(g.s) : "", sig = JSON.stringify([lead, this.map.w, this.list.map((x) => [x.id, x.s.name, x.text])]);
    this.lead = lead;
    if (sig === this.askSig) return;
    this.askSig = sig;
    const one = (x) => h("button", { type: "button", class: kind(x.s), "aria-pressed": String(x.id === lead), title: x.s.text, onclick: press(() => this.map.walk.lead(x.s)) },
      mark[kind(x.s)](), h("b", {}, x.s.name), h("span", {}, x.text), x.id === lead && h("em", {}, "leading you"));
    const at = force && this.asks.contains(document.activeElement) ? [...this.asks.children].indexOf(document.activeElement) : -1;
    for (let n = Math.min(5, this.list.length); n >= 0; n--) {
      const show = this.list.slice(0, n), on = this.list.find((x) => x.id === lead);
      if (n && on && !show.includes(on)) show[n - 1] = on;
      this.asks.replaceChildren(...show.map(one), ...(this.list.length > n ? [h("span", { class: "rest" }, `${n ? "and" : "waiting:"} ${this.list.length - n} more`)] : []));
      if (this.asks.scrollWidth <= this.asks.clientWidth) break;
    }
    if (at >= 0) this.asks.children[at]?.focus({ preventScroll: true });
  }
  frame(now) {
    const { map } = this, w = map.walk;
    if (!this.on || !w) return;
    const W = map.w - (map.by ? CHAT : 0), H = map.hh;
    const at = `${map.w} ${map.hh}`; if (this.size !== at) { this.size = at; this.fit(); }
    if ((w.guide?.s ? who(w.guide.s) : "") !== this.lead || this.wide !== map.w) { this.wide = map.w; this.paintAsks(); }
    this.hint(w); this.tell(now, w); this.place(now, w, W, H); this.point(w, W, H); this.paintMini(w);
  }
  wallRect(w) {
    const q = this.map.wall; if (!q || Math.hypot(q.el.position.x - w.x, q.el.position.z - w.z) > 20 || q.el.position.z > w.z) return [];
    const p = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, y]) => [x * WALL.w / 2, y * WALL.h / 2]).map(([x, y]) => w.see(q.el.position.x + x, q.el.position.y + y, q.el.position.z)).filter(Boolean); if (p.length < 4) return [];
    return [[Math.min(...p.map((e) => e.x)), Math.min(...p.map((e) => e.y)), Math.max(...p.map((e) => e.x)), Math.max(...p.map((e) => e.y))]];
  }
  hint(w) {
    const m = w.mouse, mode = !m?.able ? "" : m.on ? "lock" : m.asking ? "wait" : "free", lock = mode === "lock" || mode === "wait", by = !!this.map.by;
    const wall = this.map.wall; if (wall) { if (wall.aim(this.map.C, this.map.site.near)) this.map.moved(); wall.ask(this.map.site.near, () => this.map.moved()); }
    const veil = !!globalThis.demoOn;
    const s = !veil && !by && !this.map.report?.takesE && w.facing && link(w.facing.s) ? w.facing.s : null, p = mode === "lock" && !by && w.target?.p || null, far = p && !s && !veil ? p.s.name : "", none = lock && !p && !w.target?.at && !w.target?.room;
    const q = p && this.people.get(p), card = mode === "free" && m.due;
    if (this.aimed !== q) { this.aimed?.el.classList.remove("at"); this.aimed = q; }
    q?.el.classList.add("at");
    const air = w.fly.on, { ride } = w, steed = ride.horse, up = ride.on, close = !up && ride.near, call = !!steed?.called, say = this.map.report, told = !!(say?.asking && !say.tag?.hidden), arm = !!w.armed, hit = !!(arm && w.target?.p && this.map.wand.near(w.target.p)), prey = hit && !veil ? w.target.p.s.name : "", web = !by && this.map.site?.hint || "";
    const seat = w.drive?.seat || "", offer = !seat && !told && w.drive?.offer || "", fight = !!w.drive?.fight || !!w.drive?.own, away = !!w.drive?.away, { race } = this.map, vie = race?.active ? race.mode : "", over = race?.phase === "done", jet = !!w.drive?.flying;
    const cat = !s && !by && !told && w.cat ? NAMES[w.cat.kind] : "";
    const f = this.map.follow, led = !!f?.on && !by, him = led && !!w.facing && w.facing === f.p, more = led && !veil && (!s || him) && !this.map.report?.takesE && !cat ? (f.asks ? "ask" : f.said ? "said" : him ? "him" : "") : "";
    const sig = JSON.stringify([veil, led && f.s.name, him, more, led && f.asks, !!f?.said, cat, mode, seat, offer, fight, by, s?.name, far, !!p, none, card, !!steed, up, close, call, told, arm, hit, prey, air, web, away, jet, vie, over]);
    if (sig === this.face) return;
    this.face = sig; this.keys.hidden = by;
    this.talkTo.hidden = !s || him; this.talkName.textContent = s?.name || ""; this.site.hidden = !web; this.siteText.textContent = web; this.petTo.hidden = !cat; this.petName.textContent = cat;
    this.dot.hidden = mode !== "lock" || by || away; this.cab.jet.classList.toggle("hot", jet); this.dot.classList.toggle("on", !!p);
    const tile = !!this.map.site?.tile;
    if (card) this.pace.value = m.fast;
    this.card.hidden = !card; this.backKey.hidden = lock;
    this.click.hidden = !!mode || !!s; this.drag.hidden = lock;
    this.jump.hidden = this.look.hidden = !lock || !!p; if (up || close) this.jump.hidden = true; if (close) this.look.hidden = true;
    this.steed.hidden = !!p || !steed || told || tile; this.steed.classList.toggle("hot", close); this.steedText.textContent = up ? "Get off" : close ? "Ride" : call ? "Horse is coming" : "Call the horse"; this.wasd.hidden = up; this.look.textContent = up ? "Move the mouse to steer" : "Move the mouse to look"; this.trot.hidden = this.dash.hidden = !up; this.esc.hidden = !mode; this.escText.textContent = lock ? "Free the mouse" : "Back to map";
    this.rise.hidden = this.sink.hidden = !air; this.wasdText.textContent = air ? "Fly" : "Walk"; this.dashText.textContent = air ? "Faster" : "Run";
    this.wasd.classList.toggle("spare", air || !!web);
    this.go.hidden = !lock || !!s || up; this.go.classList.toggle("none", none); this.goText.textContent = far ? (air ? "Land at " : "Go to ") : air ? "Land there" : "Go there"; this.goName.textContent = far; this.goEnd.hidden = !far;
    if (air) { this.steed.hidden = this.jump.hidden = this.look.hidden = this.click.hidden = this.drag.hidden = true; this.dash.hidden = false; }
    this.wand.hidden = true; this.wandText.textContent = arm ? "Put it away" : "Wand"; this.beat.hidden = !arm; this.beat.classList.toggle("none", lock && !hit); this.beatText.textContent = prey ? "Point at " : "Point"; this.beatName.textContent = prey; this.beatEnd.hidden = !prey;
    const cab = vie ? ["gas", "brake", "turn", "full", ...(vie === "marcel" && !w.calm?.matches ? ["dodge"] : []), "again", "quit"] : seat === "drive" ? ["gas", "brake", "turn", "fast", ...(w.calm?.matches ? [] : ["jet"]), ...(fight || this.map.marcel?.housed ? [] : ["his"]), over ? "quit" : "out"] : seat === "side" ? ["mine", "out", ...(lock ? ["view"] : [])] : { mine: ["own"], drive: ["take", ...(s || air || fight || this.map.marcel?.housed ? [] : ["call"])], board: ["board"], hail: ["hail"] }[offer] || [];
    for (const k in this.cab) this.cab[k].hidden = !cab.includes(k);
    if (offer) this.steed.hidden = this.jump.hidden = this.look.hidden = this.wasd.hidden = this.go.hidden = true;
    this.staff.hidden = !!seat || tile; if (seat) for (const e of [this.wand, this.steed, this.wasd, this.trot, this.dash, this.jump, this.look, this.go, this.click, this.drag]) e.hidden = true;
    const still = !seat && !up && !air && !told, lean = still && !arm && (led || !!s); this.enter.hidden = !led || veil || !still || f.asks || !!offer; this.enterText.textContent = f?.said ? "Keep talking" : "Talk to "; this.enterName.textContent = f?.said ? "" : led ? f.s.name : ""; this.enterEnd.textContent = f?.said ? "" : "";
    this.whole.hidden = !more || !still; this.whole.classList.toggle("hot", more === "ask"); this.wholeText.textContent = more === "ask" ? "Open to approve" : "See the whole talk"; const lone = s && !him ? !!s.id : false; this.tow.hidden = !still || !lone && !led || !!offer; this.towText.textContent = lone ? "Come with me" : "Send back";
    this.palm.hidden = this.torch.hidden = lean && led && !!f.said; if (lean) for (const e of [this.staff, this.wand, this.go, this.jump, this.look, this.click, ...(close ? [] : [this.steed])]) e.hidden = true;
    if (arm) for (const e of [this.go, this.click, this.steed, this.look, this.jump]) e.hidden = true;
  }
  where({ x, z }) {
    const { P } = this.map, o = P.office, B = P.buildings.find((b) => M3.inside([x, z], b.out));
    if (P.track?.lap.on(x, z, 2)) return { id: "track", name: "Race track", sub: "Park on the grid to race", tell: true };
    if (o && Math.abs(x - o.x) < o.w / 2 && Math.abs(z - o.z) < o.d / 2) return { id: "office", name: "Assistant's office", sub: "", tell: true };
    if (inYard(P.home, x, z)) return { id: "marcel", name: "Marcel's house", sub: "", tell: true };
    const q = B?.halls.find((q) => !q.open && M3.inside([x, z], q.out));
    if (q) return { id: `${B.name}\n${q.name}`, name: `${q.name}${/[\x21-\x7e]$/.test(q.name) ? " " : ""}hall`, sub: B.name, house: B.name, tell: true };
    return { id: B?.name || "", name: B?.name || "", sub: "", house: B?.name, tell: !!B && this.seen?.house !== B.name };
  }
  tell(now, w) {
    if (this.zoneOff && now > this.zoneOff) { this.zoneOff = 0; this.zone.classList.remove("on"); }
    if (now < this.zoneAt) return;
    this.zoneAt = now + 200;
    const q = this.where(w), sure = this.next === q.id; this.next = q.id;
    if (!sure || this.seen?.id === q.id) return;
    this.seen = q;
    if (!q.tell || this.map.by || this.told?.id === q.id && now - this.told.at < 15000) return;
    this.told = { id: q.id, at: now }; this.zoneOff = now + 2400;
    const [name, sub] = this.zone.children; name.textContent = q.name; sub.textContent = q.sub; this.zone.classList.add("on");
  }
  place(now, w, W, H) {
    const all = [], near = (x, z) => Math.hypot(x - w.x, z - w.z);
    for (const q of this.signs.values()) this.aim(q, this.over(q, w, W), all, W, H, q.k === w.room);
    for (const o of this.map.rooms.values()) {
      const close = near(o.r.x, o.r.z) < WHO_HOT + (o.r.annex ? 30 : 10);
      for (const p of o.crew.values()) {
        if (p.led) { const q = this.people.get(p); if (q) this.hide(q); continue; }
        const { x, z } = p.group.position, d = close || p.on || p.party ? near(x, z) : 99, q = d < WHO_HOT ? this.name(p) : this.people.get(p);
        if (!q) continue;
        if (d > q.far || w.fly.high && w.up > 12 && !q.hot) { this.hide(q); continue; }
        if (now >= q.look) { q.wall = w.blocked(x, z); q.look = now + 150 + Math.random() * 60; }
        if (q.wall) this.hide(q); else this.aim(q, w.see(x, p.on ? 3.1 + p.group.position.y : p.top - 0.35, z), all, W, H);
      }
    }
    const l = this.map.marcel; if (l && w.drive?.on && !w.drive.own && l.inside) { if (this.friend) this.hide(this.friend); } else if (l) {
      const q = this.friend ||= { out: true, look: 0, hot: "", el: h("span", { class: "walk-who gone" }, "Marcel") }, g = l.me.group.position; if (!q.el.parentNode) this.tags.append(q.el);
      if (l.gone || l.high || near(g.x, g.z) > WHO_MARCEL) this.hide(q); else { if (now >= q.look) { q.wall = w.blocked(g.x, g.z); q.look = now + 170; } if (q.wall) this.hide(q); else this.aim(q, w.see(g.x, l.top, g.z), all, W, H); }
    }
    for (const b of this.map.cats?.all || []) {
      const q = (this.pets ||= new Map()).get(b.kind) || this.pets.set(b.kind, { out: true, look: 0, hot: "", el: h("span", { class: "walk-who gone" }, NAMES[b.kind]) }).get(b.kind); if (!q.el.parentNode) this.tags.append(q.el);
      if (w.drive?.on || w.fly.high || near(b.x, b.z) > WHO_FAR) this.hide(q); else { if (now >= q.look) { q.wall = w.blocked(b.x, b.z); q.look = now + 190; } if (q.wall) this.hide(q); else this.aim(q, w.see(b.x, b.y + b.top, b.z), all, W, H); }
    }
    const font = (q, f) => { if (f !== q.f) q.el.style.fontSize = `${q.f = f}px`; }, fresh = all.filter((q) => (q.sign ? !q.unit : !q.size));
    for (const q of fresh) if (q.sign) font(q, FONTS[0]);
    for (const q of fresh) { const s = [q.el.offsetWidth, q.el.offsetHeight]; if (q.sign) q.unit = s.map((n) => n / q.f); else q.size = s; }
    all.sort((a, b) => !!a.sign - !!b.sign || !a.sign && !a.hot - !b.hot || a.d - b.d);
    const ease = this.map.walk.calm?.matches ? 1 : 1 - Math.exp(-clamp(now - (this.last || 0), 0, 1000) / 140); this.last = now;
    for (const q of all) if (q.sign) {
      const to = q.k === w.room ? 1 : 0; q.pin += (to - q.pin) * (q.out !== false ? 1 : ease); if (Math.abs(q.pin - to) < 0.01) q.pin = to;
      q.px = lerp(clamp(400 / q.d, 16, 46), 34, q.pin); font(q, FONTS.find((n) => n >= q.px));
    }
    this.shut = this.ring.up ? this.ring.box() : null;
    this.board = this.wallRect(w);
    this.low = (this.low || 0) + ((this.zone.classList.contains("on") ? 112 : 0) - (this.low || 0)) * ease;
    const taken = [[0, 0, this.map.w, TOP], this.phone.up ? [0, H - this.phone.body.offsetHeight - 110, HAND, H] : this.chart.hidden ? [0, 0, 0, 0] : [16, H - this.mh - 28, this.mw + 32, H]]; if (!this.map.by) { const m = W > 1700 ? W / 2 : ((this.chart.hidden ? 16 : this.mw + 44) + W - 16) / 2; taken.push([m - 450, H - 62, m + 450, H]); }
    taken.push(...this.map.report?.rects || [], ...this.map.site?.rects || [], ...this.map.follow?.rects || []);
    for (const q of this.edges.values()) if (q.box) taken.push(q.box);
    for (const q of all) {
      if (q.sign) { this.float(q, w, W, taken, ease); continue; }
      const k = clamp(1.06 - q.d * 0.014, 0.74, 1), sw = q.size[0] * k, sh = q.size[1] * k, x = clamp(q.x - sw / 2, 8, W - 8 - sw), y = Math.max(q.y - sh, q.hot ? TOP + 2 : 0);
      const spots = [0, -sh - 3, -2 * sh - 6, sh + 3, ...(q.hot ? [3, 4, 5].map((n) => -n * (sh + 3)) : [])].map((v) => [x, y + v, x + sw, y + v + sh]);
      const spot = spots.find((r) => !taken.some((t) => r[0] < t[2] && t[0] < r[2] && r[1] < t[3] && t[1] < r[3])) || (q.hot && !hits(spots[0], this.map.report?.rects[1]) ? spots[0] : null);
      if (!spot || this.covers(...spot)) { this.hide(q); continue; }
      taken.push(spot);
      const css = `translate(${spot[0].toFixed(1)}px, ${spot[1].toFixed(1)}px) scale(${k.toFixed(3)})`;
      if (css !== q.css) q.el.style.transform = q.css = css;
      if (q.out !== false) { q.out = false; q.el.classList.remove("gone"); }
    }
  }
  float(q, w, W, taken, ease) {
    const k = q.px / q.f, sw = q.unit[0] * q.px, sh = q.unit[1] * q.px, fresh = q.out !== false, top = TOP + 6;
    const x = clamp(lerp(q.x, W / 2, q.pin) - sw / 2, 8, Math.max(8, W - 8 - sw)), y0 = lerp(Math.max(q.y - sh, top), top + this.low, q.pin); let y = y0;
    for (let i = 0; i < 14; i++) { const t = taken.find((t) => x < t[2] + 6 && t[0] < x + sw + 6 && y < t[3] + 3 && t[1] < y + sh + 3); if (!t) break; y = t[1] - sh - 4; }
    if (y < top - 1) { if (!q.hot && q.k !== w.room || hits([x, y0, x + sw, y0 + sh], this.map.report?.rects[1])) return this.hide(q); y = y0; }
    if (this.covers(x, y, x + sw, y + sh)) return this.hide(q);
    q.up += (y - y0 - q.up) * (fresh ? 1 : ease); if (Math.abs(y - y0 - q.up) < 0.3) q.up = y - y0;
    taken.push([x, y, x + sw, y + sh]);
    const css = `translate(${x.toFixed(1)}px, ${(y0 + q.up).toFixed(1)}px) scale(${k.toFixed(3)})`;
    if (css !== q.css) q.el.style.transform = q.css = css;
    if (fresh) { q.out = false; q.el.classList.remove("gone"); }
  }
  covers(x0, y0, x1, y1) { return [this.shut, ...this.board || []].some((r) => r && x0 < r[2] && r[0] < x1 && y0 < r[3] && r[1] < y1); }
  aim(q, at, all, W, H, mine) {
    if (mine && at) { q.x = at.x; q.y = at.y; q.d = at.d; all.push(q); return; }
    const side = q.hot && !(q.sign && at?.d < SIGN_BY) ? 40 : 0;
    if (!at || at.x < side || at.x > W - side || at.y < (q.hot ? -H : 0) || at.y > H) return this.hide(q);
    q.x = at.x; q.y = at.y; q.d = at.d; all.push(q);
  }
  hide(q) { if (q.out !== true) { q.out = true; q.el.classList.add("gone"); } }
  point(w, W, H) {
    const want = [];
    for (const x of this.list) {
      if (!x.o || x.p?.led || x.k === w.room && !x.p || x.k !== w.room && this.signs.get(x.k)?.out === false || this.people.get(x.p)?.out === false) continue;
      const q = x.p && !x.p.on ? x.p.home : x.p ? x.p.group.position : x.o.r, dx = q.x - w.x, dz = q.z - w.z, turn = Math.atan2(dx, -dz) - w.yaw;
      want.push({ x, d: x.id === this.lead ? -1 : Math.hypot(dx, dz), left: Math.sin(turn) < 0 });
    }
    want.sort((a, b) => a.d - b.d); want.length = Math.min(want.length, EDGES);
    const keep = new Set(want.map((e) => e.x.id)), rows = [0, 0], say = this.map.report?.rects[1], down = [0, 0], count = [0, 1].map((i) => want.filter((e) => e.left === !i).length);
    for (const [id, q] of this.edges) if (!keep.has(id)) { q.el.remove(); this.edges.delete(id); }
    for (const e of want) {
      const { x, left } = e, st = kind(x.s), sig = [st, left, x.s.name, x.text, x.o.r.title || x.o.r.name].join("\n"), side = left ? 0 : 1;
      let q = this.edges.get(x.id);
      if (!q) { this.edges.set(x.id, q = { el: h("button", { type: "button", title: "Take me there", onclick: press(() => this.map.walk.lead(this.edges.get(x.id)?.s || x.s)) }) }); this.edge.append(q.el); }
      q.s = x.s;
      if (sig !== q.sig) {
        q.sig = sig; q.size = null; q.el.className = `walk-edge ${st}${left ? "" : " right"}`;
        q.el.replaceChildren(arrow(left), h("span", {}, h("b", {}, x.s.name), h("span", {}, `${x.text}, in ${x.o.r.title || x.o.r.name}`)));
      }
      q.size ||= [q.el.offsetWidth, q.el.offsetHeight];
      const [w0, h0] = q.size, X = left ? 16 : W - 16 - w0; let Y = down[side] + Math.round((left && !this.chart.hidden ? (TOP + H - this.mh - 28) / 2 : H / 2) + (rows[side]++ - count[side] / 2) * 56); if (hits([X, Y, X + w0, Y + h0], say)) { down[side] += say[3] + 10 - Y; Y = say[3] + 10; }
      const css = `translate(${X}px, ${Y}px)`;
      q.box = [X - 4, Y - 4, X + w0 + 4, Y + h0 + 4];
      if (css !== q.css) q.el.style.transform = q.css = css;
    }
  }
  fit() {
    const k = clamp(Math.min(this.map.w / 1536, this.map.hh / 760), 0.7, 1);
    [this.mw, this.mh] = MINI.map((n) => Math.round(n * k)); this.pic = null; this.miniSig = "";
    this.mini.style.width = `${this.mw}px`; this.mini.style.height = `${this.mh}px`; this.phone.fit(); for (const e of [this.el, this.map.follow?.el]) e?.style?.setProperty("--walk-mini", `${this.chart.hidden ? 16 : this.mw + 44}px`);
  }
  scale(w) { return PX / (1 + (w.fly.on ? w.up : 0) / 28); }
  steedAt(w) {
    const b = w.ride.horse; if (!b || w.ride.on) return null;
    const S = this.scale(w), dx = (b.x - w.x) * S, dz = (b.z - w.z) * S, k = Math.max(1, Math.abs(dx) / (this.mw / 2 - 14), Math.abs(dz) / (this.mh / 2 - 14));
    return [this.mw / 2 + dx / k, this.mh / 2 + dz / k].map((v) => Math.round(v * 2) / 2);
  }
  carAt(w, own = false) {
    const q = !(w.drive?.on && !!w.drive.own === own) && (own ? this.map.mine : this.map.marcel)?.auto; if (!q) return null;
    const S = this.scale(w), dx = (q.x - w.x) * S, dz = (q.z - w.z) * S, k = Math.max(1, Math.abs(dx) / (this.mw / 2 - 14), Math.abs(dz) / (this.mh / 2 - 14));
    return [this.mw / 2 + dx / k, this.mh / 2 + dz / k].map((v) => Math.round(v * 2) / 2);
  }
  paintMini(w) {
    if (this.chart.hidden) return;
    const { P } = this.map, { mw, mh } = this, g = w.guide, px = Math.min(2, window.devicePixelRatio || 1), sig = [this.steedAt(w), this.carAt(w), this.carAt(w, true), w.x.toFixed(2), w.z.toFixed(2), w.yaw.toFixed(2), this.scale(w).toFixed(2), g ? `${this.lead}${g.path?.length}${g.path?.[0]}` : ""].join();
    if (this.pic?.P !== P || this.pic.px !== px) this.pic = this.survey(P, px); else if (sig === this.miniSig) return;
    this.miniSig = sig;
    const c = this.mini.getContext("2d"), { x0, z0, img, names } = this.pic, S = this.scale(w), X = (x) => mw / 2 + (x - w.x) * S, Y = (z) => mh / 2 + (z - w.z) * S;
    c.setTransform(px, 0, 0, px, 0, 0); c.fillStyle = GRASS; c.fillRect(0, 0, mw, mh); c.drawImage(img, X(x0), Y(z0), img.width / px * S / PX, img.height / px * S / PX);
    const half = Math.atan(Math.tan(EYE_FOV / 2) * this.map.w / this.map.hh), a = w.yaw - Math.PI / 2;
    c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.moveTo(mw / 2, mh / 2); c.arc(mw / 2, mh / 2, 76, a - half, a + half); c.fill();
    if (g?.path?.length > 1) {
      const p = g.path; let next = 1, best = Infinity;
      for (let i = 1; i < p.length; i++) {
        const [x, z] = p[i - 1], u = p[i][0] - x, v = p[i][1] - z, k = clamp(((w.x - x) * u + (w.z - z) * v) / (u * u + v * v || 1), 0, 1), d = Math.hypot(x + u * k - w.x, z + v * k - w.z);
        if (d < best) { best = d; next = i; }
      }
      c.strokeStyle = LINE; c.lineWidth = 3.5; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(mw / 2, mh / 2); for (const [x, z] of p.slice(next)) c.lineTo(X(x), Y(z)); c.stroke();
    }
    for (const q of this.map.marks || []) { const x = X(q.x), y = Y(q.z); if (Math.min(x, y, mw - x, mh - y) > 13) badge(c, q, x, y); }
    const at = this.steedAt(w);
    if (at) {
      c.save(); c.translate(...at); c.beginPath(); c.arc(0, 0, 12, 0, 7); c.fillStyle = "#B0663A"; c.fill(); c.strokeStyle = "#0B0D10"; c.lineWidth = 1.5; c.stroke(); c.fillStyle = "#FFFFFF"; c.fill(this.horse ||= new Path2D(HORSE)); c.restore();
    }
    for (const own of [false, true]) {
      const cab = this.carAt(w, own); if (!cab) continue;
      c.save(); c.translate(...cab); c.beginPath(); c.arc(0, 0, 12, 0, 7); c.fillStyle = own ? PAINT : "#D8080C"; c.fill(); c.strokeStyle = "#0B0D10"; c.lineWidth = 1.5; c.stroke(); c.fillStyle = "#FFFFFF"; c.fill(this.wagon ||= new Path2D(CAR)); c.beginPath(); c.arc(-4, 2.8, 2, 0, 7); c.arc(4, 2.8, 2, 0, 7); c.fill(); c.restore();
    }
    const pins = this.list.filter((x) => x.o).reverse().map((x) => { const q = x.p?.home || x.o.r, dx = X(q.x) - mw / 2, dz = Y(q.z) - mh / 2; return { dx, dz, far: Math.max(Math.abs(dx) / (mw / 2 - RIM), Math.abs(dz) / (mh / 2 - RIM)), color: HOT[kind(x.s)] }; });
    const pin = ({ dx, dz, far, color }) => {
      const k = Math.max(1, far); c.save(); c.translate(mw / 2 + dx / k, mh / 2 + dz / k); c.beginPath();
      if (far > 1) { c.rotate(Math.atan2(dz, dx)); c.arc(0, 0, 6, 0.75, Math.PI * 2 - 0.75); c.lineTo(11, 0); c.closePath(); } else c.arc(0, 0, 6, 0, 7);
      c.fillStyle = color; c.fill(); c.strokeStyle = "#0B0D10"; c.lineWidth = 2; c.stroke(); c.restore();
    };
    for (const q of pins) if (q.far <= 1) pin(q);
    c.font = this.font; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    if (!globalThis.demoOn) for (const q of names) {
      const x = X(q.x), low = Y(q.z1), o = this.map.rooms.get(q.k), name = o ? o.r.title || o.r.name : "Assistant's office", hot = o?.live[0] && HOT[kind(o.live[0])];
      if (q.k && !o || S < PX * 0.7 && !hot || x < -q.wide / 2 || x > mw + q.wide / 2 || low < 8 || Y(q.z0) > mh) continue;
      if (q.name !== name) { q.name = name; q.l = this.fold(c, name, q.wide); q.w = Math.max(...q.l.map((t) => c.measureText(t).width)); }
      const y = Math.max(Y(q.z0) + 4, Math.min(low - 14 * q.l.length, 4));
      if (hot) { c.fillStyle = hot; c.beginPath(); c.roundRect(x - q.w / 2 - 4, y, q.w + 8, 14 * q.l.length + 3, 4); c.fill(); }
      q.l.forEach((t, i) => { if (!hot) { c.strokeStyle = "rgba(11,13,16,.85)"; c.lineWidth = 3.5; c.strokeText(t, x, y + 9 + i * 14); } c.fillStyle = hot ? "#1A1204" : "#FFFFFF"; c.fillText(t, x, y + 9 + i * 14); });
    }
    for (const q of pins) if (q.far > 1) pin(q);
    c.save(); c.translate(mw / 2, mh / 2); c.rotate(w.yaw); c.beginPath(); c.moveTo(0, -11); c.lineTo(8, 8); c.lineTo(0, 4); c.lineTo(-8, 8); c.closePath();
    c.strokeStyle = "#0B0D10"; c.lineWidth = 2.5; c.stroke(); c.fillStyle = "#FFFFFF"; c.fill(); c.restore();
  }
  fold(c, name, most) {
    const size = (t) => c.measureText(t).width, cut = (t) => { if (size(t) <= most) return t; while (t.length > 2 && size(`${t}…`) > most) t = t.slice(0, -1); return `${t}…`; };
    if (size(name) <= most) return [name];
    const two = [...name.matchAll(/[_\- ]/g)].map((m) => [name.slice(0, m.index + 1), name.slice(m.index + 1)]).filter((l) => l[1]).map((l) => [Math.max(...l.map(size)), l]).sort((a, b) => a[0] - b[0])[0];
    return (two ? two[1] : [name]).map(cut);
  }
  survey(P, px) {
    const far = P.track?.lap.box || P.box, [x0, z0, x1, z1] = P.box.map((v, i) => (i < 2 ? Math.min(v, far[i]) : Math.max(v, far[i]))), img = document.createElement("canvas"), c = img.getContext("2d"), names = [];
    this.font = `600 12px ${getComputedStyle(this.el).fontFamily}`; this.mini.width = Math.round(this.mw * px); this.mini.height = Math.round(this.mh * px);
    img.width = Math.ceil((x1 - x0 + 12) * PX * px); img.height = Math.ceil((z1 - z0 + 12) * PX * px);
    c.scale(PX * px, PX * px); c.translate(6 - x0, 6 - z0); c.fillStyle = GRASS; c.fillRect(x0 - 6, z0 - 6, x1 - x0 + 12, z1 - z0 + 12); c.lineJoin = "round";
    const area = (p, fill) => { c.beginPath(); for (const q of p) c.lineTo(...q); c.closePath(); c.fillStyle = fill; c.fill(); };
    const wall = (p, doors, color, wide) => {
      let end = []; c.strokeStyle = color; c.lineWidth = wide; c.lineCap = "round"; c.beginPath();
      for (const [a, b, u, v] of runs(p, doors)) { if (end[0] !== a || end[1] !== b) c.moveTo(a, b); c.lineTo(u, v); end = [u, v]; }
      c.stroke();
    };
    if (P.track) { const { lap, ramp } = P.track, a = lap.at(0, -7), b = lap.at(0, 7); c.beginPath(); for (const q of lap.p) c.lineTo(...q); c.closePath(); c.strokeStyle = "#59606A"; c.lineWidth = 14; c.stroke(); area(ramp.out, "#8F8C82"); c.beginPath(); c.moveTo(a.x, a.z); c.lineTo(b.x, b.z); c.strokeStyle = "#F4F2EC"; c.lineWidth = 2; c.stroke(); }
    for (const p of P.paths) area(M3.band(p), "#8F8C82");
    if (P.home) {
      const { x, z } = P.home, rect = ([a, b, u, v], fill) => area([[a, b], [u, b], [u, v], [a, v]], fill); for (const p of M3.yardOf(P)) area(p, "#8F8C82"); for (const q of rows(P.home)) rect(q, "#6A9A45"); for (const q of ROOFS) rect([x + q[0], z + q[1], x + q[2], z + q[3]], "#B4644A");
    }
    if (P.office) {
      const { x, z, w, d } = P.office; area(M3.terrace(P.office), "#8F8C82"); const p = [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]]; area(p, "#75503C"); wall(p, M3.officeDoors(P.office).map((q) => ({ s: M3.nearest(p, [q.x, q.z]).s, gap: q.gap })), "#D9B777", 0.9);
      names.push({ x, z0: z - d / 2, z1: z + d / 2, wide: w * PX });
    }
    for (const b of P.buildings) {
      area(b.out, "#CFC9BD"); if (P.market?.host === b.name) area(ring(P.market), "#6B6470");
      for (const q of b.halls) { area(q.rug, q.open ? "#A9AFB4" : M3.tint(q.color, 0.3, 0.42)); if (!q.bare) wall(q.out, q.doors, M3.tint(q.color, 0.6, 0.66), 0.7); }
      wall(b.out, b.gates, "#F1EEE7", 0.9);
    }
    for (const [k, o] of this.map.rooms) {
      const xs = o.shape.map((q) => q[0]), zs = o.shape.map((q) => q[1]), a = Math.min(...xs), b = Math.max(...xs);
      area(o.shape, "#9C7B59"); if (o.wall) wall(o.wall.p, o.wall.doors, "#9DBE86", 0.45);
      names.push({ k, x: (a + b) / 2, z0: Math.min(...zs), z1: Math.max(...zs), wide: Math.max(46, (b - a) * PX + 4) });
    }
    return { P, px, x0: x0 - 6, z0: z0 - 6, img, names };
  }
}
