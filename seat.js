
import * as THREE from "./three-188c.min.js";
const FAR = 14, R = 0.74, TOP = 1.62;
const PINK = "#F06A9B", WHITE = "#FFFFFF", kbd = (t) => h("kbd", {}, t);
const same = (a, b) => a === b || !!a && !!b && a.k === b.k && a.i === b.i;
const band = (a, b, n = 64) => {
  const g = new THREE.BufferGeometry(), v = [], ix = [];
  for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); v.push(a * c, 0, -a * s, b * c, 0, -b * s); if (i < n) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(v), 3)); g.setIndex(ix); return g;
};
export class SeatPick {
  constructor(map) {
    Object.assign(this, { map, over: null, sig: "", group: null });
    const tag = (c) => h("div", { class: `seat-tag ${c}`, hidden: true });
    this.el = h("div", { class: "seat-tags", "aria-hidden": "true" }, this.mine = tag("mine"), this.hot = tag("hot"));
    map.canvas.addEventListener("pointerleave", () => this.hover(null));
  }
  free(k) {
    const m = this.map, o = m.rooms.get(k); if (!o || o.r.boss) return [];
    const used = new Set([...o.crew.values()].map((p) => p.seat));
    for (const [id, [i, gone]] of Object.entries(m.map?.seats?.[k] || {})) if (!gone && !o.crew.has(id)) used.add(i);
    for (const j of m.hire.jobs) if (j.seat?.k === k) used.add(j.seat.i);
    return Array.from({ length: o.chairs }, (_, i) => i).filter((i) => !used.has(i));
  }
  empty({ k, i }) { return this.free(k).includes(i); }
  cast(v) {
    const m = this.map, w = m.walk, flat = Math.hypot(v.x, v.z) || 1e-6, ux = v.x / flat, uz = v.z / flat, drop = v.y / flat; let best = null, far = FAR;
    const meet = (x, z) => ({ on: (x - w.x) * ux + (z - w.z) * uz, off: Math.abs((x - w.x) * uz - (z - w.z) * ux) });
    for (const [k, o] of m.rooms) if (Math.hypot(o.r.x - w.x, o.r.z - w.z) < Math.max(o.r.w, o.r.d) + FAR) for (const i of this.free(k)) {
      const q = o.spot(i), { on, off } = meet(q.x, q.z), y = w.eye + drop * on;
      if (on > 0.5 && on < far && off < 0.55 && y > -0.3 && y < 1.6) { far = on; best = { k, i, q }; }
    }
    if (!best || w.blocked(best.q.x, best.q.z)) return null;
    for (const o of m.rooms.values()) for (const p of o.crew.values()) { const g = p.group.position, { on, off } = meet(g.x, g.z), y = w.eye + drop * on; if (on > 0.4 && on < far && off < 0.45 && y > 0 && y < 3) return null; }
    return { k: best.k, i: best.i };
  }
  aim() {
    const m = this.map, w = m.walk, { phone, ring } = w.hud;
    if (!w.on || !w.mouse.on || w.dive || m.hire.up || m.by || w.armed || phone.up || ring.up || w.drive.on || w.fly.on || m.site.over || m.site.ask) return null;
    return this.cast({ x: Math.sin(w.yaw) * Math.cos(w.pitch), y: Math.sin(w.pitch), z: -Math.cos(w.yaw) * Math.cos(w.pitch) });
  }
  under(x, y) {
    const m = this.map, { hire } = m; if (!hire.up || hire.picking) return null;
    if (m.walk.on) return this.cast(m.walk.sight(x, y));
    const k = hire.where(), o = m.rooms.get(k); let best = null, near = Math.max(14, m.ppm * 0.8);
    for (const i of this.free(k)) { const q = o.spot(i), [a, b] = m.at(q.x, 0.4, q.z), d = Math.hypot(a - x, b - y); if (d < near) { near = d; best = { k, i }; } }
    return best;
  }
  hover(at) {
    const m = this.map, on = at && this.under(...at); if (same(on, this.over)) return !!on;
    this.over = on; m.canvas.style.cursor = on ? "pointer" : ""; m.redraw = true; m.wake(); return !!on;
  }
  tap(x, y) { const on = this.under(x, y); if (!on) return false; this.over = null; this.map.hire.sit(on); return true; }
  mark({ k, i, how }) {
    const M = this.kit ||= (() => {
      const flat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
      const glow = (c, a) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(c) }, a: { value: a } },
        vertexShader: "varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform vec3 c;uniform float a;varying float h;void main(){gl_FragColor=vec4(pow(c,vec3(.4545)),a*pow(1.-h,1.7));}" });
      return { thin: band(R - 0.07, R), rim: band(R - 0.1, R), disc: band(0, R - 0.1), wall: new THREE.CylinderGeometry(R, R, 1.15, 48, 1, true), free: [flat(WHITE, 0.6)], at: [flat(WHITE, 1), flat(WHITE, 0.22), glow(WHITE, 0.42)], pick: [flat(PINK, 1), flat(PINK, 0.35), glow(PINK, 0.62)] };
    })(), q = this.map.rooms.get(k).spot(i), g = new THREE.Group(), l = how === "free" ? [M.thin] : [M.rim, M.disc, M.wall];
    l.forEach((geo, n) => { const e = new THREE.Mesh(geo, M[how][n]); e.position.y = n === 2 ? 0.645 : 0.07; g.add(e); });
    g.position.set(q.x, 0, q.z); return g;
  }
  paint() {
    const m = this.map, { hire } = m, card = hire.up && !hire.picking, seat = card && hire.seat, k = card && hire.where(), l = [];
    if (this.over && (!card || same(this.over, seat) || !this.empty(this.over))) this.over = null;
    const hot = card ? this.over : this.aim();
    if (k) for (const i of this.free(k)) l.push({ k, i, how: same(seat, { k, i }) ? "pick" : same(hot, { k, i }) ? "at" : "free" });
    if (hot && hot.k !== k) l.push({ ...hot, how: "at" });
    const sig = l.map((x) => { const q = m.rooms.get(x.k).spot(x.i); return [x.how, q.x, q.z]; }).join();
    if (sig !== this.sig) {
      this.sig = sig; if (this.group) m.actors.remove(this.group);
      this.group = l.length ? new THREE.Group() : null; if (this.group) { for (const x of l) this.group.add(this.mark(x)); m.actors.add(this.group); }
    }
    if (!same(hot, this.shown) || card !== this.card) { this.shown = hot; this.card = card; this.hot.replaceChildren(...(card ? [seat ? "Click to sit here instead" : "Click to sit here"] : [kbd("N"), "Hire someone for this chair"])); }
    this.put(this.hot, hot); this.call(); this.put(this.mine, seat || null);
  }
  call() { const t = form.name.trim() || "New agent"; if (this.mine.textContent !== t) this.mine.textContent = t; }
  put(e, s) {
    if (e.hidden !== !s) e.hidden = !s; if (!s) return;
    const m = this.map, q = m.rooms.get(s.k).spot(s.i), on = m.walk.on, [x, y] = m.at(q.x, on ? TOP : 0, q.z);
    e.style.transform = `translate(${Math.round(x)}px, ${Math.round(on ? y : y + Math.max(16, m.ppm * 0.8))}px) translate(-50%, ${on ? "-100%" : "0"})`;
  }
}
