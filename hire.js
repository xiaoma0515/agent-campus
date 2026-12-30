
const W = 440, HERE = 5000, LOST = 90e3;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), EMPTY = { task: "", name: "", named: false, worktree: null };
const same = (p, q) => !!p && !!q && p.host === q.host && p.dir === q.dir, key = (p) => `${p.host}\n${p.dir}`, kbd = (t) => h("kbd", {}, t);
export const why = (t) => (/git repo/i.test(t) ? "This project is not a git repository. Untick the box below and try again." : t.replace(/^没能新建：/, "") || "No idea why. Try again");
export class Hire {
  constructor(map) {
    Object.assign(this, { map, up: false, room: null, picking: false, at: 0, err: "", all: null, asked: null, jobs: [], flash: null, lost: null, seat: null });
    this.el = h("section", { class: "hire", role: "dialog", "aria-label": "Hire an agent", hidden: true, onkeydown: (e) => this.key(e) });
    this.say = h("div", { class: "hire-say", role: "status", hidden: true }, h("div", {}, this.dot = h("i"), this.text = h("span")));
    this.paintPics = () => this.pics(); this.addPics = (files) => { if (!this.picking) this.add.addPics(files); };
  }
  open(k = null) {
    const m = this.map, w = m.walk, c = m.seatPick.aim();
    if (this.up) return this.focus();
    if (!m.P || w.dive || w.on && w.hud.ring.fly || m.site?.over) return;
    if (m.by) closeBeside();
    m.follow?.shut(false);
    m.site?.hush();
    if (w.on) { w.release(); w.auto = w.aim = w.fly.trip = null; w.hud.phone.toggle(false); w.hud.ring.toggle(false); w.lash(false); }
    this.err = ""; this.seat = c; this.gone = false;
    const f = form, l = this.lost, at_ = c ? c.k : w.on ? w.room : k, spot = m.rooms.get(at_), at = this.project(at_);
    if (l && !f.task.trim()) { this.restore(l); this.lost = null; }
    else if (at ? !same(at, f.project) : !f.task.trim()) Object.assign(f, { project: at, worktree: null });
    this.crown(spot?.r.boss && !spot.all.length && same(f.project, at) ? spot.r.boss : null);
    this.up = true; this.room = w.on ? null : k; this.ask(true);
    if (!w.on) { m.panel.hidden = true; m.fitCount(); m.tipAt(); }
    this.el.hidden = false; this.paint(!f.project); this.attach(); this.shift(); this.focus();
  }
  crown(boss) {
    const f = form, mine = this.boss && f.name === this.boss;
    if (boss ? !f.named || mine : mine) Object.assign(f, boss ? { name: boss, named: true } : { name: autoName(f.task), named: false });
    this.boss = boss;
  }
  where() { return !this.throne && form.project && this.map.rooms.has(key(form.project)) ? key(form.project) : null; }
  get throne() { return !!this.boss && form.name.trim() === this.boss; }
  sit(s) {
    const p = this.project(s.k); this.seat = s; this.gone = false;
    if (!same(p, form.project)) { this.crown(null); Object.assign(form, { project: p, worktree: null }); }
    this.about(); this.map.redraw = true; this.map.wake();
  }
  seatRow() {
    const k = this.where(), w = this.map.walk, s = this.seat, n = k ? this.map.seatPick.free(k).length : 0; this.sits.hidden = !k; if (!k) return;
    const [a, b] = s ? [w.on ? "The chair you point at" : "The chair you clicked", "Click another empty chair to change"] : !n ? ["No empty chair", "Any free chair"] : [this.gone ? "Someone just took that chair" : "Any free chair", this.gone ? "Click another one, or leave it to chance" : "Click an empty chair to pick one"];
    this.sitName.textContent = a; this.sitWhy.textContent = b; this.sitOff.hidden = !s; this.sits.classList.toggle("on", !!s);
  }
  book(o, saved = {}) {
    const k = `${o.host}\n${o.dir}`, out = { ...saved };
    this.jobs.forEach((job, n) => {
      if (job.seat?.k !== k) return;
      const id = o.all.find((s) => this.is(job, s))?.id, held = new Set([...o.crew].filter(([x]) => x !== id).map(([, p]) => p.seat));
      for (const [x, [i, gone]] of Object.entries(out)) if (!gone && x !== id) held.add(i);
      const q = o.spot(job.seat.i), far = (i) => { const e = o.spot(i); return Math.hypot(e.x - q.x, e.z - q.z); }, [i] = Array.from({ length: o.chairs }, (_, i) => i).filter((i) => !held.has(i)).sort((a, b) => far(a) - far(b));
      if (i !== undefined) out[id || `hiring ${n}`] = [i, 0];
    });
    return out;
  }
  is(job, s) { return s.host === job.project.host && (job.id ? s.id === job.id : s.name === job.call && !job.was.has(`${s.host}/${s.id}`)); }
  close(back = true) {
    if (!this.up) return;
    const m = this.map; this.up = false; this.el.hidden = true;
    if (this.el.contains(document.activeElement)) document.activeElement.blur();
    if (view?.paintPics === this.paintPics) { delete view.paintPics; delete view.addPics; }
    if (!m.walk.on && back && m.sel && !m.by) { m.panel.hidden = false; m.fitCount(); }
    this.shift(back);
  }
  shift(settle = true) { const { walk } = this.map; settle ? walk.hud.held() : walk.hud.tips(); this.map.wake(); }
  attach() { if (this.up && view?.name === "map") Object.assign(view, { paintPics: this.paintPics, addPics: this.addPics }); }
  focus() { (this.picking ? this.find : this.task).focus({ preventScroll: true }); }
  esc() { if (this.picking && form.project) { this.paint(false); this.focus(); } else this.close(); }
  place() {
    const m = this.map, o = this.up && !m.walk.on && m.rooms.get(this.room), css = this.el.style;
    if (!o) { css.left = css.top = ""; return; }
    const at = o.shape.map((p) => m.at(p[0], 0, p[1])), xs = at.map((p) => p[0]), ys = at.map((p) => p[1]), w = Math.min(W, m.w - 100), hh = this.el.offsetHeight, R = m.go.offsetLeft - 12, right = Math.max(...xs) + 26, left = Math.min(...xs) - 26 - w;
    css.left = `${Math.round(clamp(right + w <= R || left < 16 ? right : left, 16, R - w))}px`;
    css.top = `${Math.round(clamp((Math.min(...ys) + Math.max(...ys)) / 2 - hh * 0.4, 66, Math.max(66, m.hh - 16 - hh)))}px`;
  }
  ask(now = false) {
    if (this.asking || !now && this.all) return;
    this.asking = true;
    this.asked = api("projects").then((r) => {
      this.all = r.projects; const p = form.project && this.all.find((q) => same(q, form.project));
      if (p) form.project = p;
      if (this.up) this.picking ? this.draw() : this.about();
    }, () => {}).finally(() => { this.asking = false; });
  }
  project(k) {
    const o = k && this.map.rooms.get(k); if (!o) return null;
    const dir = o.r.home || o.dir, name = o.r.boss ? dir.split("/").at(-1) : o.r.name;
    return this.all?.find((p) => p.host === o.host && p.dir === dir) || { name, host: o.host, dir, path: dir, alive: o.live.length, ...(o.r.boss && { home: true }) };
  }
  title(p) { const r = this.map.rooms.get(key(p))?.r; return r?.title || r?.name || p.name; }
  rows() {
    const m = this.map, w = m.walk, q = this.find.value.trim().toLowerCase(), l = this.all || [...m.rooms].filter(([, o]) => !o.r.boss).map(([k]) => this.project(k));
    const out = l.map((p) => { const o = m.rooms.get(key(p)); return { p, name: this.title(p), far: w.on && o ? Math.hypot(o.exit.x - w.x, o.exit.z - w.z) : null }; }).filter(({ p, name }) => `${name} ${p.name} ${p.host} ${p.path}`.toLowerCase().includes(q));
    return w.on ? out.sort((a, b) => (a.far ?? 1e9) - (b.far ?? 1e9)) : out;
  }
  paint(picking) {
    this.picking = picking; this.at = 0;
    const head = h("div", { class: "hire-head" }, h("h2", {}, "Hire an agent"), h("button", { class: "icon", type: "button", "aria-label": "Close", title: "Close (Esc)", onclick: () => this.close() }, icon("x", 18)));
    this.el.replaceChildren(head, picking ? this.list() : this.card());
    if (picking) this.draw(); else { this.about(); this.pics(); }
    this.map.walk.hud.tips(); this.place();
  }
  list() {
    this.find = h("input", { type: "text", id: "hire-find", placeholder: "Type to find a project", autocomplete: "off", spellcheck: "false", oninput: () => { this.at = 0; this.draw(); } });
    this.ul = h("div", { class: "hire-rows" });
    return h("div", { class: "hire-pick" }, h("label", { for: "hire-find" }, "Which project"), h("div", { class: "hire-find" }, icon("find", 20), this.find), this.ul);
  }
  draw() {
    this.hits = this.rows(); this.at = clamp(this.at, 0, Math.max(0, this.hits.length - 1));
    this.ul.replaceChildren(...(this.hits.length ? this.hits.map(({ p, name, far }, i) => h("button", { type: "button", tabindex: -1, class: i === this.at ? "on" : null, onclick: () => this.take(p) },
      h("span", {}, h("b", {}, name), h("small", {}, `${p.host}, ${p.alive ? `${p.alive} active` : "empty right now"}`)), far === null ? null : h("em", {}, `${Math.max(1, Math.round(far))} m`))) : [h("p", {}, "No such project")]));
    this.place();
  }
  move(d) { const l = this.ul.children; l[this.at]?.classList.remove("on"); this.at = clamp(this.at + d, 0, this.hits.length - 1); l[this.at]?.classList.add("on"); l[this.at]?.scrollIntoView({ block: "nearest" }); }
  take(p) { if (!p) return; if (!same(p, form.project)) { form.worktree = null; this.crown(null); } form.project = p; this.err = ""; if (this.seat?.k !== key(p)) this.seat = null; this.paint(false); this.focus(); }
  card() {
    const f = form;
    this.task = h("textarea", { id: "hire-task", placeholder: "For example: the checkout button hides behind the keyboard, fix it", oninput: () => { f.task = this.task.value; if (!f.named) this.name.value = f.name = autoName(f.task); this.check(); } });
    this.name = h("input", { class: "box", id: "hire-name", type: "text", maxlength: 60, autocomplete: "off", spellcheck: "false", placeholder: "Filled in from the task", oninput: () => { f.name = this.name.value; f.named = !!f.name; this.about(); } });
    this.task.value = f.task; this.name.value = f.name;
    const add = picker(() => f.pics, () => f.project?.host, "Add pictures"); this.add = add[1];
    this.strip = h("div", { class: "strip" }); this.picErr = h("p", { class: "err", role: "alert" });
    this.which = h("button", { class: "box", type: "button", title: "Change project", onclick: () => { this.paint(true); this.focus(); } });
    this.sitOff = h("button", { type: "button", onclick: () => { this.seat = null; this.seatRow(); this.map.redraw = true; this.map.wake(); this.focus(); } }, "Any seat");
    this.sits = h("div", { class: "hire-seat" }, h("label", {}, "Seat"), h("div", { class: "box" }, h("i"), h("span", {}, this.sitName = h("b"), this.sitWhy = h("small")), this.sitOff));
    this.alone = h("input", { type: "checkbox", onchange: () => { f.worktree = this.alone.checked; } }); this.aloneWhy = h("small"); this.tree = h("label", { class: "check" }, h("span", {}, "Own worktree", this.aloneWhy), this.alone);
    this.go = h("button", { class: "go", type: "button", onclick: () => this.send() }, "Hire", kbd("Enter"));
    return h("div", { class: "form" }, this.err ? h("p", { class: "hire-err", role: "alert" }, `Did not work: ${this.err}`) : null, this.which, this.sits,
      h("div", {}, h("label", { for: "hire-task" }, "What should they do"), h("div", { class: "box withpics" }, this.task, this.strip, h("div", { class: "under" }, add, micKey(this.task, "Voice input"))), this.picErr),
      h("div", {}, h("label", { for: "hire-name" }, "Name, shown above their head"), this.name), this.tree, this.go);
  }
  about() {
    const p = form.project, w = this.map.walk, busy = p.alive > 0, here = this.throne ? "at the boss's desk" : w.on ? w.room === key(p) && "you are in this room" : this.room === key(p) && "the room you opened";
    this.which.replaceChildren(h("span", {}, h("b", {}, this.title(p)), h("small", {}, `${p.host}, ${here || (busy ? `${p.alive} active` : "empty right now")}`)), icon("down", 20));
    this.tree.hidden = !!p.home; this.alone.checked = form.worktree ?? busy;
    this.aloneWhy.textContent = busy ? "Others are working in this project. A separate worktree keeps you out of each other's way. Commits to a branch, never merges" : "Works on its own branch. Commits, never merges. Git projects only";
    this.seatRow(); this.check(); this.place();
  }
  pics() {
    if (!this.up || this.picking) return;
    const l = form.pics, bad = badPics(l).replace("send", "hire");
    this.strip.replaceChildren(...l.map((p) => thumb(p, () => form.pics, () => form.project?.host)));
    this.strip.hidden = !l.length; this.add.disabled = l.length >= MAX_PICS; this.picErr.textContent = bad; this.picErr.hidden = !bad; this.check(); this.place();
  }
  check() { this.map.seatPick.call(); this.go.disabled = !(form.project && form.task.trim() && form.name.trim()) || form.pics.some((p) => p.state === "bad"); }
  key(e) {
    if (e.isComposing || e.keyCode === 229 || e.altKey) return;
    const step = this.picking && { ArrowDown: 1, ArrowUp: -1 }[e.key], enter = e.key === "Enter" && !e.shiftKey && !e.target.closest("button");
    if (!step && !enter) return;
    e.preventDefault(); e.stopPropagation(); this.map.hush?.(e);
    if (step) this.move(step); else if (!e.repeat) this.picking ? this.take(this.hits[this.at]?.p) : this.send();
  }
  async send() {
    this.check();
    if (this.go.disabled) return (form.task.trim() ? this.name : this.task).focus();
    const f = form, job = { project: f.project, task: f.task, name: f.name, named: f.named, worktree: this.alone.checked, seat: this.where() ? this.seat : null, pics: f.pics, call: f.name.trim().replace(/\s+/g, " "), t: 0, was: new Set((this.map.state?.sessions || []).map((s) => `${s.host}/${s.id}`)) };
    Object.assign(f, EMPTY, { pics: [] }); this.jobs.push(job); clearTimeout(this.off); this.flash = null; this.close(); this.tell();
    try {
      await Promise.all(job.pics.map((p) => p.done));
      if (job.pics.some((p) => p.state !== "ok")) throw new Error("A picture failed to upload, click it to retry");
      if (job.project.home === undefined) { await this.asked; job.project = this.all?.find((p) => same(p, job.project)) || job.project; }
      const { host, dir, home } = job.project, r = await act("new", { pics: job.pics.map((p) => p.name), host, dir, name: job.name, task: job.task, worktree: !home && job.worktree, ...(job.seat && { seat: job.seat.i }) });
      if (r.error) throw new Error(r.error);
      job.id = r.id; job.t = Date.now(); this.look(); refreshDesk();
    } catch (e) { this.fail(job, why(e.message)); }
  }
  fail(job, err) {
    const m = this.map, w = m.walk; if (m.site?.over) return void setTimeout(() => this.fail(job, err), 500);
    this.jobs = this.jobs.filter((x) => x !== job); this.tell(); this.lost = { ...job, err };
    if (m.active && !this.up && !m.by && !w.dive && !form.task.trim() && !document.querySelector("dialog[open]")) return this.open(m.sel);
    toast(`“${job.call}” was not hired: ${err}${m.active ? (w.on ? " Press N to try again" : "") : " Your text is kept"}`);
  }
  restore({ project, task, name, named, worktree, pics, seat, err }) { Object.assign(form, { project, task, name, named, worktree, pics }); this.err = err; this.seat = seat && this.map.seatPick.empty(seat) ? seat : null; }
  look() {
    for (const job of [...this.jobs]) {
      const is = (s) => this.is(job, s), at = this.map.rooms.get(key(job.project)), o = [...this.map.rooms.values()].find((o) => o.host === job.project.host && o.r.home === job.project.dir && o.all.some(is)) || at, s = o?.all.find(is);
      if (!s && !(job.t && Date.now() - job.t > LOST)) continue;
      const p = s && [...o.crew.values()].find((p) => is(p.s)), where = o?.r.boss ? " the boss's chair" : ` ${this.title(job.project)}`; this.jobs = this.jobs.filter((x) => x !== job);
      this.flash = [`“${job.call}” is here, `, !s ? `in${where}` : !p ? `${where.trim()} is full, no seat yet` : p.move?.come ? "walking over now" : `in${where}`, p && job.seat && p.seat !== job.seat.i ? ". Your chair was taken, so they sit next to it" : ""].join("");
      clearTimeout(this.off); this.off = setTimeout(() => { this.flash = null; this.tell(); }, HERE);
    }
    if (this.up && !this.picking) {
      if (this.seat && !this.map.seatPick.empty(this.seat)) { this.seat = null; this.gone = true; }
      this.seatRow();
    }
    this.tell();
  }
  tell() {
    const job = this.jobs.at(-1), text = this.flash || (job ? `Hiring “${job.call}”` : "");
    this.say.hidden = !text; this.say.classList.toggle("here", !!this.flash); if (text && this.text.textContent !== text) this.text.textContent = text;
  }
}
