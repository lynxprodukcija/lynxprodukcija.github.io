/* Galerija RADOVI: kartice stoje na drvenoj ivici bilijarskog stola.
   Kartice su običan HTML (pravi dodir i skrol telefona), a drvo, svetlo i kugle su 3D i prate skrol.
   Sadržaj se menja u js/radovi.js. */
(function (g) {
  "use strict";
  var DATA = g.LYNX_RADOVI, root = document.getElementById("s-radovi"), track = root.querySelector(".g-track"), $ = function (s) { return root.querySelector(s); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, coarse = matchMedia("(pointer:coarse)").matches;
  var N = DATA.segmenti.length, cards = [], W = 1, H = 1, step = 1, max = 0, lefts = [], cw = 300;
  var active = -1, on = false, slide = 0, three = null, dirty = true;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function outExpo(k) { return k >= 1 ? 1 : 1 - Math.pow(2, -10 * k); }
  var PLAY = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="rgba(8,5,3,.42)" stroke="currentColor" stroke-width="1.6"/><path d="M19.5 15.8v16.4L33 24z" fill="currentColor"/></svg>';

  /* ---------- kartice ---------- */
  DATA.segmenti.forEach(function (s, i) {
    var w = s.radovi && s.radovi[0], li = el("li", "g-item"), b = el("button", "g-card"), im = el("img");
    b.type = "button"; im.alt = ""; im.decoding = "async"; im.loading = i < 3 ? "eager" : "lazy"; im.draggable = false; im.src = (w && w.slika) || s.slika; b.append(im);
    b.append(el("i", "g-shade"));
    if (w) { if (w.odnos === "9:16") b.classList.add("tall"); var p = el("span", "g-play"); p.innerHTML = PLAY; b.append(p); }
    var t = el("span", "g-text"), h = el("strong", "", s.naslov), r = el("span", "g-row"); r.append(el("span", "g-sub", s.podnaslov || (w && s.radovi.length < 2 ? w.naslov : "")), el("span", "g-time", w ? (s.radovi.length > 1 ? s.radovi.length + (s.radovi.every(function (q) { return q.video; }) ? " videa" : " radova") : w.trajanje || "") : "Uskoro")); t.append(h, r); b.append(t, el("i", "g-glow"));
    b.setAttribute("aria-label", s.naslov + (s.podnaslov ? ", " + s.podnaslov : "") + (w ? ", pusti" : ", uskoro"));
    li.append(b); track.append(li); cards.push({ li: li, b: b, a: -1, seg: s, work: w });
    b.addEventListener("click", function () { if (moved) return; if (i !== active) go(i); else if (w) view.open(s, 0, b); });
    b.addEventListener("focus", function () { if (b.matches(":focus-visible")) go(i); });
  });

  /* ---------- raspored ---------- */
  function layout() {
    W = root.clientWidth; H = root.clientHeight; if (!W || !H) return;
    var room = track.clientHeight - 16, tall = W < H;
    cw = tall ? Math.round(Math.min(W * 0.78, 460)) : 0; var ch = tall ? Math.min(room, cw * 1.28) : Math.min(room, H * 0.47, W * 0.25 / 1.2);
    if (!tall) cw = Math.round(ch * 1.26);
    root.style.setProperty("--cw", cw + "px"); root.style.setProperty("--ch", Math.round(ch) + "px");
    root.style.setProperty("--pad", Math.round(tall ? (W - cw) / 2 : Math.max(32, W * 0.06)) + "px");
    var keep = Math.max(0, active); max = track.scrollWidth - track.clientWidth; step = max / (N - 1);
    lefts = cards.map(function (c) { return c.li.offsetLeft; });
    if (on && !drag) { anim = null; track.scrollLeft = keep * step; }
    if (three) three.layout(); dirty = true;
  }

  /* ---------- kretanje ---------- */
  var anim = null, drag = null, moved = false, idle = 0, lastPos = 0, dir = 0;
  function go(i) {
    i = clamp(i, 0, N - 1); var to = i * step;
    if (calm) { track.scrollLeft = to; return; }
    if (coarse) { track.scrollTo({ left: to, behavior: "smooth" }); return; }
    anim = { to: to, v: anim ? anim.v : 0, x: track.scrollLeft };
  }
  function settle(v) { var p = (track.scrollLeft + (v || 0) * 0.22) / step, r = Math.round(p); if (!v && dir && Math.abs(p - r) > 0.12) r = dir > 0 ? Math.ceil(p) : Math.floor(p); go(r); }
  track.addEventListener("wheel", function (e) {
    if (e.ctrlKey) return; e.preventDefault();
    var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (e.deltaMode === 1) d *= 32; else if (e.deltaMode === 2) d *= W;
    var x = anim ? anim.to : track.scrollLeft; anim = { to: clamp(x + d, 0, max), v: anim ? anim.v : 0, x: track.scrollLeft, free: true }; dir = Math.sign(d); idle = 0;
  }, { passive: false });
  track.addEventListener("pointerdown", function (e) { moved = false; if (e.pointerType === "touch") { anim = null; return; } if (e.button) return; drag = { x: e.clientX, s: track.scrollLeft, id: e.pointerId, v: 0, px: e.clientX, t: performance.now() }; anim = null; });
  addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return; var dx = e.clientX - drag.x; if (Math.abs(dx) > 5) { moved = true; root.classList.add("drag"); }
    if (moved) { track.scrollLeft = drag.s - dx; var n = performance.now(), dt = Math.max(8, n - drag.t) / 1000; drag.v = drag.v * 0.6 + (drag.px - e.clientX) / dt * 0.4; drag.px = e.clientX; drag.t = n; }
  });
  function drop() { if (!drag) return; var v = performance.now() - drag.t < 90 ? clamp(drag.v, -4200, 4200) : 0; drag = null; root.classList.remove("drag"); if (moved) { settle(v); if (anim) anim.v = v; setTimeout(function () { moved = false; }, 0); } }
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  $(".g-prev").addEventListener("click", function () { go(active - 1); }); $(".g-next").addEventListener("click", function () { go(active + 1); });
  addEventListener("keydown", function (e) {
    if (!on || view.isOpen || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault(); go((anim ? Math.round(anim.to / step) : active) + (e.key === "ArrowRight" ? 1 : -1));   // desno: sledeća kartica desno
  });

  /* ---------- ulazak i izlazak ---------- */
  var phase = "off", tw = null;
  function setPhase(p) { phase = p; root.dataset.phase = p; }
  function enter() {
    on = true; root.scrollTop = 0; layout(); track.scrollLeft = 0; anim = null; lastPos = 0; active = -1;
    setPhase("main"); slide = calm ? 0 : W * 0.5; tw = calm ? null : { t: 0, from: slide };
    dirty = true; if (three) three.reset(); else loop();
  }
  function leave() { on = false; view.close(true); stopClip(); setPhase("off"); }

  /* ---------- kratak isečak na aktivnoj kartici ---------- */
  var clip = null, rest = 0;
  function stopClip() { if (clip) { clip.pause(); clip.removeAttribute("src"); clip.load(); clip.remove(); clip = null; } }
  function playClip(c) {
    if (calm || !c.work || !c.work.isecak || (navigator.connection && navigator.connection.saveData)) return;
    var v = el("video", "g-clip"); v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("muted", ""); v.setAttribute("aria-hidden", "true"); v.tabIndex = -1; v.src = c.work.isecak;
    v.addEventListener("playing", function () { v.classList.add("in"); }); c.b.insertBefore(v, c.b.children[1]); clip = v; var p = v.play(); if (p) p.catch(function () {});
  }

  function frame(dt) {
    if (!on) return; view.tick(dt);
    if (tw) { tw.t += dt; slide = tw.from * (1 - outExpo(tw.t / 1.1)); if (tw.t >= 1.1) { slide = 0; tw = null; } dirty = true; }
    if (anim) {                                        // kritično prigušena opruga: ubrza, uspori, bez odskoka
      var w = anim.free ? 11 : 7.5, c0 = anim.x - anim.to, q = (anim.v + w * c0) * dt, f = Math.exp(-w * dt); anim.v = (anim.v - w * q) * f; anim.x = anim.to + (c0 + q) * f; track.scrollLeft = anim.x;
      if (anim.free) { idle += dt; if (idle > 0.16) { anim.free = false; var p = anim.to / step, r = Math.round(p); if (Math.abs(p - r) > 0.12) r = dir > 0 ? Math.ceil(p) : Math.floor(p); anim.to = clamp(r, 0, N - 1) * step; } }
      else if (Math.abs(anim.x - anim.to) < 0.25 && Math.abs(anim.v) < 4) { track.scrollLeft = anim.to; anim = null; }
    }
    var pos = anim ? anim.x : track.scrollLeft, v = (pos - lastPos) / dt; if (Math.abs(pos - lastPos) > 0.02) { dirty = true; rest = 0; } else rest += dt; lastPos = pos;
    if (track.style.transform !== "translate3d(" + slide.toFixed(1) + "px,0,0)") track.style.transform = "translate3d(" + slide.toFixed(1) + "px,0,0)";
    var at = step > 0 ? pos / step : 0, n = clamp(Math.round(at), 0, N - 1), depth = W < H ? 7 : 3.5;
    cards.forEach(function (c, i) {
      var a = Math.round(Math.max(0, 1 - Math.abs(i - at)) * 500) / 500, t = clamp(i - at, -1, 1), k = a + "|" + t.toFixed(3); if (c.k === k) return; c.k = k;
      var s = a * a * (3 - 2 * a); c.b.style.setProperty("--a", s.toFixed(3)); c.b.style.transform = "perspective(1100px) rotateY(" + (-t * depth).toFixed(2) + "deg) scale(" + (0.935 + 0.065 * s).toFixed(4) + ")";
    });
    if (n !== active) { active = n; stopClip(); cards.forEach(function (c, i) { if (i === n) c.b.setAttribute("aria-current", "true"); else c.b.removeAttribute("aria-current"); }); $(".g-prev").disabled = n === 0; $(".g-next").disabled = n === N - 1; $(".g-count").textContent = (n + 1) + " / " + N; }
    root.style.setProperty("--p", clamp(at / (N - 1), 0, 1).toFixed(4));
    if (!clip && phase === "main" && !tw && rest > 0.6 && rest < 5 && !view.isOpen && cards[active].work) { playClip(cards[active]); if (!clip) rest = 9; }
    if (!coarse || drag) { /* miš i tastatura imaju svoju oprugu */ } else if (!anim) { /* telefon: scroll-snap */ }
    if (three) three.draw(dt, pos, v);
  }
  function loop() { var last = performance.now(); (function f(n) { if (!on) return; requestAnimationFrame(f); frame(clamp((n - last) / 1000, 0.001, 0.05)); last = n; })(last); }

  /* ---------- pregled videa: jedan u centru, manji levo i desno ----------
     Postoji samo jedan <video>; on prati karticu u centru, a sa strane su slike. Zato se učitava samo ono što se gleda.
     Niz ide u krug: "to" i "pos" rastu bez granice, a kratka lista se ponavlja u karticama da se kraj nikad ne vidi. */
  var view = (function () {
    function ico(d, w) { return '<svg viewBox="0 0 24 24" width="' + (w || 24) + '" height="' + (w || 24) + '" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>"; }
    var box = el("div", "v"), api = { isOpen: false }, seg, from, items = [], count = 0, idx = 0, reach = 1, pos = 0, vel = 0, to = 0, hold = null, dims = { w: [], h: 1 }, shown = -1, seeking = false, muted = false;
    box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
    box.innerHTML = '<div class="v-bg"></div><div class="v-stage"><video class="v-video" playsinline loop preload="auto"></video><i class="v-big">' + PLAY + '</i><p class="v-err" hidden>Video trenutno ne može da se učita.</p></div>' +
      '<div class="v-bar"><input class="v-seek" type="range" min="0" max="1000" value="0" aria-label="Mesto u videu"><button class="v-p" aria-label="Prethodni video">' + ico('<path d="M15 5l-7 7 7 7"/>') + '</button><div class="v-t"><strong></strong><span aria-live="polite"></span></div>' +
      '<button class="v-play" aria-label="Pauziraj">' + ico('<path class="a" d="M8 5v14M16 5v14"/><path class="b" d="M8 5l11 7-11 7z" fill="currentColor"/>') + '</button><button class="v-snd" aria-label="Isključi zvuk">' + ico('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path class="a" d="M15.5 9a4.2 4.2 0 010 6M18 6.5a8 8 0 010 11"/><path class="b" d="M16 9.5l5 5M21 9.5l-5 5"/>') + '</button><button class="v-full" aria-label="Ceo ekran">' + ico('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>') + '</button><button class="v-n" aria-label="Sledeći video">' + ico('<path d="M9 5l7 7-7 7"/>') + '</button></div>' +
      '<button class="v-x" aria-label="Zatvori video">' + ico('<path d="M5 5l14 14M19 5L5 19"/>', 22) + "</button>";
    document.body.append(box);
    function q(c) { return box.querySelector(c); }
    var st = q(".v-stage"), vid = q(".v-video"), big = q(".v-big"), err = q(".v-err"), seek = q(".v-seek"), bPlay = q(".v-play"), bSnd = q(".v-snd"), bFull = q(".v-full");
    vid.setAttribute("webkit-playsinline", "");

    /* veličine: centralni video uzima najviše prostora, ali sa strane uvek viri sledeći */
    function measure() {
      var w = st.clientWidth, h = st.clientHeight, many = count > 1; if (!w || !h) return; dims.hs = []; dims.w = [];
      items.forEach(function (o) { var max = many ? w * (w < h ? (o.k > 1 ? 0.86 : 0.7) : 0.6) : w - 24, hh = Math.min(h, max / o.k), ww = hh * o.k; dims.w.push(ww); dims.hs.push(hh); o.e.style.width = ww + "px"; o.e.style.height = hh + "px"; });
      place();
    }
    function mod(a, n) { return (a % n + n) % n; }
    function off(i) { var m = items.length; return m < 2 ? i - pos : mod(i - pos + m / 2, m) - m / 2; }      // najkraći put do centra, u krug
    function spot(i) {                                  // mesto kartice u odnosu na centar
      var d = off(i), a = Math.abs(d), n = mod(i - Math.sign(d), items.length), side = 0.76, gap = clamp(st.clientWidth * 0.03, 10, 34), near = dims.w[n] / 2 + dims.w[i] * side / 2 + gap, far = dims.w[i] * side + gap, x = a <= 1 ? near * a : near + far * (a - 1), k = Math.min(1, a);
      return { x: Math.sign(d) * x, s: 1 - (1 - side) * k, k: k, a: a, r: Math.sign(d) * -9 * k };
    }
    function css(p) { return "translate(-50%,-50%) translate3d(" + p.x.toFixed(1) + "px,0,0) perspective(1400px) rotateY(" + p.r.toFixed(2) + "deg) scale(" + p.s.toFixed(4) + ")"; }
    function place() {
      if (!dims.w.length) return;
      items.forEach(function (o, i) { var p = spot(i); o.e.style.transform = css(p); o.e.style.setProperty("--k", p.k.toFixed(3)); o.e.style.zIndex = 20 - Math.round(p.a * 2); var see = clamp((reach + 0.8 - p.a) / 0.7, 0, 1); o.e.style.opacity = see.toFixed(3); o.e.style.visibility = see ? "" : "hidden"; });
      if (shown >= 0) { var c = spot(shown); vid.style.width = dims.w[shown] + "px"; vid.style.height = dims.hs[shown] + "px"; vid.style.transform = css(c); vid.style.setProperty("--k", c.k.toFixed(3)); vid.style.zIndex = 21 - Math.round(c.a * 2); }
    }
    function unload() { vid.pause(); vid.removeAttribute("src"); vid.load(); vid.classList.remove("in"); shown = -1; }
    function ui() {
      var w = seg.radovi[idx], n = count, v = !!w.video && !w.link; box.setAttribute("aria-label", w.naslov); q(".v-t strong").textContent = w.naslov; q(".v-t span").textContent = seg.naslov + (n > 1 ? ", " + (idx + 1) + " / " + n : seg.podnaslov ? ", " + seg.podnaslov : "");
      q(".v-p").hidden = q(".v-n").hidden = n < 2; bPlay.hidden = seek.hidden = !v; bSnd.hidden = !v || w.zvuk === false; bFull.hidden = !v || !(vid.requestFullscreen || vid.webkitEnterFullscreen);
      items.forEach(function (o, i) { if (i === mod(to, items.length)) o.e.setAttribute("aria-current", "true"); else o.e.removeAttribute("aria-current"); });
    }
    function state() { var p = vid.paused; bPlay.classList.toggle("off", p); bPlay.setAttribute("aria-label", p ? "Pusti" : "Pauziraj"); bSnd.classList.toggle("off", vid.muted); bSnd.setAttribute("aria-label", vid.muted ? "Uključi zvuk" : "Isključi zvuk"); big.classList.toggle("in", shown >= 0 && p && !vid.seeking && vid.readyState > 1); }
    function play() {
      vid.muted = muted; var p = vid.play(), src = vid.src;
      if (p) p.catch(function (e) { if (!e || e.name !== "NotAllowedError" || vid.src !== src) return; vid.muted = true; var r = vid.play(); if (r) r.catch(state); });   // pregledač ne da zvuk: kreni bez njega
    }
    function load() {                                   // mora odmah u dodiru, da bi telefon dozvolio zvuk
      var w = seg.radovi[idx]; err.hidden = true; big.classList.remove("in"); seek.value = 0; seek.style.setProperty("--v", "0%"); if (!w.video || w.link) { unload(); return; }
      vid.classList.remove("in"); shown = mod(to, items.length); vid.src = w.video; play(); place();
    }
    function show(i, quick) {
      if (count < 2) i = 0; var same = i === to; to = i; if (quick || calm) { pos = i; vel = 0; } if (!same || quick) { idx = mod(i, count); ui(); load(); } place();
    }
    vid.addEventListener("playing", function () { vid.classList.add("in"); state(); }); ["play", "pause", "volumechange", "seeked"].forEach(function (n) { vid.addEventListener(n, state); });
    vid.addEventListener("error", function () { if (shown >= 0 && vid.getAttribute("src")) { err.hidden = false; vid.classList.remove("in"); } });
    vid.addEventListener("timeupdate", function () { if (!seeking && vid.duration) { var k = vid.currentTime / vid.duration; seek.value = k * 1000; seek.style.setProperty("--v", (k * 100).toFixed(2) + "%"); } });
    seek.addEventListener("input", function () { seeking = true; seek.style.setProperty("--v", seek.value / 10 + "%"); if (vid.duration) vid.currentTime = seek.value / 1000 * vid.duration; }); seek.addEventListener("change", function () { seeking = false; });
    function toggle() { if (shown < 0) return; if (vid.paused) play(); else vid.pause(); }

    /* prevlačenje prstom ili mišem */
    st.addEventListener("pointerdown", function (e) { if (e.button) return; hold = { x: e.clientX, y: e.clientY, id: e.pointerId, p: pos, v: 0, px: e.clientX, t: performance.now(), go: false }; st.setPointerCapture(e.pointerId); });
    st.addEventListener("pointermove", function (e) {
      if (!hold || e.pointerId !== hold.id) return; var dx = e.clientX - hold.x; if (!hold.go && Math.abs(dx) > 7) hold.go = true; if (!hold.go || count < 2) return;
      var u = dims.w[mod(to, items.length)] * 0.9, p = hold.p - dx / u, n = performance.now(), dt = Math.max(8, n - hold.t) / 1000; hold.v = hold.v * 0.6 + (hold.px - e.clientX) / u / dt * 0.4; hold.px = e.clientX; hold.t = n;
      pos = p; place();
    });
    function drop(e) {
      if (!hold || e.pointerId !== hold.id) return; var h = hold; hold = null;
      if (h.go) { if (count < 2) return; var v = performance.now() - h.t < 90 ? h.v : 0; vel = clamp(v, -8, 8); show(clamp(Math.round(pos + v * 0.16), to - 1, to + 1)); return; }
      if (e.type !== "pointerup") return; var hit = null, b = reach + 0.6; items.forEach(function (o, i) { var c = o.e.getBoundingClientRect(), o1 = off(i), d = Math.abs(o1); if (e.clientX >= c.left && e.clientX <= c.right && e.clientY >= c.top && e.clientY <= c.bottom && d < b) { b = d; hit = Math.round(pos + o1); } });
      if (hit === null) api.close(); else if (hit !== to) show(hit); else if (seg.radovi[idx].link) window.open(seg.radovi[idx].link, "_blank", "noopener"); else toggle();
    }
    st.addEventListener("pointerup", drop); st.addEventListener("pointercancel", drop);
    var wheelT = 0; box.addEventListener("wheel", function (e) { e.preventDefault(); var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY, n = performance.now(); if (Math.abs(d) < 12 || n - wheelT < 420) return; wheelT = n; show(to + Math.sign(d)); }, { passive: false });

    api.tick = function (dt) {
      if (!api.isOpen || hold && hold.go || pos === to && !vel) return;
      var w = 9, c = pos - to, u = (vel + w * c) * dt, f = Math.exp(-w * dt); vel = (vel - w * u) * f; pos = to + (c + u) * f; if (Math.abs(pos - to) < 0.0006 && Math.abs(vel) < 0.01) { pos = to; vel = 0; } place();
    };
    api.open = function (s, i, card) {
      seg = s; from = card; stopClip(); items.forEach(function (o) { o.e.remove(); });
      count = s.radovi.length; reach = clamp(Math.floor((count - 1) / 2), 1, 2); var list = s.radovi; while (count > 1 && list.length < 7) list = list.concat(s.radovi);
      items = list.map(function (w) { var r = (w.odnos || "16:9").split(":"), e = el("div", "v-item"); if (w.slika) { var im = el("img"); im.src = w.slika; im.alt = ""; im.draggable = false; e.append(im); } if (w.link) e.append(el("span", "v-open", "Otvori")); e.append(el("i", "v-dim")); st.insertBefore(e, st.firstChild); return { e: e, k: r[0] / r[1] }; });
      dims.w = []; shown = -1; box.hidden = false; api.isOpen = true; idx = pos = to = i; vel = 0; measure(); show(i, true); void box.offsetWidth; box.classList.add("in"); q(".v-x").focus({ preventScroll: true });
      if (!calm && st.animate) { var a = card.getBoundingClientRect(), b = items[i].e.getBoundingClientRect(); st.animate([{ transform: "translate(" + (a.left + a.width / 2 - b.left - b.width / 2) + "px," + (a.top + a.height / 2 - b.top - b.height / 2) + "px) scale(" + Math.min(a.width / b.width, a.height / b.height) + ")", opacity: 0.3 }, { transform: "none", opacity: 1 }], { duration: 480, easing: "cubic-bezier(.2,.8,.2,1)" }); }
    };
    api.close = function (now) { if (!api.isOpen) return; api.isOpen = false; hold = null; unload(); box.classList.remove("in"); rest = 0; if (from && !now) from.focus({ preventScroll: true }); setTimeout(function () { if (!api.isOpen) { box.hidden = true; items.forEach(function (o) { o.e.remove(); }); items = []; } }, now ? 0 : 300); };
    box.addEventListener("click", function (e) {
      if (e.target.closest(".v-p")) show(to - 1); else if (e.target.closest(".v-n")) show(to + 1); else if (e.target.closest(".v-x,.v-bg")) api.close(); else if (e.target.closest(".v-play")) toggle();
      else if (e.target.closest(".v-snd")) { muted = !vid.muted; vid.muted = muted; } else if (e.target.closest(".v-full")) { if (vid.requestFullscreen) vid.requestFullscreen().catch(function () {}); else vid.webkitEnterFullscreen(); }
    });
    addEventListener("keydown", function (e) {
      if (!api.isOpen) return;
      if (e.key === "Escape") { if (document.fullscreenElement) return; e.stopImmediatePropagation(); api.close(); }
      else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && e.target !== seek) { e.preventDefault(); show(to + (e.key === "ArrowRight" ? 1 : -1)); }      // desno: video desno
      else if (e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); toggle(); }
      else if (e.key === "Tab") { var f = [].slice.call(box.querySelectorAll("button:not([hidden]):not(:disabled),input:not([hidden])")), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    }, true);
    new ResizeObserver(function () { if (api.isOpen) measure(); }).observe(st);
    return api;
  })();

  /* ---------- 3D: drvo, svetlo, kugle ---------- */
  function attach(stage) {
    var T = g.THREE, K = stage.kit, scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 60), S = 100; scene.background = K.col("#060403");
    var wood = K.woodTex(), PER = 3.4;
    function bar(h, d, r) {                             // greda sa zaobljenim ivicama; front je na z=0, gornja ivica na y=0
      var s = new T.Shape(); s.moveTo(-d + r, -h); s.lineTo(-r, -h); s.absarc(-r, -h + r, r, -Math.PI / 2, 0); s.lineTo(0, -r); s.absarc(-r, -r, r, 0, Math.PI / 2); s.lineTo(-d + r, 0); s.absarc(-d + r, -r, r, Math.PI / 2, Math.PI); s.lineTo(-d, -h + r); s.absarc(-d + r, -h + r, r, Math.PI, Math.PI * 1.5);
      var e = new T.ExtrudeGeometry(s, { depth: 44, bevelEnabled: false, curveSegments: 6 }); e.translate(0, 0, -22); e.rotateY(-Math.PI / 2);
      var p = e.attributes.position, u = e.attributes.uv; for (var i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / PER, (p.getY(i) - p.getZ(i)) * 0.95 + 0.13); return e;
    }
    var mat = new T.MeshStandardMaterial({ map: wood, color: K.col("#d9a06f"), roughness: 0.46, envMap: K.env, envMapIntensity: 0.02 }), matLow = mat.clone(); matLow.color = K.col("#8a5c3c");
    var main, lip, top, sights, back, balls = [], shades = [], R = 0.27, yMain = 0, seat = 0, frontZ = 0.42;
    back = new T.Mesh(new T.PlaneGeometry(44, 24), new T.MeshStandardMaterial({ map: wood.clone(), color: K.col("#1f120a"), roughness: 0.7, envMap: K.env, envMapIntensity: 0.05 })); back.material.map.needsUpdate = true; back.material.map.repeat.set(9, 5); back.position.z = -1.5; scene.add(back);
    scene.add(new T.HemisphereLight(K.col("#ffd9b0"), K.col("#1a0d06"), 0.1));
    var key = new T.SpotLight(K.col("#ffc182"), 1.7, 0, 0.75, 1, 1); scene.add(key, key.target);
    var low = new T.PointLight(K.col("#ff9a45"), 0.8, 9, 1.6), high = new T.PointLight(K.col("#ffb878"), 1.5, 8, 1.7), gold = new T.PointLight(K.col("#ffb63f"), 0, 4.2, 1.7), gold2 = new T.PointLight(K.col("#ffb63f"), 0, 5, 1.8); scene.add(low, high, gold, gold2);
    var U = { uB: { value: [new T.Vector4(), new T.Vector4()] }, uG: { value: new T.Vector3() } };
    [[1, "#f2b10c", false], [12, "#4b2480", true]].forEach(function (d, i) {
      var m = new T.MeshStandardMaterial({ map: K.ballTex(d[1], String(d[0]), d[2]), roughness: 0.3 });
      m.customProgramCacheKey = function () { return "kugla-galerija"; };
      m.onBeforeCompile = function (s) {
        s.uniforms.uB = U.uB; s.uniforms.uG = U.uG; s.uniforms.uSelf = { value: i };
        s.vertexShader = "varying vec3 vWP; varying vec3 vWN;\n" + s.vertexShader.replace("#include <fog_vertex>", "#include <fog_vertex>\n vWP=(modelMatrix*vec4(transformed,1.)).xyz; vWN=normalize(mat3(modelMatrix)*objectNormal);");
        s.fragmentShader = "varying vec3 vWP; varying vec3 vWN; uniform vec4 uB[2]; uniform vec3 uG; uniform int uSelf;\n" + s.fragmentShader.replace("#include <tonemapping_fragment>", [
          "vec3 N=normalize(vWN),V=normalize(cameraPosition-vWP),R=reflect(-V,N); vec4 me=uSelf==0?uB[0]:uB[1],ot=uSelf==0?uB[1]:uB[0];",
          "vec3 L1=normalize(vec3(-.42,.78,.46)),L2=normalize(vec3(.30,.86,.40)); float s1=smoothstep(.955,.975,dot(R,L1)),s2=smoothstep(.972,.985,dot(R,L2));",
          "vec3 rc=mix(vec3(.10,.045,.018),vec3(.012,.009,.008),smoothstep(-.35,.25,R.y))+vec3(1.,.80,.54)*(8.*s1+5.*s2)+vec3(1.,.66,.2)*pow(max(dot(R,normalize(uG-vWP)),0.),14.)*1.3;",
          "vec3 o=vWP-ot.xyz; float b=dot(o,R),h=b*b-dot(o,o)+ot.w*ot.w; if(h>0.&&-b-sqrt(h)>0.) rc=(uSelf==0?vec3(.10,.03,.22):vec3(.75,.42,.03))*.45;",
          "float fr=.05+.95*pow(1.-max(dot(N,V),0.),5.),low=.5-.5*N.y,ao=mix(1.,.2,smoothstep(.45,1.,low));",
          "gl_FragColor.rgb*=ao; gl_FragColor.rgb+=diffuseColor.rgb*(vec3(.30,.27,.22)*max(dot(N,V),0.)*ao+vec3(.22,.09,.03)*low*ao); gl_FragColor.rgb+=rc*fr;"].join("\n") + "\n#include <tonemapping_fragment>");
      };
      var b = new T.Mesh(new T.SphereGeometry(1, 56, 36), m); scene.add(b); balls.push({ m: b, off: 0, v: 0, ang: i ? 0.35 : -0.3, lag: i ? 0.075 : 0.05 });
      var sh = [0, 1].map(function () { var q = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: K.glowTex([[0, "rgba(0,0,0,.9)"], [0.45, "rgba(0,0,0,.55)"], [1, "rgba(0,0,0,0)"]]), transparent: true, depthWrite: false })); scene.add(q); return q; }); sh[0].rotation.x = -Math.PI / 2; shades.push(sh);
    });
    function px(x, y) { return { x: (x - W / 2) / S, y: (H / 2 - y) / S }; }
    three = {
      layout: function () {
        cam.aspect = W / H; cam.position.set(0, 0, H / 2 / S / Math.tan(15 * Math.PI / 180)); cam.updateProjectionMatrix();
        var o = root.getBoundingClientRect(), f = $(".g-floor").getBoundingClientRect(), t = $(".g-rail").getBoundingClientRect(), tall = W < H;
        R = Math.min(f.height * 0.36, tall ? 30 : 38) / S; yMain = px(0, f.top - o.top).y; seat = yMain - 2 * R - 0.05;
        [main, lip, top, sights].forEach(function (m) { if (m) { scene.remove(m); m.geometry.dispose(); } });
        main = new T.Mesh(bar(2 * R + 0.12, 1.2, 0.045), mat); main.position.set(0, yMain, frontZ); lip = new T.Mesh(bar(0.13, 2 * R + 0.6, 0.05), matLow); lip.position.set(0, seat, frontZ + 2 * R + 0.16);
        top = new T.Mesh(bar(Math.max(0.16, t.height / S), 0.9, 0.045), mat); top.position.set(0, px(0, t.top - o.top).y, 0.3); scene.add(main, lip, top);
        var dg = new T.CircleGeometry(0.05, 4), n = 40; sights = new T.InstancedMesh(dg, new T.MeshStandardMaterial({ color: K.col("#e9dcc0"), roughness: 0.25, envMap: K.env, envMapIntensity: 0.6 }), n); var m4 = new T.Matrix4(); for (var i = 0; i < n; i++) { m4.makeTranslation((i - n / 2) * 1.7, 0, 0); sights.setMatrixAt(i, m4); } sights.frustumCulled = false; sights.position.set(0, yMain - R - 0.02, frontZ + 0.004); scene.add(sights);
        var hw = W / 2 / S; key.position.set(-hw * 0.4, H / S * 0.42, 6.5); key.target.position.set(hw * 0.1, yMain * 0.65, 0); key.target.updateMatrixWorld(); key.angle = Math.min(1.2, Math.atan((hw + 1.4) / 6)); low.position.set(hw * 0.7, yMain + 0.8, 2.2); high.position.set(-hw * 0.25, top.position.y - 0.25, 1.5); dirty = true;
      },
      reset: function () { balls.forEach(function (b, i) { b.off = -W / S * 1.1 - i * 0.4; b.v = 0; b.x = null; b.ang = (i ? 0.32 : -0.28) - b.off / R; }); this.w = null; },
      draw: function (dt, pos, vel) {
        var world = (pos - slide) / S, dw = this.w == null ? 0 : world - this.w; this.w = world; if (Math.abs(dw) > 6) dw = 0;
        var tall = W < H, hw = W / 2 / S, moving = false, xs = [], r = R, z = frontZ + R + 0.03;
        var y = seat + R;
        balls.forEach(function (b, i) {
          var k = 5.2 - i * 0.9, aim = clamp(-vel / S * b.lag, -0.5, 0.5), a = k * k * (aim - b.off) - 2 * k * b.v; b.v += a * dt; b.off += b.v * dt; if (Math.abs(b.v) > 0.004 || Math.abs(aim - b.off) > 0.004) moving = true;
          xs[i] = hw * (tall ? 0.28 : 0.46) + i * (tall ? 2.7 : 3.2) * R;
        });
        var x0 = xs[0] + balls[0].off, x1 = xs[1] + balls[1].off, gap = 2 * r + 0.004; if (x1 - x0 < gap) { var fix = gap - (x1 - x0); balls[0].off -= fix / 2; balls[1].off += fix / 2; }
        balls.forEach(function (b, i) {
          var x = xs[i] + b.off; b.ang -= (dw + (b.x == null ? 0 : x - b.x)) / r; b.x = x;            // kotrljanje: put kroz poluprečnik
          b.m.scale.setScalar(r); b.m.position.set(x, y, z); b.m.rotation.set(-0.12, i ? -0.2 : 0.16, 0, "XYZ"); b.m.rotateZ(b.ang); U.uB.value[i].set(x, y, z, r);
          shades[i][0].position.set(x + r * 0.12, y - r + 0.006, z); shades[i][0].scale.set(r * 2.5, r * 2.1, 1); shades[i][1].position.set(x + r * 0.25, y - r * 0.12, frontZ + 0.008); shades[i][1].scale.set(r * 2.7, r * 2.7, 1);
        });
        if (!dirty && !moving) return; dirty = false;
        wood.offset.x = world / PER; back.material.map.offset.x = world / PER * 0.6; sights.position.x = -(((world % 1.7) + 1.7) % 1.7);
        var i0 = clamp(pos / (step || 1), 0, N - 1), a = Math.floor(i0), c = lefts[a] + ((lefts[Math.min(N - 1, a + 1)] || 0) - lefts[a]) * (i0 - a) + cw / 2 - pos + slide, gx = (c - W / 2) / S;
        gold.position.set(gx, yMain + 0.55, 0.95); gold.intensity = 2.3; gold2.position.set(gx, yMain + 2.2, -0.75); gold2.intensity = 0.4; U.uG.value.set(gx, yMain + 1.2, 0.4);
        stage.renderer.render(scene, cam);
      }
    };
    layout();
  }

  document.addEventListener("lynx:enter", function (e) { if (e.detail.id === "radovi") enter(); });
  document.addEventListener("lynx:leave", function (e) { if (e.detail.id === "radovi") leave(); });
  new ResizeObserver(function () { if (on) layout(); }).observe(root);
  g.LynxGallery = { attach: attach, frame: frame, redraw: function () { dirty = true; }, get active() { return on && !!three; } };
})(window);
