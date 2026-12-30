"use strict";
const me = (v) => ({ ...v.info, host: v.host, id: v.id });
const alive = (s) => s.state !== "done";
const tell = (t) => toast(t, view?.name === "session" ? view.dock : null);
const same = (a, b) => a.host === b.host && a.id === b.id;
function pop(at, name, wide, ...kids) {
  const r = desk && at?.getBoundingClientRect(), d = sheet(h("div", { class: "pop-in" }, ...kids));
  d.setAttribute("aria-label", name);
  if (!r) return d;
  d.classList.add("pop");
  d.style.width = `${wide}px`;
  d.style.left = `${Math.max(8, Math.min(r.left + r.width / 2 < innerWidth / 2 ? r.left : r.right - wide, innerWidth - wide - 8))}px`;
  const under = innerHeight - r.bottom - 14, tall = d.offsetHeight;
  d.style.top = `${tall > under && r.top - 14 > tall ? r.top - 6 - tall : Math.max(8, Math.min(r.bottom + 6, innerHeight - tall - 8))}px`;
  return d;
}
function mend(s, how) {
  if (state) state.sessions = how ? state.sessions.map((x) => (same(x, s) ? { ...x, ...how } : x)) : state.sessions.filter((x) => !same(x, s));
  const v = view?.name === "session" && same(view, s) ? view : null;
  if (v && how) { v.info = { ...v.info, ...how }; paintDock(v); }
  if (desk) { paintSide(); paintTitle(); paintAside(); }
  else if (view?.name === "home") home();
  last = "";
  if (v && how) backToBox(v);
  return v;
}
async function doing(d, btn, path, body, done) {
  const all = [...d.querySelectorAll("button, input")], bad = d.querySelector(".err");
  if (bad) bad.textContent = "";
  all.forEach((b) => { b.disabled = true; });
  const words = btn.textContent;
  if (btn.classList.contains("bad")) btn.textContent = "Doing: " + words.slice(0, 2);
  try {
    const r = await act(path, body);
    if (r.error) throw new Error(r.error);
    d.close();
    done(r);
  } catch (e) {
    if (!d.isConnected || !bad) { d.close(); return tell(e.message); }
    btn.textContent = words;
    all.forEach((b) => { b.disabled = false; });
    bad.textContent = e.message;
    btn.focus();
  }
}
const SNOOZE = [["30m", "30 minutes"], ["1h", "1 hour"], ["3h", "3 hours"], ["morning", "Tomorrow morning"], ["change", "Until something happens"]];
function snoozeTill(c, now = new Date()) {
  if (c === "change") return "when it runs or asks again";
  if (c === "morning") return "tomorrow 09:00";
  const t = new Date(now.getTime() + { "30m": 30, "1h": 60, "3h": 180 }[c] * 60000), hm = [t.getHours(), t.getMinutes()].map((n) => String(n).padStart(2, "0")).join(":");
  return t.getDate() === now.getDate() ? `until ${hm}` : `tomorrow ${hm}`;
}
const heldWord = (r) => (r.held ? "" : "");
function snoozed(s, r) {
  mend(s, { snooze: r.snooze });
  tell((r.snooze === "until something happens" ? "Snoozed until something happens" : r.snooze || "No longer snoozed") + heldWord(r));
}
function snoozeMenu(s, at) {
  const pick = (c) => (e) => doing(d, e.currentTarget, "snooze", { host: s.host, id: s.id, choice: c }, (r) => snoozed(s, r));
  const d = pop(at, `Snooze “${s.name}”`, 300, h("p", { class: "pop-say" }, "Leave it for now. You get one more reminder if it still waits then."),
    h("div", { class: "pop-list", onkeydown: (e) => {
      const step = { ArrowDown: 1, ArrowUp: -1 }[e.key], all = [...e.currentTarget.children];
      if (step) { e.preventDefault(); all[(all.indexOf(document.activeElement) + step + all.length) % all.length].focus(); }
    } }, SNOOZE.map(([c, t]) => h("button", { type: "button", onclick: pick(c) }, t, h("span", {}, snoozeTill(c)))),
      s.snooze && h("button", { type: "button", onclick: pick("off") }, "Stop snoozing", h("span", {}, s.snooze))));
  d.querySelector(".pop-list button").focus();
}
async function wake(s) {
  try { snoozed(s, await act("snooze", { host: s.host, id: s.id, choice: "off" })); } catch (e) { tell(e.message); }
}
const NONE = "Ungrouped";
const swatch = (c) => { const e = h("i", { class: c ? "sw" : "sw none", "aria-hidden": "true" }); if (c) e.style.background = c; return e; };
function groupButton(p, groups, done) {
  const g = groups.find((x) => x.name === p.group);
  return h("button", { class: "grp", type: "button", title: "Change group", "aria-label": `Group: ${g ? g.name : "Lobby"}, click to change`, onclick: (e) => groupMenu(p, groups, e.currentTarget, done) },
    swatch(g?.color), h("span", {}, g ? g.name : "Lobby"), svg(14, 24, { stroke: "currentColor", "stroke-width": 2.2 }, ["path", { d: "M6 9l6 6 6-6" }]));
}
function groupMenu(p, groups, at, done) {
  const go = (g, b) => doing(d, b, "group", { host: p.host, dir: p.dir, group: g }, (r) => {
    tell(`${p.name} ${g ? `is now in “${r.group}”` : "is ungrouped now"}${r.held ? "" : ""}`);
    done(r.group);
    last = "";
    refresh();
  });
  const name = h("input", { type: "text", maxlength: 24, placeholder: "Name of the new group", "aria-label": "Name of the new group", autocomplete: "off", onkeydown: (e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); add.click(); } } });
  const add = h("button", { type: "button", onclick: (e) => (name.value.trim() ? go(name.value.trim(), e.currentTarget) : name.focus()) }, "New");
  const item = (g, c, text) => { const on = (g || NONE) === p.group; return h("button", { type: "button", "aria-pressed": String(on), onclick: (e) => (on ? d.close() : go(g, e.currentTarget)) }, h("span", { class: "gn" }, swatch(c), text), on && svg(16, 24, { stroke: "currentColor", "stroke-width": 2.6 }, ["path", { d: "M5 12.5l4.5 4.5L19 7.5" }])); };
  const d = pop(at, `${p.name}: which group`, 280, h("p", { class: "pop-say" }, `${p.name}: which group`),
    h("div", { class: "pop-list grps", onkeydown: (e) => { const step = { ArrowDown: 1, ArrowUp: -1 }[e.key], all = [...e.currentTarget.children]; if (step) { e.preventDefault(); all[(all.indexOf(document.activeElement) + step + all.length) % all.length].focus(); } } },
      groups.map((g) => item(g.name, g.color, g.name)), item(null, "", "No group")),
    h("div", { class: "grp-new" }, name, add), h("p", { class: "err", role: "alert" }));
  (d.querySelector(".grps [aria-pressed=true]") || d.querySelector(".grps button")).focus();
}
function sure(at, title, text, yes, go, line) {
  const b = h("button", { class: "bad", type: "button", onclick: () => go(d, b) }, yes);
  const d = pop(at, title, 340, h("h2", {}, title), h("p", {}, text), line, h("p", { class: "err", role: "alert" }),
    h("div", { class: "pop-acts" }, b, h("button", { type: "button", onclick: () => d.close() }, "Cancel")));
  b.focus();
  return [d, b];
}
function askStop(s, at) {
  sure(at, `Stop “${s.name}”?`, "It drops what it is doing. The conversation stays, reply to go on.", "Stop session",
    (d, b) => doing(d, b, "stop", { host: s.host, id: s.id }, () => { mend(s, { state: "done", fresh: false, snooze: "", text: "", suggest: "" }); tell("Stopped"); }));
}
async function askRemove(s, at) {
  const line = h("div", { class: "pop-wt", role: "status", hidden: !s.worktree }, "Checking the worktree for uncommitted changes");
  const [d, b] = sure(at, `Remove “${s.name}”?`, (alive(s) ? "Stops it and takes it off the list" : "Takes it off the list") + `, with its note. The conversation stays on ${s.host}, claude --resume brings it back.`, "Remove session",
    (d, b) => doing(d, b, "remove", { host: s.host, id: s.id }, () => { leave(s); tell(`Removed “${s.name}”`); }), line);
  if (!s.worktree) return;
  let w = {};
  try { w = await api("worktree?" + new URLSearchParams({ host: s.host, id: s.id })); } catch (e) { w = { name: s.worktree, error: e.message }; }
  if (!d.isConnected) return;
  const name = h("code", {}, w.name || s.worktree);
  if (w.dirty) {
    line.classList.add("warn");
    line.replaceChildren("worktree ", name, ` has ${w.dirty} uncommitted changes, so it can't be removed now. Let it commit first${alive(s) ? ", or just stop it" : ""}. `);
    b.disabled = true;
    if (document.activeElement === document.body || document.activeElement === b) d.querySelector(".pop-acts button:last-child").focus();
  } else if (w.error) line.replaceChildren("Could not check worktree ", name, ". It is not removed if it has uncommitted changes.");
  else if (w.ahead) line.replaceChildren("worktree ", name, ` is deleted too. It has ${w.ahead} unmerged commits.`);
  else line.replaceChildren("worktree ", name, " is deleted too. Everything in it is merged.");
}
function leave(s) {
  const list = desk ? liveSessions().filter(link) : [], i = list.findIndex((x) => same(x, s)), next = list[i + 1] || list[i - 1];
  const key = talkKey(s.host, s.id);
  delete drafts[key]; delete memos[key];
  const v = mend(s, null);
  if (v?.beside) closeBeside();
  else if (v) location.hash = desk && i >= 0 && next ? link(next) : desk ? "#/" : back;
}
const memos = {};
function memo(v) {
  const key = v.key;
  if (memos[key]) return memos[key];
  const m = memos[key] = { host: v.host, id: v.id, said: null, held: false, err: "", busy: false, at: 0, timer: 0 };
  m.el = h("textarea", { class: "memo", rows: 3, maxlength: 2000, placeholder: "What comes next, in one line", "aria-label": "Note: next step", oninput: () => {
    m.err = ""; m.fresh = false; memoSize(m); memoSay(m);
    clearTimeout(m.timer); m.timer = setTimeout(() => saveMemo(m), 700);
  }, onblur: () => saveMemo(m), onkeydown: (e) => {
    if (e.key === "Escape" && desk && !e.isComposing && !m.el.closest("dialog")) { e.preventDefault(); view?.input?.focus(); }
  } });
  m.word = h("span", { class: "memo-word", role: "status" });
  m.foot = h("p", { class: "fine", hidden: true });
  m.box = h("section", {}, h("div", { class: "memo-h" }, h("h2", {}, "Next step"), m.word), m.el, m.foot);
  return m;
}
const memoDirty = (m) => m.said !== null && m.el.value !== m.said;
function memoSize(m) {
  if (!m.el.isConnected) return;
  m.el.style.height = "auto";
  m.el.style.height = `${Math.min(320, Math.max(88, m.el.scrollHeight))}px`;
}
function memoSay(m) {
  m.word.textContent = m.err ? "Not saved" : m.fresh && !memoDirty(m) ? "Saved" : "";
  m.foot.textContent = m.err ? `${m.err}. Your text is kept, saving again shortly` : "Saved here for now";
  m.foot.hidden = !m.err && !(m.held && !memoDirty(m));
}
function memoRead(v, d, asked) {
  if (d.next == null) return;
  const m = memo(v);
  if (m.busy || memoDirty(m) || asked < m.at) return;
  m.held = !!d.held;
  if (d.next !== m.said) { m.said = d.next; m.el.value = d.next; m.fresh = false; memoSize(m); }
  memoSay(m);
}
async function saveMemo(m) {
  clearTimeout(m.timer);
  if (m.busy || !memoDirty(m)) return;
  m.busy = true;
  const text = m.el.value;
  try {
    const r = await act("note", { host: m.host, id: m.id, text });
    Object.assign(m, { said: text, held: r.held, err: "", fresh: true, at: Date.now() });
  } catch (e) { m.err = e.message; }
  m.busy = false;
  if (memos[talkKey(m.host, m.id)] !== m) return;
  memoSay(m);
  if (memoDirty(m)) m.timer = setTimeout(() => saveMemo(m), m.err ? 5000 : 300);
}
window.addEventListener("pagehide", () => {
  for (const m of Object.values(memos)) if (memoDirty(m)) fetch("/api/note", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json", "X-Mat": "1" },
    body: JSON.stringify({ host: m.host, id: m.id, text: m.el.value, rid: rid() }) }).catch(() => {});
});
function openMemo(v, at) {
  const m = memo(v), d = pop(at, "Note", 320, m.box, desk ? null : h("div", { class: "pop-acts" }, h("button", { type: "button", onclick: () => d.close() }, "Done")));
  d.addEventListener("close", () => { saveMemo(m); m.box.remove(); paintAside(); });
  memoSize(m);
  m.el.focus();
}
function paintTools(v) {
  if (v.ticket || !v.tools) return;
  const s = me(v), on = alive(s) || ["busy", "waiting"].includes(v.d?.live), known = v.d || v.known, note = v.d?.next != null;
  const sig = JSON.stringify([!!desk, on, !!known, !!s.snooze, note]);
  if (sig === v.toolSig) return;
  v.toolSig = sig;
  if (!desk || v.beside) return v.tools.replaceChildren(h("button", { class: "icon", type: "button", "aria-label": "More", title: v.beside ? "Note, snooze, stop, remove" : null, onclick: (e) => menu(v, desk && e.currentTarget) }, icon("dots")));
  const b = (cls, i, text, key, go) => h("button", { class: `tool ${cls}`, type: "button", title: key ? `${text} (${key})` : null, onclick: (e) => go(e.currentTarget) }, icon(i, 18), text);
  v.tools.replaceChildren(...(known ? [
    note && b("t-note", "note", "Note", "Alt+E", (at) => openMemo(v, at)),
    on && (s.snooze ? b("t-snooze", "moon", "Stop snoozing", "Alt+Z", () => wake(me(v))) : b("t-snooze", "moon", "Snooze", "Alt+Z", (at) => snoozeMenu(me(v), at))),
    on && b("t-stop", "stop", "Stop", "", (at) => askStop(me(v), at)),
    b("t-remove", "x", "Remove", "Alt+X", (at) => askRemove(me(v), at))] : []).filter(Boolean));
}
function menu(v, at) {
  const s = me(v), on = alive(s) || ["busy", "waiting"].includes(v.d?.live), text = memos[v.key]?.el.value;
  const item = (i, t, sub, go, cls = "") => h("button", { class: `do ${cls}`, type: "button", onclick: () => { d.close(); go(); } }, icon(i, 20), h("span", { class: "mid" }, h("b", {}, t), h("span", {}, sub)));
  const d = pop(at, s.name, 320, ...[h("h2", {}, s.name),
    v.d?.next != null && item("note", "Note", text || "What comes next, in one line", () => openMemo(v, at)),
    on && (s.snooze ? item("moon", "Stop snoozing", s.snooze, () => wake(s)) : item("moon", "Snooze", "30 minutes, 1 hour, tomorrow morning…", () => snoozeMenu(s, at))),
    on && item("stop", "Stop session", "The conversation stays, reply to go on", () => askStop(s, at)),
    item("x", "Remove session", on ? "Stops it and takes it off the list" : "Takes it off the list", () => askRemove(s, at), "red"),
    h("button", { class: "do-no", type: "button", onclick: () => d.close() }, "Cancel")].filter(Boolean));
}
function toolKey(e) {
  if (!e.altKey || e.ctrlKey || e.shiftKey || e.metaKey || view?.name !== "session" || view.ticket) return false;
  const c = /^[a-z]$/i.test(e.key) ? e.key.toLowerCase() : /^Key/.test(e.code) ? e.code.slice(3).toLowerCase() : "", v = view;
  if (c === "e" && v.d?.next != null) {
    const m = memo(v);
    if (m.box.offsetParent) m.el.focus(); else openMemo(v, v.tools.querySelector(".t-note") || v.tools.firstChild);
    return true;
  }
  if (v.beside && (c === "z" || c === "x")) {
    const s = me(v), at = v.tools.firstChild;
    if (e.repeat || !at) return true;
    if (c === "x") askRemove(s, at); else if (alive(s)) s.snooze ? wake(s) : snoozeMenu(s, at);
    return true;
  }
  const b = { z: ".t-snooze", x: ".t-remove" }[c] && v.tools.querySelector({ z: ".t-snooze", x: ".t-remove" }[c]);
  if (b && !e.repeat) b.click();
  return !!b;
}
