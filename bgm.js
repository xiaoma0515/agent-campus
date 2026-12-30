
const LOUD = 0.35, GAP = 12000;
const IN = 3000, OUT = 1200, TICK = 50;
export class Bgm {
  constructor() {
    this.want = false; this.off = localStorage.getItem("walk-bgm") === "off"; this.k = 0;
    this.low = !!globalThis.sirenOn; document.addEventListener("siren", (e) => { this.low = e.detail; this.settle(); });
    document.addEventListener("visibilitychange", () => this.settle());
    for (const t of ["pointerdown", "keydown"]) document.addEventListener(t, () => { if (this.shut) { this.shut = false; this.settle(); } }, true);
  }
  get due() { return this.want && !this.off && !this.low && !document.hidden; }
  enter() { this.want = true; this.settle(); }
  exit() { this.want = false; this.settle(); }
  async key() {
    this.off = !this.off; localStorage.setItem("walk-bgm", this.off ? "off" : "on"); this.settle();
    if (this.off) return toast("Music off, press G to turn it on");
    await this.load();
    if (!this.off) toast(this.el ? "Music on" : this.none ? "There is no music in the online demo" : "Could not load the music, try again later");
  }
  load() {
    if (this.el) return Promise.resolve();
    return this.loading ||= (async () => {
      this.none = false;
      try {
        const r = await fetch("/api/bgm");
        if (r.status === 404) { this.none = true; return; }
        if (!r.ok) return;
        const el = new Audio(URL.createObjectURL(await r.blob())); el.volume = 0;
        el.addEventListener("ended", () => { clearTimeout(this.rest); this.resting = true; this.rest = setTimeout(() => { this.resting = false; this.settle(); }, GAP); });
        this.el = el;
      } catch (e) { console.warn("could not load music", e); }
    })().finally(() => { this.loading = null; });
  }
  async settle() {
    if (this.due && !this.el) await this.load();
    const { el } = this; if (!el) return;
    if (this.due && el.paused && !this.resting) {
      try { await el.play(); } catch (e) { if (e.name === "NotAllowedError") this.shut = true; else if (e.name !== "AbortError") console.warn("could not play music", e); return; }
    }
    this.fade ||= setInterval(() => this.step(), TICK);
  }
  step() {
    const { el, due } = this; this.k = Math.min(1, Math.max(0, this.k + (due ? TICK / IN : -TICK / OUT))); el.volume = LOUD * this.k * this.k;
    if (this.k !== (due ? 1 : 0)) return;
    clearInterval(this.fade); this.fade = 0; if (!due) el.pause();
  }
}
