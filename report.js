
import { BODY, climb } from "./map3d.js";
const SOON = 15 * 60e3, GAP = 10 * 60e3, FEW = 3;
const SETTLE = 600, PATIENT = 15e3, CHASE = 30e3;
const NEAR = 5.8, LEFT = 0.17, LOST = 13, STEP = 4.5;
const KEPT = "sec-heard", KEEP = 14 * 86400e3;
const TOP = 70, LOW = 72;
const calm = matchMedia("(prefers-reduced-motion: reduce)"), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const WEEK = "0123456", two = (n) => String(n).padStart(2, "0"), hm = (t) => { const d = new Date(t); return `${two(d.getHours())}:${two(d.getMinutes())}`; };
const PLACES = [5.8, 5, 6.6, 4.2, 7.4, 3.4, 2.7].flatMap((d) => [0.17, 0.27, 0.07, 0.4, -0.05, -0.2, -0.35, 0.55, -0.5].map((a) => [d, a])).sort((p, q) => Math.abs(p[0] - NEAR) * 0.5 + Math.abs(p[1] - LEFT) * 3 - Math.abs(q[0] - NEAR) * 0.5 - Math.abs(q[1] - LEFT) * 3);
export function clock(text = "", now = Date.now()) {
  const m = text.match(/(\d{1,2})\s*[:：]\s*(\d{2})(?:\s*[（(]?\s*(Z|UTC))?/i) || text.match(/(\d{1,2})\s*点\s*(半|\d{1,2}(?=\s*分))?()/), day = new Date(now), d = text.match(/(\d{1,2})\s*月\s*(\d{1,2})\s*[日号]/), w = text.match(/(?:周|星期)([一二三四五六日天])/);
  if (!m || /[明后昨]天/.test(text) || d && (+d[1] !== day.getMonth() + 1 || +d[2] !== day.getDate()) || w && WEEK.indexOf(w[1].replace("0", "0")) !== day.getDay()) return 0;
  let hour = +m[1]; const min = m[2] === "half" ? 30 : +(m[2] || 0);
  if (hour < 12 && /下午|晚上|傍晚/.test(text)) hour += 12;
  if (hour > 23 || min > 59) return 0;
  return m[3] ? new Date(now).setUTCHours(hour, min, 0, 0) : new Date(now).setHours(hour, min, 0, 0);
}
const pairs = (t) => new Set((t.toLowerCase().match(/[\p{L}\p{N}_]+/gu) || []).flatMap((w) => [...w].slice(1).map((c, i) => [...w][i] + c)));
export function same(a, b) {
  if (a.since || b.since) return a.key === b.key;
  if (a.host !== b.host || a.dir !== b.dir || a.due && b.due && Math.abs(a.due - b.due) > 6 * 3600e3) return false;
  const p = pairs(a.text), q = pairs(b.text), n = [...p].filter((x) => q.has(x)).length;
  return n > 0 && n >= 0.3 * (p.size + q.size);
}
export class Report {
  constructor(map) {
    Object.assign(this, { map, items: null, known: [], later: [], visit: null, quiet: 0, arrived: 0, still: 0, wait: 0, rects: [] });
    try { this.heard = JSON.parse(localStorage.getItem(KEPT)) || []; } catch { this.heard = []; }
    this.tag = h("div", { class: "sec-tag" }, "Assistant", this.more = h("span")); this.box = h("section", { class: "sec-say", role: "status", "aria-label": "The assistant says" });
    this.el = h("div", { class: "map-report" }, this.box, this.tag); this.tag.hidden = this.box.hidden = true;
    for (const t of ["pointerdown", "pointerup", "click", "dblclick"]) this.box.addEventListener(t, (e) => e.stopPropagation());
    setInterval(() => { if (map.active && map.sec && (this.visit || this.next(Date.now()))) map.wake(); }, 1000);
  }
  data(today = []) {
    const now = Date.now(); this.items = today.map((x) => ({ ...x, due: clock(x.time, now) }));
    this.first ??= (this.known = [...this.items], true);
    const v = this.visit; if (!v) return;
    v.items = v.items.map((x) => this.items.find((y) => same(x, y))).filter(Boolean);
    if (!v.items.length && /come|stand/.test(v.phase)) this.go();
  }
  has(list, x) { return list.some((y) => same(x, y)); }
  next(now) {
    if (!this.items || globalThis.demoOn) return null;
    const all = this.items.filter((x) => !this.has(this.heard, x) && !this.later.some((l) => l.t > now && same(l.x, x))), soon = all.filter((x) => x.due > now && x.due - now <= SOON).sort((a, b) => a.due - b.due);
    if (soon.length) return { why: "soon", items: soon };
    if (this.arrived && now >= this.quiet) {
      const l = all.filter((x) => !x.due || x.due > now || x.since);
      if (l.length) return { why: "first", items: l.sort((a, b) => (a.due || Infinity) - (b.due || Infinity) || 0) };
    }
    if (now < this.quiet) return null;
    const l = all.filter((x) => (this.later.some((q) => same(q.x, x)) || !this.has(this.known, x) && !(x.since && now / 1000 - x.since < 60)) && (!x.due || x.due > now || x.since));
    return l.length ? { why: "new", items: l } : null;
  }
  done(items, how, now = Date.now()) {
    this.quiet = now + GAP; this.known.push(...this.visit?.all || items); this.later = this.later.filter((l) => !this.has(items, l.x));
    if (how === "later") this.later.push(...items.map((x) => ({ x, t: now + GAP })));
    else { this.heard = [...this.heard.filter((x) => x.t > now - KEEP), ...items.map(({ key, host, dir, text, since, due }) => ({ key, host, dir, text, since, due, t: now }))].slice(-200); localStorage.setItem(KEPT, JSON.stringify(this.heard)); }
  }
  enter() { this.visit = null; this.map.tour = null; this.arrived = 0; }
  landed() { this.arrived = Date.now(); this.wait = 0; }
  exit() { const v = this.visit; this.arrived = 0; if (v && /come|stand/.test(v.phase)) this.done(v.items, "later"); this.visit = null; this.map.tour = null; }
  reset() { this.visit = null; }
  get busy() { return !!this.visit; }
  hidden(x, z) { const w = this.map.walk; return w.on ? !w.shows({ x, z }) || w.blocked(x, z) : this.map.out({ x, z }); }
  spot() {
    const m = this.map, w = m.walk, g = w.land();
    if (!w.on) {
      for (const r of [0, 60, 120, 180, 250]) for (let i = 0; i < (r ? 12 : 1); i++) {
        const a = i * Math.PI / 6, [x, z] = m.ground0(m.w * 0.45 + Math.cos(a) * r, m.hh * 0.52 + Math.sin(a) * r * 0.7);
        if (g.open(x, z) && !g.inside[g.cell(x, z)] && this.alone(x, z)) return [x, z];
      }
      return null;
    }
    const side = w.hud.phone.up || w.hud.ring.up ? 1 : -1;
    for (const low of [false, true]) for (const [d, a] of PLACES) {
      const t = w.yaw + side * a, x = w.x + Math.sin(t) * d, z = w.z - Math.cos(t) * d;
      if (g.open(x, z) && (low || g.clear([w.x, w.z], [x, z], 0.3)) && !w.blocked(x, z) && this.alone(x, z)) return [x, z];
    }
    return null;
  }
  alone(x, z) { for (const p of this.map.crowd.all) if (p !== this.map.sec && !p.on && Math.hypot(p.group.position.x - x, p.group.position.z - z) < 1.1) return false; return true; }
  path(to) {
    const m = this.map, p = m.sec, { x, z } = p.group.position, min = m.walk.on ? 4 : 0, long = m.walk.on ? 26 : Infinity;
    if (!this.hidden(x, z)) { const way = m.way(p, [x, z], to); if (way && way.total < (m.walk.on ? 40 : Infinity)) return { way, s: 0 }; }
    const way = m.way(p, [p.home.x, p.home.z], to), at = way && way.p.findLastIndex(([a, b], i) => way.total - way.len[i] >= min && way.total - way.len[i] <= long && this.hidden(a, b));
    if (way && at >= 0) return { way, s: way.len[at] };
    return m.walk.on ? this.nook(p, to) : way && { way, s: 0 };
  }
  nook(p, to) {
    const m = this.map, w = m.walk, g = w.land(), l = [];
    for (const d of [9, 12, 16, 20]) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = [w.x + Math.sin(a) * d, w.z - Math.cos(a) * d]; if (g.open(...q) && !g.inside[g.cell(...q)] && this.hidden(...q) && this.alone(...q)) l.push([far(q, to), q]); }
    for (const [, q] of l.sort((a, b) => a[0] - b[0]).slice(0, 3)) { const r = m.way(p, q, to); if (r && r.total < 40) return { way: r, s: 0 }; }
    return null;
  }
  come(what, now) {
    const to = this.spot(), v = { ...what, all: what.items, items: what.items.slice(0, FEW), phase: "come", t: now, to };
    if (!to) return false;
    const r = calm.matches ? { way: null } : this.path(to);
    if (!r) return false;
    this.visit = v; this.arrived = 0; this.map.sec.shy = 0;
    if (r.way) this.set(r.way, r.s, now); else this.stand(now, to);
    return true;
  }
  set(way, s, now, speed = STEP) {
    const left = way.total - s, p = this.map.sec, on = this.map.walk.on; if (!on) speed = Math.max(6, left / 3.5);
    this.map.tour = { way, s0: s, end: way.total, t0: now, speed, report: true };
    const [a, b] = [way.p[Math.max(0, way.len.findIndex((l) => l >= s))], way.p[Math.min(way.p.length - 1, way.len.findIndex((l) => l >= s) + 1)]]; if (s) { p.group.position.set(a[0], climb(this.map.P, a[0], a[1]), a[1]); p.group.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); }
  }
  stand(now, at) { const v = this.visit, g = this.map.sec.group.position; this.map.tour = null; Object.assign(v, { phase: v.phase === "aside" ? "aside" : "stand", t: now, gone: 0 }); if (at) g.set(at[0], climb(this.map.P, ...at), at[1]); this.map.redraw = true; }
  go(why = "") {
    const v = this.visit, m = this.map, { x, z } = m.sec.group.position, way = !calm.matches && m.way(m.sec, [x, z], [m.sec.home.x, m.sec.home.z]);
    Object.assign(v, { phase: "leave", why }); m.redraw = true;
    if (!way) { this.visit = null; m.tour = null; return; }
    this.set(way, 0, performance.now()); m.wake();
  }
  ok() { const v = this.visit; if (!this.asking) return; this.done(v.items, "yes"); this.go(); }
  take(i = 0) {
    const v = this.visit, x = v?.items[i], m = this.map, w = m.walk; if (!this.asking || !x) return;
    const { s, k } = this.target(x); if (!s && !k) return;
    const now = Date.now(); this.done([x], "yes", now); for (const y of v.all) if (y !== x && y.due && y.due - now <= SOON) this.later.push({ x: y, t: now + GAP });
    if (!w.on) { this.go(); m.select(k); return; }
    if (s) { if (!w.guide || w.find(w.guide.s || {})[0] !== w.find(s)[0]) w.lead(s); } else w.leadRoom(k);
    v.phase = "aside"; const to = this.aside(), way = to && !calm.matches && m.way(m.sec, [m.sec.group.position.x, m.sec.group.position.z], to);
    if (way) this.set(way, 0, performance.now(), 2.5); else this.stand(performance.now(), to);
  }
  target(x) {
    const m = this.map, s = (m.state?.sessions || []).find((s) => s.host === x.host && (x.id ? s.id === x.id : x.ticket && s.ticket === x.ticket)), k = `${x.host}\n${x.dir}`;
    return { s: s && m.walk.find(s)[0] ? s : null, k: m.rooms.has(k) ? k : s ? m.roomOf(s) : null };
  }
  aside() {
    const w = this.map.walk, g = w.land(), { x, z } = this.map.sec.group.position, p = w.guide?.path || [], off = (a, b) => { let d = Infinity; for (let i = 1; i < p.length; i++) { const [q, r] = [p[i - 1], p[i]], u = r[0] - q[0], v = r[1] - q[1], k = clamp(((a - q[0]) * u + (b - q[1]) * v) / (u * u + v * v || 1), 0, 1); d = Math.min(d, Math.hypot(q[0] + u * k - a, q[1] + v * k - b)); } return d; };
    if (off(x, z) > 1.4) return null;
    const l = [], turn = (a, b) => { const t = Math.atan2(a - w.x, w.z - b) - w.yaw; return Math.abs(Math.atan2(Math.sin(t), Math.cos(t))); };
    for (const d of [1.6, 2.2, 3]) for (let i = 0; i < 12; i++) { const a = x + Math.sin(i * Math.PI / 6) * d, b = z + Math.cos(i * Math.PI / 6) * d; if (g.open(a, b) && off(a, b) > 1.4 && g.clear([x, z], [a, b], 0.3) && Math.hypot(a - w.x, b - w.z) > 2) l.push([d - 6 * Math.min(0.5, turn(a, b)), [a, b]]); }
    return l.sort((p, q) => p[0] - q[0])[0]?.[1] || null;
  }
  get waiting() {
    const m = this.map, a = document.activeElement; return !!(m.by || m.hire?.up || m.aiming || m.site?.ask || m.site?.over || m.marcel?.duel?.on || m.walk.on && (m.walk.hud.phone.up || m.walk.hud.ring.up || m.walk.fly.on || m.walk.drive?.on) || document.querySelector("dialog[open]") || a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type !== "range");
  }
  get asking() { return this.visit?.phase === "stand" && !this.waiting; }
  get takesE() { const v = this.visit; return this.asking && v.items.length === 1 && this.can(v.items[0]); }
  can(x) { const { s, k } = this.target(x); return !!(s || k); }
  step(now) {
    const m = this.map, w = m.walk, p = m.sec, g = p.group, on = w.on;
    if (!this.visit) {
      if (!m.came || w.dive || m.moving || m.aiming || !m.active) return null;
      const busy = on && (w.vx || w.vz || w.auto || w.leap || w.ride?.v); if (busy) this.still = now;
      const t = Date.now(), what = this.next(t);
      if (!what) { this.wait = 0; if (this.items) this.arrived = 0; return null; }
      this.wait ||= now;
      if (now < (this.retry || 0) || on && now - this.still < SETTLE && now - this.wait < PATIENT || now - this.wait < 1200) return null;
      this.retry = now + 3000;
      if (!this.come(what, now)) return null;
      this.wait = 0;
    }
    this.clear(now);
    const v = this.visit, q = m.tour, t = calm.matches ? 0.4 : now / 1000; p.eye = m.eye;
    g.scale.setScalar(BODY * 1.18 * clamp(14 / m.ppm, 1, 1.9));
    if (q) {
      const s = q.s0 + (now - q.t0) / 1000 * q.speed, at = [g.position.x, g.position.z];
      if (v.phase === "leave" && (s >= q.end || s - q.s0 > 3 && this.hidden(...at) || s - q.s0 > 40 && on)) { this.visit = null; m.tour = null; m.redraw = true; return "awake"; }
      if (s >= q.end) this.stand(now, q.way.p.at(-1)); else { m.stride(p, q.way, s, q.speed); p.walk(s * 1.2); }
      if (v.phase === "come" && on && now - (v.look || 0) > 600) {
        v.look = now; const d = Math.hypot(v.to[0] - w.x, v.to[1] - w.z);
        if (now - v.t > CHASE) { this.done(v.items, "later"); this.go("later"); return "awake"; }
        if (d > 9 || d < 2.4 || this.hidden(...v.to)) { const to = this.spot(), r = to && this.path(to); if (r) { v.to = to; this.set(r.way, r.s, now); } }
      }
      return "awake";
    }
    const out = m.out(g.position), d = Math.hypot(g.position.x - w.x, g.position.z - w.z); m.face(p, true, out);
    if (v.phase === "aside") { if (now - v.t > 6000 || d > 9) this.go(); p.note(t, calm.matches); return calm.matches ? "" : "awake"; }
    if (this.asking) p.report(t, calm.matches); else p.note(t, calm.matches);
    const lost = on ? d > LOST || w.blocked(g.position.x, g.position.z) : out; v.gone = lost || out ? v.gone || now : 0;
    if (v.gone && now - v.gone > (lost ? 1200 : 20e3)) { this.done(v.items, "later"); this.go("later"); }
    return out || calm.matches ? "" : "awake";
  }
  clear(now) {
    const v = this.visit, m = this.map, w = m.walk, up = w.on && w.hud.ring.up, { x, z } = m.sec.group.position; if (up === !!v.cast) return;
    v.cast = up; if (!up || !/come|stand/.test(v.phase)) return;
    const [a, b] = v.phase === "come" ? v.to : [x, z], t = Math.atan2(a - w.x, w.z - b) - w.yaw; if (Math.sin(t) > 0.1) return;
    const to = this.spot(), way = to && !calm.matches && m.way(m.sec, [x, z], to); if (!to) return;
    v.to = to; if (way) { Object.assign(v, { phase: "come", t: now, look: now }); this.set(way, 0, now); } else this.stand(now, to);
  }
  words(v) {
    const now = Date.now(), one = v.items[0], on = this.map.walk.on, sub = (x) => [x.due ? hm(x.due) : "", x.since ? `waiting for ${ago(x.since, now / 1000)}` : "", x.project].filter(Boolean).join(", "), n = v.all.length;
    if (v.items.length === 1) {
      const at = one.due && one.due - now <= SOON ? one.due : 0, t = at && hm(at), left = Math.ceil((at - now) / 60e3);
      return { title: at ? `${left > 0 ? `In ${left} min` : "It's time"}, ${one.text.includes(t) ? "" : `${t} `}${one.text}` : one.text, why: one.why, sub: at ? "" : sub(one), go: this.can(one) ? (on ? "Take me there" : "Show the project") : "" };
    }
    return { title: v.why === "soon" ? `${n} things are due soon` : v.why === "new" ? `New: ${n} things need you` : n > FEW ? `Today: ${n} things. The urgent ones first: ${FEW}` : `Today: ${n} things need you`, rows: v.items.map((x) => [x.text, sub(x), this.can(x)]) };
  }
  fill(v) {
    const q = this.words(v), on = this.map.walk.on, sig = JSON.stringify([q, on]);
    if (sig === this.sig) return;
    this.sig = sig; this.size = null;
    const key = (t) => on && h("kbd", {}, t), press = (f) => (e) => { e.currentTarget.blur(); f(); if (on) this.map.walk.mouse?.grab(); this.map.wake(); }, ok = h("button", { type: "button", onclick: press(() => this.ok()) }, key("F"), "Got it");
    this.box.replaceChildren(svg(26, 30, { class: "tail", viewBox: "0 0 26 30", height: 30 }, ["path", { d: "M26 2C18 12 10 17 1 20 11 22 19 23 26 28Z", fill: "#FFF" }]), h("h2", {}, q.title),
      ...(q.rows ? [h("ul", {}, q.rows.map(([t, sub, can], i) => h("li", {}, h("button", { type: "button", disabled: !can, onclick: press(() => this.take(i)) }, on && can ? key(String(i + 1)) : h("i"), h("span", {}, h("b", {}, t), h("small", {}, sub)))))), h("div", { class: "last" }, h("span", {}, on ? "Press a number to go there" : "Click one to see the project"), ok)]
        : [q.why && h("p", {}, q.why), q.sub && h("p", { class: "sub" }, q.sub), h("div", { class: "does" }, q.go && h("button", { type: "button", class: "main", onclick: press(() => this.take()) }, key("E"), q.go), ok)].filter(Boolean)));
  }
  paint(now) {
    const m = this.map, v = m.sec && !m.walk.dive ? this.visit : null, on = m.walk.on, W = m.w - (on && m.by ? 472 : 0), H = m.hh; let top = null, face = null; this.rects = [];
    if (v) {
      const { x, z } = m.sec.group.position, k = m.sec.group.scale.x;
      if (on && now >= (this.peek || 0)) { this.wall = m.walk.blocked(x, z); this.peek = now + 150; }
      const at = (y) => { const [a, b] = m.at(x, y, z); return a > -200 && a < W + 200 && b > -400 && b < H + 200 ? [a, b] : null; };
      if (!on || !this.wall) { top = at(k * (on ? 1.87 : 1.62)); face = at(k * (on ? 1.55 : 1.35)); }
      if (on && top && m.walk.hud.covers(top[0] - 60, top[1] - 27, top[0] + 60, top[1])) top = null;
    }
    const say = !!(top && face && this.asking), more = v?.phase === "leave" && v.why === "later" ? "Back in 10 minutes" : v?.phase === "stand" && this.waiting ? "Waiting until you are done" : "";
    if (this.tag.hidden === !!top) this.tag.hidden = !top;
    if (this.more.textContent !== more) { this.more.textContent = more; this.wide = 0; }
    if (this.box.hidden === say) { this.box.hidden = !say; this.map.el.classList.toggle("told", say); }
    if (!top) return;
    this.wide ||= this.tag.offsetWidth; const css = (e, x, y) => { const t = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; if (e.at !== t) e.style.transform = e.at = t; };
    css(this.tag, top[0] - this.wide / 2, top[1] - 25); const high = Math.max(20, face[1] - top[1]), body = [top[0] - high * 1.6, top[1] - 27, top[0] + high * 1.6, top[1] + high * 6]; this.rects.push(body);
    if (!say) return;
    this.fill(v); const [w, hh] = this.size ||= [this.box.offsetWidth, this.box.offsetHeight], gap = high * 1.7 + 22, right = top[0] + gap + w <= W - 12 || top[0] - gap - w < 12 && top[0] < W / 2, x = clamp(right ? top[0] + gap : top[0] - gap - w, 12, Math.max(12, W - 12 - w)), y = clamp(face[1] - Math.min(hh * 0.55, 110), TOP, Math.max(TOP, H - LOW - hh));
    css(this.box, x, y); this.rects.push([x, y, x + w, y + hh]);
    if (this.flip !== right) { this.flip = right; this.box.classList.toggle("left", !right); }
    const t = `${Math.round(clamp(face[1] - y - 18, 14, hh - 44))}px`; if (this.tailAt !== t) this.box.style.setProperty("--tail", this.tailAt = t);
  }
  key(e) {
    if (!this.asking || this.tag.hidden) return false;
    const v = this.visit, n = v.items.length > 1 && /^(?:Digit|Numpad)([1-3])$/.exec(e.code)?.[1];
    if (e.code !== "KeyF" && !(e.code === "KeyE" && this.takesE) && !(n && v.items[n - 1])) return false;
    if (!e.repeat) { if (e.code === "KeyF") this.ok(); else this.take(n ? n - 1 : 0); this.map.wake(); }
    return true;
  }
}
