"use strict";
(() => {
  const KEY = 150, BUSY = 150, TYPING = 3000, MAX = 40, EVERY = 60000;
  const items = [], now = () => performance.now(), box = (e) => e instanceof Element && e.matches("textarea, input");
  let typed = -1e9, pressed = -1e9, ime = false;
  const add = (kind, d) => {
    if (!desk || items.length >= MAX) return;
    items.push({ t: Date.now(), kind, view: view?.name, beside: !!view?.beside, ...(desk.map?.status() || {}), ...d, nodes: document.getElementsByTagName("*").length, map: !!desk.map });
  };
  const watch = (type, opts, each) => {
    if (PerformanceObserver.supportedEntryTypes?.includes(type)) new PerformanceObserver((l) => l.getEntries().forEach(each)).observe({ type, ...opts });
  };
  watch("event", { durationThreshold: KEY }, (e) => {
    if (!/^(key|input|composition)/.test(e.name) || !box(e.target)) return;
    const old = items.at(-1), d = { ms: Math.round(e.duration), wait: Math.round(e.processingStart - e.startTime), run: Math.round(e.processingEnd - e.processingStart) };
    if (old?.kind === "key" && Math.abs(old.at - e.startTime) < 8) { if (d.run > old.run) Object.assign(old, d); return; }
    add("key", { ...d, at: Math.round(e.startTime), on: e.name, ime, len: e.target.value.length });
  });
  watch("long-animation-frame", {}, (e) => {
    if (e.duration < BUSY || Math.abs(e.startTime - typed) > TYPING + e.duration) return;
    const by = [...e.scripts].sort((a, b) => b.duration - a.duration).slice(0, 3)
      .map((s) => `${s.sourceFunctionName || s.invoker} ${Math.round(s.duration)} (layout ${Math.round(s.forcedStyleAndLayoutDuration)})`);
    add("busy", { ms: Math.round(e.duration), paint: e.renderStart ? Math.round(e.startTime + e.duration - e.renderStart) : 0, by });
  });
  document.addEventListener("input", (e) => { if (box(e.target)) typed = now(); }, true);
  document.addEventListener("compositionstart", () => { ime = true; }, true);
  document.addEventListener("compositionend", () => { ime = false; }, true);
  document.addEventListener("pointerdown", () => { pressed = now(); }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Tab" || e.ctrlKey || e.altKey) pressed = now(); }, true);
  document.addEventListener("focusout", (e) => {
    const from = e.target, speaking = ime;
    if (!box(from) || now() - typed > TYPING || now() - pressed < 800) return;
    setTimeout(() => {
      const a = document.activeElement, to = document.hasFocus() ? (a === document.body ? "nowhere" : a?.id || a?.tagName) : "window";
      if (to === "window" || a !== from) add("lost", { from: from.id, to, ime: speaking, hidden: !from.offsetParent });
    });
  }, true);
  setInterval(() => { if (items.length) api("slow", { items: items.splice(0) }).catch(() => {}); }, EVERY);
  window.slowAdd = add;
  window.slowItems = items;
})();
