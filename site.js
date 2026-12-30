
const KEEP = 3;
const GROW = 260, SMALL = 0.05;
const SLOW = 6000, ASK = 2600;
const FAR = 7, TOP = 62, LOW = 74;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), bare = (url) => url.replace(/^https?:\/\//, "");
export class Sites {
  constructor(map) {
    Object.assign(this, { map, on: null, going: null, busy: false, ask: null, rects: [], frames: [] });
    this.calm = matchMedia("(prefers-reduced-motion: reduce)");
    this.box = h("section", { class: "sec-say", role: "status", hidden: true }); this.el = h("div", { class: "map-report" }, this.box);
    for (const t of ["pointerdown", "pointerup", "click", "dblclick"]) this.box.addEventListener(t, (e) => e.stopPropagation());
    this.sheet = h("div", { class: "site-sheet" }, h("div", { class: "site-wait" }, this.name = h("b"), this.where = h("span")));
    this.stage = h("div", { class: "site off" }, this.sheet, h("button", { class: "site-back", type: "button", onclick: () => this.close() }, h("kbd", {}, "Esc"), "Back to campus"));
    document.body.append(this.stage);
    this.left = () => { if (this.on && document.fullscreenElement !== this.stage) this.close(); }; document.addEventListener("fullscreenchange", this.left);
  }
  get over() { return !!(this.on || this.going); }
  of(s) { return this.map.walk.find(s)[1]?.r.sites || []; }
  get here() {
    const w = this.map.walk, p = !globalThis.demoOn && w.on && !w.dive && !w.fly.on && !w.hud.phone.up && !w.hud.ring.up && !this.map.by && !this.map.hire?.up && w.facing;
    return p && this.of(p.s).length ? p.s : null;
  }
  get near() {
    const m = this.map, w = m.walk, o = m.P?.office;
    return !!o && !globalThis.demoOn && w.on && !w.dive && !w.fly.on && !w.drive?.on && !w.hud.phone.up && !w.hud.ring.up && !m.by && !m.hire?.up && Math.abs(w.x - o.x) < o.w / 2 && Math.abs(w.z - o.z) < o.d / 2;
  }
  get tile() { const q = this.map.wall; return q?.on >= 0 && this.near ? q.sites[q.on] : null; }
  get hint() { const a = this.ask; return this.busy ? "Opening" : a ? (a.down ? "Try again" : "Close") : this.here ? "Open website" : this.tile ? `${this.map.wall.down.has(this.tile.url) ? "Retry" : "Open"} ${this.tile.name}` : ""; }
  key(e) {
    if (this.over) { if (e.key === "Escape") this.close(); return true; }
    const n = this.ask?.list && /^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1], x = n && this.ask.list[n - 1];
    if (x) { if (!e.repeat) this.go(this.ask.s, x); return true; }
    if (e.code !== "KeyB" || e.ctrlKey || e.metaKey || e.altKey || !this.hint) return false;
    if (!e.repeat) this.press();
    return true;
  }
  press() {
    const a = this.ask, s = this.here, t = !s && this.tile;
    if (a && (!s || s === a.s)) return a.down ? this.go(a.s, a.down) : this.hush();
    if (t) return this.go(null, t);
    if (!s) return;
    const l = this.of(s);
    if (l.length > 1) this.say({ s, list: l }); else this.go(s, l[0]);
  }
  async go(s, x) {
    if (this.busy || this.over) return;
    this.busy = true; this.map.wake();
    const r = await Promise.race([api("site?" + new URLSearchParams({ url: x.url })).catch(() => null), new Promise((r) => setTimeout(r, ASK))]);
    this.busy = false; this.map.wake();
    if (!this.map.walk.on || !this.map.active || this.map.by || this.map.hire?.up) return this.hush();
    if (!s && r) { this.map.wall?.mark(x.url, r.ok !== false); this.map.moved(); }
    if (r?.ok === false) return s && this.say({ s, down: x, why: r.why });
    this.hush();
    if (location.protocol === "https:" && x.url.startsWith("http:")) { open(x.url, "_blank", "noopener"); return; }
    this.show(s, x);
  }
  show(s, x) {
    const w = this.map.walk, l = this.frames;
    this.on = this.x = x; this.s = s; w.release(); w.still(); w.auto = null; w.mouse.settle();
    let f = l.find((q) => q.url === x.url);
    if (f) l.push(...l.splice(l.indexOf(f), 1));
    else {
      l.push(f = { url: x.url, el: h("iframe", { src: x.url, title: x.name, allow: "clipboard-read; clipboard-write" }) });
      const up = () => { f.el.classList.add("up"); if (this.on === x) this.enter(f.el); };
      f.el.addEventListener("load", up); setTimeout(up, SLOW); this.sheet.append(f.el);
      while (l.length > KEEP) l.shift().el.remove();
    }
    for (const q of l) q.el.classList.toggle("cur", q === f);
    this.name.textContent = x.name; this.where.textContent = `Opening ${bare(x.url)}`;
    this.stage.classList.remove("off", "bare"); this.move(false);
    if (f.el.classList.contains("up")) this.enter(f.el);
    const no = () => { if (this.on === x) this.stage.classList.add("bare"); };
    this.stage.requestFullscreen?.({ navigationUI: "hide" }).then(() => { if (this.on !== x) this.leave(); else this.left(); }, no) ?? no();
  }
  enter(el) { if (!document.querySelector("dialog[open]")) el.focus({ preventScroll: true }); }
  leave() { if (document.fullscreenElement === this.stage) document.exitFullscreen().catch(() => {}); }
  close(now = false) {
    if (!this.on) { if (now) this.going?.(); return; }
    this.on = null; this.leave(); document.activeElement?.blur(); window.focus();
    const done = this.going = () => { if (this.going !== done) return; this.going = null; this.stage.classList.add("off"); this.run?.cancel(); this.map.walk.mouse.settle(); this.map.wake(); };
    this.map.walk.mouse.hold(); this.map.wake();
    if (now) return done();
    this.move(true); this.run ? this.run.finished.then(done, () => {}) : done();
  }
  move(back) {
    this.run?.cancel(); this.run = null;
    if (this.calm.matches) return;
    const [x, y] = this.at() || [innerWidth / 2, innerHeight / 2], small = { transform: `translate(${x * (1 - SMALL)}px, ${y * (1 - SMALL)}px) scale(${SMALL})`, borderRadius: "240px" }, full = { transform: "none", borderRadius: "0" };
    this.run = this.sheet.animate(back ? [full, small] : [small, full], { duration: GROW, easing: back ? "cubic-bezier(.5,0,.8,.4)" : "cubic-bezier(.2,.7,.3,1)", fill: back ? "forwards" : "none" });
  }
  at() {
    const [p] = this.s ? this.map.walk.find(this.s) : [], v = !this.s && this.x && this.map.wall?.at(this.x.url), q = v ? this.map.walk.see(v.x, v.y, v.z) : p && this.map.walk.see(p.group.position.x, p.top - 0.9, p.group.position.z), b = this.map.canvas.getBoundingClientRect();
    return q && [clamp(q.x + b.left, 0, innerWidth), clamp(q.y + b.top, 0, innerHeight)];
  }
  say(a) {
    this.ask = a; this.size = null; this.map.el.classList.add("picking"); this.map.wake();
    const press = (f) => (e) => { e.currentTarget.blur(); f(); }, button = (cls, k, t, f) => h("button", { type: "button", class: cls, onclick: press(f) }, h("kbd", {}, k), t);
    this.box.setAttribute("aria-label", a.down ? `${a.down.name} is not running` : "Which website");
    this.box.replaceChildren(svg(26, 30, { class: "tail", viewBox: "0 0 26 30", height: 30 }, ["path", { d: "M26 2C18 12 10 17 1 20 11 22 19 23 26 28Z", fill: "#FFF" }]),
      ...(a.down ? [h("h2", {}, `${a.down.name} is not running`), h("p", {}, `${bare(a.down.url)} ${a.why}. I can have a look.`), h("div", { class: "does" }, link(a.s) ? button("main", "E", "Talk", () => { this.hush(); this.map.walk.talk(a.s); }) : null, button("", "B", "Try again", () => this.press()))]
        : [h("h2", {}, "Which website?"), h("ul", {}, a.list.map((x, i) => h("li", {}, h("button", { type: "button", onclick: press(() => this.go(a.s, x)) }, h("kbd", {}, String(i + 1)), h("span", {}, h("b", {}, x.name), h("small", {}, bare(x.url)))))))]));
  }
  hush() { if (!this.ask) return; this.ask = null; this.box.hidden = true; this.rects = []; this.map.el.classList.remove("picking"); this.map.wake(); }
  paint() {
    const a = this.ask, m = this.map, w = m.walk; this.rects = [];
    if (!a) return;
    const [p] = w.find(a.s), g = p?.group.position;
    if (!g || !w.on || w.dive || m.by || w.fly.on || w.hud.phone.up || w.hud.ring.up || Math.hypot(g.x - w.x, g.z - w.z) > FAR) return this.hush();
    const q = w.see(g.x, p.top - 0.7, g.z), show = !!q && q.x > -100 && q.x < m.w + 100;
    if (this.box.hidden === show) this.box.hidden = !show;
    if (!show) return;
    const [W, H] = this.size ||= [this.box.offsetWidth, this.box.offsetHeight], gap = clamp(390 / q.d, 70, 190), right = q.x + gap + W <= m.w - 12 || q.x - gap - W < 12, x = clamp(right ? q.x + gap : q.x - gap - W, 12, Math.max(12, m.w - 12 - W)), y = clamp(q.y - H * 0.4, TOP + 8, Math.max(TOP + 8, m.hh - LOW - H));
    const t = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; if (this.put !== t) this.box.style.transform = this.put = t;
    this.box.classList.toggle("left", !right); this.box.style.setProperty("--tail", `${Math.round(clamp(q.y - y - 18, 14, H - 44))}px`);
    this.rects.push([x, y, x + W, y + H]);
  }
}
