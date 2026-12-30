"use strict";
let secData = null, secOne = null, secQuiet = false, secSay = "";
const secHref = (x) => `#/sec/${encodeURIComponent(x.host)}/${encodeURIComponent(x.dir)}`;
const secPath = (v) => "secretary?" + new URLSearchParams({ host: v.host, dir: v.dir });
const clock = (t) => { const d = new Date(t * 1000), two = (n) => String(n).padStart(2, "0"), hm = `${two(d.getHours())}:${two(d.getMinutes())}`; return d.toDateString() === new Date().toDateString() ? hm : `${d.getMonth() + 1}/${d.getDate()} ${hm}`; };
const waited = (t, now) => { const x = ago(t, now); return x === "just now" ? x : `waiting for ${x}`; };
const face = (size) => svg(size, 40, { class: "sec-face" }, ["path", { d: "M7 40c0-8 5.500-12 13-12s13 4 13 12z", fill: "#F06A9B" }], ["path", { d: "M16.500 28l3.500 5 3.500-5z", fill: "#FBE9DD" }],
  ["circle", { cx: 20, cy: 18, r: 8, fill: "#F3CDB4" }], ["path", { d: "M11.500 19c-1-8 3-12 8.500-12s9.500 4 8.500 12c-1-4-3-6-5-6.500-3 2-8 2-12 6.500z", fill: "#3A2A33" }],
  ["circle", { cx: 17, cy: 19, r: 1.1, fill: "#2A1C24" }], ["circle", { cx: 23, cy: 19, r: 1.1, fill: "#2A1C24" }], ["path", { d: "M18 22.500q2 1.500 4 0", stroke: "#2A1C24", "stroke-width": 1.1 }],
  ["rect", { x: 26, y: 29, width: 9, height: 11, rx: 1.5, fill: "#F2F4F7" }], ["path", { d: "M28 33h5M28 36h3.500", stroke: "#9AA3AF", "stroke-width": 1.2 }]);
