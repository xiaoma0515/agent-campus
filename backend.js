"use strict";
{
  const W = window.WORLD, born = Date.now() / 1000, now = () => Date.now() / 1000;
  const pick = (l) => l[Math.floor(Math.random() * l.length)], iso = (t = now()) => new Date(t * 1000).toISOString(), hex = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, "0")).join("");
  const talk = (r, t, at) => ({ r, t, cut: false, at: iso(at) });
  const tools = (at, ...l) => ({ r: "tools", at: iso(at), list: l });
  const S = W.people.map((p) => { const { ago, ...s } = p, t = born - ago; return { ...s, t, sig: 1, live: s.state === "working" ? "busy" : "idle", items: [talk("me", s.name, t - 240), talk("claude", s.text, t)] }; });
  const seats = {}, runs = [], groupOf = new Map(W.hosts.flatMap((h) => h.rooms.map((r) => [`${h.name}\n${r.dir}`, r.group])));
  let shift = 0;
  const local = () => { const d = new Date(); return Date.UTC(2026, 8, 22, d.getHours() - 2, d.getMinutes(), d.getSeconds(), d.getMilliseconds()); };
  window.campusNow = () => local() + shift;
  window.campusTime = (t) => { const [h, m] = (t || "").split(":").map(Number); shift = t ? Date.UTC(2026, 8, 22, h - 2, m) - local() : 0; };
  const at = new URLSearchParams(location.search).get("t"); if (/^\d{1,2}:\d{2}$/.test(at || "")) window.campusTime(at);
  const DONE = ["Done. All tests pass, and I left the kitchen cleaner than I found it", "Finished. 3 files changed, nobody got hurt", "Done, and it is 40% faster. I did not expect that either", "Fixed. The bug had been there since 2019", "Done. I also deleted 200 lines nobody will miss"];
  const ASKS = ["Two ways to do this. The quick one, or the right one?", "It works, but I would like to rename one thing. May I?", "Tests pass here and fail there. Should I trust here or there?", "Ready to merge. Want to look first?"];
  const WORK = ["Reading the code before touching it", "Running the tests", "Found something odd. Following it", "Writing the last test", "Almost there. I said that ten minutes ago too"];
  const NEXT = ["Clean up the leftovers", "Write the docs nobody wrote", "Try the idea from lunch", "Make the slow page fast", "Look into the odd log line"];
  const MAIL = ["Your new format works here, thanks", "Can you check this number for me?", "I changed the interface, please pull", "Found your bug. It was mine", "The data you asked for is ready", "Lunch?"];
  const YES = /^(y|yes|ok|okay|sure|go|do it|please|yep|好|行|可以)\b/i;
  function reply(s, text) {
    const t = text.toLowerCase();
    if (/\b(hi|hello|hey)\b/.test(t)) return `Hi! I'm working on "${s.name}". You can give me another task, or press V and I'll walk with you.`;
    if (/who|what are you|real/.test(t)) return "In the real thing I'm one of your Claude Code sessions. In this demo I'm a few lines of JavaScript with a good attitude.";
    if (/thank/.test(t)) return "Any time. Tell the others I did well.";
    if (/joke/.test(t)) return "I'd tell you a UDP joke, but you might not get it.";
    if (/coffee|lunch|break/.test(t)) return "The night market opens after sunset. Until then I have a chair.";
    if (YES.test(t)) return "On it. Done already, actually: small change, tests pass.";
    if (/\?\s*$/.test(t)) return "Good question. I looked into it: yes, but only on Tuesdays. I wrote down the details.";
    return `Got it: "${text.length > 80 ? text.slice(0, 80) + "…" : text}". I made the change, ran the tests and they pass. Want to look at it?`;
  }
  const set = (s, state, text, fresh = false) => { Object.assign(s, { state, text, fresh, t: now(), live: state === "working" ? "busy" : "idle" }); s.sig++; };
  const say = (s, item) => { s.items.push(item); s.sig++; };
  function answer(s, text, pics) {
    say(s, pics?.length ? { ...talk("me", text), pics } : talk("me", text)); set(s, "working", "Thinking about what you said"); s.mine = true;
    setTimeout(() => {
      say(s, tools(now(), "Read  README.md", "Edit  src/main.js", "Bash  npm test"));
      setTimeout(() => { const r = reply(s, text); say(s, talk("claude", r)); set(s, "blocked", r); s.mine = false; }, 2200 + Math.random() * 2500);
    }, 1500);
  }
  const count = (st) => S.filter((s) => s.state === st).length, free = (f) => S.filter((s) => !s.mine && s.name !== "The Boss" && now() - s.t > 45 && f(s));
  function step() {
    const busy = free((s) => s.state === "working"), idle = free((s) => s.state === "done" && !s.fresh), ask = count("blocked"), r = Math.random();
    if (r < 0.35 && busy.length > 12) { const s = pick(busy), t = pick(DONE); say(s, talk("claude", t)); set(s, "done", t, true); }
    else if (r < 0.5 && busy.length && ask < 7) { const s = pick(busy), t = pick(ASKS); say(s, talk("claude", t)); set(s, "blocked", t); }
    else if (r < 0.8 && idle.length) { const s = pick(idle), t = pick(NEXT); say(s, talk("me", t)); set(s, "working", pick(WORK)); }
    else if (busy.length) { const s = pick(busy); s.text = pick(WORK); s.t = now(); }
    for (const s of S) if (s.fresh && now() - s.t > 180) s.fresh = false;
  }
  function mail() {
    const l = S.filter((s) => s.state === "working" && s.dir !== "/home/you"), a = pick(l), b = pick(l.filter((s) => s.dir !== a?.dir || s.host !== a?.host)); if (!a || !b) return;
    runs.push({ id: hex(), t: now(), a: [a.host, a.dir], b: [b.host, b.dir], from: a.name, to: b.name, text: pick(MAIL) }); if (runs.length > 12) runs.shift();
  }
  setInterval(step, 11000); setInterval(mail, 14000); setTimeout(mail, 4000);
  const pub = (s) => { const { sig, live, items, mine, ...x } = s; return x; };
  const find = (q) => S.find((s) => s.host === q.host && s.id === q.id);
  const rank = { blocked: 0, stuck: 1, working: 2, done: 3 };
  const hosts = W.hosts.map((h) => ({ name: h.name, ready: true, error: null }));
  const project = (host, r) => ({ host, dir: r.dir, home: r.dir === "/home/you", name: r.name, t: 0, alive: S.filter((s) => s.host === host && s.dir === r.dir && s.state !== "done").length, path: r.dir.replace("/home/you", "~") });
  const GET = {
    state: () => ({ now: now(), version: "demo", sessions: S.map(pub), done_total: count("done"), hosts }),
    board: () => ({ now: now(), hosts: W.board.map((h) => ({ ...h, groups: h.groups.map((g) => ({ ...g, items: g.items.map((x) => ({ ...x, marks: [...new Set(S.filter((s) => s.host === h.name && s.dir === x.dir).map((s) => (s.fresh ? "fresh" : s.state)))].filter((k) => k !== "done") })) })) })), synced: true, waiting: count("blocked"), groups: W.groups }),
    map: () => ({ now: now(), hosts: W.hosts.map((h) => ({ ...h, rooms: h.rooms.map((r) => ({ ...r, n: S.filter((s) => s.host === h.name && s.dir === r.dir).length })) })), ready: true, more: [], seats, office: { ...W.office, waiting: count("blocked"), visits: [], today: [], sites: [] }, runs: runs.slice(), links: [] }),
    alarms: () => ({ now: now(), list: [], at: null }),
    projects: () => ({ projects: W.hosts.flatMap((h) => h.rooms.filter((r) => !r.boss).map((r) => project(h.name, r))) }),
    project: (q) => { const l = S.filter((s) => s.host === q.host && s.dir === q.dir).sort((a, b) => rank[a.state] - rank[b.state] || b.t - a.t), r = W.hosts.find((h) => h.name === q.host)?.rooms.find((r) => r.dir === q.dir) || { dir: q.dir, name: q.dir.split("/").pop() };
      return { now: now(), project: { ...project(q.host, r), group: groupOf.get(`${q.host}\n${q.dir}`) || "" }, groups: W.groups, sessions: l.map(pub), total: l.length, error: null, waiting: count("blocked") }; },
    session: (q) => { const s = find(q); if (!s) throw [404, "This one has gone home"]; if (s.fresh) s.fresh = false;
      const same = q.sig === JSON.stringify(s.sig), { name, project, state, text, worktree } = s;
      return { ...(same ? { same: true } : { items: s.items.slice() }), sig: s.sig, live: s.live, dialog: null, sudo: null, run: null, next: s.note || "", held: "", grants: [], session: { name, project, state, text: state === "blocked" || state === "stuck" ? text : "", worktree, snooze: null, suggest: "" } }; },
    sites: () => ({ down: [] }), secretary: () => ({ loading: true }), tool: () => ({ text: "Nothing to see here: this is a demo" }),
  };
  const POST = {
    seats: (b) => { for (const r of b.rooms) { const l = seats[`${r.host}\n${r.dir}`] ??= {}; for (const [id, [n]] of Object.entries(r.seats)) { for (const [k, v] of Object.entries(l)) if (k !== id && v[0] === n) delete l[k]; l[id] = [n, 0]; } } return { seats }; },
    reply: (b) => { const s = find(b); if (!s) throw [404, "This one has gone home"]; answer(s, b.text, b.pics); return { ok: true, confirmed: true }; },
    new: (b) => { const r = W.hosts.find((h) => h.name === b.host)?.rooms.find((r) => r.dir === b.dir), s = { host: b.host, id: hex(), name: b.name, project: r?.name || "", dir: b.dir, state: "working", fresh: false, text: "Just arrived", t: now(), worktree: "", sig: 1, live: "busy", items: [], mine: true };
      S.push(s); if (b.seat != null) (seats[`${b.host}\n${b.dir}`] ??= {})[s.id] = [b.seat, 0]; setTimeout(() => answer(s, b.task, b.pics), 6000); return { ok: true, id: s.id }; },
    stop: (b) => { const s = find(b); if (s) set(s, "done", "Stopped"); return { ok: true }; },
    remove: (b) => { const s = find(b); if (s) S.splice(S.indexOf(s), 1); return { ok: true }; },
    note: (b) => { const s = find(b); if (s) s.note = b.text || ""; return { ok: true }; },
  };
  const out = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json" } });
  window.fetch = async (url, o = {}) => {
    const u = new URL(typeof url === "string" ? url : url.url, location.href), m = /\/api\/(\w+)$/.exec(u.pathname); if (!m) return out({}, 404);
    try {
      if (m[1] === "bgm") return out({}, 404);
      const f = (o.method === "POST" ? POST : GET)[m[1]];
      return f ? out(structuredClone(f(o.method === "POST" ? JSON.parse(o.body || "{}") : Object.fromEntries(u.searchParams)))) : out({ ok: true });
    } catch (e) { return Array.isArray(e) ? out({ error: e[1] }, e[0]) : (console.error(e), out({ error: String(e) }, 500)); }
  };
  if (location.hash.length < 3) history.replaceState(null, "", "#/map");
}
