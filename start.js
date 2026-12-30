
"use strict";
{
  const CODE = "https://github.com/xiaoma0515/agent-campus", SPOT = [51.5, 58];
  const A = { p: [118, 27, 176], to: [64, 13, 52], fov: 40 }, calm = matchMedia("(prefers-reduced-motion: reduce)"), wide = matchMedia("(min-width: 1000px)");
  const mix = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k), root = document.documentElement;
  let map = null, on = true, t0 = 0, drop = 0;
  const el = document.createElement("main"); el.className = "start";
  el.innerHTML = `<header><h1>Agent Campus</h1>
    <p>Your coding agents, at work in a place you can walk around</p></header>
    <footer><p class="wide">This is a demo. The agents are made up, so say anything to them.</p><p class="narrow">Walking around takes a keyboard and a mouse. Open this page on a computer.</p>
    <a href="${CODE}" rel="noopener">Get the code</a><button type="button" class="go wide" disabled>Building the campus</button><button type="button" class="go narrow">Copy the link</button></footer>`;
  root.classList.add("starting"); document.body.append(el);
  const go = el.querySelector(".go.wide"), copy = el.querySelector(".go.narrow");
  copy.onclick = async () => { try { await navigator.clipboard.writeText(location.href.split("#")[0]); copy.textContent = "Link copied"; } catch { copy.textContent = "Copy it from the address bar"; } };
  const aim = (C, now) => {
    const s = calm.matches ? 0 : Math.sin((now - t0) / 14000) * 9, k = drop ? ease(Math.min(1, (now - drop) / 1700)) : 0, eye = 2.43;
    const q = A.to.map((v, i) => mix(v, [SPOT[0], eye, SPOT[1] - 30][i], k)); C.rotation.order = "XYZ";
    C.position.set(mix(A.p[0] + s, SPOT[0], k), mix(A.p[1], eye, k ** 0.8), mix(A.p[2], SPOT[1], k)); C.lookAt(...q); C.updateMatrixWorld();
    map.walk.lens(mix(A.fov, 62, k), mix(2, 0.1, k));
  };
  const land = () => {
    on = false; delete map.place; const w = map.walk, was = Object.getOwnPropertyDescriptor(w, "calm"); w.calm = { matches: true }; w.enter(...SPOT); if (was) Object.defineProperty(w, "calm", was); else delete w.calm;
    root.classList.remove("starting", "dropping"); el.remove(); map.canvas.focus?.();
  };
  const loop = (now) => { if (!on) return; if (drop && now - drop >= 1700) return land(); if (wide.matches && !document.hidden && (drop || !calm.matches)) map.moved(); requestAnimationFrame(loop); };
  go.onclick = () => { if (!map || drop) return; root.classList.add("dropping"); if (calm.matches) return land(); drop = performance.now(); };
  addEventListener("keydown", (e) => { if (!on) return; e.stopImmediatePropagation(); if (e.key === "Enter" && document.activeElement?.tagName !== "A" && !go.disabled) { e.preventDefault(); go.click(); } }, true);
  const wait = setInterval(() => {
    let m; try { m = desk?.map; } catch { return; } if (!m?.P || !m.cam || !m.R || m.rooms.size < 20) return;
    clearInterval(wait); map = m; t0 = performance.now(); const place = m.place;
    m.place = function (c = this.cam) { if (!on || c !== this.cam) return place.call(this, c); aim(this.C, performance.now()); this.ppm = 9; };
    m.walk.dress(true); m.el.classList.remove("walking"); m.moved(); go.disabled = false; go.textContent = "Walk in"; go.focus({ preventScroll: true }); requestAnimationFrame(loop);
  }, 120);
}
