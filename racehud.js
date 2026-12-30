
import { HALF } from "./track.js";
import { terrace } from "./map3d.js";
const kbd = (t) => h("kbd", {}, t), SVG = "http://www.w3.org/2000/svg", put = (tag, o) => { const e = document.createElementNS(SVG, tag); for (const k in o) e.setAttribute(k, o[k]); return e; };
export const time = (v) => `${Math.floor(v / 60 + 1e-9)}:${(Math.floor(v % 60 * 10 + 1e-6) / 10).toFixed(1).padStart(4, "0")}`;
const ICON = { loaf: '<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-42 32 32)"><rect x="3" y="21" width="58" height="22" rx="11" fill="#D08F42"/><path d="M14 25l7 14M26 25l7 14M38 25l7 14" stroke="#F4DDAE" stroke-width="4.5" stroke-linecap="round"/></g></svg>', nos: '<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(24 32 32)"><rect x="27" y="3" width="10" height="9" rx="2" fill="#DCE4EC"/><rect x="19" y="12" width="26" height="48" rx="11" fill="#2D7FF0"/><rect x="19" y="30" width="26" height="11" fill="#F4EFE4"/></g></svg>' };
export class RaceHud {
  constructor(race) {
    this.race = race; this.sig = {};
    this.lap = h("span"); this.clock = h("b"); this.best = h("span"); this.gap = h("div", { class: "race-gap", hidden: true }); this.big = h("div", { class: "race-big", role: "status", hidden: true }); this.chart = h("div", { class: "race-chart", "aria-hidden": "true" });
    this.icon = h("div"); this.does = h("span"); this.item = h("div", { class: "race-item", hidden: true }, this.icon, h("span", {}, kbd("E"), this.does));
    this.card = h("div", { class: "race-card", hidden: true, role: "dialog", "aria-label": "Race track" }); this.dark = h("div", { class: "race-dark", "aria-hidden": "true" });
    this.panel = h("div", { class: "race-time" }, this.lap, this.clock, this.best); this.el = h("div", { class: "race-hud", hidden: true }, this.panel, this.gap, this.chart, this.item, this.big);
    race.map.walk.hud.el.append(this.el, this.card, this.dark);
    for (const t of ["pointerdown", "click", "dblclick"]) this.card.addEventListener(t, (e) => e.stopPropagation());
  }
  draw() {
    const { lap, map } = this.race, { P } = map, [x0, z0, x1, z1] = lap.box, pts = (p) => p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" "), svg = put("svg", { viewBox: `${x0 - 8} ${z0 - 8} ${x1 - x0 + 16} ${z1 - z0 + 16}` }), a = lap.at(0, -HALF - 6), b = lap.at(0, HALF + 6);
    for (const B of P.buildings) svg.append(put("polygon", { points: pts(B.out.filter((_, i) => i % 4 === 0)), fill: "#2B333D" })); svg.append(put("polygon", { points: pts(terrace(P.office)), fill: "#5A2F43" }), put("polygon", { points: pts(lap.p.filter((_, i) => i % 4 === 0)), fill: "none", stroke: "#E9ECF1", "stroke-width": 8, "stroke-linejoin": "round" }), put("line", { x1: a.x, y1: a.z, x2: b.x, y2: b.z, stroke: "#F06A9B", "stroke-width": 7 }));
    this.him = put("circle", { r: 10, stroke: "#11151B", "stroke-width": 4 }); this.me = put("circle", { r: 11, fill: "#3D7BFF", stroke: "#FFF", "stroke-width": 4.5 }); svg.append(this.him, this.me); this.chart.replaceChildren(svg);
  }
  text(e, v) { if (e.textContent !== v) e.textContent = v; }
  frame() {
    const { race: r } = this, { phase: p, kept: k } = r, solo = r.mode === "solo", on = r.active, hud = r.map.walk.hud.el;
    const dim = r.dark > 0 ? 1 - Math.abs(r.dark - 0.3) / 0.3 : 0; if (this.dim !== dim) this.dark.style.opacity = this.dim = dim;
    if (this.on !== on) { this.on = on; this.el.hidden = !on; hud.classList.toggle("racing", on); }
    this.cards(p); if (!on) return;
    const n = Math.min(r.n, solo ? 1e9 : 3), run = p === "run", v = Math.max(14, r.v || 0); this.text(this.lap, solo ? `Solo, lap ${n}` : `Lap ${n} of 3`); this.text(this.clock, time(run ? (solo ? r.clock - r.lapAt : r.clock) : 0)); const best = solo ? k.best : k.fast; this.text(this.best, best ? `Best lap ${time(best)}` : "No best lap yet");
    let gap = "", good = false; if (run && !solo && r.rival) { const d = r.s - r.rival.s, t = Math.abs(d) / v; good = d >= 0; gap = t < 0.05 ? "Side by side" : `${good ? "Ahead" : "Behind"} ${t.toFixed(1)} s`; } else if (run && solo) { const d = r.behind(); if (d != null) { good = d <= 0; gap = `Ghost: ${good ? "ahead" : "behind"} ${Math.abs(d).toFixed(1)} s`; } }
    if (!this.beat || r.t - this.beat > 0.2 || !gap !== this.gap.hidden) { this.beat = r.t; this.gap.hidden = !gap; this.text(this.gap, gap); this.gap.classList.toggle("good", good); }
    const it = run && !solo ? r.item : ""; if (this.held !== it) { this.held = it; this.item.hidden = !it; if (it) { this.icon.innerHTML = ICON[it]; this.does.textContent = it === "loaf" ? "Throw baguette" : "Nitro"; } }
    const [big, small] = run ? (r.t - r.at < 0.9 ? ["GO!", false] : r.lost ? ["No shortcuts. Press R to get back on track", true] : r.wrong > 1 ? ["Wrong way. Press R to turn around", true] : r.warn > 0 ? ["Baguette incoming! Press Space to dodge", true] : r.laps.length && r.t - r.flash < 2.2 ? [r.fresh ? `Best lap, ${time(r.laps.at(-1))}` : time(r.laps.at(-1)), true] : !solo && r.n === 3 && r.t - r.flash < 4 ? ["Final lap", true] : ["", false]) : p === "come" && !solo && r.rival ? ["Marcel is on his way", true] : ["", false];
    this.big.hidden = !big; this.text(this.big, big); this.big.classList.toggle("small", small);
    const a = r.lap.at(r.s, r.off), g = r.shade(), b = g ? r.lap.at(g[0], g[1]) : r.rival ? r.lap.at(r.rival.s, r.rival.off) : null; this.spot(this.me, a); this.him.style.display = b ? "" : "none"; if (b) { this.spot(this.him, b); this.him.setAttribute("fill", g ? "#9CC2FF" : "#F0332E"); }
  }
  spot(e, a) { e.setAttribute("cx", a.x.toFixed(1)); e.setAttribute("cy", a.z.toFixed(1)); }
  cards(p) {
    const { race: r } = this, asleep = p === "ask" && r.asleep, sig = p === "ask" ? `ask${r.turned}${asleep}${r.kept.best}${!r.map.marcel?.auto}` : p === "done" ? `done${r.asleep}` : "", hide = !!r.map.by || !!r.map.hire?.up; if (this.sig === sig + hide) return; this.sig = sig + hide; this.card.hidden = !sig || hide; if (!sig) return;
    const act = (fn) => (e) => { if (e.detail) e.currentTarget.blur(); fn(); };
    if (p === "ask") {
      if (r.turned) { this.card.replaceChildren(h("h2", {}, "You are facing the wrong way"), h("p", {}, "Turn around and stop facing the start gate")); return; }
      const opt = (k, a, b, fn, off) => h("button", { type: "button", disabled: off, onclick: act(fn) }, kbd(k), h("span", {}, h("b", {}, a), h("span", {}, b)));
      this.card.replaceChildren(h("h2", {}, "You are on the grid. How do you want to race?"), opt("E", "Three laps against Marcel", !r.map.marcel?.auto ? "His car is not on campus right now" : asleep ? "He does not race between 10 pm and 7 am" : "Pick up baguettes and nitro. First across the line wins", () => r.go("marcel"), asleep || !r.map.marcel?.auto), opt("R", r.kept.best ? "Solo, chase your own ghost" : "Solo", r.kept.best ? `The ghost is your best lap, now ${time(r.kept.best)}` : "Finish one lap and the next one has a ghost to chase", () => r.go("solo"))); return;
    }
    const { win, gap, mine, his, at, total } = r.card, low = Math.min(...mine, ...his), row = (name, l, all) => [h("b", {}, name), ...l.map((v) => h("span", { class: v === low ? "top" : "" }, v.toFixed(1))), h("b", {}, time(all))];
    this.card.replaceChildren(h("h2", {}, win ? `You won by ${gap.toFixed(1)} s` : `Marcel won by ${gap.toFixed(1)} s`), h("p", {}, win ? "He will be a bit faster next time" : "He will be a bit slower next time"), h("div", { class: "race-table" }, h("span"), ...["Lap 1", "Lap 2", "Lap 3", "Total"].map((t) => h("i", {}, t)), ...row("You", mine, at), ...row("Marcel", his, total)),
      h("div", { class: "race-more" }, h("button", { type: "button", class: "main", disabled: r.asleep, onclick: act(() => r.go("marcel")) }, kbd("E"), "Race again"), h("button", { type: "button", onclick: act(() => r.stop()) }, kbd("F"), "Leave")));
  }
}
