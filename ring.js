
import * as THREE from "./three-188c.min.js";
import { inside, nearest, tint, toy } from "./map3d.js";
import { tall, usual } from "./marks.js";
const TAU = Math.PI * 2, R = 172, CX = 430, LOW = 436;
const HALL = 109, STEP = 0.385, DISC = 38, SMALL = 28;
const HAND = [154, 343.6, 533.2, 395.6];
const T = { hand: 420, draw: 250, arc: 460, pop: 620, each: 55, born: 340, gone: 220, fly: 550 };
const FAT = { mast: 1.95, light: 1.95, claw: 1.8 };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); }, out = (t) => 1 - (1 - clamp(t)) ** 3, back = (t) => { t = clamp(t); return 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; };
const face = (from, to) => Math.atan2(to[0] - from[0], from[1] - to[1]), gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), away = (a, b) => Math.abs(((a - b + Math.PI) % TAU + TAU) % TAU - Math.PI);
function within(p, d, deep) {
  let best = null, far = -1;
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, q = [d.x + Math.cos(a) * deep, d.z + Math.sin(a) * deep]; if (!inside(q, p)) continue; const e = nearest(p, q).d; if (e > far) { far = e; best = q; } }
  return best || [d.x, d.z];
}
export function atHost(B, marks, land) {
  const mine = marks.filter((q) => q.host === B.name), own = mine.filter((q) => !q.hall), want = own.length ? own : mine, closed = B.halls.filter((q) => !q.open && !q.bare);
  let best = null, low = Infinity;
  const look = (at, m, cost) => {
    if (!at || !inside(at, B.out) || closed.some((q) => inside(at, q.out))) return;
    const d = gap(at, [m.x, m.z]), yaw = face(at, [m.x, m.z]), H = tall(m.kind), seen = !m.r || !land.blocked(...at, m.x + (at[0] - m.x) / d * (m.r + 0.5), m.z + (at[1] - m.z) / d * (m.r + 0.5));
    if (!land.clear(at, [at[0] + Math.sin(yaw) * 6, at[1] - Math.cos(yaw) * 6])) cost += 20;
    cost += 18 * (1 - Math.cos(away(m.ry || 0, Math.atan2(at[0] - m.x, at[1] - m.z))));
    cost += Math.abs(d - (10 + H)) + (seen ? 0 : 60) + (d < 8 ? 40 : 0) - 6 * mine.filter((q) => q !== m && gap(at, [q.x, q.z]) < 90 && away(yaw, face(at, [q.x, q.z])) < 0.6).length;
    if (cost < low) { low = cost; best = { x: at[0], z: at[1], yaw, pitch: clamp(Math.atan((H * 0.5 - 4) / d), 0, 0.16) }; }
  };
  for (const m of want) {
    for (const g of B.gates) for (const deep of [4, 8]) look(land.snap(...within(B.out, g, deep), 5), m, deep - 4);
    for (const d of [16, 22, 28, 11]) for (let i = 0; i < 24; i++) { const x = m.x + Math.sin(i / 24 * TAU) * d, z = m.z + Math.cos(i / 24 * TAU) * d; if (land.open(x, z) && land.dist(x, z) > 0.8) look([x, z], m, 10); }
  }
  if (best) return best;
  const mid = [(B.box[0] + B.box[2]) / 2, (B.box[1] + B.box[3]) / 2], g = B.gates[0], at = land.snap(...(g ? within(B.out, g, 4) : mid), 60);
  return at && { x: at[0], z: at[1], yaw: face(at, mid), pitch: 0 };
}
const AISLE = { "Studio\nMusic": ["band-practice", "big-mixer"] };
export function between(B, H, land) {
  const [a, b] = (AISLE[`${B.name}\n${H.name}`] || []).map((n) => B.rooms.find((r) => r.group === H.name && r.name === n)); if (!a || !b) return null;
  const west = a.x + a.w / 2, east = b.x - b.w / 2, south = Math.min(a.z + a.d / 2, b.z + b.d / 2), north = Math.max(a.z - a.d / 2, b.z - b.d / 2); if (east <= west || south <= north) return null;
  const at = land.snap((west + east) / 2, south - 0.4, 2, (x, z) => x > west && x < east && z > north && z < south);
  return at && { x: at[0], z: at[1], yaw: 0, pitch: 0 };
}
export function atHall(H, land) {
  const mid = [(H.box[0] + H.box[2]) / 2, (H.box[1] + H.box[3]) / 2]; let best = null, top = -Infinity;
  (H.bare ? [{ x: mid[0], z: H.box[3] + 5 }] : H.doors).forEach((d, i) => {
    const at = H.bare ? land.snap(d.x, d.z, 20) : land.snap(...within(H.out, d, 2.4), 4, (x, z) => inside([x, z], H.out)), k = at && Math.min(gap(at, mid), 30) - (i ? 4 : 0);
    if (at && k > top) { top = k; best = { x: at[0], z: at[1], yaw: face(at, mid), pitch: 0 }; }
  });
  return best;
}
export function places({ P, marks }, land) {
  return P.buildings.map((B) => {
    const own = marks.find((q) => q.host === B.name && !q.hall), halls = B.halls.filter((h) => !h.open).map((h) => { const m = marks.find((q) => q.host === B.name && q.hall === h.name); return { key: `${B.name}\n${h.name}`, name: h.name, host: B.name, kind: m?.kind || usual(h.name), color: tint(h.color, 0.62, 0.55), at: between(B, h, land) || atHall(h, land) }; }).filter((h) => h.at);
    return { key: B.name, name: B.name, host: B.name, kind: own?.kind || "home", color: own?.color || "#FFFFFF", at: atHost(B, marks, land), halls: halls.length > 1 ? halls : [] };
  }).filter((q) => q.at).concat(P.office ? [{ key: "/office", name: "Assistant", host: "", kind: "star", color: "#F06A9B", at: atOffice(P.office, land), halls: [] }, ...atTrack(P)] : []);
}
function atOffice(o, land) { const [x, z] = land.snap(o.x - 6, o.z - 0.3, 3) || [o.x, o.z + 6]; return { x, z, yaw: 0.5, pitch: 0.17 }; }
function atTrack(P) { if (!P.track) return []; const { x, z, ry } = P.track.lap.at(-13, -3.2), S = Math.sin(ry), C = Math.cos(ry); return [{ key: "/track", name: "Race track", host: "", track: true, kind: "flag", color: "#F2B632", at: { x: x + C * 0.54 - S * 0.98, z: z - S * 0.54 - C * 0.98, yaw: Math.PI - ry, pitch: 0 }, halls: [] }]; }
const num = (i) => (i < 9 ? String(i + 1) : "");
const FLAT = "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}";
const FIRE = `uniform sampler2D A,B,E,Hd,Gl;uniform vec2 size,c,fo;uniform float R,t,arc,on,hov,open,mixE,dim,zoom;uniform vec4 hand;varying vec2 u;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.;a*=.5;}return s;}
vec3 lin(vec3 x){return pow(x,vec3(2.2));}
vec3 tex(sampler2D s,vec2 q){q=clamp(q/size,.001,.999);return lin(texture2D(s,vec2(q.x,1.-q.y)).rgb);}
void main(){
 vec2 px=vec2(u.x,1.-u.y)*size,p=px-c;float r=length(p),a=atan(p.y,p.x);vec2 w=p/max(r,1e-3);
 vec3 col=tex(A,px)*(1.-dim*(.40+.24*exp(-r*r/1.2e5)));
 float sc=R/172.,s2=max(1.,sc*.9),beat=.9+.1*sin(t*9.)+.12*(ns(vec2(t*7.,3.))-.5);
 float near=r-R,e=near;
 if(near<150.*s2){
  e-=(fb(vec2(cos(a),sin(a))*2.2+vec2(0.,t*.9))-.47)*9.*min(sc,2.);
  if(open>0.&&e<2.){
   float q=clamp(r/R,0.,1.),lens=pow(q,6.);vec2 v2=vec2(fb(px*.018+t*.5),fb(px*.018+9.-t*.4))-.47;
   vec3 mist=vec3(0.),far=vec3(0.);
   if(hov<1.)mist=tex(A,px-w*lens*46.*(1.-hov)+v2*16.*(1.-hov))*.34+lin(vec3(.36,.10,.22))*(.25+.75*fb(vec2(a*1.6+q*4.-t*.5,q*3.-t*.35)))*.9;
   if(hov>0.){vec2 d=fo+p/zoom-w*lens*30.*step(R,900.);far=mix(tex(B,d),tex(E,d),mixE);}
   vec3 v=mix(mist,far,hov);v*=1.-.55*pow(q,9.)*smoothstep(1400.,300.,R);col=mix(col,v,smoothstep(1.5,-1.5,e+2.)*open);
  }
 }
 vec2 hq=(px-hand.xy)/hand.zw;
 if(hq.x>0.&&hq.x<1.&&hq.y>0.&&hq.y<1.){vec2 q=vec2(hq.x,1.-hq.y);vec4 hd=texture2D(Hd,q);col=mix(col,lin(hd.rgb)*(1.-.12*dim)+texture2D(Gl,q).r*on*beat*vec3(1.15,.17,.36)*.62,hd.a);}
 float ed=abs(e);
 if(on>0.&&ed<150.*s2){
  float q=mod(a+1.5708,6.2832)/6.2832,qq=q>.9?q-1.:q,lit=smoothstep(-.05,.03,qq)*smoothstep(arc+.03,arc-.03,qq)*step(.001,arc);lit=mix(lit,1.,smoothstep(.93,1.,arc));
  float f=0.;
  for(int i=0;i<9;i++){float fi=float(i),sp=(mod(fi,3.)<1.5?1.:-1.)*(1.3+fi*.27),g=a+t*sp*.6+fi*1.7;vec2 dir=vec2(cos(g),sin(g));
   float n1=fb(dir*(2.2+fi*.5)+fi*7.+t*.35),off=(n1-.40)*(20.+fi*6.5)*min(s2,2.2),br=smoothstep(.36,.72,fb(dir*3.1+fi*3.1-t*.8)),wd=(.5+.6*n1)*s2;f+=br*wd/(abs(e-off)+wd*.8)*(1.-.06*fi);}
  vec2 fl=vec2(cos(a-t*1.1),sin(a-t*1.1));float lick=fb(fl*5.+vec2(e*.045-t*1.6,0.)),tongue=smoothstep(.40,.72,lick)*exp(-max(e,0.)/(17.*s2))*smoothstep(-5.*s2,2.,e);
  float cw=(1.1+1.5*fb(fl*4.+3.))*s2,edge=smoothstep(150.*s2,90.*s2,ed),core=exp(-ed*ed/(cw*cw*2.)),halo=exp(-ed/(11.*s2)),wide=exp(-ed/(44.*s2))*edge;f*=edge;
  float head=exp(-mod(arc-q,1.)*26.)*step(arc,.999)*step(.001,arc);
  vec3 fire=vec3(1.,.84,.82)*core*1.7+vec3(1.,.17,.38)*(f*.34+halo*.42+tongue*1.05)+vec3(.60,.04,.22)*wide*.55;fire+=vec3(1.,.55,.26)*(smoothstep(1.2,3.4,f)*.8+tongue*tongue*.75);
  fire*=lit*(1.+head*3.)*on*beat;col=col*(1.-clamp((halo*.40+wide*.42+tongue*.3)*lit*on,0.,.75)*.75)+fire;
 }
 col+=vec3(1.,.25,.45)*.05*dim*exp(-r/300.);
 gl_FragColor=vec4(pow(clamp(col/(1.+max(vec3(0.),col-1.)*.55),0.,1.),vec3(1./2.2)),1.);
}`;
const SPARK = `attribute vec2 who;uniform vec2 size,c;uniform float R,t,arc,on;varying vec2 q;varying vec4 col;varying float len,wide;
float rd(float i,float k){return fract(sin(mod(i*127.1+k*311.7,6283.1853))*43758.5453);}
void main(){
 float i=who.x,life=who.y>.5?.8+rd(i,11.)*.7:.35+rd(i,1.)*.65,ph=t/life+rd(i,2.),n=floor(ph),f=ph-n,id=mod(i+n*977.,9973.),al;vec2 a,b;
 if(who.y>.5){
  b=vec2(-18.+(rd(id,13.)-.5)*150.*(1.-f*.3)+sin(f*6.+id)*9.,342.-f*200.)+c;a=b;al=sin(f*3.1416)*.75*step(R,200.);wide=2.+rd(id,14.)*2.5;col=vec4(1.,.90,.92,al*on);
 }else{
  float g=rd(id,3.)*6.2832,at=mod(g+1.5708,6.2832)/6.2832,v=(90.+rd(id,4.)*260.)*sqrt(R/172.),vr=(rd(id,5.)-.25)*95.,s=f*life,s0=max(0.,f-.17)*life;vec2 d=vec2(cos(g),sin(g)),e=vec2(-d.y,d.x);
  b=c+d*(R+vr*s)+e*v*s+vec2(0.,210.*s*s);a=c+d*(R+vr*s0)+e*v*s0+vec2(0.,210.*s0*s0);al=pow(1.-f,.9)*(.5+.5*rd(id,6.))*(arc<1.?step(at,arc):1.);
  if(R<200.&&abs(b.x-c.x-5.)<165.&&b.y>c.y+184.)al=0.;
  wide=(1.+pow(rd(id,7.),2.4)*3.6)*(1.-f*.55);col=vec4(rd(id,8.)>.55?vec3(1.,.89,.67):vec3(1.,.47,.65),al*min(on,1.));
 }
 vec2 d=b-a;len=length(d);d=len>.01?d/len:vec2(1.,0.);float pad=wide*4.;q=vec2(mix(-pad,len+pad,position.x),position.y*pad);
 vec2 p=a+d*q.x+vec2(-d.y,d.x)*q.y;gl_Position=al>.004?vec4(p.x/size.x*2.-1.,1.-p.y/size.y*2.,0.,1.):vec4(2.,2.,0.,1.);
}`;
const GLINT = `varying vec2 q;varying vec4 col;varying float len,wide;
void main(){float line=smoothstep(wide*.5+.5,wide*.5-.5,length(vec2(q.x-clamp(q.x,0.,len),q.y)))*(len>.01?clamp(q.x/len,0.,1.):1.),g=length(vec2(q.x-len,q.y))/(wide*4.),glow=wide>1.6?pow(max(0.,1.-g),2.)*.75:0.,a=clamp(line+glow*(1.-line),0.,1.)*col.a;gl_FragColor=vec4(col.rgb*a,a);}`;
export class Ring {
  constructor(map, change) {
    this.map = map; this.change = change; this.up = this.live = false;
    this.pad = h("div", { class: "ring-pad" }); this.mid = h("div", { class: "ring-mid", "aria-hidden": "true" }, this.name = h("b"), this.say = h("span"));
    this.home = this.button({ key: "\n", name: "Back to where I was" }, "ring-back"); this.list = h("div", { class: "ring-list" });
    this.el = h("div", { class: "ring", role: "region", "aria-label": "Teleport ring", hidden: true }, this.pad, this.home, this.mid, this.list);
    this.wipe();
  }
  wipe() { this.stop(); this.spots = null; this.list.replaceChildren(); }
  stop() { this.shut(); this.from = null; this.free(); }
  shut() { this.up = this.live = false; this.fly = this.want = this.at = this.aim = this.wide = null; if (this.typed) this.type(null); this.hov = 0; this.el.hidden = true; this.map.walk?.hud?.el.classList.remove("leaving"); }
  free() { for (const t of [this.shot, ...(this.pics || []).map((q) => q.to)]) t?.dispose(); this.shot = this.shown = null; this.pics = []; }
  button(q, cls) {
    const move = (e) => { if ((e.movementX || e.movementY) && this.at !== q) on(); };
    const on = () => { if (this.up && !this.fly) { if (this.typed && this.typed !== q && !this.typed.halls.includes(q)) this.type(null); this.at = q; if (q.halls) this.spread(q.halls.length ? q : null); this.map.wake(); } }, off = () => { if (this.at === q) { this.at = null; this.map.wake(); } };
    return h("button", { type: "button", class: cls, onpointermove: move, onpointerleave: off, onfocus: on, onblur: off, onclick: (e) => { e.stopPropagation(); if (e.detail) e.currentTarget.blur(); this.go(q); } }, h("span", { class: cls === "ring-back" ? "ring-hush" : "" }, q.num ? h("kbd", {}, q.num) : null, h("bdi", {}, q.name)));
  }
  ready() {
    const { map } = this, { R: G } = map;
    if (!this.fire) {
      const quad = (o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: FLAT, depthTest: false, depthWrite: false, ...o })), s = new THREE.Scene(); m.frustumCulled = false; s.add(m); s.u = m.material.uniforms; return s; };
      const blank = () => { const c = document.createElement("canvas"); c.width = c.height = 1; return new THREE.CanvasTexture(c); }, u = { A: null, B: null, E: null, Hd: blank(), Gl: blank(), size: new THREE.Vector2(), c: new THREE.Vector2(), fo: new THREE.Vector2(), hand: new THREE.Vector4(), R, t: 0, arc: 0, on: 0, hov: 0, open: 0, mixE: 0, dim: 0, zoom: 1 };
      this.fire = quad({ uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])), fragmentShader: FIRE });
      for (const [k, src] of [["Hd", "./ring-hand.png"], ["Gl", "./ring-glow.png"]]) { const i = new Image(); i.onload = () => { this.fire.u[k].value = new THREE.CanvasTexture(i); map.redraw = true; map.wake(); }; i.src = src; }
      const N = 520, M = 46, pos = [], own = [], idx = []; for (let i = 0; i < N + M; i++) { for (const [x, y] of [[0, -1], [1, -1], [0, 1], [1, 1]]) { pos.push(x, y, 0); own.push(i, i < N ? 0 : 1); } const n = i * 4; idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute("who", new THREE.BufferAttribute(new Float32Array(own), 2)); geo.setIndex(idx);
      const { size, c, R: r, t, arc, on } = this.fire.u, m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { size, c, R: r, t, arc, on }, vertexShader: SPARK, fragmentShader: GLINT, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false;
      this.sparks = new THREE.Scene(); this.sparks.add(m);
      this.toys = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(0, 1, 0, -1, -800, 800); this.toys.add(new THREE.HemisphereLight("#FFFFFF", "#B08A94", 2.5));
      for (const [c, k, ...at] of [["#FFF1DC", 2.6, -0.6, 1, 0.9], ["#FF6A9C", 1.8, 0.8, -0.5, -0.4]]) { const l = new THREE.DirectionalLight(c, k); l.position.set(...at); this.toys.add(l); }
      const flat = (a, b, n = 72) => { const v = [], x = []; for (let i = 0; i <= n; i++) { const g = i / n * TAU; for (const r of [a, b]) v.push(Math.cos(g) * r, Math.sin(g) * r, 0); if (i < n) { const j = i * 2; x.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(v), 3)); g.setIndex(x); return g; };
      this.disc = flat(0, 1); this.rim = flat(0.955, 1.02); this.skins = new Map(); this.dark = new THREE.MeshBasicMaterial({ color: "#1A0E16", transparent: true, opacity: 0.84, depthWrite: false });
    }
    if (this.spots) return;
    this.spots = places(map, map.walk.land()).flatMap((q) => [q, ...q.halls]); const hosts = this.spots.filter((q) => q.halls);
    hosts.forEach((q, i) => { q.a = -Math.PI / 2 + i * TAU / hosts.length; q.r = R; q.size = DISC; q.turn = i; q.num = q.host ? num(i) : q.track ? (hosts.filter((x) => x.host).length < 9 ? "9" : "") : "0"; q.halls.forEach((x, j) => { x.num = num(j); x.a = q.a + (j - (q.halls.length - 1) / 2) * STEP; x.r = R + HALL; x.size = SMALL; }); });
    for (const e of [...this.toys.children]) if (e.userData.spot) { this.toys.remove(e); e.traverse((m) => m.isMesh && m.geometry !== this.disc && m.geometry !== this.rim && m.geometry.dispose()); }
    this.spots.forEach((q, i) => {
      const { group, movers } = toy(q.kind, q.color), g = new THREE.Group(), d = new THREE.Mesh(this.disc, this.dark), e = new THREE.Mesh(this.rim, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); d.position.z = -300; e.position.z = -299;
      group.traverse((m) => { if (m.isMesh) { if (!this.skins.has(m.material)) this.skins.set(m.material, m.material.clone()); m.material = this.skins.get(m.material); m.castShadow = m.receiveShadow = false; } });
      g.userData.spot = true; g.add(d, e, group); this.toys.add(g);
      Object.assign(q, { i, g, d, e, toy: group, movers, lit: 0, k: 0, el: this.button(q, q.halls ? "ring-spot" : "ring-spot small") }); q.badge = h("b", { hidden: true }); q.el.append(q.badge); this.list.append(q.el);
    });
    G.setRenderTarget(null); for (const [s, c] of [[this.fire, map.flatCam], [this.sparks, map.flatCam], [this.toys, this.cam]]) G.compileAsync(s, c).catch(() => {});
  }
  key(e) {
    const d = /^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1], back = e.code === "Backspace";
    if (!this.up || this.fly || !d && !back || e.ctrlKey || e.metaKey || e.altKey) return false;
    if (e.repeat) return true;
    if (back) { if (this.typed) this.type(null); else this.go({ key: "\n" }); return true; }
    const t = this.typed, q = t ? (d === "0" ? t : t.halls[d - 1]) : this.spots.find((x) => x.halls && x.num === d);
    if (q) t || !q.halls?.length ? this.go(q) : this.type(q);
    return true;
  }
  type(q) {
    this.typed = q; this.at = q; this.told = null; if (q) this.spread(q);
    for (const x of this.spots) if (x.halls) { x.el.classList.toggle("dull", !!q && x !== q); const k = x.el.querySelector("kbd"); if (k) k.textContent = x === q ? "0" : x.num; }
    this.map.wake();
  }
  toggle(on = !this.up) {
    const { map } = this;
    if (on === this.up || this.fly || on && (!map.R || map.walk.dive)) return;
    if (on) { this.ready(); Object.assign(this, { live: true, t0: 0, end: 0, at: null, aim: null, hov: 0, gaps: [] }); this.spread(null); for (const q of this.spots) { q.lit = q.k = 0; q.sig = ""; } for (const q of this.pics) q.key = null; this.home.hidden = !this.from; this.el.hidden = false; this.data(); } else { this.end = performance.now(); if (this.el.contains(document.activeElement)) document.activeElement.blur(); }
    this.up = on; this.el.classList.toggle("off", !on); this.change(); map.redraw = true; map.wake();
  }
  spread(q) { if (this.wide === q) return; this.wide = q; this.wideAt = this.now || 0; }
  go(q) {
    if (!this.up || this.fly) return;
    if (q.key === "\n") { if (!this.from) return; q = this.from; }
    this.fly = { q, t0: 0 }; this.aim = q; this.map.walk.auto = null; this.map.walk.release(); this.map.walk.hud.el.classList.add("leaving"); this.el.classList.add("off"); this.map.redraw = true; this.map.wake();
  }
  land() {
    const { map, fly: { q } } = this, { walk: w } = map, [x, z] = w.foot(), was = { key: "\n", name: "Back to where I was", say: this.where(w), at: { x, z, yaw: w.yaw, pitch: w.pitch } };
    this.log(); this.shut(); this.from = was; w.arrive(q.at); if (q.track) map.race.arrive(); this.change();
  }
  where(w) { const o = this.map.rooms.get(w.room), q = w.hud.where(w), of = (n) => (q.house && n ? `${q.house}, ${n}` : n || q.house || "On the road"); return of(o ? o.r.title || o.r.name : q.name === q.house ? "" : q.name); }
  data() {
    if (!this.live || !this.spots) return;
    const { map } = this, n = new Map(), gone = new Set((map.state?.hosts || []).filter((x) => x.error).map((x) => x.name));
    for (const s of map.state?.sessions || []) { const k = kind(s), o = map.rooms.get(map.roomOf(s)); for (const key of [s.host, o && `${o.host}\n${o.r.group}`]) if (key) { const q = n.get(key) || n.set(key, { blocked: 0, stuck: 0, working: 0, fresh: 0 }).get(key); if (k in q) q[k]++; } }
    for (const q of this.spots) {
      const c = n.get(q.key) || {}, l = [["blocked", "waiting for you"], ["stuck", "stuck"], ["working", "working"], ["fresh", "just finished"]].filter(([k]) => c[k]).slice(0, 3).map(([k, t]) => `${c[k]} ${t}`), hot = (c.blocked || 0) + (c.stuck || 0);
      if (q.track) { q.say = "You and your car, right on the grid"; q.badge.hidden = true; q.el.setAttribute("aria-label", `Teleport to the track: ${q.say}`); continue; }
      if (!q.host) { const wait = map.map?.office?.waiting; q.say = wait ? `${wait} things need your decision` : "Say hi to the assistant"; q.badge.hidden = !wait; q.badge.textContent = wait || ""; q.el.setAttribute("aria-label", `Teleport to the assistant's office: ${q.say}`); continue; }
      q.say = gone.has(q.host) ? "offline" : l.join(", ") || "nobody is working"; q.badge.hidden = !hot; q.badge.textContent = hot; q.badge.className = c.blocked ? "" : "stuck"; q.el.setAttribute("aria-label", `Teleport to ${q.key.split("\n").join(", ")}: ${q.say}`);
    }
    this.told = null;
  }
  plan(now) {
    if (!this.live) return null;
    this.now = now; this.t0 ||= now; if (this.fly?.t0 && now - this.fly.t0 >= (this.map.walk.calm.matches ? 0 : T.fly)) { this.land(); return null; }
    if (!this.up && now - this.end > T.gone) { this.log(); this.shut(); return null; }
    const aim = this.fly ? this.fly.q : this.at && this.at.key !== "\n" ? this.at : this.from; this.aim = aim;
    if (!aim || now - this.t0 < T.draw) return null;
    const cur = this.pics.find((q) => q.key === aim.key), used = this.pics.find((q) => q.key === this.shown);
    if (cur) { this.shown = aim.key; return null; }
    let q = this.pics.find((x) => x !== used);
    if (!q) this.pics.push(q = { key: null, to: this.target() });
    q.key = aim.key; this.shown = aim.key; return { at: aim.at, to: q.to };
  }
  target() { const t = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.fit(t); return t; }
  fit(t) { const { width: w, height: h } = this.map.canvas; if (t.width !== w || t.height !== h) t.setSize(w, h); }
  keep(t) { const { R: G } = this.map; this.fit(t); G.initRenderTarget(t); G.copyFramebufferToTexture(t.texture); }
  get k() { return clamp(Math.min(this.map.w / 1536, this.map.hh / 816), 0.7, 1.4); }
  box() { const { k } = this, x = CX * k, y = this.map.hh - LOW * k, r = (this.wide ? R + HALL + SMALL + 12 : R + 70) * k; return [x - r, y - r, x + r, y + r]; }
  draw(now) {
    const { map, fire: { u } } = this, { R: G } = map, { k } = this, W = map.w / k, H = map.hh / k, still = map.walk.calm.matches, ms = now - this.t0, dt = Math.min(50, now - (this.last || now)), t = still ? 3 : ms / 1000; this.last = now;
    if (this.gaps && dt) this.gaps.push(dt);
    const gone = this.up ? 1 : 1 - ss(0, T.gone, now - this.end), quick = (a, b) => (still ? 1 : b), F = this.fly; let fly = 0, off = 1;
    if (F && this.shown === F.q.key) { F.t0 ||= now; const e = now - F.t0; fly = ss(80, T.fly, e); off = 1 - ss(50, 260, e); F.press = Math.sin(clamp(e / 100) * Math.PI); }
    const hand = quick(1, out(ms / T.hand)) * (this.up ? 1 : gone) * (F?.t0 ? 1 - ss(100, 450, now - F.t0) : 1), arc = quick(1, clamp((ms - T.draw) / T.arc)), done = T.draw + T.arc, bump = !still && ms > done ? 0.025 * Math.exp(-(ms - done) / 143) * Math.sin((ms - T.draw) * 0.026) : 0;
    this.hov += ((this.aim && ms > T.draw + 200 ? 1 : 0) - this.hov) * (still ? 1 : 1 - Math.exp(-dt / 65)); if (this.hov > 0.995 && this.aim) this.hov = 1; if (this.hov < 0.005) this.hov = 0;
    const cx = mix(CX, W / 2, fly), cy = mix(H - LOW, H / 2, fly), far = Math.hypot(W, H) / 2 + 160, r = Math.max(1, R * (1 + bump) + fly * fly * (far - R) - 10 * (F?.press || 0));
    const [a, b] = this.pics, second = b && b.key === this.shown; this.swap = this.hov < 0.05 || still ? +second : clamp((this.swap || 0) + (second ? dt : -dt) / 160);
    if (!this.shot) this.shot = this.target(); this.keep(this.shot);
    Object.assign(u.A, { value: this.shot.texture }); u.B.value = (a || { to: this.shot }).to.texture; u.E.value = (b || a || { to: this.shot }).to.texture;
    u.size.value.set(W, H); u.c.value.set(cx, cy); u.fo.value.set(W / 2, mix(H * 0.45, H / 2, fly)); u.R.value = r; u.t.value = t; u.arc.value = arc; u.on.value = quick(1, ss(T.draw, T.draw + 100, ms)) * gone * (1 - ss(0.8, 1, fly)); u.hov.value = F ? Math.max(this.hov, fly > 0 ? 1 : 0) : this.hov; u.open.value = quick(1, ss(T.draw + 300, T.draw + 600, ms)) * gone; u.mixE.value = this.swap; u.dim.value = quick(1, ss(0, 400, ms)) * gone * (1 - fly); u.zoom.value = mix(0.6, 1, fly);
    const [hx, hy, hw, hh] = HAND, bob = still ? 0 : Math.sin(t * 2.1) * 3; u.hand.value.set(mix(20, hx, hand), H - hy + bob + (1 - hand) * 430, hw, hh);
    G.setRenderTarget(null); G.render(this.fire, map.flatCam); if (!still && u.on.value > 0) G.render(this.sparks, map.flatCam);
    const cur = F ? F.q : this.at || null, C = this.cam; C.right = W; C.bottom = -H; C.updateProjectionMatrix();
    for (const q of this.spots) {
      if (q.halls) q.k = back((ms - T.pop - q.turn * T.each) / T.born); else { const open = this.wide?.halls.includes(q); q.k = open ? back((now - this.wideAt - 60 - this.wide.halls.indexOf(q) * 50) / 300) : Math.max(0, q.k - dt / 160); if (open && ms < T.pop) q.k = 0; }
      if (still) q.k = q.halls || this.wide?.halls.includes(q) ? 1 : 0;
      q.lit += ((q === cur ? 1 : 0) - q.lit) * (still ? 1 : 1 - Math.exp(-dt / 60));
      const born = q.k * (this.up ? 1 : gone) * off, near = q.r * mix(0.72, 1, clamp(q.k)), x = CX + Math.cos(q.a) * near, y = H - LOW + Math.sin(q.a) * near + (still ? 0 : Math.sin(t * 2.3 + q.i * 1.7) * 1.6), rad = q.size * Math.max(0.0001, born) * (1 + 0.2 * q.lit), show = born > 0.01; q.g.visible = show;
      q.g.position.set(x, -y, 0); q.d.scale.setScalar(rad); q.e.scale.setScalar(rad); q.e.material.color.set(q.lit > 0.5 ? "#FFFFFF" : "#FF9DBE"); q.toy.scale.setScalar(rad * (FAT[q.kind] || 1.64)); q.toy.rotation.set(0.2, -0.35 + (still ? 0 : Math.sin(t * 0.9 + q.i) * 0.3) + q.lit * 0.5, 0); q.toy.position.y = rad * 0.1; for (const m of q.movers) m.how(m.inner, still ? 0 : t * 2.2);
      const s = q.size * k, css = `translate(${(x * k - s).toFixed(1)}px,${(y * k - s).toFixed(1)}px) scale(${Math.max(0.01, Math.min(1.2, born * (1 + 0.2 * q.lit))).toFixed(3)})`, sig = `${show}${q.lit > 0.5}${s}`;
      if (sig !== q.sig) { q.sig = sig; q.el.hidden = !show; q.el.classList.toggle("on", q.lit > 0.5); q.el.style.width = q.el.style.height = `${s * 2}px`; } if (show) q.el.style.transform = css;
    }
    G.clearDepth(); G.render(this.toys, C);
    const S = `${k}${map.hh}`; if (S !== this.sized) { this.sized = S; for (const [e, m] of [[this.pad, R + DISC], [this.home, R - DISC - 14]]) Object.assign(e.style, { left: `${(CX - m) * k}px`, top: `${map.hh - (LOW + m) * k}px`, width: `${m * 2 * k}px`, height: `${m * 2 * k}px` }); Object.assign(this.mid.style, { left: `${CX * k}px`, top: `${map.hh - (LOW - 28) * k}px`, maxWidth: `${(R - DISC) * 2 * k}px`, fontSize: `${Math.round(30 * Math.min(k, 1.2))}px` }); }
    if (this.aim && this.told !== this.aim) { this.told = this.aim; this.name.textContent = this.aim.name; this.say.textContent = this.typed === this.aim ? `Press 1–${Math.min(9, this.aim.halls.length)} for a hall, 0 for the gate` : this.aim.say; } this.mid.style.opacity = (this.hov * gone * (F?.t0 ? 1 - ss(0, 150, now - F.t0) : 1)).toFixed(2);
    return !still || ms < 600 || this.hov > 0 && this.hov < 1 || !!F || !this.up;
  }
  log() {
    const g = (this.gaps || []).splice(0).sort((a, b) => a - b), at = (k) => Math.round(g[Math.min(g.length - 1, Math.floor(g.length * k))]), { map } = this;
    if (g.length >= 15) window.slowAdd?.("ring", { ms: at(0.5), bad: at(0.95), max: at(1), frames: g.length, size: [map.w, map.hh, map.pr], slow: !!map.slow, lit: !!map.light?.ready });
  }
}
