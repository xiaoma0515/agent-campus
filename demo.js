"use strict";
var demoOn = localStorage.getItem("demo") === "1";
document.documentElement.classList.toggle("demo", demoOn);
const demoPill = {
  el: null, timer: 0,
  make() {
    const out = h("button", { type: "button", onclick: () => setDemo(false) }, h("kbd", {}, "Alt+P"), "Leave");
    this.el = h("div", { class: "demo-pill", role: "status", hidden: true, onpointerenter: () => clearTimeout(this.timer), onpointerleave: () => this.show() }, "Demo mode, names are hidden", out);
    document.body.append(this.el);
  },
  show() { if (!this.el) this.make(); this.el.hidden = false; clearTimeout(this.timer); this.timer = setTimeout(() => this.hide(), 4000); },
  hide() { clearTimeout(this.timer); if (this.el) this.el.hidden = true; },
};
function setDemo(on) {
  if (on === demoOn || on && !desk) return;
  demoOn = on;
  if (on) localStorage.setItem("demo", "1"); else localStorage.removeItem("demo");
  document.documentElement.classList.toggle("demo", on);
  document.activeElement?.blur();
  document.getElementById("toast").classList.remove("on");
  desk?.map?.veil();
  route();
  if (desk) paintTitle();
  if (state) setBadge(state);
  dispatchEvent(new Event("demo"));
  if (on) demoPill.show(); else demoPill.hide();
  refresh();
}
addEventListener("keydown", (e) => {
  if (!e.altKey || e.ctrlKey || e.shiftKey || e.metaKey || e.code !== "KeyP" || !desk) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (!e.repeat) setDemo(!demoOn);
}, true);
addEventListener("mousemove", (e) => { if (demoOn && !document.pointerLockElement && e.clientY < 10) demoPill.show(); });
if (demoOn) addEventListener("load", () => demoPill.show());