function briefText(d) {
  const rows = d.groups.flatMap((g) => g.rows);
  return d.brief.text.split(/\*\*(.+?)\*\*/).map((t, i) => {
    if (!(i % 2)) return t;
    const r = rows.filter((x) => x.name === t.trim()).sort((a, b) => b.t - a.t)[0];
    return r ? h("a", { href: secHref(r) }, t) : h("b", {}, t);
  });
}
function secAsks(list, now, where = true) {
  if (!list.length) return null;
  return h("section", { class: "sec-asks", "aria-label": "Needs your decision" }, list.map((a) => h(link(a) ? "a" : "div", { class: "sec-ask", href: link(a) },
    h("span", { class: "q" }, a.text), h("span", { class: "who" }, [where && a.project !== a.name ? `${a.project}, ` : "", a.name]), h("time", {}, waited(a.t, now)),
    h("span", { class: "sec-go" }, link(a) ? "Answer" : "started in a terminal"))));
}
async function secPick(x, what) {
  try { await act("plan", { do: what, idea: x.id }); } catch (e) { toast(e.message); }
  last = ""; await refresh();
  document.getElementById(`idea-${x.id}`)?.querySelector("button")?.focus({ preventScroll: true });
}
function secItem(x, now, today) {
  const names = h("span", { class: "in" }, x.at.flatMap((a, i) => [i ? ", " : "", h("a", { href: secHref(a) }, a.name)]));
  const why = x.why || (x.new ? `Just came in. ${waited(x.t, now)}` : ""), undo = () => h("button", { class: "undo", type: "button", onclick: () => secPick(x, "undo") }, "Undo");
  const mid = (...tag) => h("div", { class: "mid" }, tag, x.time && h("span", { class: "at" }, x.time), h("b", {}, x.text), why && h("span", { class: "why" }, why), x.at.length ? names : null);
  if (x.kind === "idea") {
    const btn = (what, t, cls) => h("button", { class: cls, type: "button", onclick: () => secPick(x, what) }, t);
    if (x.pick === "no") return h("li", { class: "sec-gone", id: `idea-${x.id}` }, "Won't bring it up again", undo());
    if (x.pick === "keep") return h("li", { class: "sec-idea kept", id: `idea-${x.id}` }, mid(h("span", { class: "tag" }, icon("check", 15), "Added to the plan", undo())));
    return h("li", { class: "sec-idea", id: `idea-${x.id}` }, mid(h("span", { class: "tag" }, face(20), "The assistant's idea")), h("div", { class: "btns" }, btn("keep", "Add to plan", "yes"), btn("no", "No thanks", "no")));
  }
  const to = x.kind === "ask" && link(x);
  return h("li", { class: `sec-item${x.kind === "ask" ? " open" : ""}` }, today && !x.time && h("span", { class: "free" }, "When you have time"), mid(),
    to ? h("a", { class: "sec-answer", href: to, "aria-label": `Answer: ${x.text}` }, "Answer") : x.kind === "ask" ? h("span", { class: "sec-term" }, "started in a terminal") : null);
}
function secPlan(d) {
  const part = (k, title, note) => { const xs = d.plan[k]; return h("section", { class: `sec-when-${k}` }, h("h2", {}, title, h("span", {}, [note, xs.length ? `${xs.length}` : ""].filter(Boolean).join(", "))),
    xs.length ? h("ul", {}, xs.map((x) => secItem(x, d.now, k === "today"))) : h("p", { class: "none" }, k === "today" ? "Nothing for you to do" : "None yet")); };
  if (!d.brief.text && !d.asks.length) return null;
  return h("div", { class: "sec-plan" }, part("today", "Today", `Day ${"0123456"[new Date(d.now * 1000).getDay()]}`), part("week", "This week"), part("later", "Can wait"));
}
function secRow(r, now, shared) {
  return h("a", { class: "sec-row", href: secHref(r) },
    h("span", { class: "what" }, mark[r.kind](), h("span", { class: "hide" }, WORD[r.kind]), h("span", { class: "mid" }, h("b", {}, r.name),
      h("span", { class: "sub" }, `${r.host}${r.alive > 1 ? `, ${r.alive} sessions` : ""}`))),
    h("span", { class: `now${r.now ? "" : " none"}` }, r.now || (r.reading ? "Loading" : shared.off ? "Not loaded yet" : "No conversation to read")),
    r.next.length ? h("span", { class: "next" }, h("span", { class: "hide" }, "Next: "), r.next.map((x) => h("span", {}, x.text)), r.more > 0 && h("i", {}, `and ${r.more}`))
      : h("span", { class: "next empty" }, "No plan yet"),
    h("time", {}, r.reading ? h("span", { class: "sec-busy" }, "reading") : ago(r.t, now)));
}
const secTop = (d) => (d.error ? h("p", { class: "note sec-err", role: "alert" }, `No summary: ${d.error}. Trying again soon, this is the last one`) : null);
async function secAgain(e) {
  e.target.closest("button").disabled = true;
  secSay = "Checking what changed";
  try { await act("plan", { do: "again" }); } catch (x) { toast(x.message); }
  setTimeout(() => { secSay = ""; last = ""; refresh(); }, 4000);
  secretary();
}
let chat = null, chatAbout = null;
const inSec = () => ["sec", "secp", "sectalk"].includes(view?.name);
function secChat() {
  if (chat && chat.desk === !!desk) return chat;
  const c = { desk: !!desk, sig: "", timer: 0, sending: "" }, text = chat?.input.value || "";
  const go = () => chatSay(c.input.value.trim(), true);
  c.sub = h("p", {});
  c.list = h("div", { class: "sec-talk", role: "log", "aria-label": "Your chat with the assistant", tabindex: 0 });
  c.low = true;
  c.list.addEventListener("scroll", () => { c.low = c.list.scrollHeight - c.list.scrollTop - c.list.clientHeight < 80; }, { passive: true });
  new ResizeObserver(() => { if (c.low) c.list.scrollTop = c.list.scrollHeight; }).observe(c.list);
  c.input = h("textarea", { id: "sec-say", rows: 1, enterkeyhint: "enter", placeholder: "Ask about progress, change plans", oninput: () => chatGrow(), onkeydown: (e) => {
    if (!desk || e.key !== "Enter" || e.shiftKey || e.isComposing || e.keyCode === 229) return;
    e.preventDefault(); e.stopPropagation(); go();
  } });
  c.btn = h("button", { class: "send", type: "button", "aria-label": "Send", onclick: go }, icon("send", 22));
  c.chip = h("p", { class: "sec-chip" });
  c.pills = h("div", { class: "sec-pills" });
  c.head = h("header", {}, desk ? null : h("a", { class: "icon", href: "#/sec", "aria-label": "Back" }, icon("back")), face(desk ? 40 : 36), h("div", { class: "mid" }, h("h2", {}, "Assistant"), c.sub));
  c.el = h("section", { class: "sec-chat", "aria-label": "Talk to the assistant" }, c.head, c.list,
    h("div", { class: "sec-foot-in" }, c.pills, h("div", { class: "compose" }, c.chip, h("div", { class: "line-in" }, h("label", { class: "hide", for: "sec-say" }, "Tell the assistant"), c.input, micKey(c.input), c.btn))));
  c.input.value = text;
  chat = c;
  return c;
}
function chatGrow() {
  const c = chat, low = desk ? 40 : 44;
  c.input.style.height = `${low}px`;
  c.input.style.height = `${Math.max(low, Math.min(desk ? 240 : 160, c.input.scrollHeight))}px`;
  c.btn.disabled = !c.input.value.trim() || !!c.sending;
  c.pills.hidden = !!c.input.value || !!c.sending || !!c.busy;
}
async function chatSay(text, typed) {
  const c = chat;
  if (!text || c.sending) return;
  c.sending = text;
  if (typed) c.input.value = "";
  c.sig = ""; chatPaint(); c.list.scrollTop = c.list.scrollHeight;
  try { await act("talk", { text, about: chatAbout && { host: chatAbout.host, dir: chatAbout.dir } }); } catch (e) {
    toast(`Your last message did not arrive: ${e.message}`);
    if (typed) c.input.value = c.input.value ? `${text}\n${c.input.value}` : text;
  }
  last = ""; await refresh();
  c.sending = ""; c.sig = ""; chatPaint();
  if (desk && inSec()) c.input.focus();
}
async function chatDo(body) {
  try { await act("talk", body); } catch (e) { toast(e.message); }
  last = ""; await refresh();
}
function chatItem(x, end) {
  if (x.who === "me") return h("div", { class: "mine" }, h("div", { class: "me" }, x.text));
  if (x.err) return h("div", { class: "sec-bad", role: "alert" }, h("p", {}, x.text), end && h("button", { type: "button", onclick: () => chatDo({ do: "retry" }) }, icon("redo", 14), "Ask again"));
  return h("div", { class: "sec-said" }, md(x.text),
    x.did?.length ? h("ul", { class: "sec-did" }, x.did.map((y, n) => h("li", { class: y.undone ? "undone" : y.undo ? "" : "bad" }, icon(y.undo ? "check" : "x", 15), h("span", { class: "mid" }, y.what),
      y.undone ? h("span", { class: "off" }, "undone") : y.undo && h("button", { class: "undo", type: "button", onclick: () => chatDo({ do: "undo", item: x.id, n }) }, "Undo")))) : null,
    x.refs?.length ? h("div", { class: "sec-refs" }, x.refs.map((r) => h("a", { href: link(r) }, h("span", { class: "n" }, r.name), h("time", {}, clock(r.t))))) : null);
}
function chatPaint() {
  const c = chat, d = view?.name === "secp" ? secOne : secData;
  if (!c || !inSec()) return;
  const t = d?.talk, about = chatAbout, hosts = secData?.hosts || [], off = hosts.filter((x) => x.error).map((x) => x.name);
  if (!desk) c.head.firstChild.href = about ? secHref(about) : "#/sec";
  c.sub.textContent = off.length ? `${off.join(", ")} is offline` : hosts.length ? `Sees all sessions on ${hosts.length} machines` : "";
  c.chip.hidden = !about; c.chip.textContent = about ? `About ${about.name}` : "";
  c.pills.replaceChildren(...(about ? ["Where is it stuck?", "What did we learn lately?"] : ["What comes first tomorrow?", "Which sessions can be closed?", "What got done this week?"]).map((q) => h("button", { type: "button", onclick: () => chatSay(q) }, q)));
  c.busy = t?.busy || "";
  const items = t?.items || [], sig = JSON.stringify([items, c.busy, c.sending]);
  if (sig !== c.sig && !later(c.list, chatPaint)) {
    const low = !c.sig || c.low;
    const kept = c.sending && !items.slice(-3).some((x) => x.who === "me" && x.text === c.sending && x.t * 1000 > Date.now() - 60000);
    c.list.replaceChildren(h("div", { class: "in" }, !items.length && !c.sending && h("p", { class: "sec-hi" }, t ? "Ask me how far a project is, or let me change a plan. I list every change, and you can undo it." : "Loading"),
      items.map((x, i) => chatItem(x, i === items.length - 1)), kept ? chatItem({ who: "me", text: c.sending }) : null,
      c.busy || c.sending ? h("p", { class: "sec-think", role: "status" }, c.busy || "Thinking") : null));
    c.sig = sig; c.low = low;
    if (low) c.list.scrollTop = c.list.scrollHeight;
  }
  chatGrow();
  clearTimeout(c.timer);
  if (c.busy) c.timer = setTimeout(() => { if (inSec()) refresh(); }, 1000);
}
function chatBar(about) {
  const busy = (about ? secOne : secData)?.talk?.busy;
  return h("div", { class: "sec-bar" }, h("button", { type: "button", onclick: () => { chatAbout = about; history.pushState(null, "", "#/sec/talk"); route(); chat.input.focus(); refresh(); } }, busy || (about ? `Ask about ${about.name}` : "Ask about progress, change plans"), icon("send", 20)));
}
function secTalk() {
  if (desk) return location.replace("#/sec");
  const c = secChat();
  if (view?.name !== "sectalk") { show("sectalk", c.el); view.scroll = c.list; c.sig = ""; }
  if (netErr) c.sub.textContent = netErr;
  chatPaint();
}
function secShow(name, main, about) {
  chatAbout = about;
  if (!desk) return show(name, main, chatBar(about), tabs("sec"));
  const c = secChat(), box = inSec() && $page.querySelector(".sec-split");
  if (box) { box.firstChild.replaceWith(main); view = { name }; } else { show(name, h("div", { class: "sec-split" }, main, c.el)); c.sig = ""; }
  chatPaint();
}
function secretary() {
  const d = secData, old = view?.name === "sec" ? $page.querySelector(".scroll")?.scrollTop : 0;
  if (!d) return secShow("sec", h("main", { class: "scroll sec" }, h("div", { class: "sec-in" }, h("p", { class: "empty", role: "status" }, netErr || "Opening the assistant's office"))), null);
  waitN = d.waiting;
  const rows = d.groups.flatMap((g) => g.rows), busy = secSay || (d.reading ? `Reading, left: ${d.reading} projects` : d.writing ? "Writing the summary" : ""), at = document.activeElement?.getAttribute?.("href");
  const live = d.groups.map((g) => ({ ...g, rows: g.rows.filter((r) => !r.quiet) })).filter((g) => g.rows.length), quiet = rows.filter((r) => r.quiet);
  const off = d.hosts.filter((x) => x.error).map((x) => x.name);
  secShow("sec",
    h("main", { class: "scroll sec" }, h("div", { class: "sec-in" },
      netErr && h("p", { class: "note" }, netErr),
      h("header", { class: "sec-head" }, face(44), h("div", { class: "mid" },
        h("h1", { class: d.brief.text ? "" : "wait" }, d.brief.text ? briefText(d) : busy ? "Reading the sessions, about a minute the first time." : "No summary yet."),
        h("p", { class: "sec-when" }, h("span", { role: "status" }, busy || (d.brief.t ? `${clock(d.brief.t)} written${d.brief.n ? `, read again: ${d.brief.n} projects` : ""}` : "")),
          !busy && h("button", { type: "button", onclick: secAgain }, icon("redo", 14), "Read again now")))),
      secTop(d),
      secPlan(d),
      off.length ? h("p", { class: "note" }, `${off.join(", ")} is offline`) : null,
      h("div", { class: "sec-cols", "aria-hidden": "true" }, h("span", {}, "Projects"), h("span", {}, "Now"), h("span", {}, "Next"), h("span", {})),
      live.map((g) => { const e = h("section", { class: "sec-group" }, h("h2", {}, h("i", {}), g.name === "Ungrouped" ? "Lobby" : g.name), g.rows.map((r) => secRow(r, d.now, { off: off.includes(r.host) || !r.now && busy }))); if (g.color) e.firstChild.style.color = g.color; return e; }),
      !rows.length && h("p", { class: "empty" }, d.hosts.some((x) => !x.ready && !x.error) ? "Loading hosts" : "No projects yet"),
      quiet.length ? h("button", { class: "sec-more", type: "button", "aria-expanded": String(secQuiet), onclick: () => { secQuiet = !secQuiet; secretary(); } }, icon("down", 16), `Quiet this week: ${quiet.length} projects`) : null,
      secQuiet && quiet.map((r) => secRow(r, d.now, {})))), null);
  $page.querySelector(".scroll").scrollTop = old || 0;
  if (at) [...$page.querySelectorAll("a")].find((a) => a.getAttribute("href") === at)?.focus({ preventScroll: true });
}
async function secWrite(v, body) {
  try { await act("plan", { host: v.host, dir: v.dir, ...body }); } catch (e) { toast(e.message); return false; }
  last = ""; await refresh();
  return true;
}
function secField(v, { cls, label, value = "", hint, max, body }) {
  const open = h("button", { class: `sec-add ${cls}`, type: "button", onclick: () => {
    const input = h("input", { type: "text", maxlength: max, "aria-label": label, placeholder: hint, autocomplete: "off", onkeydown: async (e) => {
      if (e.isComposing) return;
      if (e.key === "Escape") { e.stopPropagation(); view.typing = false; box.replaceWith(open); open.focus(); }
      if (e.key === "Enter") save();
    } });
    const ok = h("button", { class: "go", type: "button", onclick: () => save() }, "Save"), box = h("div", { class: "sec-type" }, input, ok);
    const save = async () => {
      if (ok.disabled || !input.value.trim() && !value) return;
      ok.disabled = true; view.typing = false;
      if (!(await secWrite(v, { ...body, text: input.value }))) { view.typing = true; ok.disabled = false; }
    };
    input.value = value; open.replaceWith(box); view.typing = true; input.focus();
  } }, icon(value ? "pen" : cls === "goal" ? "pen" : "plus", 16), h("span", {}, value || label));
  return open;
}
function secProject(host, dir) {
  const same = view?.name === "secp" && view.host === host && view.dir === dir;
  if (same && view.typing) return chatPaint();
  if (secOne && (secOne.host !== host || secOne.dir !== dir)) secOne = null;
  const d = secOne, v = { host, dir }, old = same ? $page.querySelector(".scroll").scrollTop : 0, name = d?.name || dir.replace(/[\\/]+$/, "").split(/[\\/]/).pop() || dir;
  if (d) waitN = d.waiting;
  const from = (x, pre = "") => (x.gone || !x.id ? h("span", { class: "from" }, x.name) : h("a", { class: "from", href: link({ host, id: x.id }) }, pre + x.name));
  const part = (title, ...kids) => h("section", {}, h("h2", {}, title), ...kids);
  const tint = (e, c) => { if (c) e.style.color = c; return e; };
  const step = (x) => h("li", { class: x.done ? "done" : "" },
    h("button", { class: "tick", type: "button", role: "checkbox", "aria-checked": String(!!x.done), "aria-label": x.text, onclick: () => secWrite(v, { do: "done", step: x.id }) }, x.done && icon("check", 14)),
    h("span", { class: "mid" }, x.text), h("button", { class: "drop", type: "button", "aria-label": `Remove “${x.text}”`, title: "Remove", onclick: () => secWrite(v, { do: "drop", step: x.id }) }, icon("x", 16)));
  secShow("secp",
    h("main", { class: "scroll sec" }, h("div", { class: "sec-in one" },
      netErr && h("p", { class: "note" }, netErr),
      h("a", { class: "sec-back", href: "#/sec" }, icon("back", 16), "All projects"),
      h("header", {}, h("h1", {}, name), h("p", { class: "sub" }, d?.group ? [tint(h("span", {}, d.group), d.color), ", "] : null, host, d?.alive ? `, ${d.alive} active sessions` : "",
        ", ", h("a", { href: `#/p/${encodeURIComponent(host)}/${encodeURIComponent(dir)}` }, "See its sessions"))),
      !d ? h("p", { class: "empty", role: "status" }, netErr ? "" : "Loading") : [
        secTop(d),
        h("p", { class: "sec-about" }, d.about || (d.reading ? "Reading its sessions." : "No summary yet.")),
        secAsks(d.asks, d.now, false),
        h("div", { class: "sec-two" },
          h("div", {},
            part("Goal", secField(v, { cls: "goal" + (d.goal ? " set" : ""), label: "No goal yet. One line is enough", hint: "What should this become", value: d.goal, max: 300, body: { do: "goal" } })),
            part("Your plan", h("ul", { class: "sec-steps" }, d.steps.map(step)), secField(v, { cls: "", label: "Add a step", hint: "What to do in this step", max: 200, body: { do: "add" } })),
            d.next.length ? part("Next", h("ul", { class: "sec-next" }, d.next.map((x) => h("li", {}, h("span", {}, x.text), from(x, x.mine ? "Your note, " : ""))))) : null),
          h("div", {},
            d.events.length ? part("Recent activity", h("ul", { class: "sec-events" }, d.events.map((x) => h("li", {}, h("time", { title: clock(x.t) }, clock(x.t).replace(/ \d+:\d+$/, "")), h("span", {}, x.text, from(x)))))) : null,
            d.found.length ? part("Conclusions", h("ul", { class: "sec-found" }, d.found.map((x) => h("li", {}, x.text, from(x))))) : null)),
        d.t ? h("p", { class: "sec-foot" }, `${clock(d.t)} read`) : null])), { host, dir, name });
  Object.assign(view, v);
  $page.querySelector(".scroll").scrollTop = old;
}
