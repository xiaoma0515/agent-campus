"use strict";
const wideQ = matchMedia("(min-width: 1000px)");
const roomQ = matchMedia("(min-width: 1100px) and (min-height: 600px)");
const AT_HOME = /(^|\.)localhost$|^127\./.test(location.hostname);
let desk = null;
const KIND_ORDER = ["blocked", "stuck", "working", "fresh", "snooze"];
const keys = (t) => (desk ? h("kbd", {}, t) : null);
function sync(box, nodes, stay) {
  const want = new Set(nodes);
  for (const e of [...box.childNodes]) if (!want.has(e) && !(stay && held(e, true) && !e.matches("button, .empty, .sending"))) e.remove();
  let at = box.firstChild;
  for (const e of nodes) {
    while (at && !want.has(at)) at = at.nextSibling;
    if (at === e) at = at.nextSibling; else box.insertBefore(e, at);
  }
}
function frame(on) {
  if (on !== !!desk) {
    document.documentElement.classList.toggle("wide", on);
    if (!on) { closeMap(); desk.map?.el.remove(); }
    desk = on ? makeDesk() : null;
    $app.replaceChildren(...(on ? [desk.bar, h("div", { class: "cols" }, desk.side, desk.page, desk.aside)] : []));
  }
  return desk ? desk.page : $app;
}
function makeDesk() {
  const d = { state: null, board: null, sig: "", err: "", busy: false };
  d.find = h("input", { type: "text", placeholder: "Find a session or a project", "aria-label": "Find a session or a project", autocomplete: "off", spellcheck: "false",
    oninput: () => paintSide(), onkeydown: (e) => {
      if (e.isComposing) return;
      if (e.key === "Escape") { d.find.value = ""; paintSide(); d.find.blur(); }
      const first = e.key === "Enter" && d.find.value.trim() && d.list.querySelector("a[href]");
      if (first) { location.hash = first.getAttribute("href"); d.find.value = ""; paintSide(); }
    } });
  d.tabs = h("div", { class: "hosts", role: "group", "aria-label": "Host" });
  d.secTab = h("a", { class: "host map-tab", href: "#/sec", title: "Assistant (Alt+S)" }, icon("note", 16), "Assistant");
  d.mapTab = h("a", { class: "host map-tab", href: "#/map", title: "Map (Alt+M)" }, icon("map", 16), "Map");
  d.bar = h("header", { class: "hostbar" }, h("a", { class: "brand", href: "#/", title: "All sessions" }, star(24), "Agent Campus"), d.secTab, d.mapTab, d.tabs,
    h("button", { class: "host demo-tab", type: "button", title: "Demo: hide all names (Alt+P)", onclick: () => setDemo(true) }, svg(16, 24, { stroke: "currentColor", "stroke-width": 2 }, ["path", { d: "M3 4.500h18v11.500H3zM12 16v4M8 20.500h8M10 7.800v5l4.500-2.500z" }]), "Demo"));
  d.list = h("div", { class: "side-list" });
  d.side = h("nav", { class: "side", "aria-label": "Sessions and projects" },
    h("div", { class: "side-top" }, h("label", { class: "find" }, icon("find", 16), d.find, h("kbd", {}, "Ctrl+K")),
      h("a", { class: "icon", href: "#/new", "aria-label": "New session", title: "New session", onclick: () => {
        if (hostFilter && !form.task && form.project?.host !== hostFilter) form.project = null;
      } }, icon("plus", 20))),
    d.list);
  d.page = h("div", { id: "page" });
  d.aside = h("aside", { "aria-label": "Notes and changes of this session", hidden: true });
  return d;
}
const onMap = () => view?.name === "map" || view?.name === "beside" || !!view?.beside;
const onSec = () => view?.name === "sec" || view?.name === "secp";
function pickHost(name) {
  if (onMap() || onSec()) location.hash = "#/";
  else if (name === hostFilter) return;
  hostFilter = name; localStorage.setItem("host", name);
  paintSide();
  desk.list.scrollTop = 0;
  desk.tabs.querySelector("[aria-pressed=true]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  if (view?.name === "home") home();
}
function stepTab(d) {
  const lists = desk.tabs.children.length ? [...desk.tabs.children] : [desk.bar.querySelector(".brand")];
  const all = [desk.secTab, desk.mapTab, ...lists], names = ["", ...(desk.state?.hosts || []).map((x) => x.name)];
  const i = onSec() ? 0 : onMap() ? 1 : 2 + (desk.tabs.children.length ? Math.max(0, names.indexOf(hostFilter)) : 0);
  all[(i + d + all.length) % all.length].click();
}
function paintHosts() {
  const d = desk, hosts = d.state?.hosts || [];
  if (hosts.length && hostFilter && !hosts.some((x) => x.name === hostFilter)) hostFilter = "";
  const tabs = hosts.length < 2 ? [] : [{ name: "", label: "All", n: [] }, ...hosts.map((x) => ({ name: x.name, label: x.name, error: x.error, ready: x.ready,
    n: KIND_ORDER.map((k) => [k, d.state.sessions.filter((s) => s.host === x.name && kind(s) === k).length]).filter(([, n]) => n) }))];
  const none = onMap() || onSec(), sig = JSON.stringify([hostFilter, none, tabs]);
  if (sig === d.tabSig) return;
  d.tabSig = sig;
  const at = [...d.tabs.children].indexOf(document.activeElement), x = d.tabs.scrollLeft;
  d.tabs.replaceChildren(...tabs.map((t, i) => h("button", { class: "host", type: "button", "aria-pressed": String(!none && t.name === hostFilter),
    title: [t.error ? `Offline: ${t.error}` : "", i < 9 ? `Alt+${i + 1}` : ""].filter(Boolean).join("\n"), onclick: () => pickHost(t.name) }, t.label,
    t.error ? h("span", { class: "off" }, "offline") : t.ready === false ? h("span", { class: "wait" }, "Loading") : null,
    t.n.map(([k, n]) => h("span", { class: "num" }, mark[k](), h("span", { class: "hide" }, WORD[k]), n)))));
  d.tabs.scrollLeft = x;
  if (at >= 0) d.tabs.children[at]?.focus({ preventScroll: true });
}
const hasWords = (q, ...words) => words.some((w) => String(w || "").toLowerCase().includes(q));
function liveSessions() {
  const at = (s) => [s.host, s.project, s.name].join("\n");
  return (desk.state?.sessions || []).filter((s) => kind(s) !== "done" && (!hostFilter || s.host === hostFilter))
    .sort((a, b) => KIND_ORDER.indexOf(truth(a)) - KIND_ORDER.indexOf(truth(b))
      || (truth(a) === "working" ? at(a).localeCompare(at(b)) : b.t - a.t));
}
function paintSide() {
  const d = desk, q = d.find.value.trim().toLowerCase(), hosts = d.board?.hosts || [], tint = (e, c) => { if (c) e.style.color = c; return e; };
  paintHosts();
  if (later(d.list, paintSide)) return;
  const here = location.hash, cur = (href) => (href && href === here ? "page" : null);
  const live = liveSessions().filter((s) => !q || hasWords(q, s.name, s.project, s.host));
  const row = (s) => h(link(s) ? "a" : "div", { class: "live", href: link(s), "aria-current": cur(link(s)), title: s.text || WORD[kind(s)] }, mark[kind(s)](),
    h("span", { class: "hide" }, WORD[kind(s)]),
    h("span", { class: "mid" }, h("span", { class: "name" }, s.name), h("span", { class: "sub" }, kind(s) === "snooze" ? s.snooze : [s.project, hostFilter ? "" : s.host, link(s) ? "" : "started in a terminal"].filter(Boolean).join(", "))),
    h("time", {}, ago(s.t, d.state.now)));
  const quick = (i, text, s, go) => h("button", { type: "button", "aria-label": `${text}“${s.name}”`, title: text, onclick: (e) => go(s, e.currentTarget) }, icon(i, 15));
  const line = (s) => h("div", { class: `live-row${kind(s) === "snooze" ? " snoozed" : ""}` }, row(s),
    s.id && h("span", { class: "acts" }, alive(s) && quick("moon", s.snooze ? "Change snooze" : "Snooze", s, snoozeMenu), quick("x", "Remove", s, askRemove)));
  const cell = (host, p) => {
    const href = `#/p/${encodeURIComponent(host)}/${encodeURIComponent(p.dir)}`;
    return h("a", { class: "proj-row", href, "aria-current": cur(href), title: `${host}, ${p.dir}` },
      tint(h("span", { class: `name${p.bold ? " bold" : ""}${p.marks.length ? "" : " quiet"}` },
        p.star ? [svg(12, 24, { class: "fav", fill: "#FFD166" }, ["path", { d: STAR }]), h("span", { class: "hide" }, "Starred ")] : null, p.name), p.color),
      p.marks.map((k) => [mark[k](), h("span", { class: "hide" }, `, ${WORD[k]}`)]).flat());
  };
  const parts = hosts.filter((x) => !hostFilter || x.name === hostFilter).map((x) => ({ name: x.name,
    groups: x.groups.map((g) => ({ ...g, items: g.items.filter((p) => !q || hasWords(q, p.name, x.name)) })).filter((g) => g.items.length) })).filter((x) => x.groups.length);
  const bad = (d.state?.hosts || []).filter((x) => x.error && (!hostFilter || x.name === hostFilter));
  const top = d.list.scrollTop, focus = d.list.contains(document.activeElement) && document.activeElement.getAttribute("href");
  d.list.replaceChildren(...[
    d.err && h("p", { class: "side-err", role: "alert" }, d.err),
    h("div", { class: "side-h" }, h("h2", {}, "Active sessions")),
    ...live.map(line),
    !live.length && h("p", { class: "side-none" }, !d.state || (d.state.hosts || []).some((x) => (!hostFilter || x.name === hostFilter) && !x.ready && !x.error) ? "Loading" : q ? "No session found" : bad.length ? "No sessions" : "All done"),
    ...bad.map((x) => h("p", { class: "side-none", title: x.error }, `${x.name} is offline, showing the last known state`)),
    ...parts.flatMap((x) => [!hostFilter && hosts.length > 1 && h("h2", { class: "host-h" }, x.name),
      ...x.groups.map((g) => h("section", {}, tint(h("h3", {}, h("i", {}), g.name), g.color), g.items.map((p) => cell(x.name, p))))]),
    q && !parts.length && h("p", { class: "side-none" }, hostFilter ? `${hostFilter} has no such project, click “All” to search everywhere` : "No project found"),
    d.board && !d.board.synced && h("p", { class: "side-none" }, "Projects sorted by name"),
  ].filter(Boolean));
  d.list.scrollTop = top;
  if (focus) [...d.list.querySelectorAll("a")].find((a) => a.getAttribute("href") === focus)?.focus({ preventScroll: true });
}
function paintTitle() {
  const n = demoOn ? 0 : (desk.state?.sessions || []).filter((x) => kind(x) === "blocked").length;
  document.title = (n ? `${n} sessions waiting for you` : "Agent Campus") + (onMap() ? " · Map" : "");
}
async function refreshDesk() {
  const d = desk;
  if (d.busy) { d.again = true; return; }
  d.busy = true;
  try {
    const [s, b, m] = await Promise.all([api("state"), api("board"), onMap() ? api("map") : null]);
    if (desk !== d) return;
    d.places = m || d.places;
    const was = d.err, first = !paired || !d.state || netErr;
    paired = true; d.err = "";
    if (view?.name === "home") netErr = "";
    state = d.state = s; d.board = b;
    if (onMap() && d.map && d.places) d.map.data(d.places, s, b);
    setBadge(s);
    paintTitle();
    const sig = JSON.stringify([{ ...s, now: Math.floor(s.now / 30) }, { ...b, now: 0 }]);
    if (!first && !was && sig === d.sig) return;
    d.sig = sig;
    paintSide(); paintAside();
    const main = () => view?.name === "home" && home();
    if (!later($page, main)) main();
  } catch (e) {
    if (desk !== d || e.code === 401) return;
    if (d.err !== e.message) { d.err = e.message; paintSide(); if (view?.name === "home" && !state) { netErr = e.message; home(); } }
  } finally { d.busy = false; if (d.again) { d.again = false; if (desk === d) refreshDesk(); } }
}
async function openMap(host, id) {
  const d = desk;
  if (id) session(host, id, "", true); else show("map");
  document.documentElement.classList.add("onmap");
  d.mapTab.setAttribute("aria-current", "page");
  paintHosts();
  if (!d.map) {
    const wait = h("main", { class: "map" }, h("p", { class: "map-note", role: "status" }, "Opening the campus"));
    d.mapWait?.remove(); d.mapWait = wait; $app.append(wait);
    try {
      const { MapView } = await import("./map.js");
      if (desk !== d) return wait.remove();
      if (!d.map) { d.map = new MapView(); $app.append(d.map.el); }
      d.mapWait.remove();
    } catch (e) { wait.firstChild.textContent = "The campus did not load. Reload the page to try again"; console.error(e); return; }
  }
  if (!onMap()) return closeMap();
  d.map.open(location.hash, view.beside ? view : null);
  if (d.places && d.state) d.map.data(d.places, d.state, d.board);
  refreshDesk();
}
const besideHref = (s) => link(s).replace(/^#\/s\//, "#/beside/");
function closeBeside() {
  const o = desk.map?.rooms.get(desk.map.sel);
  location.hash = o ? `#/map/${encodeURIComponent(o.host)}/${encodeURIComponent(o.dir)}` : "#/map";
}
const besideKeys = (v) => h("div", { class: "beside-keys" },
  h("a", { class: "icon", href: link(v), "aria-label": "Open full page", title: "Open full page" }, svg(18, 24, { stroke: "currentColor", "stroke-width": 2 }, ["path", { d: "M14 4h6v6M20 4l-8 8M10 20H4v-6M4 20l8-8" }])),
  h("button", { class: "icon", type: "button", "aria-label": "Close", title: "Close (Esc)", onclick: closeBeside }, icon("x", 18)));
function closeMap() {
  if (!desk || !document.documentElement.classList.contains("onmap")) return;
  document.documentElement.classList.remove("onmap");
  desk.mapTab.removeAttribute("aria-current");
  desk.map?.close();
  setTimeout(() => desk && paintHosts());
}
const baseName = (p) => p.split(/[\\/]/).pop() || p;
function changedFiles(v) {
  const out = new Map();
  for (const x of v.d?.items || []) for (const t of x.tools || []) for (const c of t.ch || []) {
    const f = out.get(c.f) || { f: c.f, add: 0, del: 0 };
    out.delete(c.f);
    out.set(c.f, { ...f, add: f.add + c.add, del: f.del + c.del, id: t.id });
  }
  return [...out.values()].reverse();
}
const plusMinus = (a, b) => [a ? h("span", { class: "add" }, `+${a}`) : null, b ? h("span", { class: "del" }, `−${b}`) : null];
function paintAside() {
  if (!desk) return;
  const v = view, on = !!v?.info && !v.ticket;
  desk.aside.hidden = !on;
  if (!on || later(desk.aside, paintAside)) return;
  const others = liveSessions().filter((s) => link(s) && ["blocked", "stuck"].includes(kind(s)) && !(s.host === v.host && s.id === v.id));
  const files = changedFiles(v), twin = (f) => files.filter((x) => baseName(x.f) === baseName(f)).length > 1, note = v.d?.next != null && memo(v);
  const part = (title, ...kids) => h("section", {}, h("h2", {}, title), ...kids);
  sync(desk.aside, [
    note && !note.box.closest("dialog") && note.box,
    others.length && part("Others are waiting too", others.slice(0, 6).map((s) => h("a", { class: "other", href: link(s) }, mark[kind(s)](),
      h("span", { class: "mid" }, h("span", { class: "name" }, h("b", {}, s.name), h("time", {}, ago(s.t, desk.state.now))), h("span", { class: "ask-text" }, s.text || "Stopped, waiting for your reply")))),
      others.length > 6 && h("p", { class: "fine" }, `and ${others.length - 6} on the left`)),
    files.length && part("Changed files", h("div", { class: "files" }, files.slice(0, 30).map((f) => h("button", { type: "button", title: f.f, onclick: () => showTool(v, f.id, f.f) },
      h("span", { class: "name" }, twin(f.f) ? f.f.split(/[\\/]/).slice(-2).join("/") : baseName(f.f)), plusMinus(f.add, f.del)))),
      files.length > 30 && h("p", { class: "fine" }, `and ${files.length - 30} more`), h("p", { class: "fine" }, "Only from this conversation")),
    v.info.worktree && part("worktree", h("p", { class: "wt" }, v.info.worktree)),
  ].filter(Boolean));
  if (note) memoSize(note);
}
const VERB = { Read: "read", Edit: "edit", MultiEdit: "edit", NotebookEdit: "edit", Write: "write", Bash: "run", Grep: "find", Glob: "find", WebFetch: "open", WebSearch: "search", Agent: "delegate", Task: "delegate", Skill: "skill" };
const TAIL = 5, FOLD = 8;
const toolData = new Map();
const shortPath = (p) => { const x = p.split(/[\\/]/); return x.length > 4 ? "…/" + x.slice(-3).join("/") : p; };
function toolRow(v, t, busy) {
  const running = t.st === "run" && busy, key = [t.st, running, (t.ch || []).length].join(), old = v.rows.get(t.id);
  if (old && (old.key === key || held(old.el, true))) return old.el;
  const one = (t.ch || []).length === 1 ? t.ch[0] : null, add = (t.ch || []).reduce((n, c) => n + c.add, 0), del = (t.ch || []).reduce((n, c) => n + c.del, 0);
  const verb = VERB[t.name] ? (t.name === "Write" && one?.new ? "New" : VERB[t.name]) : "use";
  const what = t.file ? h("code", { title: t.file }, shortPath(t.file)) : t.why && t.why !== t.arg ? h("span", { class: "why" }, t.why)
    : VERB[t.name] ? h("code", {}, t.arg) : h("code", {}, t.name.split("__").pop() + (t.arg ? "  " + t.arg : ""));
  const body = h("div", { class: "op-body" });
  const el = h("details", { class: "op", "data-tool": t.id, open: v.opened.has(t.id), ontoggle: () => {
    if (el.open) { v.opened.add(t.id); fillTool(v, t, body); } else v.opened.delete(t.id);
  } }, h("summary", {}, h("span", { class: "verb" }, verb), h("span", { class: "what" }, what),
    running ? h("span", { class: "now" }, mark.working(), "working") : t.st === "err" ? h("span", { class: "del" }, "failed") : null,
    (t.ch || []).length > 1 && h("span", {}, `${t.ch.length} files`), plusMinus(add, del), icon("down", 14)), body);
  v.rows.set(t.id, { key, el });
  return el;
}
function toolBox(v, x) {
  const all = x.tools, id = all[0].id, busy = v.d?.live === "busy";
  const box = v.boxes.get(id) || h("div", { class: "ops" });
  v.boxes.set(id, box);
  const fold = all.length > FOLD && !v.opened.has("all" + id);
  const list = fold ? all.filter((t, i) => i >= all.length - TAIL || held(v.rows.get(t.id)?.el, true)) : all;
  const more = fold && h("button", { class: "op-more", type: "button", onclick: () => { v.opened.add("all" + id); toolBox(v, x); } }, `Before that, ${all.length - list.length}`, icon("down", 14));
  sync(box, [more, ...list.map((t) => toolRow(v, t, busy))].filter(Boolean), true);
  return box;
}
function diffBlock(c, many) {
  const lines = c.hunks.flatMap((k, i) => {
    let a = k.old, b = k.new;
    const rows = k.lines.map((l) => {
      const sign = l[0] === "+" || l[0] === "-" ? l[0] : " ", n = sign === "-" ? a : b;
      if (sign !== "+") a++;
      if (sign !== "-") b++;
      return h("div", { class: sign === "+" ? "l plus" : sign === "-" ? "l minus" : "l" }, h("i", {}, n), h("b", {}, sign === "-" ? "−" : sign), h("span", {}, l.slice(1)));
    });
    return i ? [h("div", { class: "l gap" }, "⋯"), ...rows] : rows;
  });
  return h("div", { class: "diff-file", "data-f": c.f }, many && h("p", { class: "f", title: c.f }, shortPath(c.f), c.new && ", new"), h("div", { class: "diff", tabindex: 0 }, h("div", {}, lines)));
}
async function fillTool(v, t, body) {
  const paint = (d) => {
    const cmd = d.name === "Bash" && d.input;
    body.replaceChildren(...[
      d.input && h("pre", { class: cmd ? `in cmdline${d.changes.length ? " short" : ""}` : "in", tabindex: 0 }, d.input),
      ...d.changes.map((c) => diffBlock(c, d.changes.length > 1 || cmd)),
      d.more ? h("p", { class: "fine" }, `and ${d.more} changed lines not shown`) : null,
      d.out ? h("pre", { class: d.err ? "out bad" : "out", tabindex: 0 }, d.out) : null,
      !d.done && h("p", { class: "fine" }, "No result yet"),
      d.done && !d.out && !d.changes.length && h("p", { class: "fine" }, "No output"),
    ].filter(Boolean));
  };
  const key = talkKey(v.host, v.id) + t.id;
  if (toolData.has(key)) return paint(toolData.get(key));
  if (!body.childNodes.length) body.replaceChildren(h("p", { class: "fine" }, "Loading"));
  try {
    const d = await api("tool?" + new URLSearchParams({ host: v.host, id: v.id, tool: t.id }));
    if (d.error) throw new Error(d.error);
    if (d.done) { toolData.set(key, d); if (toolData.size > 200) toolData.delete(toolData.keys().next().value); }
    paint(d);
  } catch (e) { body.replaceChildren(h("p", { class: "fine" }, `Could not read it: ${e.message}`)); }
}
async function showTool(v, id, file) {
  if (view !== v) return;
  const x = (v.d?.items || []).find((i) => i.tools?.some((t) => t.id === id));
  if (!x) return;
  v.opened.add("all" + x.tools[0].id);
  toolBox(v, x);
  const el = v.rows.get(id)?.el;
  if (!el) return;
  el.open = true;
  el.querySelector("summary").focus({ preventScroll: true });
  el.scrollIntoView({ block: "center" });
  await fillTool(v, { id }, el.querySelector(".op-body"));
  if (view === v) [...el.querySelectorAll("[data-f]")].find((x) => x.dataset.f === file)?.scrollIntoView({ block: "center" });
}
function micKey(input, text) { return null; }
let press = "", copied = "";
const waiting = new Map();
function held(box, stay) {
  const s = desk && box && (press === "text" || press === "keys" || stay) ? getSelection() : null;
  return !!s && (!!press || !s.isCollapsed) && (box.contains(s.anchorNode) || box.contains(s.focusNode));
}
function later(box, redo, stay) {
  if (!held(box, stay)) return false;
  waiting.set(box, [redo, stay]);
  return true;
}
function catchUp() {
  if (press) return;
  for (const [box, [redo, stay]] of [...waiting]) if (!held(box, stay)) { waiting.delete(box); if (desk) redo(); }
}
async function autoCopy() {
  const s = getSelection(), text = s.isCollapsed ? "" : s.toString();
  if (!desk || !text.trim() || text === copied || document.activeElement?.matches("input, textarea")) return;
  copied = text;
  try { await navigator.clipboard.writeText(text); } catch (_) { try { document.execCommand("copy"); } catch (e) {  } }
}
function release(copy) {
  press = "";
  setTimeout(() => { if (copy) autoCopy(); catchUp(); });
}
window.addEventListener("mousedown", (e) => {
  if (!desk || e.button) return;
  const s = getSelection();
  copied = s.isCollapsed ? "" : s.toString();
  const t = e.target, r = t.getBoundingClientRect(), at = t.closest("button, input, textarea, select, .map-panel, .map");
  const bar = t.clientWidth && (e.clientX - r.left - t.clientLeft >= t.clientWidth || e.clientY - r.top - t.clientTop >= t.clientHeight);
  press = bar || at && !at.matches(".map-panel") ? "other" : "text";
}, true);
window.addEventListener("mouseup", (e) => { if (press && !e.button) release(press === "text"); }, true);
window.addEventListener("mousemove", (e) => { if (press && press !== "keys" && !(e.buttons & 1)) release(press === "text"); }, true);
window.addEventListener("dragstart", () => { press = "other"; }, true);
window.addEventListener("dragend", () => release(), true);
window.addEventListener("blur", () => { if (press) release(); });
window.addEventListener("keydown", (e) => { if (desk && !press && e.shiftKey && /^(Arrow|Home|End|Page)/.test(e.key)) press = "keys"; }, true);
window.addEventListener("keyup", (e) => { if (press === "keys" && !e.shiftKey) release(true); }, true);
document.addEventListener("selectionchange", () => {
  if (!desk) return;
  if (getSelection().isCollapsed) copied = "";
  if (waiting.size) catchUp();
});
document.addEventListener("keydown", (e) => {
  if (!desk || e.isComposing || e.keyCode === 229) return;
  const ctrl = (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey;
  if (document.querySelector("dialog[open]")) return;
  if (demoOn) { if (onMap() && desk.map?.keydown(e)) e.preventDefault(); return; }
  if (e.altKey && !e.ctrlKey && !e.shiftKey && e.code === "KeyM") { e.preventDefault(); location.hash = onMap() ? "#/" : "#/map"; return; }
  if (e.altKey && !e.ctrlKey && !e.shiftKey && e.code === "KeyS") { e.preventDefault(); location.hash = view?.name === "sec" ? "#/" : "#/sec"; return; }
  if (e.altKey && !e.ctrlKey && !e.shiftKey && (e.key === "PageUp" || e.key === "PageDown")) { e.preventDefault(); stepTab(e.key === "PageDown" ? 1 : -1); return; }
  if (toolKey(e)) { e.preventDefault(); return; }
  if (onMap() && desk.map?.keydown(e)) { e.preventDefault(); return; }
  if (ctrl && e.key.toLowerCase() === "k") { e.preventDefault(); desk.find.focus(); desk.find.select(); return; }
  if (e.altKey && !e.ctrlKey && !e.shiftKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
    const all = [...desk.list.querySelectorAll("a.live")].map((a) => a.getAttribute("href")), i = all.indexOf(view?.beside ? link(view) : location.hash), down = e.key === "ArrowDown";
    e.preventDefault();
    const to = all[i < 0 ? (down ? 0 : all.length - 1) : (i + (down ? 1 : -1) + all.length) % all.length];
    if (to) location.hash = view?.beside ? to.replace(/^#\/s\//, "#/beside/") : to;
    return;
  }
  if (e.altKey && !e.ctrlKey && !e.shiftKey && e.code === "KeyV") {
    const b = [...document.querySelectorAll("#page .mic, .hire .mic, .fl-bar:not([hidden]) .mic")].find((x) => x.offsetParent);
    if (b) { e.preventDefault(); if (!e.repeat) b.click(); }
    return;
  }
  const nth = e.altKey && !e.ctrlKey && !e.shiftKey && /^Digit([1-9])$/.exec(e.code);
  if (nth) { e.preventDefault(); desk.tabs.children[nth[1] - 1]?.click(); return; }
  if (!ctrl || e.repeat || (e.key !== "Enter" && e.key !== "Backspace") || view?.name !== "session" || view.note) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.value) return;
  const b = view.top.querySelector(e.key === "Enter" ? ".yes" : ".no");
  if (b && !b.disabled) { e.preventDefault(); b.click(); }
});
