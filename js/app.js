/* Tok sajta: početak -> udarac -> meni sa tri kugle -> udarac -> sekcija -> nazad na sto.
   Sadržaj sekcija je običan HTML u index.html (#s-radovi, #s-usluge, #s-kontakt).
   Za kod koji treba da se pokrene po ulasku ili izlasku:
     document.addEventListener("lynx:enter", e => e.detail.id)   i   "lynx:leave"            */
(function () {
  "use strict";
  var P = window.LynxPhysics, C = window.LYNX_TABLE, S = C.sections, T = window.THREE;
  var $ = function (s) { return document.querySelector(s); }, body = document.body;
  var veil = $("#veil"), white = $("#white"), btn = {}, byId = {};
  S.forEach(function (s) { byId[s.id] = s; btn[s.id] = $('[data-go="' + s.id + '"]'); });
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var state = "loading", current = null, broken = false, run = 0;
  function setState(s) { state = s; body.dataset.state = s; }
  function hashId() { var h = location.hash.slice(1); return byId[h] ? h : null; }
  function emit(n, id) { document.dispatchEvent(new CustomEvent("lynx:" + n, { detail: { id: id } })); }

  /* ================= stranice (rade i bez 3D-a) ================= */
  function showPage(id) {
    var p = $("#s-" + id); p.hidden = false; p.scrollTop = 0; void p.offsetWidth; p.classList.add("in");
    $("#others").innerHTML = S.filter(function (s) { return s.id !== id; }).map(function (s) { return '<button data-jump="' + s.id + '" aria-label="' + s.label + '"><i style="--c:' + s.color + '">' + s.number + "</i><span>" + s.label + "</span></button>"; }).join("");
    $("#h-" + id).focus({ preventScroll: true });
    if (hashId() !== id) location.hash = id;
    emit("enter", id);
  }
  function hidePage() { if (!current) return; var p = $("#s-" + current); p.classList.remove("in"); p.hidden = true; emit("leave", current); }

  /* ================= bez WebGL-a ================= */
  var stage;
  try { if (!T) throw 0; stage = window.LynxScene.create($("#gl")); }
  catch (e) {
    if (window.console) console.warn("3D nije dostupan", e);
    body.classList.add("nogl"); veil.classList.add("off");
    S.forEach(function (s) { btn[s.id].hidden = false; });
    var plain = function () { var id = hashId(); hidePage(); current = id; setState(id ? "section" : "menu"); if (id) showPage(id); };
    document.addEventListener("click", function (ev) { var b = ev.target.closest("[data-go],[data-jump],#back"); if (b) location.hash = b.dataset.go || b.dataset.jump || "sto"; });
    addEventListener("hashchange", plain); plain(); return;
  }

  /* ================= vreme ================= */
  var jobs = [], slow = 1;
  function job(dur, fn) { var r = run; return new Promise(function (ok) { jobs.push({ t: 0, dur: dur, fn: fn, ok: ok, run: r }); }); }   // prekinut posao se nikad ne nastavi
  function wait(s) { return job(s); }
  function tween(s, fn, ease) { return job(s, function (k) { fn((ease || inOut)(k)); }); }
  function until(cond, max) { var r = run; return new Promise(function (ok) { jobs.push({ t: 0, dur: max, cond: cond, ok: ok, run: r }); }); }
  function inOut(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2; }
  function out(k) { return 1 - (1 - k) * (1 - k); }
  function runJobs(dt) {
    var list = jobs; jobs = [];
    list.forEach(function (j) {
      if (j.run !== run) return;
      j.t += dt; var k = j.dur > 0 ? Math.min(1, j.t / j.dur) : 1;
      if (j.fn) j.fn(k);
      if (k >= 1 || (j.cond && j.cond())) j.ok(); else jobs.push(j);
    });
  }

  /* ================= kugle ================= */
  var portrait = true, lay, brk, up = new T.Vector3(0, 1, 0), q1 = new T.Quaternion(), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), m4 = new T.Matrix4();
  var W = P.makeBall("bela", 0.1), B = {}, all = [W];
  stage.addBall("bela", 0);
  W.mesh = stage.balls.bela; W.idx = 0; W.y = 0; W.show = false; W.sim = false;
  S.forEach(function (s, i) { var b = P.makeBall(s.id, 0.1); b.mesh = stage.addBall(s.id, i + 1, s.color, s.number); b.idx = i + 1; b.y = 0; b.show = false; b.sim = false; B[s.id] = b; all.push(b); });
  var phys = [];
  function put(b, p) { b.x = p.x; b.z = p.z; b.y = 0; b.vx = b.vz = b.vy = 0; b.potted = null; b.lock = null; b.show = true; }
  function at(id) { var a = lay.balls[id].at; return P.toTable(a[0], a[1], portrait); }
  function pocket(id) { return P.pocketAt(lay.balls[id].rupa, portrait); }

  /* broj okrenut ka kameri */
  function facing(el, az, lift, out) {
    v1.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); v1.y += lift; v1.normalize();
    v2.copy(up).addScaledVector(v1, -v1.y); if (v2.lengthSq() < 1e-4) v2.set(-Math.sin(az), 0, -Math.cos(az)); v2.normalize();
    v3.crossVectors(v2, v1); m4.makeBasis(v3, v2, v1); return (out || new T.Quaternion()).setFromRotationMatrix(m4);
  }
  /* kotrljanje do zadate tačke tako da broj na kraju gleda u kameru */
  function rollTo(b, from, to, dur, pop, end) {
    var dx = to.x - from.x, dz = to.z - from.z, L = Math.hypot(dx, dz), ax = new T.Vector3(dz / L, 0, -dx / L);
    b.show = true; b.potted = null; b.sim = false;
    return tween(dur, function (k) {
      b.x = from.x + dx * k; b.z = from.z + dz * k;
      b.y = pop ? -0.3 * Math.pow(Math.max(0, 1 - k * L / 0.3), 2) : 0;
      b.mesh.quaternion.setFromAxisAngle(ax, -(1 - k) * L / b.r).multiply(end);
    }, out);
  }
  function rollFree(b, dt) {
    var v = Math.hypot(b.vx, b.vz); if (!v) return;
    v1.set(b.vz / v, 0, -b.vx / v); q1.setFromAxisAngle(v1, v * dt / b.r); b.mesh.quaternion.premultiply(q1);
  }
  function sink(b, dt) {           // upadanje u rupu
    var p = b.potted; b.vy = (b.vy || 0) - 7 * dt; b.y += b.vy * dt;
    b.vx *= 1 - 3 * dt; b.vz *= 1 - 3 * dt; b.x += b.vx * dt; b.z += b.vz * dt;
    var dx = b.x - p.x, dz = b.z - p.z, d = Math.hypot(dx, dz), m = Math.max(0.02, p.r - b.r * 0.92);
    if (d > m) { b.x = p.x + dx / d * m; b.z = p.z + dz / d * m; b.vx *= 0.6; b.vz *= 0.6; }
    rollFree(b, dt); if (b.y < -0.45) b.show = false;
  }

  /* ================= štap ================= */
  var cue = { x: 0, z: 0, dx: 0, dz: -1, gap: 0.06, lift: 0, on: false };
  function placeCue() {
    var c = stage.cue, tilt = 0.075, len = stage.cueLength; c.visible = cue.on;
    var back = W.r + cue.gap, tx = cue.x - cue.dx * back, tz = cue.z - cue.dz * back, ty = W.r * 1.02 + back * tilt + cue.lift;
    c.position.set(tx, ty, tz); v1.set(tx - cue.dx, ty + tilt, tz - cue.dz); c.lookAt(v1);
    var U = stage.U; U.uCueOn.value = cue.on ? 1 : 0; U.uCueA.value.copy(c.position); U.uCueB.value.set(tx - cue.dx * len, Math.min(1.6, ty + tilt * len), tz - cue.dz * len);
  }
  function aimCue(dx, dz, dur) {
    var a = Math.atan2(cue.dz, cue.dx), d = Math.atan2(dz, dx) - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    var set = function (k) { cue.dx = Math.cos(a + d * k); cue.dz = Math.sin(a + d * k); };
    if (!dur) { set(1); return Promise.resolve(); } return tween(dur, set);
  }

  /* ================= kamera ================= */
  var KEYS = ["x", "y", "z", "d", "el", "az", "sx", "sy"], cam = {}, vel = {}, goal = {}, ease = 1, pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  var D = Math.PI / 180, size = { w: 1, h: 1 }, probe = new T.PerspectiveCamera(32, 1, 0.03, 60), poses = {};
  function view(c, o) {
    var ce = Math.cos(o.el); c.position.set(o.x + Math.sin(o.az) * ce * o.d, o.y + Math.sin(o.el) * o.d, o.z + Math.cos(o.az) * ce * o.d);
    c.lookAt(v1.set(o.x, o.y, o.z)); c.updateMatrixWorld();
  }
  /* rastojanje i pomeraj tako da sve zadate tačke stanu u okvir (px od ivica ekrana) */
  function fit(points, el, az, m) {
    var c = P.toTable(0, 0, portrait), o = { x: c.x, y: 0, z: c.z, el: el, az: az, sx: 0, sy: 0, d: 8 }, lo = 1.5, hi = 26, b;
    var bw = 2 - 2 * (m.l + m.r) / size.w, bh = 2 - 2 * (m.t + m.b) / size.h;
    points.forEach(function (p) { o.x += p.x / points.length; o.z += p.z / points.length; });
    function box() { view(probe, o); var x0 = 9, x1 = -9, y0 = 9, y1 = -9; points.forEach(function (p) { v2.set(p.x, p.y || 0, p.z).project(probe); x0 = Math.min(x0, v2.x); x1 = Math.max(x1, v2.x); y0 = Math.min(y0, v2.y); y1 = Math.max(y1, v2.y); }); return [x0, x1, y0, y1]; }
    for (var i = 0; i < 24; i++) { o.d = (lo + hi) / 2; b = box(); if (b[1] - b[0] > bw || b[3] - b[2] > bh) lo = o.d; else hi = o.d; }
    o.d = hi; b = box();
    o.sx = (m.l - m.r) / size.w - (b[0] + b[1]) / 2; o.sy = (m.b - m.t) / size.h - (b[2] + b[3]) / 2; return o;
  }
  function corners(u, v0, v1_, y) { return [[-u, v0], [u, v0], [-u, v1_], [u, v1_]].map(function (a) { var p = P.toTable(a[0], a[1], portrait); p.y = y; return p; }); }
  function buildPoses() {
    var az = portrait ? -90 * D : 0, short = size.h < 480, el = (portrait ? 70 : 56) * D;
    var ex = portrait ? [1.4, 2.4] : [2.4, 1.4];
    poses.az = az;
    poses.home = fit(corners(ex[0], -ex[1], ex[1], 0.17), el, az, portrait ? { l: 10, r: 10, t: 74, b: 34 } : { l: 30, r: 30, t: short ? 14 : 70, b: short ? 10 : 34 });
    poses.menu = portrait ? fit(corners(1.27, -1.75, 2.28, 0.17), 64 * D, az, { l: 6, r: 6, t: 76, b: 24 })
      : fit(corners(2.4, -0.95, 1.4, 0.17), 50 * D, az, { l: 30, r: 30, t: short ? 14 : 76, b: short ? 14 : 40 });
    /* krupni kadar u sekciji */
    var tn = Math.tan(probe.fov / 2 * D), px = portrait ? Math.min(size.w * 0.6, size.h * 0.32) : Math.min(size.h * 0.56, size.w * 0.34);
    poses.page = { x: 0, y: lay.r, z: 0, el: (portrait ? 13 : 11) * D, az: az + (portrait ? 0 : -8 * D), d: lay.r / (tn * px / size.h), sx: portrait ? 0 : 0.42, sy: portrait ? 0.34 : 0.04 };
  }
  function look(o, time) { KEYS.forEach(function (k) { goal[k] = o[k]; }); ease = time; }
  function cut(o) { KEYS.forEach(function (k) { cam[k] = goal[k] = o[k]; vel[k] = 0; }); }
  function mod(o, e) { return Object.assign({}, o, e); }
  function moveCam(dt) {       // kritično prigušena opruga: nema trzaja ni kad se cilj promeni u pokretu
    var w = 2 / ease, x = w * dt, f = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    KEYS.forEach(function (k) { var c = cam[k] - goal[k], t = (vel[k] + w * c) * dt; vel[k] = (vel[k] - w * t) * f; cam[k] = goal[k] + (c + t) * f; });
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3); pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
    var c = stage.camera, amt = state === "section" ? 0.05 : 0.022;
    view(c, mod(cam, { az: cam.az + pointer.x * amt, el: Math.min(1.54, cam.el + pointer.y * amt) }));
    c.updateProjectionMatrix(); c.projectionMatrix.elements[8] = -cam.sx; c.projectionMatrix.elements[9] = -cam.sy; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  }

  /* ================= svetlo ================= */
  var lit = { table: 0, room: 0 };
  function dim(table, room_, s) { var a = lit.table, b = lit.room; return tween(s, function (k) { lit.table = a + (table - a) * k; lit.room = b + (room_ - b) * k; stage.light(lit.table, lit.room); }); }

  /* ================= dugmad preko kugli ================= */
  function track(el, b) {
    if (el.hidden) return;
    v2.set(b.x, b.r + b.y, b.z); var dist = v2.distanceTo(stage.camera.position); v2.project(stage.camera);
    var r = b.r / (dist * Math.tan(stage.camera.fov / 2 * D)) * size.h / 2, s = Math.max(68, r * 2 + 26);
    if (Math.abs((el._s || 0) - s) > 0.5) { el._s = s; el.style.setProperty("--s", s.toFixed(1) + "px"); el.style.setProperty("--r", r.toFixed(1) + "px"); }
    el.style.transform = "translate3d(" + ((v2.x + 1) / 2 * size.w - s / 2).toFixed(1) + "px," + ((1 - v2.y) / 2 * size.h - s / 2).toFixed(1) + "px,0)";
  }
  function buttons(on) { S.forEach(function (s) { btn[s.id].hidden = false; btn[s.id].toggleAttribute("data-off", !on); btn[s.id].tabIndex = on ? 0 : -1; }); }
  function whiteBtn(on) { white.hidden = !on; }

  /* ================= nišan ================= */
  var hot = null;
  function shotFor(id) { var p = pocket(id), a = P.aim(W, B[id], p); a.p = p; return a; }
  function hover(id) {
    if (state !== "menu" || hot === id) return; hot = id;
    S.forEach(function (s) { btn[s.id].classList.toggle("hot", s.id === id); });
    if (!id) return;
    var a = shotFor(id), U = stage.U; U.uAimA.value.set(W.x, W.z); U.uAimB.value.set(a.gx, a.gz); U.uAimC.value.set(a.p.ax, a.p.az);
    var b = B[id]; U.uRings.value[1].set(b.x, b.z, b.r * 1.5, 0); cue.want = a;
  }

  /* ================= postavke stola ================= */
  function clean() {
    run++; slow = 1; phys = []; hot = null; cue.want = null; cue.gap = 0.06; cue.lift = 0;
    all.forEach(function (b) { b.vx = b.vz = 0; b.potted = null; b.lock = null; });
    stage.U.uAim.value = 0; stage.U.uRings.value.forEach(function (r) { r.w = 0; });
    S.forEach(function (s) { btn[s.id].classList.remove("hot"); });
  }
  function setupHome() {
    all.forEach(function (b) { b.show = false; b.r = lay.r; }); put(W, brk.from); W.mesh.quaternion.setFromEuler(new T.Euler(0.5, 0.6, 0.3));
    cue.on = true; cue.x = W.x; cue.z = W.z; cue.dx = brk.dir.x; cue.dz = brk.dir.z; buttons(false); whiteBtn(true);
  }
  function setupMenu(except) {
    all.forEach(function (b) { b.show = true; b.r = lay.r; }); put(W, brk.rest);
    S.forEach(function (s) { put(B[s.id], at(s.id)); facing(poses.menu.el, poses.az, 0.1, B[s.id].mesh.quaternion); if (s.id === except) B[s.id].show = false; });
    var a = P.toTable(portrait ? 0.24 : 1, portrait ? 1 : 0.12, portrait), l = Math.hypot(a.x, a.z);
    cue.on = true; cue.x = W.x; cue.z = W.z; cue.dx = a.x / l; cue.dz = a.z / l; cue.gap = 0.09; cue.lift = 0; whiteBtn(false); stage.U.uFill.value = 0.05;
  }
  function setupPage(id) {
    all.forEach(function (b) { b.show = false; b.r = lay.r; }); cue.on = false; put(B[id], { x: 0, z: 0 }); stage.U.uFill.value = 0.2;
    facing(poses.page.el, poses.page.az, 0.03, B[id].mesh.quaternion);
  }
  function openMenu() { setState("menu"); buttons(true); }

  /* ================= udarci ================= */
  async function strike(dx, dz, speed, special) {
    await tween(special ? 0.5 : 0.36, function (k) { cue.gap = 0.06 + 0.3 * k; });
    await tween(0.085, function (k) { cue.gap = 0.36 - 0.36 * k; }, function (k) { return k * k; });
    W.vx = dx * speed; W.vz = dz * speed; phys = all.filter(function (b) { return b.show; });
    tween(0.7, function (k) { cue.gap = 0.36 * k; cue.lift = 0.5 * k * k; }, out).then(function () { cue.on = false; });
  }
  async function breakShot() {
    if (state !== "home") return;
    clean(); setState("shot"); broken = true; put(W, { x: W.x, z: W.z });
    if (calm) { veil.classList.remove("off"); await wait(0.35); setupMenu(); cut(poses.menu); veil.classList.add("off"); if (hashId() == null) location.hash = "sto"; openMenu(); return; }
    look(mod(poses.home, { d: poses.home.d * 0.95 }), 0.5);
    await strike(brk.dir.x, brk.dir.z, brk.speed); whiteBtn(false);
    slow = 1.25; look(poses.menu, 1.0);
    await wait(0.5);
    /* tri kugle izlaze iz rupa, crna poslednja */
    var list = S.map(function (s, i) {
      return wait(i * 0.3 + (s.special ? 0.15 : 0)).then(function () { var b = B[s.id]; b.r = lay.r; b.vx = b.vz = 0; return rollTo(b, P.pocketAt(lay.balls[s.id].from, portrait), at(s.id), 1.05, true, facing(poses.menu.el, poses.az, 0.1)); });
    });
    await Promise.all(list); await until(function () { return !W.vx && !W.vz; }, 2);
    phys = []; slow = 1; W.x = brk.rest.x; W.z = brk.rest.z;
    var q = W.mesh.quaternion.clone(); setupMenu(); W.mesh.quaternion.copy(q);
    var g0 = 0.8; cue.gap = g0; tween(0.5, function (k) { cue.gap = g0 + (0.09 - g0) * k; }, out);
    location.hash = "sto"; openMenu();
  }

  async function shoot(id) {
    if (state !== "menu") return;
    var s = byId[id], b = B[id], sp = !!s.special, U = stage.U;
    hover(id); var a = shotFor(id), p = a.p;
    var keep = { w: U.uAim.value }; run++; setState("shot"); cue.want = null; buttons(false); btn[id].classList.remove("hot"); hot = null;
    if (calm) { jump(id); return; }
    tween(0.3, function (k) { U.uAim.value = keep.w + (1 - keep.w) * k; U.uRings.value[1].w = 0.6; });
    if (sp) dim(0.62, 0.12, 0.8);
    var mx = (W.x + b.x) / 2, mz = (W.z + b.z) / 2;
    look(mod(poses.menu, { x: mx, y: 0.05, z: mz, d: poses.menu.d * (sp ? 0.5 : 0.62), el: poses.menu.el - (sp ? 24 : 12) * D, sx: 0, sy: 0 }), sp ? 0.62 : 0.5);
    await aimCue(a.x, a.z, sp ? 0.55 : 0.4);
    b.lock = p; var hit = false; onHit = function (A, X) { if (A === W && X === b) hit = true; };
    await strike(a.x, a.z, 4.4, sp);
    tween(0.25, function (k) { U.uAim.value = 1 - k; U.uRings.value[1].w = 0.6 * (1 - k); });
    await until(function () { return hit; }, 1.2);
    /* sudar: kratko usporenje, pa kamera prati kuglu do rupe */
    var hx = b.x, hz = b.z; slow = sp ? 0.14 : 0.28;
    tween(sp ? 0.75 : 0.42, function (k) { slow = (sp ? 0.14 : 0.28) + (sp ? 0.8 : 0.72) * k; }, function (k) { return k * k * k; });
    if (sp) tween(0.9, function (k) { U.uRings.value[0].set(hx, hz, 0.12 + k * 0.75, 0.9 * (1 - k) * (1 - k)); }, out);
    look(mod(poses.menu, { x: p.x * 0.96, y: 0, z: p.z * 0.96, d: poses.menu.d * 0.3, el: 58 * D, sx: 0, sy: 0 }), sp ? 0.6 : 0.5);
    await until(function () { return b.potted; }, 2.6);
    slow = 0.8; look(mod(goal, { x: p.x, y: -0.25, z: p.z, d: 0.2, el: 80 * D }), 0.26);
    await wait(0.12); veil.classList.remove("off"); await wait(0.36);
    enter(id);
  }
  var onHit = null;

  /* ================= sekcije ================= */
  function enter(id) {            // poziva se dok je ekran crn
    clean(); buttons(false); whiteBtn(false); hidePage(); current = id; broken = true; setState("section"); setupPage(id);
    var o = poses.page; lit.table = 0.25; lit.room = 0.2; stage.light(0.25, 0.2);
    if (calm) { cut(o); lit.table = 0.9; lit.room = 0.7; stage.light(0.9, 0.7); }
    else {
      cut(mod(o, { d: o.d * 1.35, el: o.el + 12 * D, az: o.az + 16 * D })); look(o, 0.75); dim(0.9, 0.7, 1.1);
      var r = P.toTable(portrait ? -0.75 : 0.9, portrait ? 0.1 : 0.12, portrait), b = B[id]; rollTo(b, r, { x: 0, z: 0 }, 1.25, false, b.mesh.quaternion.clone());
    }
    veil.classList.add("off"); showPage(id);
  }
  async function jump(id) {       // direktan prelaz, bez udarca
    run++; setState("shot"); veil.classList.remove("off"); await wait(0.36); enter(id);
  }
  async function toTable() {
    var id = current; run++; setState("shot"); veil.classList.remove("off"); await wait(0.36);
    clean(); hidePage(); current = null; setupMenu(id); buttons(false); lit.table = 0.5; lit.room = 0.4; dim(1, 1, 0.8);
    if (hashId()) location.hash = "sto";
    if (calm) { B[id].show = true; cut(poses.menu); veil.classList.add("off"); openMenu(); btn[id].focus({ preventScroll: true }); return; }
    /* kugla se vraća iz rupe u koju je upala, a kamera izlazi za njom */
    var p = pocket(id); cut(mod(poses.menu, { x: p.x, z: p.z, d: poses.menu.d * 0.24, el: 68 * D, sx: 0, sy: 0 })); look(poses.menu, 0.62); veil.classList.add("off");
    await wait(0.12); await rollTo(B[id], p, at(id), 0.95, true, facing(poses.menu.el, poses.az, 0.1));
    openMenu(); btn[id].focus({ preventScroll: true });
  }

  /* ================= unos ================= */
  var fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  if (fine) $(".hint").textContent = "Klikni belu kuglu";
  white.addEventListener("click", breakShot);
  S.forEach(function (s) {
    var b = btn[s.id];
    b.addEventListener("click", function () { shoot(s.id); });
    b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hover(s.id); });
    b.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") hover(null); });
    b.addEventListener("pointerdown", function () { hover(s.id); });
    b.addEventListener("focus", function () { if (b.matches(":focus-visible")) hover(s.id); });
  });
  $("#gl").addEventListener("pointerdown", function () { hover(null); });
  $("#dock").addEventListener("click", function (e) {
    if (state !== "section") return; var j = e.target.closest("[data-jump]");
    if (j) jump(j.dataset.jump); else if (e.target.closest("#back")) toTable();
  });
  $("#brand").addEventListener("click", function (e) { e.preventDefault(); if (state === "section") toTable(); });
  addEventListener("keydown", function (e) {
    if (e.key === "Escape" && state === "section") toTable();
    if (state !== "menu" || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    /* desna strelica: kugla desno na ekranu, leva: kugla levo */
    var order = S.map(function (s) { return s.id; }).sort(function (a, b) { return lay.balls[a].at[0] - lay.balls[b].at[0]; });
    var i = order.indexOf(hot), n = i < 0 ? (e.key === "ArrowRight" ? 0 : order.length - 1) : Math.max(0, Math.min(order.length - 1, i + (e.key === "ArrowRight" ? 1 : -1)));
    e.preventDefault(); btn[order[n]].focus({ preventScroll: true }); hover(order[n]);
  });
  addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse" || calm) return; pointer.tx = e.clientX / size.w * 2 - 1; pointer.ty = e.clientY / size.h * 2 - 1; });
  addEventListener("hashchange", function () {
    var id = hashId(); if (id === current) return;
    if (id) jump(id); else if (state === "section") toTable();
  });

  /* ================= veličina ekrana ================= */
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  function resize() {
    var w = body.clientWidth, h = body.clientHeight; if (!w || !h) return;
    var was = portrait, first = !lay; size.w = w; size.h = h; portrait = w < h; lay = portrait ? C.portrait : C.landscape;
    stage.renderer.setPixelRatio(dpr); stage.renderer.setSize(w, h, false);
    [probe, stage.camera].forEach(function (c) { c.fov = portrait ? 32 : 30; c.aspect = w / h; c.updateProjectionMatrix(); });
    brk = P.breakShot(lay, portrait); buildPoses();
    if (first) { stage.setOrientation(portrait); return; }
    if (was !== portrait) {        // okrenut telefon: isti korak, novi raspored
      stage.setOrientation(portrait); clean(); lit.table = lit.room = 0.9; stage.light(0.9, 0.9); veil.classList.add("off");
      if (current) { setState("section"); setupPage(current); cut(poses.page); }
      else if (broken) { setupMenu(); cut(poses.menu); openMenu(); if (!hashId()) location.hash = "sto"; }
      else { setupHome(); cut(poses.home); setState("home"); }
    } else if (state === "section") look(poses.page, 0.3); else if (state === "menu") look(poses.menu, 0.3); else if (state === "home") look(poses.home, 0.3);
  }
  new ResizeObserver(resize).observe(body);

  /* ================= petlja ================= */
  var last = 0, clock = 0, acc = 0, idle = 0, slowN = 0, frames = 0;
  function hop(dt) {               // bela kugla: dva mala, meka odskoka na svake 3 sekunde
    if (state !== "home") return; idle += dt; var t = idle % 3, y = 0;
    if (!calm) { if (t < 0.46) y = 0.1 * 4 * (t / 0.46) * (1 - t / 0.46); else if (t < 0.7) y = 0.025 * 4 * ((t - 0.46) / 0.24) * (1 - (t - 0.46) / 0.24); }
    W.y = y; var k = (t - 0.4) / 1.7, r = stage.U.uRings.value[0];
    if (calm) r.set(W.x, W.z, W.r * 1.6, 0.6); else if (k > 0 && k < 1) r.set(W.x, W.z, W.r * (1.05 + 1.5 * out(k)), 0.85 * Math.pow(1 - k, 1.4)); else r.w = 0;
  }
  function frame(now) {
    requestAnimationFrame(frame);
    var raw = (now - last) / 1000; last = now; if (document.hidden) return;
    var dt = Math.min(0.05, Math.max(0.001, raw)); clock += dt;
    runJobs(dt);
    if (phys.length) {
      var sdt = dt * slow, n; acc += sdt; n = Math.floor(acc / P.STEP); acc -= n * P.STEP;
      while (n-- > 0) P.step(phys, onHit);
      phys.forEach(function (b) { if (b.potted) sink(b, sdt); else rollFree(b, sdt); });
    }
    hop(dt);
    var U = stage.U;
    if (state === "menu") {
      var on = hot ? 1 : 0; U.uAim.value += (on - U.uAim.value) * Math.min(1, dt * 9); U.uRings.value[1].w = 0.6 * U.uAim.value;
      if (hot && cue.want) { var a = Math.atan2(cue.dz, cue.dx), d = Math.atan2(cue.want.z, cue.want.x) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); a += d * Math.min(1, dt * 8); cue.dx = Math.cos(a); cue.dz = Math.sin(a); }
    }
    all.forEach(function (b) {
      b.mesh.visible = b.show; b.mesh.scale.setScalar(b.r); b.mesh.position.set(b.x, b.r + b.y, b.z);
      U.uBalls.value[b.idx].set(b.x, b.r + b.y, b.z, b.show ? b.r : 0);
    });
    stage.lamps.forEach(function (l) { l.visible = state !== "section"; });   // krupni kadar: lampa ne sme iza logoa
    placeCue(); stage.dust.rotation.y = clock * 0.012; stage.dust.position.y = Math.sin(clock * 0.2) * 0.08;
    moveCam(dt); stage.renderer.render(stage.scene, stage.camera);
    track(white, W); S.forEach(function (s) { track(btn[s.id], B[s.id]); });
    /* slabiji telefon: smanji rezoluciju umesto da animacija secka */
    if (raw < 0.3 && ++frames > 20) { slowN = slowN * 0.96 + raw * 0.04; if (frames > 80 && slowN > 0.023 && dpr > 1) { dpr = Math.max(1, dpr * 0.82); frames = 0; slowN = 0.016; resize(); } }
  }

  /* ================= start ================= */
  function start() {
    resize(); var id = hashId();
    requestAnimationFrame(function (t) { last = t; frame(t); });
    if (id) { enter(id); return; }
    if (location.hash === "#sto") { broken = true; setupMenu(); cut(poses.menu); veil.classList.add("off"); dim(1, 1, 0.8); openMenu(); return; }
    setupHome(); setState("home"); var o = poses.home; $(".hint").classList.add("wait");
    if (calm) cut(o); else { cut(mod(o, { d: o.d * 0.72, el: o.el - 26 * D, az: o.az + 9 * D })); look(o, 1.05); }
    veil.classList.add("off"); dim(1, 1, calm ? 0.1 : 1.5); wait(calm ? 0 : 1.5).then(function () { $(".hint").classList.remove("wait"); });
  }
  /* brojevi na kuglama koriste font sajta, pa se kratko sačeka na njega */
  var fonts = document.fonts && document.fonts.load ? document.fonts.load("800 40px 'Big Shoulders'") : Promise.resolve();
  Promise.race([fonts, new Promise(function (r) { setTimeout(r, 1500); })]).catch(function () {}).then(start);
})();
