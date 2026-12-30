"use strict";
const $app = document.getElementById("app");
let $page = $app;
const NS = "http://www.w3.org/2000/svg";
const P = {
  back: "M15 5l-7 7 7 7", plus: "M12 5v14M5 12h14", send: "M12 19V5M6 11l6-6 6 6", dots: "M5 12h.01M12 12h.01M19 12h.01",
  talk: "M4 5h16v11H11l-5 4v-4H4z", grid: "M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z",
  down: "M6 9l6 6 6-6", right: "M9 5l7 7-7 7", share: "M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1", add: "M4 4h16v16H4zM12 8v8M8 12h8",
  pic: "M4 5h16v14H4zM4 16l5-5 4 4 2.5-2.5L20 17M15.5 9h.01", x: "M7 7l10 10M17 7L7 17", redo: "M19 12a7 7 0 1 1-2.2-5.1M19 4v4h-4",
  note: "M6 3.5h12v17H6zM9 8.500h6M9 12h6M9 15.500h3.500", check: "M5 12.5l4.500 4.500L19 7.500", pen: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
  moon: "M20 14.5A8.5 8.5 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z", stop: "M7 7h10v10H7z",
  map: "M3 6l6-2.5 6 2.5 6-2.5V18l-6 2.500-6-2.500-6 2.500zM9 3.500V18M15 6v14.500",
  mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M6 11a6 6 0 0 0 12 0M12 17v4", find: "M11 5a6 6 0 1 0 0 12a6 6 0 0 0 0-12M15.5 15.5L20 20",
};
const RAYS = [[-100, 8, 44], [-62, 8, 40], [-28, 8, 46], [8, 8, 38], [36, 8, 44], [70, 8, 36], [108, 8, 42], [140, 8, 34],
  [176, 8, 46], [212, 8, 38], [246, 8, 30], [-140, 8, 40]];
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "class") e.className = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...kids.flat().filter((k) => k != null && k !== false));
  return e;
}
function svg(size, box, attrs, ...shapes) {
  const s = document.createElementNS(NS, "svg");
  const a = { width: size, height: size, viewBox: `0 0 ${box} ${box}`, fill: "none", "aria-hidden": "true",
    "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs };
  for (const k in a) s.setAttribute(k, a[k]);
  for (const [t, at] of shapes) {
    const x = document.createElementNS(NS, t);
    for (const k in at) x.setAttribute(k, at[k]);
    s.append(x);
  }
  return s;
}
const icon = (n, size = 24) => svg(size, 24, { stroke: "currentColor", "stroke-width": n === "dots" ? 3 : 2 }, ["path", { d: P[n] }]);
const star = (size) => svg(size, 100, { stroke: "#F06A9B", "stroke-width": 9 },
  ...RAYS.map(([a, i, o]) => {
    const t = (a * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
    return ["line", { x1: 50 + c * i, y1: 50 + s * i, x2: 50 + c * o, y2: 50 + s * o }];
  }), ["circle", { cx: 50, cy: 50, r: 9, fill: "#F06A9B" }]);
const mark = {
  blocked: () => svg(12, 12, {}, ["circle", { cx: 6, cy: 6, r: 5.5, fill: "#F5A524" }]),
  stuck: () => svg(12, 12, { stroke: "#F25F5C", "stroke-width": 2 }, ["path", { d: "M2 2l8 8M10 2l-8 8" }]),
  working: () => svg(12, 12, { stroke: "#5B9BFF", "stroke-width": 2 }, ["circle", { cx: 6, cy: 6, r: 4.5 }],
    ["path", { d: "M6 1.5a4.5 4.5 0 0 1 0 9z", fill: "#5B9BFF" }]),
  fresh: () => svg(12, 12, { stroke: "#5FD3B0", "stroke-width": 2 }, ["path", { d: "M1.5 6.5l3 3 6-7" }]),
  snooze: () => svg(12, 24, { stroke: "#9AA3AF", "stroke-width": 3.5, "stroke-linejoin": "round" }, ["path", { d: P.moon }]),
  done: () => svg(12, 12, { stroke: "#6B7480", "stroke-width": 2 }, ["circle", { cx: 6, cy: 6, r: 4 }]),
};
const WORD = { blocked: "waiting for you", working: "working", stuck: "stuck", done: "done", fresh: "just finished", snooze: "snoozed" };
const truth = (s) => (s.state === "done" && s.fresh ? "fresh" : s.state);
const kind = (s) => (s.snooze && s.state !== "done" ? "snooze" : truth(s));
let toastTimer;
function toast(t, above) {
  if (demoOn && /[「：]/.test(t)) return;
  const e = document.getElementById("toast");
  e.textContent = t;
  e.style.bottom = above ? `${window.innerHeight - above.getBoundingClientRect().top + 10}px` : "";
  e.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => e.classList.remove("on"), 3500);
}
function ago(t, now) {
  const s = Math.max(0, now - t);
  if (!t) return "";
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min`;
  if (s < 86400) return `${Math.floor(s / 3600)} h`;
  return `${Math.floor(s / 86400)} d`;
}
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
class ApiError extends Error { constructor(m, code) { super(m); this.code = code; } }
async function api(path, body, ms = 30000) {
  let r;
  try {
    r = await fetch("/api/" + path, {
      method: body ? "POST" : "GET", headers: body ? { "Content-Type": "application/json", "X-Mat": "1" } : {},
      body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(ms), cache: "no-store",
    });
  } catch (e) {
    throw new ApiError(AT_HOME ? "Cannot reach the campus. Check your network" : "Cannot reach the campus. Check your network", 0);
  }
  let d = {};
  try { d = await r.json(); } catch (e) { if (r.ok) throw new ApiError("The connection dropped. Trying again shortly", 0); }
  if (r.status === 401) { paired = false; route(); }
  if (!r.ok) throw new ApiError(d.error || `Server error (${r.status})`, r.status);
  return d;
}
async function act(path, body) {
  const b = { ...body, rid: rid() };
  try { return await api(path, b, 100000); } catch (e) {
    if (e.code !== 0) throw e;
    await new Promise((ok) => setTimeout(ok, 1500));
    return api(path, b, 100000);
  }
}
function inline(text) {
  const out = [], re = /(`+)(.+?)\1|\*\*(.+?)\*\*|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<>"'`，。；、）)】」]+)/g;
  let i = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > i) out.push(text.slice(i, m.index));
    const link = (href, ...t) => h("a", { href, target: "_blank", rel: "noopener noreferrer" }, ...t);
    if (m[2] != null) out.push(h("code", {}, m[2]));
    else if (m[3] != null) out.push(h("b", {}, ...inline(m[3])));
    else if (m[4] != null) out.push(link(m[5], m[4]));
    else out.push(link(m[6], m[6]));
    i = re.lastIndex;
  }
  if (i < text.length) out.push(text.slice(i));
  return out;
}
function md(text) {
  const root = h("div", { class: "md" }), lines = text.split("\n");
  const cells = (l) => l.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim());
  const li = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
  const block = (l) => /^\s*```/.test(l) || /^#{1,6}\s/.test(l) || li.test(l) || /^\s*>/.test(l) || /^\s*\|.*\|\s*$/.test(l) || /^\s*([-*_])\1{2,}\s*$/.test(l);
  for (let i = 0; i < lines.length;) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (/^\s*```/.test(l)) {
      const buf = [];
      for (i++; i < lines.length && !/^\s*```\s*$/.test(lines[i]); i++) buf.push(lines[i]);
      i++;
      root.append(h("pre", {}, h("code", {}, buf.join("\n"))));
    } else if (/^#{1,6}\s/.test(l)) {
      root.append(h("h3", {}, ...inline(l.replace(/^#+\s+/, "")))); i++;
    } else if (/^\s*([-*_])\1{2,}\s*$/.test(l)) {
      i++;
    } else if (li.test(l)) {
      const stack = [];
      for (; i < lines.length; i++) {
        const m = li.exec(lines[i]);
        if (!m) {
          if (lines[i].trim() && /^\s+/.test(lines[i]) && stack.length) { stack.at(-1).last.append(h("br"), ...inline(lines[i].trim())); continue; }
          break;
        }
        const ind = m[1].length;
        while (stack.length > 1 && ind < stack.at(-1).ind) stack.pop();
        const num = /\d/.test(m[2]);
        if (stack.length && ind <= stack.at(-1).ind + 1 && num !== (stack.at(-1).list.tagName === "OL")) stack.pop();
        if (!stack.length || ind > stack.at(-1).ind + 1) {
          const list = h(num ? "ol" : "ul", num ? { start: parseInt(m[2], 10) } : {});
          (stack.length ? stack.at(-1).last : root).append(list);
          stack.push({ ind, list });
        }
        const e = h("li", {}, ...inline(m[3]));
        stack.at(-1).list.append(e);
        stack.at(-1).last = e;
      }
    } else if (/^\s*\|.*\|\s*$/.test(l) && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] || "")) {
      const t = h("table", {}, h("tr", {}, cells(l).map((c) => h("th", {}, ...inline(c)))));
      for (i += 2; i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i]); i++) t.append(h("tr", {}, cells(lines[i]).map((c) => h("td", {}, ...inline(c)))));
      root.append(t);
    } else if (/^\s*>/.test(l)) {
      const buf = [];
      for (; i < lines.length && /^\s*>/.test(lines[i]); i++) buf.push(lines[i].replace(/^\s*>\s?/, ""));
      root.append(h("blockquote", {}, ...md(buf.join("\n")).childNodes));
    } else {
      const p = h("p", {}, ...inline(l));
      for (i++; i < lines.length && lines[i].trim() && !block(lines[i]); i++) p.append(h("br"), ...inline(lines[i]));
      root.append(p);
    }
  }
  return root;
}
let state = null, paired = null, netErr = "", view = null, showDone = false;
let hostFilter = localStorage.getItem("host") || "";
let boardData = null, projData = null, waitN = 0, back = "#/";
let hostTab = localStorage.getItem("host-projects") || "";
const boardTop = {};
const drafts = {};
const outbox = {}, chain = {};
const unseen = (v) => outbox[v.key] || [];
const standalone = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function show(name, ...nodes) {
  if (name !== "map" && name !== "beside") closeMap();
  document.documentElement.classList.toggle("beside", name === "beside");
  document.documentElement.classList.toggle("onsec", name.startsWith("sec"));
  desk?.secTab[name === "sec" || name === "secp" ? "setAttribute" : "removeAttribute"]("aria-current", "page");
  view = { name };
  if (desk) { paintTitle(); paintHosts(); }
  $page.replaceChildren(...nodes);
  paintAside();
}
const pics = {}, blobs = {};
const MAX_PICS = 5, SIDE = 2000;
const pend = (key) => (pics[key] ||= []);
const changed = (p) => { p.paint?.(); view?.paintPics?.(); };
async function shrink(p) {
  const raw = URL.createObjectURL(p.file), img = new Image();
  try {
    await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error("Cannot open this picture, try another one")); img.src = raw; });
    const k = Math.min(1, SIDE / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas"), g = c.getContext("2d");
    p.w = c.width = Math.max(1, Math.round(img.naturalWidth * k)); p.h = c.height = Math.max(1, Math.round(img.naturalHeight * k));
    g.fillStyle = "#FFF"; g.fillRect(0, 0, p.w, p.h);
    g.drawImage(img, 0, 0, p.w, p.h);
    p.blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.85));
    if (!p.blob) throw new Error("Cannot open this picture, try another one");
    p.url = URL.createObjectURL(p.blob);
  } finally { URL.revokeObjectURL(raw); }
}
function put(p, host) {
  return new Promise((ok, no) => {
    const x = p.xhr = new XMLHttpRequest();
    x.open("POST", "/api/pic?" + new URLSearchParams({ w: p.w, h: p.h, host: host || "" }));
    x.setRequestHeader("X-Mat", "1");
    x.setRequestHeader("Content-Type", "image/jpeg");
    x.timeout = 180000;
    x.upload.onprogress = (e) => { if (e.lengthComputable) { p.pct = e.loaded / e.total; p.paint?.(); } };
    x.onload = () => {
      let d = {};
      try { d = JSON.parse(x.responseText); } catch (_) {  }
      if (x.status === 200 && d.name) ok(d.name);
      else { if (x.status === 401) { paired = false; route(); } no(new Error(d.error || `Server error (${x.status})`)); }
    };
    x.onerror = x.ontimeout = x.onabort = () => no(new Error("Network lost"));
    x.send(p.blob);
  });
}
function upload(p, host) {
  Object.assign(p, { state: "up", pct: 0, err: "" });
  p.done = (async () => {
    try {
      if (!p.blob) { await shrink(p); changed(p); }
      p.name = await put(p, host);
      blobs[p.name] = p.url;
      p.state = "ok";
    } catch (e) { p.state = "bad"; p.err = e.message; }
    changed(p);
  })();
  changed(p);
}
function picker(get, host, text) {
  const input = h("input", { type: "file", accept: "image/*", multiple: true, class: "hide", tabindex: -1, "aria-hidden": "true", onchange: () => {
    const files = [...input.files];
    input.value = "";
    b.addPics(files);
  } });
  const b = h("button", { class: text ? "addpic" : "icon", type: "button", "aria-label": text ? null : "Add pictures", onclick: () => input.click() }, icon("pic"), text);
  b.addPics = (files) => {
    const list = get(), room = Math.max(0, MAX_PICS - list.length);
    if (files.length > room) toast(`At most ${MAX_PICS} pictures at a time, the rest were not added`, b.closest(".dock, .withpics"));
    for (const file of files.slice(0, room)) { const p = { file }; list.push(p); upload(p, host()); }
  };
  return [input, b];
}
function thumb(p, get, host) {
  if (p.el) return p.el;
  const img = h("img", { alt: "", hidden: true }), bar = h("i", {}), prog = h("span", { class: "prog" }, bar), redo = icon("redo", 24);
  const see = h("button", { class: "see", type: "button", onclick: () => {
    if (p.state === "bad") upload(p, host());
    else if (p.url) seePics(get().filter((x) => x.url).map((x) => ({ src: x.url, p: x })), p.url, (x) => drop(x));
  } }, img, redo);
  const drop = (x) => { const l = get(), i = l.indexOf(x); if (i >= 0) l.splice(i, 1); if (x.state === "up") x.xhr?.abort(); view?.paintPics?.(); };
  p.el = h("div", { class: "pic" }, see, prog, h("button", { class: "drop", type: "button", "aria-label": "Remove this picture", onclick: () => drop(p) }, h("span", {}, icon("x", 16))));
  p.paint = () => {
    if (p.url && img.hidden) { img.src = p.url; img.hidden = false; }
    p.el.className = `pic ${p.state}`;
    bar.style.width = `${Math.round((p.pct || 0) * 100)}%`;
    see.setAttribute("aria-label", p.state === "bad" ? "Upload failed, tap to retry" : p.state === "up" ? "Uploading, tap to enlarge" : "Enlarge");
  };
  p.paint();
  return p.el;
}
const badPics = (list) => {
  const bad = list.filter((p) => p.state === "bad");
  return bad.length ? `${bad.length} pictures failed (${bad[0].err}). Tap one to retry, or remove it and send` : "";
};
function seePics(list, src, drop) {
  const sub = h("div", { class: "sub" }), at = () => Math.min(list.length - 1, Math.max(0, Math.round(roll.scrollLeft / (roll.clientWidth || 1))));
  const count = () => { sub.textContent = `${at() + 1} of ${list.length}`; };
  const roll = h("main", { class: "roll", tabindex: 0, onscroll: count }, list.map((x) => h("div", {}, h("img", { src: x.src, alt: "Pictures" }))));
  const box = h("dialog", { class: "full", onclose: () => box.remove() },
    h("header", { class: "bar" }, h("button", { class: "icon", type: "button", "aria-label": "Back", onclick: () => box.close() }, icon("back")),
      h("div", { class: "mid" }, h("h1", {}, "Pictures"), sub)),
    roll, drop ? h("div", { class: "foot" }, h("button", { class: "go quiet", type: "button", onclick: () => { drop(list[at()].p); box.close(); } }, "Remove this picture")) : null);
  document.body.append(box);
  box.showModal();
  roll.scrollLeft = roll.clientWidth * Math.max(0, list.findIndex((x) => x.src === src));
  count();
}
const shotCache = {};
function shots(list) {
  const id = list.every((x) => x.name) && list.map((x) => x.name).join();
  if (id && shotCache[id]) return shotCache[id];
  const all = list.map((x) => ({ ...x, src: x.src || blobs[x.name] || "/api/pic?name=" + encodeURIComponent(x.name) })), one = all.length === 1;
  const e = h("div", { class: one ? "shots one" : "shots" }, all.map((x) => {
    const k = Math.min(1, 220 / x.w, 240 / x.h);
    const b = h("button", { type: "button", "aria-label": "Enlarge", onclick: () => seePics(all.filter((y) => !y.gone), x.src) },
      h("img", { src: x.src, alt: "A picture you sent", onerror: () => { x.gone = true; b.disabled = true; b.replaceChildren("Picture is gone"); delete shotCache[id]; } }));
    if (one) { b.style.width = `${Math.max(44, Math.round(x.w * k))}px`; b.style.height = `${Math.max(44, Math.round(x.h * k))}px`; }
    return b;
  }));
  if (id) shotCache[id] = e;
  return e;
}
const sized = (name) => { const [, w, hh] = /-(\d+)x(\d+)\./.exec(name) || [0, 96, 96]; return { name, w: +w, h: +hh }; };
function mine(text, list, cls = "") {
  const say = text ? h("div", { class: "me" }, text) : null;
  return h("div", { class: "mine" + cls }, list.length ? shots(list) : null, say);
}
const link = (s) => (s.id ? `#/s/${encodeURIComponent(s.host)}/${s.id}` : s.ticket ? `#/k/${s.ticket}` : null);
const row = (s, sub, now) => h(s.id ? "a" : "div", { class: "row", href: link(s) }, mark[kind(s)](),
  h("div", { class: "mid" }, h("div", { class: "name" }, s.name), h("div", { class: "sub" }, s.id ? "" : "started in a terminal, ", sub)),
  h("time", {}, ago(s.t, now)));
const asksBox = (list, where, now) => (list.length ? h("div", { class: "asks" }, list.map((s) => h(link(s) ? "a" : "div", { class: "ask", href: link(s) },
  h("div", { class: "meta" }, h("span", { class: "who" }, h("b", {}, s.name), h("span", { class: "in" }, where(s))), h("time", {}, ago(s.t, now))),
  h("div", { class: "q" }, s.text || "Stopped, waiting for your reply"), s.sudo && h("div", { class: "scmd" }, s.sudo)))) : null);
const head = (title) => h("header", { class: "home-head" }, star(28), h("h1", {}, title),
  h("a", { class: "icon", href: "#/new", "aria-label": "New session" }, icon("plus", 26)));
const tabs = (cur) => h("nav", { class: "tabs", "aria-label": "Switch view" },
  [["home", "#/", "talk", "Sessions"], ["board", "#/projects", "grid", "Projects"], ["sec", "#/sec", "note", "Assistant"]].map(([name, href, i, label]) =>
    h("a", { href, "aria-current": cur === name ? "page" : null }, icon(i, 22), label,
      name === "home" && waitN ? h("span", { class: "count", "aria-label": `${waitN} waiting for you` }, waitN) : null)));
const lost = (hosts) => hosts.filter((x) => x.error).map((x) => h("p", { class: "note" }, `${x.name} is offline, showing the last known state: ${x.error}`));
function home() {
  if (!state) return show("home", h("div", { class: "home-head" }, star(28), h("h1", {}, netErr ? "offline" : "Loading sessions")),
    h("main", { class: "scroll" }, netErr && h("p", { class: "note top" }, netErr)), tabs("home"));
  const old = view && view.name === "home" ? $page.querySelector(".scroll")?.scrollTop : 0;
  const chipsX = $page.querySelector(".chips")?.scrollLeft || 0;
  if (hostFilter && !state.hosts.some((x) => x.name === hostFilter)) hostFilter = "";
  const all = state.sessions, mine = all.filter((s) => !hostFilter || s.host === hostFilter);
  waitN = all.filter((s) => kind(s) === "blocked").length;
  const pick = (k) => mine.filter((s) => kind(s) === k).sort((a, b) => b.t - a.t);
  const where = (s) => (hostFilter || s.host === state.hosts[0].name ? s.project : `${s.project}, ${s.host}`);
  const line = (s) => row(s, [where(s), kind(s) === "snooze" ? s.snooze : "", s.text].filter(Boolean).join(", "), state.now);
  const group = (title, k) => { const list = pick(k); return list.length ? [h("h2", { class: "group" }, title), ...list.map(line)] : []; };
  const done = pick("done");
  const chip = (label, v) => h("button", { class: "chip", type: "button", "aria-pressed": String(hostFilter === v),
    onclick: () => { hostFilter = v; localStorage.setItem("host", v); home(); } }, label);
  const total = hostFilter ? done.length : state.done_total;
  show("home",
    head(waitN ? `${waitN} sessions waiting for you` : "Nobody is waiting for you"),
    h("div", { class: "chips" }, chip("All hosts", ""), state.hosts.map((x) => chip(x.name, x.name))),
    h("main", { class: "scroll" },
      netErr && h("p", { class: "note" }, netErr),
      lost(state.hosts),
      pushNote(),
      asksBox(pick("blocked"), where, state.now),
      group("stuck", "stuck"),
      group("working", "working"),
      group("just finished", "fresh"),
      group("snoozed", "snooze"),
      state.hosts.some((x) => !x.ready) && h("p", { class: "empty" }, "Some hosts are still loading"),
      total ? h("button", { class: "more", type: "button", "aria-expanded": String(showDone), onclick: () => { showDone = !showDone; home(); } },
        `Finished earlier: ${total}`, icon("down", 18)) : null,
      showDone && done.map(line),
      showDone && total > done.length && h("p", { class: "empty" }, `Showing the latest ${done.length}`),
      h("div", { class: "pad" })),
    tabs("home"));
  $page.querySelector(".scroll").scrollTop = old || 0;
  $page.querySelector(".chips").scrollLeft = chipsX;
}
function board() {
  if (!boardData) return show("board", h("div", { class: "home-head" }, star(28), h("h1", {}, netErr ? "offline" : "Loading projects")),
    h("main", { class: "scroll" }, netErr && h("p", { class: "note top" }, netErr)), tabs("board"));
  const d = boardData, cur = d.hosts.find((x) => x.name === hostTab) || d.hosts[0];
  const chipsX = $page.querySelector(".chips")?.scrollLeft || 0;
  waitN = d.waiting;
  const label = (n) => n.match(/[^_-]*[_-]|[^_-]+$/g).flatMap((x) => [x, h("wbr")]);
  const tint = (e, c) => { if (c) e.style.color = c; return e; };
  const cell = (p) => h("a", { class: "cell", href: `#/p/${encodeURIComponent(cur.name)}/${encodeURIComponent(p.dir)}` },
    tint(h("span", { class: p.bold ? "nm bold" : "nm" }, p.star ? [svg(12, 24, { class: "fav", fill: "#FFD166" }, ["path", { d: STAR }]), h("span", { class: "hide" }, "Starred ")] : null,
      label(p.name)), p.color),
    p.marks.map((k) => [mark[k](), h("span", { class: "hide" }, `, ${WORD[k]}`)]).flat());
  show("board", head("Projects"),
    h("div", { class: "chips" }, d.hosts.map((x) => h("button", { class: "chip", type: "button", "aria-pressed": String(x === cur),
      onclick: () => { hostTab = x.name; localStorage.setItem("host-projects", x.name); board(); } }, x.name))),
    h("main", { class: "scroll", onscroll: (e) => { boardTop[cur.name] = e.target.scrollTop; } },
      netErr && h("p", { class: "note" }, netErr),
      lost([cur]),
      cur.groups.map((g) => h("section", { class: "pgroup" }, tint(h("h2", {}, h("i", {}), g.name), g.color), h("div", { class: "cells" }, g.items.map(cell)))),
      !cur.groups.length && h("p", { class: "empty" }, cur.ready ? "No projects on this host yet" : "Loading this host"),
      !d.synced && h("p", { class: "empty" }, "Sorted by name."),
      h("div", { class: "pad" })),
    tabs("board"));
  $page.querySelector(".scroll").scrollTop = boardTop[cur.name] || 0;
  $page.querySelector(".chips").scrollLeft = chipsX;
}
const STAR = "M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.6l-6.4 3.7 1.6-7.1L1.8 9.4 9 8.6z";
const projPath = (v) => "project?" + new URLSearchParams({ host: v.host, dir: v.dir });
function project(host, dir) {
  const same = view?.name === "project" && view.host === host && view.dir === dir;
  if (projData && (projData.project.host !== host || projData.project.dir !== dir)) projData = null;
  const d = projData, old = same ? $page.querySelector(".scroll").scrollTop : 0, p = d?.project;
  if (d) waitN = d.waiting;
  const pick = (f) => (d?.sessions || []).filter(f);
  show("project",
    h("header", { class: "bar" }, h("a", { class: "icon", href: "#/projects", "aria-label": "Back to projects" }, icon("back")),
      h("div", { class: "mid" }, h("h1", {}, p?.name || dir.replace(/\/+$/, "").split("/").pop() || dir), h("div", { class: "sub" }, `${host}, ${p?.path || dir}`))),
    h("main", { class: "scroll proj" },
      p?.group && h("div", { class: "grp-row" }, h("span", {}, "Group"), groupButton({ host, dir, name: p.name, group: p.group }, d.groups, (g) => { p.group = g; project(host, dir); })),
      netErr && h("p", { class: "note" }, netErr),
      d?.error && lost([{ name: host, error: d.error }]),
      asksBox(pick((s) => kind(s) === "blocked"), () => "", d?.now),
      pick((s) => kind(s) !== "blocked").map((s) => row(s, (kind(s) === "snooze" ? s.snooze : s.text) || WORD[kind(s)], d.now)),
      d && d.total > d.sessions.length && h("p", { class: "empty" }, `Showing the latest ${d.sessions.length} of ${d.total}`),
      d ? !d.sessions.length && h("p", { class: "empty" }, "No sessions in this project yet.") : !netErr && h("p", { class: "empty" }, "Loading sessions")),
    h("div", { class: "foot" }, h("button", { class: "go", type: "button", disabled: !d, onclick: () => {
      Object.assign(form, { project: d.project, worktree: null });
      location.hash = "#/new";
    } }, "New session in this project")));
  Object.assign(view, { host, dir });
  $page.querySelector(".scroll").scrollTop = old;
}
const canPush = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
function pushNote() {
  if (desk || state.push_on || !canPush()) return null;
  if (Notification.permission === "denied") return h("p", { class: "note" }, "Notifications are off. Turn them on in Settings");
  return h("div", { class: "note" }, "Get a push when a session waits for you or finishes", h("button", { type: "button", onclick: enablePush }, "Turn on notifications"));
}
async function enablePush() {
  try {
    if ((await Notification.requestPermission()) !== "granted") return toast("Notifications were not allowed");
    if (!state) state = await api("state");
    const reg = await navigator.serviceWorker.ready;
    const raw = Uint8Array.from(atob(state.push_key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const old = await reg.pushManager.getSubscription();
    if (old) await old.unsubscribe();
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
    const r = await api("push", { sub: sub.toJSON() });
    toast(r.error || "Notifications are on, a test one is on its way");
    state = await api("state");
    if (view.name === "home") home();
  } catch (e) { toast(`Could not turn on notifications: ${e.message}`); }
}
const talkKey = (host, id) => `${host}/${id}`;
function session(host, id, ticket = "", beside = false) {
  const known = state?.sessions.find((s) => s.host === host && s.id === id);
  const key = talkKey(host, id || ticket);
  const v = { name: "session", host, id, ticket, beside, key, sudo: null, left: null, sig: null, d: null, info: known ? { ...known } : { name: "Sessions", project: "", state: "done" },
    err: "", fast: 0, opened: new Set(), dialog: null, form: null, note: false, acting: false, shownAt: 0, runAt: 0,
    nodes: new Map(), rows: new Map(), boxes: new Map(), known: !!known };
  v.title = h("h1", {});
  v.sub = h("div", { class: "sub" });
  v.tools = ticket ? null : h("div", { class: "tools-bar" });
  v.talk = h("div", { class: "talk" }, h("p", { class: "empty" }, "Loading the conversation"));
  v.scroll = h("main", { class: "scroll" }, v.talk);
  v.top = h("div", {});
  v.input = h("textarea", { id: "say", rows: 1, enterkeyhint: "enter", oninput: () => { drafts[key] = v.input.value; grow(v); },
    onkeydown: (e) => {
      if (!desk || e.key !== "Enter" || e.shiftKey || e.isComposing || e.keyCode === 229) return;
      if (!v.input.value.trim() && e.ctrlKey) return;
      e.preventDefault(); e.stopPropagation(); send(v);
    } });
  v.input.value = drafts[key] || "";
  const add = picker(() => pend(key), () => v.host);
  v.addPic = add[1];
  v.addPics = (files) => (v.sudo || v.dialog ? toast("Finish this step first, then add pictures") : add[1].addPics(files));
  v.strip = h("div", { class: "strip" });
  v.picErr = h("p", { class: "err", role: "alert" });
  v.held = h("div", { class: "held nokb" });
  v.paintPics = () => paintPics(v);
  v.btn = h("button", { class: "send", type: "button", "aria-label": "Send", onclick: () => send(v) }, icon("send", 22));
  v.box = h("div", { class: "compose" }, v.strip, h("div", { class: "line-in" }, add, h("label", { class: "hide", for: "say" }, "Your reply"), v.input, micKey(v.input), v.btn));
  v.dock = h("section", { class: "dock", "aria-label": "Reply" }, v.top, v.picErr, v.box, v.held);
  show(beside ? "beside" : "session",
    h("header", { class: "bar" }, h("a", { class: "icon", href: back, "aria-label": "Back" }, icon("back")),
      h("div", { class: "mid" }, v.title, v.sub),
      v.tools, beside ? besideKeys(v) : null),
    v.scroll, v.dock);
  view = v;
  paintDock(v); paintAside();
  if (desk && !ticket) v.input.focus();
  loadSession();
}
function grow(v) {
  v.input.style.height = desk ? "40px" : "44px";
  v.input.style.height = Math.min(desk ? 320 : 160, v.input.scrollHeight) + "px";
  const list = v.sudo || v.dialog ? [] : pend(v.key);
  v.btn.disabled = v.acting || !v.input.value.trim() && !list.length || list.length > MAX_PICS || list.some((p) => p.state === "bad");
}
function paintPics(v) {
  const list = pend(v.key), only = !!(v.sudo || v.dialog), err = only ? "" : badPics(list);
  const els = list.map((p) => thumb(p, () => pend(v.key), () => v.host));
  if (els.length !== v.strip.children.length || els.some((e, i) => e !== v.strip.children[i])) v.strip.replaceChildren(...els);
  v.strip.hidden = only || !list.length;
  v.addPic.hidden = only;
  v.box.classList.toggle("bare", only);
  v.addPic.disabled = list.length >= MAX_PICS;
  v.picErr.textContent = err; v.picErr.hidden = !err;
  v.held.hidden = !only || !list.length || !!v.ticket;
  if (!v.held.hidden) v.held.replaceChildren(...list.filter((p) => p.url).slice(0, 3).map((p) => h("img", { src: p.url, alt: "" })), h("p", {}, `${list.length} pictures kept, you can send them after this step`));
  if (v.hint) v.hint.textContent = list.length ? "Hold to send with the pictures, tap to edit first" : "Hold to send, tap to edit first";
  grow(v);
}
function backToBox(v) {
  const a = document.activeElement, lost = !a || a === document.body || a === v.btn || a.disabled || !a.isConnected;
  if (desk && view === v && lost && !v.dock.hidden && !v.box.hidden && getSelection().isCollapsed) v.input.focus({ preventScroll: true });
}
const TITLES = { "Bash command": "It wants to run this command", "Create file": "It wants to create this file", "Edit file": "It wants to edit this file", "Overwrite file": "It wants to overwrite this file",
  "Fetch": "It wants to open this page" };
const LABELS = { "Yes": "Allow once", "Yes, and use auto mode": "Approve, in auto mode", "Yes, manually approve edits": "Approve, ask me before every edit" };
function unlock(v, wait) {
  clearTimeout(v.unlock);
  if (wait > 0) v.unlock = setTimeout(() => view === v && paintDock(v), wait + 20);
}
const HOLD = 600;
function suggestion(v, text) {
  const face = (cls) => h("span", { class: `face ${cls}`, "aria-hidden": cls ? "true" : null }, h("span", {}, text), icon("send", 22));
  let timer = 0, x = 0, y = 0, tap = false;
  const stop = () => { clearTimeout(timer); b.classList.remove("on"); };
  const b = h("button", { class: "suggest", type: "button",
    onpointerdown: (e) => {
      stop();
      if (!e.isPrimary || e.button) return;
      [x, y, tap] = [e.clientX, e.clientY, true];
      b.classList.add("on");
      timer = setTimeout(() => { stop(); tap = false; if (view === v && b.isConnected && !document.hidden) deliver(v, text, false, pics[v.key]); }, HOLD);
    },
    onpointermove: (e) => { if (Math.hypot(e.clientX - x, e.clientY - y) > 12) { tap = false; stop(); } },
    onpointerup: stop, onpointerleave: stop, onpointercancel: stop,
    oncontextmenu: (e) => e.preventDefault(),
    onclick: (e) => {
      if (!tap && e.detail) return;
      v.input.value = drafts[v.key] = text; grow(v); v.input.focus();
    } }, face(""), face("fill"));
  v.unhold = stop;
  return b;
}
function paintDock(v) {
  paintPics(v);
  paintTools(v);
  v.unhold?.();
  const s = v.info, dlg = v.dialog, ask = v.sudo;
  const mark = ask ? JSON.stringify([ask.id, ask.fp, ask.tries, v.acting, v.err, v.note, s.name, s.project]) : "";
  if (ask && mark === v.sudoMark) return;
  v.sudoMark = mark;
  const going = unseen(v).some((m) => !m.sent), st = going ? "working" : s.state;
  const waiting = !!ask || !!dlg || st === "blocked" || (st === "done" && !!v.d?.run);
  v.title.textContent = s.name;
  v.sub.replaceChildren([s.project, v.host].filter(Boolean).join(", ") + ", ",
    s.snooze && !ask && st !== "done" ? h("span", { class: "c-snooze" }, s.snooze) : h("span", { class: `c-${waiting ? "blocked" : st}` }, ask ? "waiting for sudo" : dlg?.kind === "permission" || dlg?.kind === "plan" ? "waiting for your approval" : waiting ? "waiting for you" : WORD[st] || ""));
  const top = [], run = waiting && !dlg ? v.d?.run : null;
  v.left = v.hint = null;
  if (ask) top.push(...(v.note ? noteTop(v) : sudoTop(v)));
  else if (dlg) top.push(...(v.note ? noteTop(v) : dialogTop(v)));
  else if (waiting && s.text) {
    top.push(h("p", { class: "q" }, s.text));
    if (run) {
      const wait = v.runAt + 700 - Date.now();
      unlock(v, wait);
      top.push(h("pre", { class: "cmd", tabindex: 0 }, run.cmd), h("p", { class: "tail", hidden: true }, "There is more, scroll inside the box"));
      if (run.why) top.push(h("p", { class: "say strong" }, run.why));
      else top.push(h("button", { class: "yes", type: "button", disabled: wait > 0, onclick: () => deliver(v, run.say) }, "OK, you run it", keys("Ctrl+Enter")),
        h("p", { class: "say" }, `Replies for you, with the command: ${run.short}` + (run.sudo ? ". It asks for the password when it gets to sudo" : "")));
    }
    if (s.suggest) top.push(suggestion(v, s.suggest), v.hint = h("p", { class: "say" }));
  } else if (st === "stuck") top.push(h("p", { class: "say" }, `${s.text}. Say something to get it going again`));
  if (v.err && (!ask || v.note)) top.unshift(h("p", { class: "err", role: "alert" }, v.err));
  v.dock.classList.toggle("hot", waiting);
  const boxWas = v.box.hidden;
  v.box.hidden = (!!dlg || !!ask) && !v.note || !!v.ticket && !ask;
  v.dock.hidden = !!v.ticket && !ask;
  v.input.placeholder = dlg || ask ? "For example: don't delete it, move it to backup" : !waiting && st === "working" ? "Still working, your message will queue" : run && !run.why ? "Or write your own reply" : `Reply to ${s.name}`;
  const y = v.top.querySelector(".cmd")?.scrollTop || 0, sc = v.scroll, stick = sc.scrollHeight - sc.scrollTop - sc.clientHeight < 60;
  v.top.replaceChildren(...top.filter(Boolean));
  const cmd = v.top.querySelector(".cmd"), tail = v.top.querySelector(".tail");
  if (cmd && tail) {
    const see = () => { tail.hidden = cmd.scrollHeight - cmd.clientHeight < 6; tail.style.visibility = cmd.scrollTop + cmd.clientHeight >= cmd.scrollHeight - 6 ? "hidden" : ""; };
    cmd.addEventListener("scroll", see, { passive: true });
    cmd.scrollTop = y; see();
  }
  paintPics(v);
  if (boxWas && !v.box.hidden) backToBox(v);
  if (stick) sc.scrollTop = sc.scrollHeight;
}
function dialogTop(v) {
  const d = v.dialog, busy = v.acting;
  const wait = v.shownAt + 700 - Date.now();
  unlock(v, wait);
  const off = busy || wait > 0;
  const btn = (cls, text, fn) => h("button", { class: cls, type: "button", disabled: off, onclick: fn }, text);
  const note = (text) => btn("line", text, () => { v.note = true; v.err = ""; paintDock(v); v.input.focus(); });
  if (d.kind === "loading") return [h("p", { class: "q" }, v.info.text || "It is waiting for you"), h("p", { class: "say" }, "Loading the full text")];
  if (d.kind === "question") {
    const one = d.questions.length === 1, f = v.form ||= d.questions.map(() => []);
    const full = f.every((a) => a.length);
    return [...d.questions.flatMap((q, i) => [
      h("p", { class: "q" }, q.q, q.multi && h("small", {}, "pick several")),
      h("div", { class: "opts" }, q.options.map((o, k) => h("button", { class: "opt", type: "button", "aria-pressed": String(f[i].includes(k)), disabled: busy, onclick: () => {
        if (q.multi) f[i] = f[i].includes(k) ? f[i].filter((x) => x !== k) : [...f[i], k];
        else f[i] = [k];
        const y = v.dock.scrollTop; paintDock(v); v.dock.scrollTop = y;
      } }, h("b", {}, o.label), o.desc && h("small", {}, o.desc))))]),
      h("button", { class: "yes", type: "button", disabled: off || !full, onclick: () => decide(v, { form: f }) },
        busy ? "Submitting" : full || one ? "Submit" : `and ${f.filter((a) => !a.length).length} questions left`),
      note("None of these, I'll write my own")];
  }
  if (d.kind !== "permission" && d.kind !== "plan") return [h("p", { class: "q" }, v.info.text || "It opened a dialog"),
    h("p", { class: "say" }, d.error ? `Could not read it: ${d.error}` : "This dialog cannot be shown here"),
    h("div", { class: "pair" }, btn("line", "Read again", () => { v.sig = null; v.again = true; loadSession(); }), note("Close it, I'll write my own"))];
  const plan = d.kind === "plan";
  const yes = d.options.filter((o) => (plan ? o.kind === "yes" || o.kind === "other" : o.kind === "yes"));
  const rest = plan ? [] : d.options.filter((o) => o.kind === "other");
  const out = [h("p", { class: "q" }, plan ? "The plan is ready for your approval" : TITLES[d.title] || `It needs your approval: ${d.title}`)];
  if (plan) out.push(h("p", { class: "say" }, "The full plan is above"));
  else {
    if (d.why) out.push(h("p", { class: "say" }, d.why));
    if (d.text) out.push(h("pre", { class: "cmd", tabindex: 0 }, d.text), h("p", { class: "tail", hidden: true }, "There is more, scroll inside the box"));
    if (d.notes) out.push(h("p", { class: "say" }, d.notes));
  }
  if (d.more) out.push(h("p", { class: "err" }, d.cramped ? "Open in another window, so not everything could be read. You can only decline for now" : "Too long to show here, so you can only decline"));
  const acts = d.more ? [] : yes.map((o, i) => btn(i ? "line" : "yes", [busy ? "Working on it" : LABELS[o.label] || o.label, i ? null : keys("Ctrl+Enter")], () => decide(v, { pick: o.n })));
  out.push(h("div", { class: "choices" }, acts, plan ? note("Change the plan")
    : h("div", { class: "pair" }, btn("line no", ["Decline", keys("Ctrl+Backspace")], () => decide(v, { decline: true })), note("Decline and explain"))));
  if (rest.length && !d.more) {
    out.push(h("details", { class: "rest", open: v.restOpen, ontoggle: (e) => { v.restOpen = e.target.open; } }, h("summary", {}, "Other options", icon("down", 16)),
      rest.map((o) => btn("line", o.label, () => decide(v, { pick: o.n })))));
  }
  return out;
}
function sudoTop(v) {
  const r = v.sudo, busy = v.acting;
  if (v.pwFor !== r.id) {
    v.pwFor = r.id;
    v.pw = h("input", { type: "password", name: "password", autocomplete: "current-password", id: "pw", enterkeyhint: "go", oninput: () => { v.pwGo.disabled = v.acting || !v.pw.value; } });
  }
  v.pw.disabled = busy;
  v.pwGo = h("button", { class: "yes", type: "submit", disabled: busy || !v.pw.value }, busy ? "Allowing" : "Allow once");
  v.left = h("p", { class: "say left nokb" });
  setTimeout(tick);
  const x = r.script;
  const far = r.host && r.host !== v.host, on = r.host || v.host;
  const say = [r.via ? `Called by a script: ${r.via}` : "Run by the session itself, it sees all output", x ? "" : `in ${r.cwd}`, r.stdin ? "It also reads input that is not shown here. Decline if unsure" : "", x?.note || ""].filter(Boolean);
  return [h("p", { class: "q" }, far ? `On ${on}, it wants to run this with sudo` : "It wants to run this with sudo"),
    h("pre", { class: "cmd", tabindex: 0 }, r.cmd), h("p", { class: "tail", hidden: true }, "There is more, scroll inside the box"),
    ...say.map((t) => h("p", { class: t.startsWith("It") || x?.note === t ? "say strong" : "say" }, t)),
    x?.name && h("button", { class: "line go-on nokb", type: "button", onclick: () => readScript(v) }, `Read the script first, ${x.lines} lines`, icon("right", 18)),
    v.err && h("p", { class: "err", role: "alert" }, v.err),
    h("form", { class: "pw", onsubmit: (e) => { e.preventDefault(); allow(v); } },
      h("input", { class: "hide", type: "text", name: "username", autocomplete: "username", value: `${r.user}@${on}`, readonly: true, tabindex: -1, "aria-hidden": "true" }),
      h("label", { for: "pw" }, `${r.user} on ${on}, password`), v.pw, v.pwGo),
    h("div", { class: "pair nokb" }, h("button", { class: "line no", type: "button", disabled: busy, onclick: () => refuse(v, "") }, "Decline"),
      h("button", { class: "line", type: "button", disabled: busy, onclick: () => { v.note = true; v.err = ""; paintDock(v); v.input.focus(); } }, "Decline and explain")),
    v.left];
}
function tick() {
  const v = view;
  if (!v?.left || !v.sudo) return;
  const n = Math.max(0, Math.round((v.sudoEnd - Date.now()) / 1000)), m = Math.floor(n / 60);
  v.left.textContent = `${m ? `${m} min ` : ""}${n % 60} s left, then it counts as declined`;
}
async function readScript(v) {
  const r = v.sudo;
  let d;
  try { d = await api("script?" + new URLSearchParams({ id: r.id })); } catch (e) { return toast(e.message); }
  if (view !== v || v.sudo?.id !== r.id) return;
  if (d.fp !== v.sudo.fp) { v.sudo = { ...v.sudo, fp: d.fp }; paintDock(v); }
  const box = h("dialog", { class: "full", onclose: () => box.remove() },
    h("header", { class: "bar" }, h("button", { class: "icon", type: "button", "aria-label": "Back", onclick: () => box.close() }, icon("back")),
      h("div", { class: "mid" }, h("h1", {}, d.name), h("div", { class: "sub" }, `${d.dir}, ${r.host || v.host}`))),
    h("main", { class: "scroll lines", tabindex: 0 }, h("ol", {}, d.text.replace(/\n$/, "").split("\n").map((l) => h("li", {}, h("span", {}, l))))),
    h("div", { class: "foot" }, h("p", {}, "The script is checked again before it runs."),
      h("button", { class: "go", type: "button", onclick: () => { box.close(); if (v.pw && !v.acting) v.pw.focus(); } }, "Read it, back to the password")));
  document.body.append(box);
  box.showModal();
}
async function allow(v) {
  const r = v.sudo, password = v.pw.value;
  if (v.acting || !password) return;
  v.pw.value = "";
  await settle(v, { id: r.id, fp: r.fp, password }, "Allowed, it goes on");
}
const refuse = (v, text) => settle(v, { id: v.sudo.id, decline: true, text }, text ? "Told it" : "Declined");
async function settle(v, body, done) {
  if (v.acting) return false;
  let ok = false;
  v.acting = true; v.err = "";
  paintDock(v);
  try {
    const r = await act("sudo", body);
    if (r.wrong) { v.err = `Wrong password, nothing was run. Tries left: ${r.wrong}`; v.sudo = { ...v.sudo, tries: r.wrong }; }
    else if (r.error) { v.err = r.error; if (r.gone) { v.sudo = null; v.note = false; toast(r.error); v.err = ""; } }
    else { ok = true; v.sudo = null; v.note = false; toast(done); }
  } catch (e) { v.err = e.code === 0 ? `Not sure it arrived, check its state. ${e.message}` : e.message; }
  v.acting = false;
  if (!v.sudo && v.info.state === "blocked") v.info = { ...v.info, state: "working", text: "" };
  v.sig = null;
  if (view === v) { paintDock(v); if (v.sudo && !v.note) v.pw.focus(); loadSession(); }
  return ok;
}
function noteTop(v) {
  const k = v.sudo ? "permission" : v.dialog.kind;
  return [h("div", { class: "back" }, h("button", { class: "icon", type: "button", "aria-label": "Back", disabled: v.acting, onclick: () => { v.note = false; paintDock(v); } }, icon("back")),
    h("p", { class: "q" }, k === "plan" ? "What should change" : k === "permission" ? "Decline, and say what to do instead" : "Your answer"))];
}
async function decide(v, what) {
  if (v.acting) return false;
  const d = v.dialog;
  v.acting = true; v.err = "";
  paintDock(v);
  let ok = false;
  try {
    const r = await act("answer", { host: v.host, id: v.id, fp: d.fp || "", question: d.kind === "question", ...what });
    if (r.error) throw new Error(r.error);
    ok = true;
    if (r.note_error) { v.err = `Declined, but your message did not arrive: ${r.note_error}`; ok = false; }
    v.dialog = null; v.note = false;
  } catch (e) { v.err = e.code === 0 ? `Not sure it worked, check its state. ${e.message}` : e.message; }
  v.acting = false;
  if (v.info.state === "blocked" && !v.dialog) v.info = { ...v.info, state: "working", text: "" };
  v.sig = null;
  if (view === v) { paintDock(v); loadSession(); }
  return ok;
}
function paintTalk(v) {
  const again = () => view === v && paintTalk(v);
  if (later(v.talk, again)) return;
  const near = v.scroll.scrollHeight - v.scroll.scrollTop - v.scroll.clientHeight < 80 || !v.painted;
  const items = v.d?.items || [];
  const past = (v.d?.grants || []).map((g) => ({ ...g, ms: g.t * 1000 })), first = Date.parse(items[0]?.at) || 0;
  const old = v.nodes, seen = {};
  v.nodes = new Map();
  const keep = (key, make) => {
    seen[key] = (seen[key] || 0) + 1;
    const k = `${key}#${seen[key]}`, e = old.get(k) || make();
    v.nodes.set(k, e);
    return e;
  };
  const nodes = items.flatMap((x, i) => {
    const from = Date.parse(x.at) || 0, to = Date.parse(items[i + 1]?.at) || Infinity;
    return [x.tools ? toolBox(v, x) : keep(JSON.stringify(x), () => paintItem(x)), ...past.filter((g) => g.ms >= first && g.ms >= from && g.ms < to).map((g) => keep("g" + g.ms, () => h("div", { class: "grant" },
      `You allowed ${g.host && g.host !== v.host ? `${g.host} ` : ""}sudo, ${new Date(g.ms).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`, h("div", {}, g.cmd))))];
  });
  function paintItem(x) {
    if (x.r === "me") return mine(x.t, (x.pics || []).map(sized));
    if (x.r === "mail") return h("div", { class: "mail" }, x.t);
    if (x.r === "claude") { const e = md(x.t); if (x.cut) e.append(h("p", {}, "(too long, cut here)")); return e; }
    const k = x.at;
    return h("details", { class: "tools", open: v.opened.has(k), ontoggle: (e) => (e.target.open ? v.opened.add(k) : v.opened.delete(k)) },
      h("summary", {}, `Used tools: ${x.list.length}`, icon("down", 16)), h("ul", {}, x.list.map((t) => h("li", {}, t))));
  }
  if (v.dialog?.kind === "plan") nodes.push(keep("plan" + v.dialog.text, () => h("div", { class: "plan" }, md(v.dialog.text))));
  nodes.push(...unseen(v).map((m) => mine(m.text, m.pics.filter((p) => p.url).map((p) => ({ src: p.url, name: p.name, w: p.w, h: p.h })), " sending")));
  sync(v.talk, nodes.length ? nodes : [h("p", { class: "empty" }, !v.ticket ? "No conversation yet" : v.sudo ? "This session is not in the list, you can only allow or decline" : "This sudo request is over")], true);
  later(v.talk, again, true);
  v.painted = true;
  paintAside();
  if (near) v.scroll.scrollTop = v.scroll.scrollHeight;
}
function settleOut(v, live) {
  const flat = (t) => t.replace(/\s+/g, " ").trim().slice(0, 500), was = unseen(v);
  if (!was.length) return false;
  const seen = (m) => (v.d?.items || []).some((x) => x.r === "me" && (x.at || "") > m.after && (m.pics.length ? (x.pics || []).includes(m.pics[0].name) : flat(x.t) === flat(m.text)));
  outbox[v.key] = was.filter((m) => !seen(m) && !(m.sent && live !== "busy" && Date.now() - m.sent > 5000));
  return outbox[v.key].length !== was.length;
}
let loading = false;
async function loadSession() {
  const v = view;
  if (v?.name !== "session" || loading) return;
  loading = true;
  try {
    const q = new URLSearchParams({ host: v.host, id: v.id, sig: JSON.stringify(v.sig), ...(v.again ? { again: 1 } : {}),
      ...(desk ? { full: 1, ...(document.hasFocus() ? {} : { idle: 1 }) } : {}) });
    v.again = false;
    const asked = Date.now(), d = await api(v.ticket ? "ticket?id=" + v.ticket : "session?" + q);
    if (view !== v) return;
    if (d.error) throw new Error(d.error);
    netErr = "";
    if (d.host) v.host = d.host;
    const was = JSON.stringify([v.info, v.d?.live, v.dialog, v.netErr, v.d?.run, v.sudo?.fp, v.sudo?.tries]), hadPlan = v.dialog?.kind === "plan";
    v.netErr = "";
    if (d.session && !v.acting) v.info = d.session;
    if (!v.acting) {
      const next = d.dialog || null;
      if (next && (next.fp !== v.dialog?.fp || next.kind !== v.dialog?.kind)) { Object.assign(v, { shownAt: Date.now(), form: null, note: false, restOpen: false }); v.top.replaceChildren(); }
      const ask = d.sudo || null;
      if (ask) v.sudoEnd = Date.now() + ask.left * 1000;
      if (ask?.id !== v.sudo?.id) {
        if (v.sudo && !ask) toast("This sudo request is over");
        v.note = false; v.err = "";
      }
      v.sudo = ask;
      if (!next && !ask) v.note = false;
      v.dialog = next;
      if (next?.kind === "loading") setTimeout(() => view === v && loadSession(), 500);
    }
    if (d.run && d.run.cmd !== v.d?.run?.cmd) v.runAt = Date.now();
    if (d.same && v.d && "run" in d) v.d.run = d.run;
    if (!v.ticket) memoRead(v, d, asked);
    if (d.same && v.d && "next" in d && (d.next == null) !== (v.d.next == null)) { v.d.next = d.next; paintTools(v); paintAside(); }
    const newGrant = d.same && v.d && (d.grants || []).length !== (v.d.grants || []).length;
    if (newGrant) v.d.grants = d.grants;
    if (!d.same) {
      v.sig = d.sig;
      v.d = d;
    }
    if (settleOut(v, d.live) || !d.same || newGrant || hadPlan !== (v.dialog?.kind === "plan")) paintTalk(v);
    if (was !== JSON.stringify([v.info, v.d?.live, v.dialog, "", v.d?.run, v.sudo?.fp, v.sudo?.tries])) { paintDock(v); paintAside(); }
  } catch (e) {
    if (view === v && !v.d) v.talk.replaceChildren(h("p", { class: "empty" }, e.message));
    else if (view === v && !v.netErr) { v.netErr = e.message; toast(e.message); }
  } finally {
    loading = false;
    if (view !== v && view?.name === "session") loadSession();
  }
}
async function send(v) {
  const text = v.input.value.trim();
  if (v.btn.disabled) return;
  if (v.sudo || v.dialog) {
    if (await (v.sudo ? refuse(v, text) : decide(v, { decline: true, text }))) { if (v.input.value.trim() === text) v.input.value = ""; delete drafts[v.key]; grow(v); toast("Told it"); }
    return;
  }
  v.input.value = "";
  delete drafts[v.key];
  deliver(v, text, true, pics[v.key]);
}
function deliver(v, text, typed, imgs = []) {
  if (v.acting) return;
  if (imgs.length) pics[v.key] = [];
  const m = { text, typed, pics: imgs, after: v.d?.items?.at(-1)?.at || "", sent: 0 };
  outbox[v.key] = [...unseen(v), m];
  v.err = ""; v.fast = Date.now() + 20000;
  if (v.d) v.d.run = null;
  for (const s of [...(state?.sessions || []), ...(projData?.sessions || [])])
    if (s.host === v.host && s.id === v.id) Object.assign(s, { state: "working", text: "", fresh: false });
  paintDock(v); paintTalk(v); backToBox(v);
  v.scroll.scrollTop = v.scroll.scrollHeight;
  const { key, host, id } = v;
  chain[key] = (chain[key] || Promise.resolve()).then(() => post(key, host, id, m)).catch((e) => toast(e.message));
}
async function post(key, host, id, m) {
  const here = () => (view?.name === "session" && view.key === key ? view : null);
  const keep = (k, text) => { drafts[k] = drafts[k] ? `${text}\n${drafts[k]}` : text; };
  let r = {}, err = "";
  if (m.pics.length) {
    await Promise.all(m.pics.map((p) => p.done));
    if (here()) paintTalk(here());
    if (m.pics.some((p) => p.state !== "ok")) err = "The pictures failed to upload, nothing was sent";
  }
  if (!err) try { r = await act("reply", { host, id, text: m.text, pics: m.pics.map((p) => p.name) }); err = r.error || ""; } catch (e) {
    err = e.code === 0 ? `Not sure it arrived, look above before sending again. ${e.message}` : e.message;
  }
  if (!outbox[key].includes(m)) err = "";
  const drop = () => { outbox[key] = outbox[key].filter((x) => x !== m); };
  if (r.id && r.id !== id) {
    const to = talkKey(host, r.id);
    drop();
    if (drafts[key]) { keep(to, drafts[key]); delete drafts[key]; }
    if (pend(key).length) { pend(to).push(...pics[key]); pics[key] = []; }
    if (err) { keep(to, m.text); pics[to] = [...m.pics, ...pend(to)]; }
    toast(err || "The session is back and got your message");
    try { state = await api("state"); } catch (_) {  }
    if (here()) location.replace(`#/s/${encodeURIComponent(host)}/${r.id}`);
    return { id: r.id, err };
  }
  const v = here();
  if (err) {
    drop();
    if (m.typed) keep(key, m.raw ?? m.text);
    pics[key] = [...m.pics, ...pend(key)];
    if (v) { v.err = err; v.input.value = drafts[key] || ""; } else toast(`Your last message did not arrive${m.typed ? ", it is back in the reply box" : ""}: ${err}`);
  } else {
    m.sent = Date.now();
    if (v && !v.dialog && !v.sudo) v.info = { ...v.info, state: "working", text: "" };
    if (!r.confirmed) toast("Sent, but not confirmed yet");
    else if (r.queued) toast("Queued, it will see it after this step");
  }
  if (v) { v.sig = null; paintDock(v); paintTalk(v); loadSession(); }
  return { err };
}
function sheet(...kids) {
  const d = h("dialog", { onclose: () => d.remove(), onclick: (e) => e.target === d && d.close() }, ...kids);
  document.body.append(d);
  d.showModal();
  return d;
}
const form = { project: null, task: "", name: "", named: false, worktree: null, pics: [] };
function fresh() {
  const f = form, home = !!f.project?.home, busy = f.project?.alive > 0 && !home;
  const wt = f.worktree ?? busy;
  const task = h("textarea", { id: "task", placeholder: "For example: the checkout button hides behind the keyboard, fix it", oninput: () => {
    f.task = task.value;
    if (!f.named) name.value = f.name = autoName(f.task);
    check();
  } });
  const name = h("input", { class: "box", id: "name", type: "text", maxlength: 60, autocomplete: "off", oninput: () => { f.name = name.value; f.named = !!name.value; check(); } });
  task.value = f.task; name.value = f.name;
  const err = h("p", { class: "err", role: "alert" });
  const go = h("button", { class: "go", type: "button", onclick: async () => {
    go.disabled = true; go.textContent = "Starting"; err.textContent = "";
    try {
      await Promise.all(f.pics.map((p) => p.done));
      if (f.pics.some((p) => p.state !== "ok")) throw new Error("");
      const r = await act("new", { pics: f.pics.map((p) => p.name), host: f.project.host, dir: f.project.dir, name: f.name, task: f.task, worktree: !home && (f.worktree ?? busy) });
      if (r.error) throw new Error(r.error);
      Object.assign(form, { task: "", name: "", named: false, worktree: null, pics: [] });
      try { state = await api("state"); } catch (_) {  }
      location.replace(`#/s/${encodeURIComponent(r.host)}/${r.id}`);
    } catch (e) { err.textContent = e.message; go.textContent = "Start"; check(); }
  } }, "Start");
  const check = () => { go.disabled = !(f.project && f.task.trim() && f.name.trim()) || f.pics.some((p) => p.state === "bad"); };
  const strip = h("div", { class: "strip" }), add = picker(() => f.pics, () => f.project?.host, "Add pictures"), picErr = h("p", { class: "err", role: "alert" });
  show("new",
    h("header", { class: "bar plain" }, h("a", { class: "icon", href: back, "aria-label": "Back" }, icon("back")), h("h1", {}, "New session")),
    h("main", { class: "scroll" }, h("div", { class: "form" },
      h("div", {}, h("span", { class: "lab" }, "Which project"), h("button", { class: "box", type: "button", onclick: choose },
        f.project ? h("span", {}, f.project.name, h("small", {}, `${f.project.host}, ${f.project.path}`)) : h("span", {}, "Pick a project"), icon("down", 20))),
      h("div", {}, h("label", { for: "task" }, "What should it do"), h("div", { class: "box withpics" }, task, strip, h("div", { class: "under" }, add, micKey(task, "Voice input"))), picErr),
      h("div", {}, h("label", { for: "name" }, "Session name"), name),
      home ? null : h("label", { class: "check" }, h("span", {}, "Own worktree", h("small", {}, busy ? "Others are working in this project. A separate worktree keeps you out of each other's way. Commits to a branch, never merges"
        : "Works on its own branch. Commits, never merges. Git projects only")),
        h("input", { type: "checkbox", checked: wt, onchange: (e) => { f.worktree = e.target.checked; } })), err)),
    h("div", { class: "foot" }, go));
  view.paintPics = () => {
    const bad = badPics(f.pics).replace("send", "start");
    strip.replaceChildren(...f.pics.map((p) => thumb(p, () => f.pics, () => f.project?.host)));
    strip.hidden = !f.pics.length; add[1].disabled = f.pics.length >= MAX_PICS;
    picErr.textContent = bad; picErr.hidden = !bad;
    if (go.textContent === "Start") check();
  };
  view.addPics = (files) => add[1].addPics(files);
  view.paintPics();
  check();
  if (desk) task.focus();
}
const autoName = (t) => (t.trim().split(/[\n，。；,.;!！?？]/)[0] || "").replace(/[/@]/g, " ").replace(/^[-\s]+/, "").trim().slice(0, 16);
async function choose() {
  const list = h("div", { class: "scroll" }, h("p", { class: "empty" }, "Loading projects"));
  const find = h("input", { class: "box", type: "search", placeholder: "Find a project", "aria-label": "Find a project", autocomplete: "off", oninput: () => draw() });
  const d = sheet(h("div", { class: "find" }, find), list);
  let all = [];
  const draw = () => {
    const q = find.value.trim().toLowerCase(), hit = all.filter((p) => `${p.name} ${p.host} ${p.path}`.toLowerCase().includes(q));
    list.replaceChildren(...(hit.length ? hit.map((p) => h("button", { class: "row", type: "button", onclick: () => {
      form.project = p; form.worktree = null; d.close(); fresh();
    } }, h("div", { class: "mid" }, h("div", { class: "name" }, p.name), h("div", { class: "sub" }, `${p.host}, ${p.path}`)),
      p.alive ? h("time", {}, `${p.alive} active`) : null)) : [h("p", { class: "empty" }, "No such project")]));
  };
  const near = (p) => (desk && hostFilter && p.host === hostFilter ? 0 : 1);
  try { all = (await api("projects")).projects.sort((a, b) => near(a) - near(b)); draw(); } catch (e) { list.replaceChildren(h("p", { class: "empty" }, e.message)); }
}
function install() {
  const step = (ic, n, t, s) => h("li", {}, h("span", { class: "tile" }, ic), h("span", {}, h("b", {}, `${n}. ${t}`), h("small", {}, s)));
  show("install", h("main", { class: "scroll" }, h("div", { class: "hero" }, star(72),
    h("div", {}, h("h1", {}, "Add this page to your home screen"), h("p", {}, "Open it from there to get notifications.")),
    h("ol", { class: "steps" }, step(icon("share", 22), 1, "Tap the share button in Safari", "If it is not in the toolbar, tap “…” first"),
      step(icon("add", 22), 2, "Pick “Add to Home Screen”", "Scroll down a little to find it"), step(star(24), 3, "Open it from the home screen", "Then enter the pairing code")))));
}
function pairing() {
  const push = canPush() && !AT_HOME;
  const cells = Array.from({ length: 6 }, () => h("span", {}));
  const err = h("p", { class: "err", role: "alert" });
  const go = h("button", { class: "go", type: "button", disabled: true, onclick: submit }, push ? "Pair and turn on notifications" : "Pair");
  const input = h("input", { type: "text", inputmode: "numeric", autocomplete: "one-time-code", maxlength: 7, "aria-label": "6-digit pairing code", oninput: draw, onkeydown: (e) => { if (e.key === "Enter" && !go.disabled) submit(); } });
  function draw() {
    input.value = input.value.replace(/\D/g, "").slice(0, 6);
    cells.forEach((c, i) => { c.textContent = input.value[i] || ""; c.className = i === Math.min(input.value.length, 5) ? "on" : ""; });
    go.disabled = input.value.length < 6;
  }
  async function submit() {
    go.disabled = true; err.textContent = "";
    const ask = push && Notification.permission === "default" ? Notification.requestPermission() : null;
    try {
      await api("pair", { code: input.value, name: isIOS ? "iPhone" : AT_HOME ? "computer" : "browser" });
      paired = true;
      state = await api("state");
      if (ask) await ask;
      location.hash = "#/";
      route();
      if (push && Notification.permission === "granted") await enablePush();
    } catch (e) { err.textContent = e.message; input.value = ""; draw(); input.focus(); }
  }
  if (AT_HOME) setTimeout(() => input.focus());
  show("pair", h("main", { class: "scroll" }, h("div", { class: "hero" }, star(48),
    h("div", {}, h("h1", {}, "Enter the pairing code"), h("p", {}, "Run this command on your machine, it shows 6 digits.")),
    h("pre", {}, "agent-campus web pair"), h("div", { class: "code" }, cells, input), err,
    h("p", { class: "fine" }, "You only need to pair once."))),
  h("div", { class: "foot" }, go));
  draw();
}
let last = "";
function route() {
  document.querySelectorAll("dialog").forEach((d) => d.close());
  last = "";
  if (demoOn && location.hash !== "#/map") history.replaceState(null, "", "#/map");
  $page = frame((wideQ.matches || demoOn) && paired !== false && !(isIOS && !standalone()));
  if (desk) paintSide();
  if (isIOS && !standalone()) return install();
  if (paired === false) return pairing();
  const by = /^#\/beside\/([^/]+)\/([0-9a-f]+)$/.exec(location.hash);
  if (by && desk && roomQ.matches) return openMap(decodeURIComponent(by[1]), by[2]);
  if (by) history.replaceState(null, "", location.hash.replace("beside", "s"));
  const m = /^#\/s\/([^/]+)\/([0-9a-f]+)$/.exec(location.hash);
  if (m && desk) localStorage.setItem("last", location.hash);
  if (m) return session(decodeURIComponent(m[1]), m[2]);
  const k = /^#\/k\/([0-9a-f]+)$/.exec(location.hash);
  if (k) return session(state?.hosts[0]?.name || "", "", k[1]);
  if (location.hash === "#/new") return fresh();
  const p = /^#\/p\/([^/]+)\/(.+)$/.exec(location.hash);
  const q = /^#\/sec(?:\/([^/]+)\/(.+))?$/.exec(location.hash);
  back = p || q || location.hash === "#/projects" ? location.hash : "#/";
  if (p) return project(decodeURIComponent(p[1]), decodeURIComponent(p[2]));
  if (location.hash === "#/sec/talk") return secTalk();
  if (q) return q[1] ? secProject(decodeURIComponent(q[1]), decodeURIComponent(q[2])) : secretary();
  if (desk && /^#\/map(\/|$)/.test(location.hash)) return openMap();
  if (location.hash === "#/projects" && !desk) return board();
  home();
}
function setBadge(s) {
  if (!navigator.setAppBadge) return;
  const n = demoOn ? 0 : s.sessions.filter((x) => kind(x) === "blocked" && (x.id || x.ticket)).length;
  (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
}
async function refresh() {
  if (document.hidden || paired === false || (isIOS && !standalone())) return;
  if (desk) refreshDesk();
  if (view?.name === "session") return loadSession();
  if (desk && (view?.name === "home" || view?.name === "map")) return;
  const v = view, load = { home: () => api("state"), board: () => api("board"), project: () => api(projPath(v)), sec: () => api("secretary"), sectalk: () => api("secretary"), secp: () => api(secPath(v)) }[v?.name];
  if (!load) return;
  const same = () => view?.name === v.name && view.host === v.host && view.dir === v.dir;
  const draw = () => ({ home, board, project: () => project(v.host, v.dir), sec: secretary, sectalk: secTalk, secp: () => secProject(v.host, v.dir) }[v.name]());
  try {
    const s = await load();
    const first = !paired || netErr;
    paired = true; netErr = "";
    if (!same()) return;
    if (s.loading) return;
    if (v.name === "home") {
      state = s;
      setBadge(s);
    } else if (v.name === "board") boardData = s;
    else if (v.name === "sec" || v.name === "sectalk") secData = s;
    else if (v.name === "secp") secOne = s;
    else projData = s;
    const cur = v.name + (v.host || "") + (v.dir || "") + JSON.stringify([{ ...s, now: Math.floor(s.now / 30) }]);
    if ((first || cur !== last) && !later($page, () => same() && draw())) draw();
    last = cur;
  } catch (e) {
    if (e.code === 401) return;
    if (netErr !== e.message) { netErr = e.message; last = ""; if (same()) draw(); }
  }
}
function fit() {
  const vv = window.visualViewport;
  if (!vv) return;
  const kb = window.innerHeight - vv.height > 120;
  document.documentElement.style.setProperty("--vh", `${vv.height}px`);
  document.documentElement.style.setProperty("--kb-pad", kb ? "10px" : "14px");
  document.documentElement.style.setProperty("--bottom", kb ? "0px" : "env(safe-area-inset-bottom, 0px)");
  document.documentElement.classList.toggle("kb", kb);
  window.scrollTo(0, 0);
  if (kb && view?.scroll) view.scroll.scrollTop = view.scroll.scrollHeight;
}
window.visualViewport?.addEventListener("resize", fit);
window.addEventListener("hashchange", () => { route(); refresh(); });
wideQ.addEventListener("change", () => { route(); refresh(); });
roomQ.addEventListener("change", () => { if (view?.beside) { route(); refresh(); } });
window.addEventListener("focus", () => { if (desk) refresh(); });
const imagesIn = (dt) => [...(dt?.files || [])].filter((f) => f.type.startsWith("image/"));
document.addEventListener("paste", (e) => {
  const list = imagesIn(e.clipboardData);
  if (!list.length || !view?.addPics || e.clipboardData.getData("text/plain")) return;
  e.preventDefault(); view.addPics(list);
});
const dragging = (e) => [...(e.dataTransfer?.types || [])].includes("Files");
document.addEventListener("dragover", (e) => { if (dragging(e)) { e.preventDefault(); $page.classList.toggle("drop", !!view?.addPics); } });
document.addEventListener("dragleave", (e) => { if (!e.relatedTarget) $page.classList.remove("drop"); });
document.addEventListener("drop", (e) => {
  if (!dragging(e)) return;
  e.preventDefault(); $page.classList.remove("drop");
  const list = imagesIn(e.dataTransfer);
  if (view?.addPics) list.length ? view.addPics(list) : toast("Pictures only");
});
document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
if (false) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
  navigator.serviceWorker.addEventListener("message", (e) => { if (e.data?.go) location.hash = e.data.go.replace(/^\/?#?/, "#"); });
}
fit();
(async () => {
  if (isIOS && !standalone()) return route();
  if (/^#\/(s|beside)\//.test(location.hash)) { try { state = await api("state"); paired = true; } catch (e) { if (e.code === 401) return; netErr = e.message; } }
  else if (wideQ.matches && location.hash.length < 3) {
    const was = localStorage.getItem("last");
    try {
      if (was) state = await api("state");
      if (state?.sessions.some((s) => link(s) === was)) history.replaceState(null, "", was);
    } catch (e) { if (e.code === 401) return; }
  }
  route();
  refresh();
})();
setInterval(refresh, 3000);
setInterval(() => { if (view?.name === "session" && (view.fast > Date.now() || unseen(view).length)) refresh(); }, 1000);
setInterval(tick, 1000);
