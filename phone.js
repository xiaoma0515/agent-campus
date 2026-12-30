
const LOW = 104, TOP = 72;
const TALL = [340, 616];
const who = (s) => [s.host, s.id || s.ticket || s.name].join("\n");
export class Phone {
  constructor(map, change) {
    this.map = map; this.change = change; this.up = false; this.all = []; this.cur = null; this.at = 0;
    this.title = h("h2"); this.list = h("div", { class: "scroll" });
    this.body = h("div", { class: "phone-body", role: "region", "aria-label": "Phone: sessions waiting for you" }, h("div", { class: "phone-screen" }, h("div", { class: "phone-head" }, star(22), this.title), this.list));
    this.el = h("div", { class: "phone" }, this.body, h("img", { class: "phone-hand", src: "./hand.png", alt: "", draggable: "false" }));
  }
  fit() { this.body.style.height = `${Math.min(TALL[1], Math.max(TALL[0], this.map.hh - LOW - TOP))}px`; }
  sort() {
    const all = this.map.state?.sessions || [], pick = (f) => all.filter(f).sort((a, b) => b.t - a.t), open = (s) => who(s) === this.map.by && s.state === "done" && this.kept === who(s);
    return { ask: pick((s) => kind(s) === "blocked"), stuck: pick((s) => kind(s) === "stuck"), done: pick((s) => kind(s) === "fresh" || open(s)) };
  }
  count() { const { ask, stuck } = this.sort(); return ask.length + stuck.length; }
  toggle(on = !this.up) {
    if (on === this.up) return;
    this.up = on; this.el.classList.toggle("up", on);
    if (on) { this.cur = null; this.at = 0; this.sig = ""; this.data(); this.list.scrollTop = 0; } else if (this.el.contains(document.activeElement)) document.activeElement.blur();
    this.change();
  }
  data() {
    if (!this.up) return;
    const { ask, stuck, done } = this.sort(), { state } = this.map, now = state?.now || 0;
    this.all = [...ask, ...stuck, ...done];
    let i = this.all.findIndex((s) => who(s) === this.cur);
    if (i < 0) i = Math.min(this.at, this.all.length - 1);
    this.at = Math.max(0, i); this.cur = this.all[i] ? who(this.all[i]) : null;
    const sig = JSON.stringify([this.cur, this.map.by, this.all.map((s) => [who(s), s.name, s.project, kind(s), s.text, s.sudo, ago(s.t, now)])]);
    if (sig === this.sig) return;
    this.sig = sig;
    const where = (s) => (s.host === state.hosts?.[0]?.name ? s.project : `${s.project}, ${s.host}`), time = (s) => h("time", {}, ago(s.t, now));
    const one = (s, cls, ...kids) => h("button", { type: "button", class: `${cls}${who(s) === this.cur ? " cur" : ""}`, "aria-current": who(s) === this.map.by ? "true" : null, onclick: () => { this.cur = who(s); this.open(); } }, ...kids);
    const row = (s) => one(s, "row", mark[kind(s)](), h("div", { class: "mid" }, h("div", { class: "name" }, s.name), h("div", { class: "sub" }, [link(s) ? "" : "started in a terminal", where(s), s.text].filter(Boolean).join(", "))), time(s));
    const card = (s) => one(s, "ask", h("div", { class: "meta" }, h("span", { class: "who" }, h("b", {}, s.name), h("span", { class: "in" }, where(s))), time(s)), h("div", { class: "q" }, s.text || "Stopped, waiting for your reply"), s.sudo && h("div", { class: "scmd" }, s.sudo));
    const focus = this.list.contains(document.activeElement);
    this.title.textContent = ask.length ? `${ask.length} waiting for you` : "Nobody is waiting";
    this.list.replaceChildren(...[
      ask.length > 0 && h("div", { class: "asks" }, ask.map(card)),
      stuck.length > 0 && h("h3", { class: "group" }, "stuck"), ...stuck.map(row),
      done.length > 0 && h("h3", { class: "group" }, "just finished"), ...done.map(row),
      !this.all.length && h("p", { class: "phone-none" }, "All caught up. Enjoy the walk")].filter(Boolean));
    if (focus) this.list.querySelector(".cur")?.focus({ preventScroll: true });
  }
  step(d) {
    if (!this.all.length) return;
    this.at = Math.min(this.all.length - 1, Math.max(0, this.at + d)); this.cur = who(this.all[this.at]); this.data();
    const e = this.list.querySelector(".cur"), a = e.getBoundingClientRect(), b = this.list.getBoundingClientRect();
    if (this.at === 0) this.list.scrollTop = 0; else if (a.bottom > b.bottom - 24) this.list.scrollTop += a.bottom - b.bottom + 24; else if (a.top < b.top + 8) this.list.scrollTop += a.top - b.top - 8;
  }
  open() {
    const s = this.all.find((x) => who(x) === this.cur);
    if (!s) return;
    this.kept = who(s); this.map.walk.call(s); this.data();
  }
}
