
import * as THREE from "./three-188c.min.js";
import { hallWall } from "./decor.js";
export const KLINE = new Set(["Music", "Space"]);
export const MAIN = 14;
const SIDE = [9, 7, 5.4, 4], APART = 11, EACH = 32;
const STEP = 0.98, LOW = 1.2, HIGH = 3.85;
const STEEL = "#25324A", POLE = "#8FA0B8", DOWN = "#F4EFE4", VOLUME = ["#5C7FC4", "#AEB9CC"], AVERAGE = "#F2B33D";
const BOARD = 1.3, SILL = 4.22, STRIP = 4096, TALL = 128, LONG = STRIP / TALL * BOARD, TITLE = 512, PACE = 0.9;
const MARKS = [["run", "♪", "#4BE3A4"], ["wait", "?", "#FFB02E"], ["stuck", "!", "#FF7A76"]];
const FONT = '"Noto Sans SC", "Noto Sans CJK SC", "Microsoft YaHei", system-ui, sans-serif';
const mod = (a, n) => ((a % n) + n) % n;
export const klineWide = SIDE[0];
export function makeKline({ add, at, box, UB, tint, rnd, reseed, clamp, inside, nearest, walked }) {
  const round = (p) => p.reduce((m, a, i) => { const b = p[(i + 1) % p.length]; return m + Math.hypot(b[0] - a[0], b[1] - a[1]); }, 0);
  const part = (p, tot, a, b) => { const A = walked(p, mod(a, tot)), B = walked(p, mod(b, tot)); return { x: (A[0] + B[0]) / 2, z: (A[1] + B[1]) / 2, L: Math.hypot(B[0] - A[0], B[1] - A[1]), ry: -Math.atan2(B[1] - A[1], B[0] - A[0]) }; };
  const turned = (g, q) => at(g, q.x, q.z, q.ry), facing = (p, q) => part(p, round(p), q.s - 0.3, q.s + 0.3).ry;
  function gates(p, main, rooms, shut, set = {}, front = "", more = []) {
    const tot = round(p), out = [set[front] || main], most = 1 + Math.min(4, Math.floor(tot / EACH)), boxes = rooms.map((r) => [0, 1].flatMap((i) => [Math.min(...r.map((q) => q[i])) - 0.6, Math.max(...r.map((q) => q[i])) + 0.6]));
    const taken = (x, z) => rooms.some((r, i) => { const [a, b, c, d] = boxes[i]; return x > a && x < b && z > c && z < d && (inside([x, z], r) || nearest(r, [x, z]).d < 0.5); });
    const free = (s, gap) => {
      const { ry } = part(p, tot, s - 0.2, s + 0.2), u = Math.cos(ry), v = -Math.sin(ry);
      for (let k = -4; k <= 4; k++) {
        const q = part(p, tot, s + k * gap / 8 - 0.2, s + k * gap / 8 + 0.2); if (Math.cos(q.ry - ry) < 0.9) return false;
        for (const d of [-2, -1, 0.8, 1.8, 2.8, 3.8, 5]) { const x = q.x - v * d, z = q.z + u * d; if (d < 0 ? shut(x, z) : !inside([x, z], p) || taken(x, z)) return false; }
      }
      return true;
    };
    const away = (s, gap) => Math.min(...out.map((q) => { const d = mod(s - q.s, tot); return Math.min(d, tot - d) - (q.gap + gap) / 2; }));
    for (const q of [...Object.values(set), ...more]) if (q !== out[0] && out.length < most && away(q.s, q.gap) > 5) out.push(q);
    for (const gap of SIDE) {
      const l = []; for (let s = 0; s < tot; s += 0.5) if (away(s, gap) > APART && free(s, gap)) l.push(s);
      while (out.length < most) { let best = null, far = APART; for (const s of l) { const d = away(s, gap); if (d > far) { far = d; best = s; } } if (best === null) break; const [x, z] = walked(p, best); out.push({ s: best, gap, x, z, d: 0 }); }
    }
    return out;
  }
  function screen(g, p, doors, c, name) { return hallWall({ at, add, box, tint, rnd, part, turned, facing, round, mod, walked }, g, p, doors, c, name); }
  const screens = new Map();
  const board = (key) => {
    if (!screens.has(key)) screens.set(key, Object.fromEntries([["title", TITLE], ["strip", STRIP]].map(([k, w]) => {
      const cv = document.createElement("canvas"); cv.width = w; cv.height = TALL; const t = new THREE.CanvasTexture(cv);
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (k === "strip") t.wrapS = THREE.RepeatWrapping;
      return [k, { pen: cv.getContext("2d"), t, m: new THREE.MeshBasicMaterial({ map: t }) }];
    })));
    return screens.get(key);
  };
  const width = (q, s) => { const w = q.measureText(s).width; return w > 0 ? w : 0; };
  const wipe = (q, w) => { q.fillStyle = "#0A1222"; q.fillRect(0, 0, w, TALL); q.textBaseline = "middle"; q.textAlign = "left"; };
  function title(b, name) {
    if (b.name === name) return b.long;
    b.name = name; return b.long = (letter(b) + 76) / TALL * BOARD;
  }
  function letter(b) {
    const q = b.title.pen, veil = b.veil = !!globalThis.demoOn; wipe(q, TITLE); q.font = `800 84px ${FONT}`; q.fillStyle = "#FFFFFF"; const w = Math.min(TITLE - 84, width(q, b.name) || 300);
    if (veil) candles(q, w + 60); else q.fillText(b.name, 38, 67, TITLE - 84);
    q.fillStyle = "#3D7BFF"; q.fillRect(w + 66, 0, 10, TALL); b.title.t.needsUpdate = true;
    return w;
  }
  function candles(q, w) {
    const STEP = 32, all = STRIP / STEP, TAU = Math.PI * 2, at = (n) => 0.5 + 0.2 * Math.sin(n / all * TAU * 5) + 0.09 * Math.sin(n / all * TAU * 27) + 0.07 * Math.sin(n / all * TAU * 41);
    for (let n = 0; (n + 1) * STEP <= w; n++) {
      const a = at(n), b = at(n + 1), y = TALL * (1 - Math.max(a, b)), hh = Math.max(8, Math.abs(a - b) * TALL), x = n * STEP + 6; q.fillStyle = b >= a ? "#3FD0A4" : "#F0706E";
      q.fillRect(x + 8, y - 12, 4, hh + 24); q.fillRect(x, y, 20, hh);
    }
  }
  function sheet(l, m) {
    const pos = [], uv = [], idx = [];
    for (const [x, y, z, ry, w, u0, u1] of l) { const n = pos.length / 3, c = Math.cos(ry) * w / 2, s = -Math.sin(ry) * w / 2; for (const [e, h, u, v] of [[-1, -1, u0, 0], [1, -1, u1, 0], [1, 1, u1, 1], [-1, 1, u0, 1]]) { pos.push(x + e * c, y + h * BOARD / 2, z + e * s); uv.push(u, v); } idx.push(n, n + 1, n + 2, n, n + 2, n + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(uv), 2)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(pos.length), 3)); g.setIndex(idx);
    return new THREE.Mesh(g, m);
  }
  function heads(g, x, key, signs) {
    const b = board(key), long = title(b, x.name), names = [], strips = [];
    for (const q of x.doors) {
      const ry = facing(x.out, q), k = at(g, q.x, q.z, ry), w = q.gap + 1.3, y = SILL + 0.1 + BOARD / 2, t = Math.min(long, w - 1), used = t / BOARD * TALL / TITLE;
      box(k, w + 0.2, BOARD + 0.2, 0.5, "#16213A", 0, SILL, 0); box(k, w + 0.4, 0.12, 0.62, "#3D7BFF", 0, SILL + BOARD + 0.2, 0, { glow: 1.1 }); box(k, w + 0.4, 0.1, 0.62, STEEL, 0, SILL - 0.1, 0);
      for (const a of [ry, ry + Math.PI]) {
        const put = (u) => [q.x + Math.sin(a) * 0.27 + Math.cos(a) * u, y, q.z + Math.cos(a) * 0.27 - Math.sin(a) * u, a];
        names.push([...put((t - w) / 2), t, 0, used]); strips.push([...put(t / 2), w - t, 0, (w - t) / LONG]);
      }
    }
    signs.push(sheet(names, b.title.m), sheet(strips, b.strip.m));
    return x.doors.map((q) => ({ x: q.x, y: SILL, z: q.z }));
  }
  function quote(key, rows) {
    const b = board(key), veil = !!globalThis.demoOn, sig = veil ? "demo" : JSON.stringify(rows); if (b.name != null && b.veil !== veil) letter(b); if (b.sig === sig) return false;
    if (veil) { b.sig = sig; wipe(b.strip.pen, STRIP); candles(b.strip.pen, STRIP); return b.strip.t.needsUpdate = true; }
    const q = b.strip.pen, one = rows.map((r) => [[r.name, r.run || r.wait || r.stuck ? "#DDE6F5" : "#7F8DA6"], ...MARKS.filter(([k]) => r[k]).map(([k, m, c]) => [`${m} ${r[k]}`, c])]);
    b.sig = sig; wipe(q, STRIP); b.strip.t.needsUpdate = true; if (!one.length) return true;
    let size = 58; const font = () => { q.font = `600 ${size}px ${FONT}`; }, wide = (r) => r.reduce((m, [s]) => m + width(q, s) + size * 0.32, 0), sum = () => one.reduce((m, r) => m + wide(r) + size * 0.9, 0);
    font(); while (sum() > STRIP && size > 22) { size -= 4; font(); }
    const times = Math.max(1, Math.min(8, Math.floor(STRIP / (sum() || STRIP)))), space = Math.max(0, STRIP / times - sum()) / one.length; let x = size * 0.45;
    for (let i = 0; i < times; i++) for (const r of one) { for (const [s, c] of r) { q.fillStyle = c; q.fillText(s, x, 67); x += width(q, s) + size * 0.32; } x += size * 0.9 + space; }
    return true;
  }
  const roll = (t) => { for (const b of screens.values()) b.strip.t.offset.x = mod(t * PACE / LONG, 1); };
  return { gates, screen, heads, quote, roll };
}
