
const PER = 0.0022, WILD = 400;
const COOL = 1300, SAME = 250;
const CALM = 120;
const MID = 5, KEPT = "walk-mouse";
export class Mouse {
  constructor(walk, canvas) {
    Object.assign(this, { walk, canvas, on: false, asking: false, stale: false, since: 0, ours: false, freed: -Infinity, fails: 0, fast: Number(localStorage.getItem(KEPT)) || MID });
    document.addEventListener("pointerlockchange", () => this.changed());
    this.down = false; this.lifted = () => {};
    const esc = (on) => { this.down = on; if (!on) this.lifted(); };
    addEventListener("keydown", (e) => { if (e.key === "Escape") esc(true); }, true);
    addEventListener("keyup", (e) => { if (e.key === "Escape") esc(false); }, true);
    addEventListener("blur", () => esc(false));
  }
  get able() { return !!this.canvas.requestPointerLock && this.fails < 3; }
  get due() { const { on, dive, hud, map } = this.walk; return on && !dive && hud.on && !hud.phone.up && !hud.ring?.up && map.active && !map.by && !map.hire?.up && !map.follow?.open && !map.site?.over && !document.querySelector("dialog[open]"); }
  speed(v) { this.fast = v; localStorage.setItem(KEPT, v); }
  hold() { this.down = true; clearTimeout(this.late); this.late = setTimeout(() => { this.down = false; this.lifted(); }, 700); }
  settle() { if (this.due) this.grab(); else this.free(); }
  async grab(instead) {
    if (this.on || this.asking || !this.able || !this.due) return;
    this.asking = true; this.walk.map.moved();
    try {
      const wait = this.freed + COOL - performance.now();
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      if (this.down) await new Promise((r) => { this.lifted = r; });
      if (this.due) { await this.canvas.requestPointerLock(); this.fails = 0; }
    } catch { if (instead) { this.fails++; if (this.due) instead(); } }
    this.asking = false; this.walk.map.moved();
  }
  free() { if (this.on) { this.ours = true; document.exitPointerLock(); } }
  changed() {
    const on = document.pointerLockElement === this.canvas;
    if (on === this.on) return;
    this.on = on; this.stale = on; this.since = performance.now(); this.walk.drag = null;
    if (!on) { this.freed = this.ours ? -Infinity : performance.now(); this.ours = false; }
    if (on && !this.due) return this.free();
    this.walk.look(); this.walk.map.moved();
  }
  esc() {
    if (this.on) { document.exitPointerLock(); return true; }
    const same = performance.now() - this.freed < SAME;
    if (same) this.freed -= SAME;
    return same;
  }
  turn(x, y) {
    if (!this.due) return this.free();
    if (this.stale) { if ((x || y) && performance.now() - this.since >= CALM) this.stale = false; return; }
    if (Math.abs(x) > WILD || Math.abs(y) > WILD) return;
    const k = PER * 2 ** ((this.fast - MID) / 2.5);
    this.walk.turn(x * k, -y * k, Math.abs(x) + Math.abs(y) > 2);
  }
}
