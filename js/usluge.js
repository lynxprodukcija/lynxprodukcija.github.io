/* USLUGE: svaka usluga ima svoju malu 3D scenu na istom crnom postolju.
   Nazivi i opisi su u js/content.js ("services"). Redosled scena prati redosled usluga (lista SCENE na dnu).
   Scena je funkcija koja napravi predmete i vrati { still, update(t) }; t su sekunde od početka, a animacija se ponavlja bez skoka. */
(function (g) {
  "use strict";
  var C = g.LYNX_CONTENT, SV = C.services, N = SV.length, root = document.getElementById("s-usluge"), $ = function (s) { return root.querySelector(s); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var area = $(".u-stage"), list = $(".u-list"), info = $(".u-info"), title = $(".u-info h3"), desc = $(".u-info p"), more = $(".u-more");
  var on = false, active = 0, world = null, tabs = [];
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function io(k) { k = clamp(k, 0, 1); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2; }
  function out(k) { k = clamp(k, 0, 1); return 1 - Math.pow(1 - k, 4); }
  function inn(k) { k = clamp(k, 0, 1); return k * k * k; }
  function seg(t, a, b, e) { return (e || io)((t - a) / (b - a)); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  /* ================= izbor usluge ================= */
  SV.forEach(function (s, i) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = s.name; list.append(b); tabs.push(b);
    b.addEventListener("click", function () { select(i); });
  });
  $(".u-cta").firstChild.textContent = C.texts.sendBtn + " ";
  $(".u-cta").addEventListener("click", function () { location.hash = "kontakt"; });
  function text() { var s = SV[active]; title.textContent = s.name; desc.textContent = s.desc; more.textContent = s.content || ""; more.hidden = !s.content; }
  var textT = 0;
  function select(i, now) {
    i = clamp(i, 0, N - 1); var dir = i >= active ? 1 : -1, same = i === active; active = i;
    tabs.forEach(function (b, k) { if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    if (same && !now) return;
    clearTimeout(textT); info.style.setProperty("--dir", dir);
    if (now || calm) { text(); info.classList.remove("out"); } else { info.classList.add("out"); textT = setTimeout(function () { text(); info.classList.add("pre"); info.classList.remove("out"); void info.offsetWidth; info.classList.remove("pre"); }, 230); }
    if (world) world.show(i, dir, now);
  }
  addEventListener("keydown", function (e) {
    var d = on && { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[e.key]; if (!d || active + d < 0 || active + d >= N) return;   // desno: usluga desno, dole: usluga ispod
    e.preventDefault(); select(active + d); if (list.contains(document.activeElement)) tabs[active].focus({ preventScroll: true });
  });
  var drag = null, turn = { v: 0, to: 0 };
  area.addEventListener("pointerdown", function (e) { if (e.button) return; drag = { x: e.clientX, id: e.pointerId }; area.setPointerCapture(e.pointerId); });
  area.addEventListener("pointermove", function (e) { if (drag && e.pointerId === drag.id) turn.to = clamp((e.clientX - drag.x) / 160, -1, 1) * 0.5; });
  function up(e) { if (!drag || e.pointerId !== drag.id) return; var dx = e.clientX - drag.x; drag = null; turn.to = 0; if (e.type === "pointerup" && Math.abs(dx) > 44) select(active + (dx < 0 ? 1 : -1)); }
  area.addEventListener("pointerup", up); area.addEventListener("pointercancel", up);

  /* ================= 3D ================= */
  function attach(stage) {
    var T = g.THREE, K = stage.kit, R = stage.renderer, col = K.col, W = 1, H = 1, dirty = true, clock = 0;
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.1, 60), actors = new T.Group(), front = new T.Group(), back = new T.Group(); scene.add(actors, front, back);
    var BLACK = col("#060403"), GOLD = "#e9b765", loader = new T.TextureLoader();
    R.localClippingEnabled = true;

    /* studijska svetla kao odsjaj u zlatu i laku */
    var es = new T.Scene(); es.add(new T.Mesh(new T.SphereGeometry(20, 16, 12), new T.MeshBasicMaterial({ color: col("#1c110a"), side: T.BackSide })));
    [[0, 6, 2, 7, 1.6, "#ffd9a4", 5], [-6, 2.4, 2, 1.1, 6, "#ffb45c", 6], [6.4, 2, 0.5, 0.5, 6, "#fff0d8", 7], [0, 1, -7, 8, 0.7, "#ff9a3c", 3], [3.2, 1.6, 6.4, 1.6, 3.6, "#ffcf96", 0.9], [-1.5, -3, 6, 5, 1.2, "#8a4a1c", 0.8]].forEach(function (a) {
      var m = new T.Mesh(new T.PlaneGeometry(a[3], a[4]), new T.MeshBasicMaterial({ color: col(a[5]).multiplyScalar(a[6]), side: T.DoubleSide })); m.position.set(a[0], a[1], a[2]); m.lookAt(0, 0.6, 0); es.add(m);
    });
    var pm = new T.PMREMGenerator(R), env = pm.fromScene(es, 0.02).texture; pm.dispose();

    scene.add(new T.HemisphereLight(col("#ffe2bd"), col("#1b0e06"), 0.22));
    var key = new T.SpotLight(col("#ffdcae"), 2.1, 0, 0.6, 0.9, 1); key.position.set(-2.6, 5.6, 5); key.target.position.set(0, 0.9, 0); scene.add(key, key.target);
    var rim = new T.PointLight(col("#ff9d3f"), 2.2, 9, 1.6); rim.position.set(2.7, 2.7, -2.4); scene.add(rim);

    var haloTex = K.glowTex([[0, "rgba(255,190,96,.9)"], [0.25, "rgba(255,158,60,.34)"], [0.6, "rgba(255,130,40,.07)"], [1, "rgba(255,120,30,0)"]]);
    /* pozadina: tiho toplo svetlo iza postolja */
    var bg = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: haloTex, color: col("#6e4a2c"), transparent: true, opacity: 0.42, depthWrite: false, depthTest: false })); bg.position.set(0, 1.5, -5); bg.scale.set(16, 10, 1); bg.renderOrder = -5; back.add(bg);
    /* crni lak: ispod se crta isti prizor naopako, pa lak ima pravi odsjaj */
    var uL = { uEdge: { value: new T.Vector2() } };
    var lac = new T.Mesh(new T.CircleGeometry(9, 64), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uL,
      vertexShader: "varying vec3 p; void main(){ p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",
      fragmentShader: "varying vec3 p; uniform vec2 uEdge; float n(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);} void main(){ float r=length(p.xz); vec3 V=normalize(cameraPosition-p); float f=pow(1.-V.y,3.); vec3 c=vec3(.030,.018,.011)*exp(-r*r*.12)+vec3(.045,.024,.010)*exp(-dot(p.xz-vec2(-.6,.9),p.xz-vec2(-.6,.9))*.55); float a=mix(.9,.7,f); a=mix(a,0.,smoothstep(2.6,7.,r)); float t=smoothstep(uEdge.x,uEdge.y,gl_FragCoord.y); a=mix(a,1.,t); c*=1.-t*.9; gl_FragColor=vec4(pow(c,vec3(1./2.2))*.62+(n(gl_FragCoord.xy)-.5)/255.,a); }" }));
    lac.rotation.x = -Math.PI / 2; lac.renderOrder = -4; front.add(lac);
    /* postolje: zlatna nit i oznake kao na ivici bilijarskog stola */
    var ring = new T.Mesh(new T.TorusGeometry(1.92, 0.009, 6, 160), new T.MeshStandardMaterial({ color: col(GOLD), metalness: 1, roughness: 0.25, envMap: env, envMapIntensity: 1.2 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.006; front.add(ring);
    var dg = new T.CircleGeometry(0.034, 4); dg.scale(1.5, 1, 1); dg.rotateX(-Math.PI / 2); var sights = new T.InstancedMesh(dg, new T.MeshBasicMaterial({ color: col("#cdbd9d") }), 16), o3 = new T.Object3D();
    for (var q = 0; q < 16; q++) { var qa = -Math.PI / 2 + (q % 2 ? 1 : -1) * (Math.floor(q / 2) + 0.5) / 16 * Math.PI * 2;      // od zadnjih ka prednjim
      o3.position.set(Math.cos(qa) * 2.1, 0.006, Math.sin(qa) * 2.1); o3.rotation.set(0, -qa, 0); o3.scale.setScalar(1); o3.updateMatrix(); sights.setMatrixAt(q, o3.matrix); } sights.frustumCulled = false; front.add(sights);
    /* svetlosna linija koja smenjuje scene */
    var wipe = new T.Group(), wl = new T.Mesh(new T.PlaneGeometry(0.5, 4.4), new T.MeshBasicMaterial({ map: haloTex, color: col("#ffc67a"), transparent: true, blending: T.AdditiveBlending, depthWrite: false, depthTest: false })), wc = new T.Mesh(new T.PlaneGeometry(0.012, 3), new T.MeshBasicMaterial({ color: col("#ffe2b0").multiplyScalar(2), transparent: true, depthTest: false })), wLight = new T.PointLight(col("#ffb457"), 0, 3.4, 1.6); wLight.position.set(0, 1.4, 1); wipe.add(wl, wc, wLight); wipe.position.y = 1.35; wipe.visible = false; front.add(wipe); wl.renderOrder = wc.renderOrder = 9;

    /* ---------- alat za scene ---------- */
    function tex(url) { var t = loader.load(url, function () { dirty = true; }); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
    function Kit(group) {
      var side = new T.Plane(new T.Vector3(1, 0, 0), 99), k = { group: group, side: side, flat: [] };
      function clip(m, extra) { m.clippingPlanes = extra ? [side].concat(extra) : [side]; return m; }
      k.std = function (o, extra) { return clip(new T.MeshStandardMaterial(Object.assign({ envMap: env, envMapIntensity: 1, metalness: 0.2, roughness: 0.4 }, o)), extra); };
      k.gold = function (o, extra) { return k.std(Object.assign({ color: col(GOLD), metalness: 0.92, roughness: 0.24, envMapIntensity: 1.35 }, o), extra); };
      k.coal = function (o, extra) { return k.std(Object.assign({ color: col("#1b1a1b"), metalness: 0.55, roughness: 0.42, envMapIntensity: 0.9 }, o), extra); };
      k.ivory = function (o, extra) { return k.std(Object.assign({ color: col("#eadfc6"), metalness: 0, roughness: 0.42, envMapIntensity: 0.6 }, o), extra); };
      k.lit = function (o, extra) { return clip(new T.MeshBasicMaterial(o), extra); };
      k.add = function (geo, mat, parent) { var m = new T.Mesh(geo, mat); (parent || group).add(m); return m; };
      k.halo = function (s, parent) { var m = new T.Mesh(new T.PlaneGeometry(1, 1), k.lit({ map: haloTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, color: col("#ffb85c") })); m.scale.setScalar(s); (parent || group).add(m); return m; };
      return k;
    }
    function rrect(w, h, r, S) { var s = new (S || T.Shape)(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); return s; }
    /* pločica zaobljenih ivica; prednja strana je na z=d/2, a slika na njoj ide od u0 do u1 */
    function slab(w, h, d, r, uv) {
      var bv = Math.min(0.012, d / 4), e = new T.ExtrudeGeometry(rrect(w - 2 * bv, h - 2 * bv, r), { depth: d - 2 * bv, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelSegments: 2, curveSegments: 6 }); e.translate(0, 0, -d / 2 + bv);
      if (uv) { var p = e.attributes.position, u = e.attributes.uv; for (var i = 0; i < p.count; i++) u.setXY(i, lerp(uv[0], uv[2], p.getX(i) / w + 0.5), lerp(uv[1], uv[3], p.getY(i) / h + 0.5)); } return e;
    }
    function bars(k, n, w, d, mat) { var b = new T.BoxGeometry(w, 1, d), m = new T.InstancedMesh(b, mat || k.std({ color: 0xffffff, metalness: 0.4, roughness: 0.35 }), n); m.frustumCulled = false; k.group.add(m); return m; }
    var cGold = col(GOLD), cDim = col("#5b412a"), cIvory = col("#eadfc6"), cTmp = new T.Color();

    /* ================= SCENE ================= */
    /* Montaža: vremenska linija kao u programu za montažu. Snimak se seče na dva mesta, srednji deo ide na kraj i rez se zatvara. */
    function montaza(k) {
      var P = 7.4, w = 1.13, n = 20, r = rng(5), clips = [], COL = ["#7d5cf0", "#1f9fd8", "#e2508f"], BLUE = col("#3b9dff"), cLow = col("#1d7a58"), cHigh = col("#8df0bf");
      function draw(W, H, f) { var c = document.createElement("canvas"); c.width = W; c.height = H; f(c.getContext("2d"), W, H); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
      function flat(t) { return k.std({ map: t, color: new T.Color(0.42, 0.45, 0.52), emissiveMap: t, emissive: new T.Color(0.3, 0.3, 0.3), roughness: 0.55, metalness: 0, envMapIntensity: 0.12 }); }
      function clipTex(i) { return draw(512, 300, function (x, W, H) {      // klip: boja, traka sa nazivom i linija sa ključnim tačkama
        x.fillStyle = COL[i]; x.fillRect(0, 0, W, H); x.fillStyle = "rgba(0,0,0,.2)"; x.fillRect(0, 0, W, 74); x.fillStyle = "rgba(255,255,255,.13)"; x.fillRect(0, 74, W, 3);
        x.fillStyle = "rgba(10,8,20,.8)"; x.fillRect(22, 18, 54, 40); x.font = "italic 700 30px Manrope,Arial,sans-serif"; x.textBaseline = "middle"; x.textAlign = "center"; x.fillStyle = "#fff"; x.fillText("fx", 49, 38); x.textAlign = "left"; x.font = "700 34px Manrope,Arial,sans-serif"; x.fillStyle = "#0e0b18"; x.fillText("Kadar 0" + (i + 1) + ".mp4", 92, 40);
        var y = [[190, 190, 130, 130], [130, 215, 215, 150], [150, 150, 200, 120]][i], X = [0, 170, 330, W]; x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = 5; x.beginPath(); y.forEach(function (q, j) { x[j ? "lineTo" : "moveTo"](X[j], q); }); x.stroke(); x.fillStyle = "#fff"; [1, 2].forEach(function (j) { x.save(); x.translate(X[j], y[j]); x.rotate(Math.PI / 4); x.fillRect(-11, -11, 22, 22); x.restore(); }); }); }
      /* tabla iza klipova: vreme, redovi V1 i A1 */
      var PW = 4.06, PH = 2.06, L = -w * 1.5 - 0.36, board = draw(1624, 824, function (x, W, H) {
        var u = W / PW, X0 = (L + 0.36 + PW / 2 + 0.14) * u; x.fillStyle = "#1b1b1f"; x.fillRect(0, 0, W, H); x.fillStyle = "#26262b"; x.fillRect(0, 0, W, 96); x.fillStyle = "#222227"; x.fillRect(0, 96, X0 - 12, H);
        x.font = "700 40px Manrope,Arial,sans-serif"; x.textBaseline = "middle"; x.fillStyle = "#4aa8ff"; x.fillText("00:12", 20, 50); x.font = "500 24px Manrope,Arial,sans-serif";
        for (var i = 0; i <= 30; i++) { var a = X0 + i * w * u * 0.1; x.fillStyle = i % 5 ? "#4b4b54" : "#8b8b96"; x.fillRect(a, i % 5 ? 76 : 60, 2, i % 5 ? 20 : 36); if (i % 10 === 0 && i < 30) x.fillText("00:0" + i / 10 * 4, a + 8, 34); }
        x.fillStyle = "#34343b"; [96, 460, H - 60].forEach(function (y) { x.fillRect(0, y, W, 3); }); x.font = "700 38px Manrope,Arial,sans-serif"; [["V1", 285, "#3d7fc4"], ["A1", 612, "#3d7fc4"]].forEach(function (q) { x.fillStyle = q[2]; x.fillRect(22, q[1] - 32, 76, 64); x.fillStyle = "#fff"; x.fillText(q[0], 36, q[1] + 2); }); });
      var pan = k.add(slab(PW, PH, 0.05, 0.05, [0, 0, 1, 1]), [flat(board), k.coal({ roughness: 0.3 })]); pan.position.set(-0.14, 1.14, -0.17);
      for (var i = 0; i < 3; i++) { var c = new T.Group(), dark = k.std({ color: col(COL[i]).multiplyScalar(0.45), roughness: 0.4, metalness: 0.1, envMapIntensity: 0.4 }); k.group.add(c); k.add(slab(w - 0.008, 0.66, 0.12, 0.035, [0, 0, 1, 1]), [flat(clipTex(i)), dark], c); k.add(slab(w - 0.008, 0.56, 0.07, 0.03), k.std({ color: col("#0f4a3a"), roughness: 0.5, metalness: 0, envMapIntensity: 0.25 }), c).position.set(0, -0.7, -0.02); clips.push({ o: c, a: [] }); for (var j = 0; j < n; j++) { var u = (j + 0.5) / n; clips[i].a.push((0.1 + 0.34 * r()) * (0.45 + 0.55 * Math.sin(u * Math.PI)) * (i === 1 ? 0.8 : 1.1)); } }
      var wave = bars(k, n * 3, 0.03, 0.03, k.std({ color: 0xffffff, metalness: 0, roughness: 0.5, envMapIntensity: 0.2 })), head = new T.Group(); k.group.add(head);
      k.add(new T.BoxGeometry(0.018, 1.62, 0.02), k.lit({ color: BLUE.clone().multiplyScalar(1.3) }), head).position.y = -0.1; var cs = new T.Shape(); [[-0.085, 0.09], [0.085, 0.09], [0.085, -0.02], [0, -0.1], [-0.085, -0.02]].forEach(function (q, i) { cs[i ? "lineTo" : "moveTo"](q[0], q[1]); }); var cap = k.add(new T.ExtrudeGeometry(cs, { depth: 0.05, bevelEnabled: false }), k.std({ color: BLUE, emissive: col("#123f78"), roughness: 0.3, metalness: 0.1 }), head); cap.position.set(0, 0.74, -0.02);
      var hg = k.halo(1, head); hg.material.color = col("#3f8fe0"); hg.scale.set(0.4, 2.3, 1); hg.position.z = 0.02; var flash = k.halo(1); flash.material.color = col("#cfe4ff"); flash.position.z = 0.16;
      var all = new T.Group(); k.group.children.slice().forEach(function (m) { all.add(m); }); all.position.x = 0.15; k.group.add(all);      // tabla je šira levo, pa se sve pomeri da bude u sredini
      return { still: 2.55, zoom: 0.88, turn: -0.26, update: function (t) {
        var c = Math.floor(t / P), p = t - c * P, ord = c % 2 ? [0, 2, 1] : [0, 1, 2];   // posle svakog kruga redosled je zamenjen, pa se nastavlja bez skoka
       
        var A = clips[ord[0]], B = clips[ord[1]], D = clips[ord[2]], g1 = seg(p, 0.92, 1.15, out), g2 = seg(p, 1.72, 1.95, out), lift = seg(p, 2.1, 2.9), over = seg(p, 2.75, 3.85), drop = seg(p, 3.7, 4.45), close = seg(p, 3.0, 3.8), join = seg(p, 4.4, 4.75, out), gap = 0.075;
        var xa = -w - gap * 0.7 * g1 * (1 - join), xd = lerp(w + gap * 0.7 * g2, 0 + gap * 0.3 * (1 - join), close), xb = lerp(0, w + gap * (1 - join), over);
        A.o.position.set(xa, 1.4, 0); D.o.position.set(xd, 1.4, 0); B.o.position.set(xb, 1.4 + 0.98 * lift * (1 - drop), 0.34 * lift * (1 - drop)); B.o.rotation.set(-0.16 * lift * (1 - drop), 0.35 * Math.sin(over * Math.PI), -0.1 * Math.sin(over * Math.PI));
        /* čitač: dođe do prvog reza, pa do drugog, pa pusti ceo snimak */
        var s = -w * 1.5 - 0.06, x = lerp(s, -w / 2, seg(p, 0.1, 0.85)); x = lerp(x, w / 2, seg(p, 1.15, 1.65)); x = lerp(x, s, seg(p, 3.0, 4.5)); x = lerp(x, w * 1.5 + 0.06, clamp((p - 4.85) / 1.9, 0, 1)); x = lerp(x, s, seg(p, 6.8, 7.4));
        var play = p > 4.85 && p < 7.1, chop = Math.max(Math.exp(-Math.pow((p - 0.95) / 0.09, 2)), Math.exp(-Math.pow((p - 1.75) / 0.09, 2))); head.position.set(x, 1.5 - 0.14 * chop, 0.12);
        var f1 = p > 0.9 ? Math.exp(-(p - 0.9) * 5) : 0, f2 = p > 1.7 ? Math.exp(-(p - 1.7) * 5) : 0, f3 = p > 4.42 ? Math.exp(-(p - 4.42) * 4) : 0, f = p < 1.7 ? f1 : p < 4.42 ? f2 : f3; flash.position.set(p < 1.7 ? -w / 2 : w / 2, 1.4, 0.16); flash.scale.set(0.35 + 0.5 * f, 1.9 * f + 0.01, 1); flash.material.opacity = f;
        clips.forEach(function (q, i) { q.o.updateMatrix(); for (var j = 0; j < n; j++) { var lx = (j + 0.5 - n / 2) * (w / n), wx = q.o.position.x + lx, near = play ? Math.exp(-Math.pow((wx - x) / 0.16, 2)) : 0; o3.position.set(lx, -0.7, 0.024).applyMatrix4(q.o.matrix); o3.rotation.copy(q.o.rotation); o3.scale.set(1, q.a[j] * (1 + 0.3 * near), 1); o3.updateMatrix(); wave.setMatrixAt(i * n + j, o3.matrix); wave.setColorAt(i * n + j, cTmp.copy(cLow).lerp(cHigh, wx < x ? 0.75 : near)); } });
        wave.instanceMatrix.needsUpdate = wave.instanceColor.needsUpdate = true;
      } };
    }

    /* 3D animacije: žičana kocka postaje lopta, dobije materijal i oživi. */
    function animacije(k) {
      var P = 8.6, S = 10, r = 0.86, cube = new T.BoxGeometry(1.36, 1.36, 1.36, S, S, S), base = cube.attributes.position.array.slice(), dirs = base.slice(), i, j; for (i = 0; i < dirs.length; i += 3) { var l = Math.hypot(dirs[i], dirs[i + 1], dirs[i + 2]); dirs[i] *= r / l; dirs[i + 1] *= r / l; dirs[i + 2] *= r / l; }
      var idx = [], seen = {}; for (var f = 0, v = 0; f < 6; f++) { for (i = 0; i <= S; i++) for (j = 0; j <= S; j++) { var a = v + i * (S + 1) + j; if (j < S) idx.push(a, a + 1); if (i < S) idx.push(a, a + S + 1); } v += (S + 1) * (S + 1); }
      var lg = new T.BufferGeometry(); lg.setAttribute("position", cube.attributes.position); lg.setIndex(idx);
      var below = new T.Plane(new T.Vector3(0, -1, 0), 0), above = new T.Plane(new T.Vector3(0, 1, 0), 0); k.flat.push(below, above);
      var body = new T.Group(); k.group.add(body); var solid = k.add(cube, k.gold({ roughness: 0.2 }, [below]), body), core = k.add(cube, k.coal({ roughness: 0.55, color: col("#120e0b") }, [above]), body); core.scale.setScalar(0.985);
      var wm = new T.LineBasicMaterial({ color: col("#ffd189") }); wm.clippingPlanes = [k.side, above]; var wire = new T.LineSegments(lg, wm); body.add(wire); wire.scale.setScalar(1.002);
      var dots = new T.InstancedMesh(new T.OctahedronGeometry(0.052), k.ivory({}, [above]), 8), corner = []; dots.frustumCulled = false; body.add(dots); for (i = 0; i < 8; i++) corner.push(new T.Vector3(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1));
      var scan = k.add(new T.TorusGeometry(1, 0.008, 6, 72), k.lit({ color: col("#ffd28a").multiplyScalar(1.8), transparent: true })); scan.rotation.x = Math.PI / 2; var sg = k.halo(1); sg.rotation.x = -Math.PI / 2; var last = -1;
      return { still: 3.05, zoom: 1.07, turn: 0.35, update: function (t) {
        var p = t % P, m = seg(p, 0.5, 1.9) * (1 - seg(p, 7.4, 8.5)), lv = seg(p, 1.9, 3.3) * (1 - seg(p, 6.3, 7.5)), cy = 1.18, sq = 1, y = cy;
        if (Math.abs(m - last) > 1e-4) { last = m; var pa = cube.attributes.position, A = pa.array; for (var i = 0; i < A.length; i++) A[i] = base[i] + (dirs[i] - base[i]) * m; pa.needsUpdate = true; cube.computeVertexNormals(); fixNormals(m); }
        /* skokovi: slobodan pad, sabijanje na podu, pa povratak na mesto */
        var b = p - 3.5; if (b > 0 && b < 2.7) { y = r; if (b < 0.42) y = cy - (cy - r) * Math.pow(b / 0.42, 2); else if (b > 0.54 && b < 1.38) { var h = (b - 0.54) / 0.84; y = r + 4 * 0.74 * h * (1 - h); } else if (b > 1.48 && b < 2.7) { h = clamp((b - 1.48) / 1.22, 0, 1); y = lerp(r, cy, 1 - Math.pow(1 - h, 3)); }
          sq = 1 - 0.24 * Math.exp(-Math.pow((b - 0.48) / 0.055, 2)) - 0.16 * Math.exp(-Math.pow((b - 1.43) / 0.06, 2)) + 0.07 * Math.exp(-Math.pow((b - 0.34) / 0.07, 2)) + 0.07 * Math.exp(-Math.pow((b - 0.66) / 0.09, 2)); y -= r * (1 - Math.min(1, sq)); }
        body.position.y = y; body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); solid.rotation.y = wire.rotation.y = core.rotation.y = dots.rotation.y = 0.55 + t * Math.PI * 2 / P * 0.5; 
        var yy = lerp(-1.02, 1.02, lv); below.constant = y + yy; above.constant = -(y + yy); var rad = Math.sqrt(Math.max(0, r * r - yy * yy)); scan.position.y = sg.position.y = y + yy; scan.scale.setScalar(rad + 0.012); sg.scale.setScalar(rad * 2.9 + 0.01); scan.material.opacity = sg.material.opacity = lv > 0.02 && lv < 0.98 ? 1 : 0; scan.visible = sg.visible = rad > 0.02; solid.visible = lv > 0.001; wire.visible = core.visible = dots.visible = lv < 0.999;
        for (i = 0; i < 8; i++) { var c = corner[i], q = lerp(0.68, r / Math.sqrt(3), m); o3.position.set(c.x * q, c.y * q, c.z * q); o3.rotation.set(0, 0, 0); o3.scale.setScalar(1 - 0.35 * m); o3.updateMatrix(); dots.setMatrixAt(i, o3.matrix); } dots.instanceMatrix.needsUpdate = true;
      } };
      function fixNormals(m) { if (m < 0.6) return; var nm = cube.attributes.normal, A = nm.array, k = (m - 0.6) / 0.4; for (var i = 0; i < A.length; i += 3) { var x = lerp(A[i], dirs[i] / r, k), y = lerp(A[i + 1], dirs[i + 1] / r, k), z = lerp(A[i + 2], dirs[i + 2] / r, k), l = Math.hypot(x, y, z); A[i] = x / l; A[i + 1] = y / l; A[i + 2] = z / l; } }
    }

    /* Long Form: studijski mikrofon, a dugačak snimak se obavija oko njega i svira. */
    function longform(k) {
      var P = 11, n = 230, mic = new T.Group(), r = rng(11), amp = [], i; k.group.add(mic);
      function lathe(p, m) { return k.add(new T.LatheGeometry(p.map(function (q) { return new T.Vector2(q[0], q[1]); }), 48), m, mic); }
      var mesh = document.createElement("canvas"); mesh.width = mesh.height = 64; var x = mesh.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 64, 64); x.fillStyle = "#1a1009"; for (i = 0; i < 2; i++) for (var j = 0; j < 2; j++) { x.beginPath(); x.arc(16 + i * 32, 16 + j * 32, 11.5, 0, 7); x.fill(); } var mt = new T.CanvasTexture(mesh); mt.wrapS = mt.wrapT = T.RepeatWrapping; mt.repeat.set(26, 12); mt.encoding = T.sRGBEncoding; mt.anisotropy = 4;
      var pts = [[0.3, 1.32], [0.335, 1.36], [0.335, 1.72]]; for (i = 1; i <= 12; i++) { var a = i / 12 * Math.PI / 2; pts.push([0.335 * Math.cos(a) + 0.0001, 1.72 + 0.31 * Math.sin(a)]); }
      lathe(pts, k.gold({ map: mt, roughness: 0.32 })); lathe([[0.345, 1.29], [0.362, 1.31], [0.362, 1.35], [0.345, 1.37]], k.gold({ roughness: 0.16 })); lathe([[0.343, 1.7], [0.356, 1.71], [0.356, 1.735], [0.343, 1.745]], k.gold({ roughness: 0.16 }));
      lathe([[0, 0.66], [0.2, 0.66], [0.25, 0.7], [0.3, 0.86], [0.325, 1.05], [0.325, 1.3], [0, 1.31]], k.coal({ roughness: 0.34 })); lathe([[0.2, 0.64], [0.225, 0.655], [0.225, 0.69], [0.2, 0.7]], k.gold());
      var yoke = k.add(new T.TorusGeometry(0.47, 0.022, 10, 48, Math.PI), k.gold({ roughness: 0.3 }), mic); yoke.rotation.z = Math.PI; yoke.position.y = 1.12; [-1, 1].forEach(function (s) { var b = k.add(new T.CylinderGeometry(0.045, 0.045, 0.16, 20), k.coal(), mic); b.rotation.z = Math.PI / 2; b.position.set(s * 0.42, 1.12, 0); });
      k.add(new T.CylinderGeometry(0.026, 0.026, 0.64, 14), k.gold({ roughness: 0.3 }), mic).position.y = 0.34; lathe([[0, 0.07], [0.12, 0.068], [0.4, 0.04], [0.42, 0.024], [0.42, 0.002]], k.coal({ roughness: 0.3 }));
      var dot = k.add(new T.SphereGeometry(0.018, 12, 8), k.lit({ color: col("#ff5a2a").multiplyScalar(2) }), mic); dot.position.set(0, 1.08, 0.33);
      for (i = 0; i < n; i++) { var u = i / n; amp.push(0.05 + 0.3 * Math.pow(r(), 1.6) * (0.35 + 0.65 * Math.abs(Math.sin(u * 23)) * (0.6 + 0.4 * Math.sin(u * 61)))); }
      var wave = bars(k, n, 0.022, 0.03), playing = k.halo(0.9);
      return { still: 5.2, zoom: 1.04, turn: -0.35, update: function (t) {
        var p = (t % P) / P, head = clamp(p / 0.7, 0, 1), tail = seg(p, 0.76, 0.99), H = head * n, L = tail * n, spin = t * 0.16; mic.rotation.y = Math.sin(t * 0.4) * 0.25; dot.material.color.setRGB(2 * (0.55 + 0.45 * Math.sin(t * 4)), 0.35, 0.12);
        for (var i = 0; i < n; i++) {
          var u = i / n, a = u * Math.PI * 2 * 2.35 - spin, y = lerp(2.22, 0.36, u), R0 = 1.28 + 0.2 * Math.sin(u * Math.PI), d = i - H, near = head < 1 ? Math.exp(-d * d / 90) : 0, live = i < H && i > L, h = amp[i] * (live ? 1 : 0.55) * (1 + near * (0.9 + 0.5 * Math.sin(t * 17 + i * 1.7))) * Math.min(1, i / 6, (n - i) / 6);
          o3.position.set(Math.cos(a) * R0, y, Math.sin(a) * R0); o3.rotation.set(0, -a, 0); o3.scale.set(1, Math.max(0.02, h), 1); o3.updateMatrix(); wave.setMatrixAt(i, o3.matrix); wave.setColorAt(i, cTmp.copy(cDim).multiplyScalar(0.8).lerp(cGold, live ? 1 : near * 0.8));
        }
        var hu = head, ha = hu * Math.PI * 2 * 2.35 - spin, hr = 1.3 + 0.2 * Math.sin(hu * Math.PI); playing.position.set(Math.cos(ha) * hr, lerp(2.22, 0.36, hu), Math.sin(ha) * hr); playing.material.opacity = head < 1 ? Math.min(1, p * 20) * 0.8 : 0.8 * (1 - seg(p, 0.7, 0.75)); playing.quaternion.copy(cam.quaternion);
        wave.instanceMatrix.needsUpdate = wave.instanceColor.needsUpdate = true;
      } };
    }

    /* Grafički dizajn: pero iscrta znak po tačkama, a crtež postane zlatno slovo. */
    var AMP = [[[-0.102,-0.818],[-0.307,-0.818,-0.399,-0.733],[-0.492,-0.648,-0.499,-0.453],[-0.501,-0.404,-0.501,-0.369],[-0.501,-0.334,-0.5,-0.301],[-0.498,-0.268,-0.496,-0.229],[-0.491,-0.112,-0.442,-0.04],[-0.394,0.032,-0.329,0.085],[-0.371,0.177,-0.398,0.265],[-0.424,0.354,-0.433,0.436],[-0.455,0.608,-0.372,0.713],[-0.29,0.818,-0.1,0.818],[0.084,0.818,0.164,0.723],[0.244,0.628,0.226,0.451],[0.218,0.345,0.167,0.248],[0.116,0.152,0.022,0.065],[0.011,0.054,-0.001,0.043],[-0.013,0.032,-0.026,0.021],[0.003,-0.032,0.036,-0.084],[0.069,-0.135,0.104,-0.186],[0.102,-0.143,0.098,-0.094],[0.093,-0.044,0.086,0.01],[0.294,0.011],[0.302,-0.053,0.306,-0.132],[0.311,-0.21,0.311,-0.29],[0.312,-0.37,0.307,-0.439],[0.36,-0.503,0.406,-0.556],[0.453,-0.609,0.486,-0.647],[0.32,-0.806],[0.294,-0.776,0.267,-0.746],[0.24,-0.715,0.212,-0.684],[0.182,-0.731,0.138,-0.761],[0.094,-0.791,0.034,-0.804],[-0.026,-0.818,-0.102,-0.818]],[[-0.096,-0.612],[-0.052,-0.612,-0.023,-0.6],[0.007,-0.588,0.025,-0.562],[0.042,-0.536,0.051,-0.496],[-0.017,-0.409,-0.083,-0.318],[-0.148,-0.227,-0.206,-0.134],[-0.222,-0.155,-0.233,-0.181],[-0.244,-0.207,-0.246,-0.24],[-0.25,-0.279,-0.251,-0.308],[-0.253,-0.336,-0.252,-0.37],[-0.252,-0.404,-0.25,-0.459],[-0.245,-0.534,-0.208,-0.573],[-0.171,-0.612,-0.096,-0.612]],[[-0.135,0.216],[-0.086,0.259,-0.057,0.299],[-0.028,0.34,-0.015,0.378],[-0.001,0.416,0.003,0.451],[0.019,0.541,-0.003,0.593],[-0.025,0.646,-0.1,0.646],[-0.161,0.646,-0.185,0.597],[-0.21,0.548,-0.205,0.478],[-0.203,0.42,-0.184,0.353],[-0.165,0.286,-0.135,0.216]]];
    function dizajn(k) {
      var P = 9.4, Z = 1.28, all = new T.Group(); k.group.add(all); all.position.y = 1.2;
      function path(c, S) { var s = new S(); c.forEach(function (q, i) { if (!i) s.moveTo(q[0] * Z, q[1] * Z); else if (q.length === 2) s.lineTo(q[0] * Z, q[1] * Z); else s.quadraticCurveTo(q[0] * Z, q[1] * Z, q[2] * Z, q[3] * Z); }); return s; }
      var shape = path(AMP[0], T.Shape); shape.holes = [path(AMP[1], T.Path), path(AMP[2], T.Path)];
      var geo = new T.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: true, bevelSize: 0.012, bevelOffset: -0.012, bevelThickness: 0.014, bevelSegments: 3, curveSegments: 18 }); geo.translate(0, 0, -0.15);
      var solid = k.add(geo, [k.gold({ roughness: 0.36, metalness: 0.7 }), k.gold({ roughness: 0.2 })], all);
      function line(p) { var c = new T.Curve(); c.getPoint = function (u, o) { var n = p.length - 1, f = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)); return (o || new T.Vector3()).lerpVectors(p[i], p[i + 1], f - i); }; return c; }
      var pen, lines = AMP.map(function (c, i) { var pts = path(c, T.Path).getSpacedPoints(i ? 90 : 260).map(function (q) { return new T.Vector3(q.x, q.y, 0); }), cv = line(pts), seg = i ? 90 : 260, m = k.add(new T.TubeGeometry(cv, seg, 0.011, 6), k.lit({ color: col("#ffd796").multiplyScalar(1.25) }), all); m.geometry.setDrawRange(0, 0); if (!i) pen = cv; return { m: m, n: seg * 36 }; });
      /* čvorovi i ručice kao u programu za crtanje */
      var an = [], len = path(AMP[0], T.Path), L = len.getCurveLengths(), tot = L[L.length - 1]; AMP[0].slice(1).forEach(function (q, i) { an.push({ x: q[q.length - 2] * Z, y: q[q.length - 1] * Z, u: L[i] / tot }); }); an = an.filter(function (a, i) { return i % 2 === 1 || i > 18 && i < 28; });
      var nodes = new T.InstancedMesh(new T.BoxGeometry(0.05, 0.05, 0.05), k.ivory({ emissive: col("#5a4a30") }), an.length); nodes.frustumCulled = false; all.add(nodes);
      var hs = [1, 4, 9, 12, 14].map(function (i) { var a = AMP[0][i], b = AMP[0][i + 1], gx = b[0] - a[0], gy = b[1] - a[1], l = Math.hypot(gx, gy), o = new T.Group(), n = 0.34; o.position.set(a[2] * Z, a[3] * Z, 0); o.rotation.z = Math.atan2(gy, gx); k.add(new T.BoxGeometry(2 * n, 0.007, 0.007), k.lit({ color: col("#b99a68") }), o); [-n, n].forEach(function (x) { k.add(new T.SphereGeometry(0.026, 12, 8), k.gold(), o).position.x = x; }); all.add(o); return { o: o, u: L[i - 1] / tot }; });
      /* pero */
      var nib = new T.Group(), ns = new T.Shape(); ns.moveTo(0, 0); ns.quadraticCurveTo(0.03, 0.2, 0.13, 0.34); ns.lineTo(0.085, 0.52); ns.lineTo(-0.085, 0.52); ns.lineTo(-0.13, 0.34); ns.quadraticCurveTo(-0.03, 0.2, 0, 0); var hole = new T.Path(); hole.absarc(0, 0.3, 0.026, 0, Math.PI * 2, true); ns.holes.push(hole);
      var ng = new T.ExtrudeGeometry(ns, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 10 }); ng.translate(0, 0, -0.015); k.add(ng, k.gold({ roughness: 0.18 }), nib); var sl = k.add(new T.BoxGeometry(0.008, 0.26, 0.062), k.lit({ color: col("#1a0f07") }), nib); sl.position.y = 0.15; var hb = k.add(new T.CylinderGeometry(0.075, 0.1, 0.5, 24), k.coal({ roughness: 0.3 }), nib); hb.position.y = 0.76; var hc = k.add(new T.CylinderGeometry(0.103, 0.103, 0.035, 24), k.gold(), nib); hc.position.y = 0.53; all.add(nib);
      var tip = k.halo(0.5, all), v = new T.Vector3();
      return { still: 2.7, zoom: 1.07, turn: 0.3, update: function (t) {
        var p = t % P, d = io((p - 0.35) / 3.1) * 0.35 + clamp((p - 0.35) / 3.1, 0, 1) * 0.65, e = seg(p, 3.75, 4.85), bk = seg(p, 7.6, 8.35), er = seg(p, 8.2, 9.2), depth = e * (1 - bk);
        solid.visible = depth > 0.004; solid.scale.set(1, 1, Math.max(0.004, depth)); all.rotation.y = 0.62 * Math.sin(seg(p, 4.4, 7.9, function (k) { return clamp(k, 0, 1); }) * Math.PI * 2) * -1;
        lines.forEach(function (l) { var a = Math.floor(l.n / 36 * er) * 36, b = Math.ceil(l.n / 36 * d) * 36; l.m.geometry.setDrawRange(a, Math.max(0, b - a)); l.m.position.z = 0.15 * depth + 0.006 * depth; l.m.visible = b > a && depth < 0.98; });
        an.forEach(function (a, i) { var s = seg(d, a.u, a.u + 0.03, out) * (1 - seg(p, 3.6 + i * 0.012, 3.95 + i * 0.012)); o3.position.set(a.x, a.y, 0.01); o3.rotation.set(0, 0, 0); o3.scale.setScalar(Math.max(0.001, s * (1 + 0.5 * (d < a.u + 0.03 ? 1 : 0)))); o3.updateMatrix(); nodes.setMatrixAt(i, o3.matrix); }); nodes.instanceMatrix.needsUpdate = true;
        hs.forEach(function (h) { var s = seg(d, h.u - 0.01, h.u + 0.06, out) * (1 - seg(d, h.u + 0.2, h.u + 0.32)) * (1 - seg(p, 3.4, 3.7)); h.o.visible = s > 0.01; h.o.scale.set(Math.max(0.01, s), 1, 1); });
        pen.getPoint(d, v); var away = 1 - seg(p, 0, 0.35, out) + seg(p, 3.5, 4.2, inn); nib.visible = away < 0.999; nib.position.set(v.x + away * 1.5, v.y + away * 1.3, 0.03 + away * 0.6); nib.rotation.set(0.5, 0.15, -0.72); nib.scale.setScalar(1 - 0.6 * clamp(away, 0, 1)); tip.position.set(v.x, v.y, 0.02); tip.material.opacity = d > 0.001 && d < 0.999 ? 0.9 : 0;
      } };
    }

    /* Thumbnailovi: u zidu istih, jedna naslovna slika iskoči i kursor klikne baš na nju. */
    function naslovne(k) {
      var P = 4.6, tx = tex("assets/usluge/thumbnailovi.jpg"), cards = [], w = 1.06, h = w * 9 / 16, edge = k.coal(), gilt = k.gold(), i;
      for (i = 0; i < 9; i++) { var c = i % 3, r = Math.floor(i / 3), m = k.std({ map: tx, metalness: 0, roughness: 0.4, envMapIntensity: 0.25, emissiveMap: tx, emissive: new T.Color(0, 0, 0) }), o = new T.Group(); k.group.add(o); k.add(slab(w, h, 0.05, 0.05, [c / 3, 1 - (r + 1) / 3, (c + 1) / 3, 1 - r / 3]), [m, edge], o); var fr = rrect(w + 0.05, h + 0.05, 0.07), hole = rrect(w - 0.004, h - 0.004, 0.048, T.Path); fr.holes.push(hole); var fg = new T.ExtrudeGeometry(fr, { depth: 0.05, bevelEnabled: false, curveSegments: 6 }); fg.translate(0, 0, -0.022); var f = k.add(fg, gilt, o); cards.push({ o: o, m: m, f: f, x: (c - 1) * (w + 0.09), y: 1.27 + (1 - r) * (h + 0.09) }); }
      var cs = new T.Shape(); [[0, 0], [0, -0.62], [0.145, -0.49], [0.235, -0.7], [0.335, -0.655], [0.245, -0.452], [0.44, -0.44]].forEach(function (q, i) { cs[i ? "lineTo" : "moveTo"](q[0], q[1]); }); var cg = new T.ExtrudeGeometry(cs, { depth: 0.06, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.016, bevelSegments: 3 }); var cur = k.add(cg, k.ivory({ emissive: col("#4a4132") })); cur.scale.setScalar(0.62);
      var rip = k.add(new T.TorusGeometry(1, 0.02, 6, 64), k.lit({ color: col("#ffcf83").multiplyScalar(1.5), transparent: true, depthWrite: false })), glow = k.halo(1), PICK = [4, 2, 6, 1, 5, 7];
      function up(p) { return seg(p, 0.35, 1.25) * (1 - seg(p, 3.55, 4.5)); }
      return { still: 2.3, turn: 0.28, update: function (t) {
        var c = Math.floor(t / P), p = t - c * P, now = PICK[c % PICK.length], e = up(p), click = Math.exp(-Math.pow((p - 2.02) / 0.09, 2)), win = seg(p, 2.0, 2.3, out) * (1 - seg(p, 3.55, 4.2));
        cards.forEach(function (q, i) { var a = i === now ? e : 0, s = 1 + 0.72 * a - 0.05 * click * a; q.o.position.set(lerp(q.x, 0, a), lerp(q.y, 1.32, a), lerp(-0.12 * e * (i === now ? 0 : 1), 0.75, a) - 0.05 * click * a); q.o.scale.setScalar(s); q.o.rotation.set(0, -q.x * 0.1 * (1 - a) + 0.35 * Math.sin(a * Math.PI) * (q.x > 0 ? -1 : 1), 0); q.m.color.setScalar(lerp(0.34 - 0.16 * e, 0.8, a)); q.m.emissive.setScalar(a * 0.5 + 0.18 * win * a); q.f.visible = a > 0.02; q.f.scale.setScalar(lerp(0.96, 1, a)); });
        var sx = lerp(1.6, 0.6, seg(p, 0.9, 1.85)), sy = lerp(0.35, 1.12, seg(p, 0.9, 1.85)); sx = lerp(sx, 1.6, seg(p, 3.1, 4.2)); sy = lerp(sy, 0.35, seg(p, 3.1, 4.2)); cur.position.set(sx, sy, 1.0 - 0.12 * click); cur.rotation.set(-0.12, -0.2, 0.04); cur.scale.setScalar(0.62 * (1 - 0.12 * click));
        var r = clamp((p - 2.03) / 0.7, 0, 1); rip.position.set(0.6, 1.12, 0.86); rip.scale.setScalar(0.04 + 0.42 * out(r)); rip.material.opacity = p > 2.03 ? (1 - r) : 0; rip.visible = p > 2.03 && r < 1; glow.position.set(0, 1.32, 0.3); glow.scale.set(3.6, 2.5, 1); glow.material.opacity = 0.42 * e + 0.3 * win;
      } };
    }

    /* Short Form: uspravni klipovi se smenjuju kroz telefon, jedan prevlak za drugim. */
    function shortform(k) {
      var P = 1.75, M = 4, tx = tex("assets/usluge/klipovi.jpg"), w = 1.04, h = 1.98, R0 = 1.42, D = 1.22, cards = [], edge = k.coal({ roughness: 0.3 }), i;
      for (i = 0; i < 5; i++) { var m = k.std({ map: tx, emissiveMap: tx, emissive: new T.Color(0, 0, 0), metalness: 0, roughness: 0.35, envMapIntensity: 0.3 }), o = k.add(slab(w, h, 0.03, 0.09, [0, 0, 1, 1]), [m, edge]); o.userData.uv = o.geometry.attributes.uv.array.slice(); o.userData.k = -1; cards.push({ o: o, m: m }); }
      var ph = new T.Group(); k.group.add(ph); ph.position.y = 1.2; var fr = rrect(1.15, 2.12, 0.17); fr.holes.push(rrect(1.06, 2.03, 0.13, T.Path)); var fg = new T.ExtrudeGeometry(fr, { depth: 0.11, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 14 }); fg.translate(0, 0, -0.02); k.add(fg, k.gold({ roughness: 0.2 }), ph);
      var bt = k.add(slab(0.03, 0.26, 0.05, 0.01), k.gold(), ph); bt.position.set(0.6, 0.32, 0.03); var isl = k.add(slab(0.27, 0.06, 0.02, 0.029), k.lit({ color: 0x000000 }), ph); isl.position.set(0, 0.93, 0.07);
      var hs = new T.Shape(); hs.moveTo(0, -0.5); hs.bezierCurveTo(-0.62, -0.08, -0.62, 0.42, -0.27, 0.46); hs.bezierCurveTo(-0.1, 0.47, 0, 0.34, 0, 0.24); hs.bezierCurveTo(0, 0.34, 0.1, 0.47, 0.27, 0.46); hs.bezierCurveTo(0.62, 0.42, 0.62, -0.08, 0, -0.5); var hg = new T.ExtrudeGeometry(hs, { depth: 0.12, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.08, bevelSegments: 5, curveSegments: 14 }); hg.center(); var hearts = [0, 1, 2].map(function (i) { return k.add(hg, i === 1 ? k.gold() : k.std({ color: col("#e0342a"), metalness: 0.1, roughness: 0.22, envMapIntensity: 1 })); });
      return { still: 0.05, zoom: 0.96, turn: -0.42, update: function (t) {
        var c = Math.floor(t / P), p = t - c * P, s = c + seg(p, 0.75, 1.55), b = Math.round(s);
        cards.forEach(function (q, i) {
          var n = b - 2 + ((i - (b - 2)) % 5 + 5) % 5, a = (n - s) * -D, pic = ((n % M) + M) % M, o = q.o; o.visible = Math.abs(a) < 1.08;           // naredni klip dolazi odozdo
          if (o.userData.k !== pic) { o.userData.k = pic; var u = o.geometry.attributes.uv, A = u.array, B = o.userData.uv; for (var j = 0; j < A.length; j += 2) A[j] = (pic + B[j]) / M; u.needsUpdate = true; }
          var z = Math.max(0, 1 - Math.abs(a) / D); o.position.set(0, 1.2 + R0 * Math.sin(a), R0 * Math.cos(a) - R0 - 0.045); o.rotation.x = -a; o.scale.setScalar(1); z = z * z; q.m.color.setScalar(lerp(0.05, 0.75, z)); q.m.emissive.setScalar(0.6 * z);
        });
        hearts.forEach(function (m, i) { var q = ((t - i * 0.17) % P + P) % P, a = clamp((q - 0.05) / 1.35, 0, 1), sc = seg(a, 0, 0.22, out) * (1 - seg(a, 0.72, 1)); m.visible = sc > 0.01; m.scale.setScalar(Math.max(0.001, sc * [0.24, 0.17, 0.13][i])); m.position.set(0.66 + 0.2 * i + 0.08 * Math.sin(a * 6 + i * 2), 0.75 + a * (1.15 + 0.2 * i), 0.34 - 0.1 * i); m.rotation.set(0, Math.sin(a * 5 + i) * 0.6, -0.12 + 0.24 * (i % 2)); });
      } };
    }

    var SCENE = [montaza, animacije, longform, dizajn, naslovne, shortform], built = [], cur = null, old = null, sw = null, queue = [], qT = 0;
    function build(i) { if (built[i]) return built[i]; var g3 = new T.Group(), k = Kit(g3), a = SCENE[i % SCENE.length](k); a.group = g3; a.side = k.side; a.flat = k.flat; a.t = 0; g3.visible = false; actors.add(g3); built[i] = a; a.update(a.still); return a; }

    /* ---------- kadar: predmet uvek staje u slobodan prostor iznad teksta ---------- */
    var fr = { d: 12, x: 0, y: 0 }, el = 0.16;
    function layout() {
      W = root.clientWidth; H = root.clientHeight; if (!W || !H) return; var o = root.getBoundingClientRect(), a = area.getBoundingClientRect(), k = Math.min(a.width / (W < H ? 3.7 : 4.5), a.height / 3.1), dpr = R.getPixelRatio(), low = H - (a.bottom - o.top);
      sights.count = W < H ? 10 : 16;                                  // na telefonu prednje oznake ne ulaze u naslov
      if (W < H) uL.uEdge.value.set((low + a.height * 0.13) * dpr, (low - 4) * dpr); else uL.uEdge.value.set(-1, -2);
      cam.aspect = W / H; fr.d = H / (2 * Math.tan(cam.fov / 2 * Math.PI / 180) * k); fr.x = (a.left - o.left + a.width / 2) / W * 2 - 1; fr.y = 1 - (a.top - o.top + a.height / 2) / H * 2; dirty = true;
    }
    var intro = 1, sway = 0, ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    if (!calm) addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") { ptr.tx = e.clientX / innerWidth * 2 - 1; ptr.ty = e.clientY / innerHeight * 2 - 1; } });
    function camera(dt) {
      ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 3); ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 3); turn.v += (turn.to - turn.v) * Math.min(1, dt * 7);
      var settle = sw ? io(sw.t / sw.dur) : 1, base = cur ? cur.turn : 0, from = sw && old ? old.turn : base; sway = lerp(from, base, settle);
      var az = sway + Math.sin(clock * 0.31) * 0.1 + ptr.x * 0.12 + turn.v + intro * 0.5, e = el + Math.sin(clock * 0.23) * 0.015 + ptr.y * 0.03 + intro * 0.16, zm = lerp(sw && old ? old.zoom || 1 : (cur && cur.zoom) || 1, (cur && cur.zoom) || 1, settle), d = fr.d / zm * (1 + intro * 0.22 + (sw ? 0.07 * Math.sin(Math.PI * settle) : 0));
      cam.position.set(Math.sin(az) * Math.cos(e) * d, 1.05 + Math.sin(e) * d, Math.cos(az) * Math.cos(e) * d); cam.lookAt(0, 1.05, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] = -fr.x; cam.projectionMatrix.elements[9] = -fr.y; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    }
    function show(i, dir, now) {
      if (sw) { if (old) old.group.visible = false; sw = null; }
      old = cur; cur = build(i); cur.group.visible = true; cur.t = calm ? cur.still : 0; dirty = true;
      if (now || calm || !old || old === cur) { if (old && old !== cur) old.group.visible = false; old = null; cur.side.normal.set(1, 0, 0); cur.side.constant = 99; wipe.visible = false; return; }
      sw = { t: 0, dur: 1.05, dir: dir };
    }
    function render() {
      R.autoClear = false; R.setClearColor(BLACK, 1); R.clear();
      /* odraz */
      front.visible = false; back.visible = true; actors.scale.y = -1; built.forEach(function (a) { if (a) a.flat.forEach(function (p) { p.normal.y *= -1; }); }); key.intensity = 1.2; R.render(scene, cam);
      R.clearDepth(); actors.scale.y = 1; built.forEach(function (a) { if (a) a.flat.forEach(function (p) { p.normal.y *= -1; }); }); front.visible = true; back.visible = false; key.intensity = 2.1; R.render(scene, cam); R.autoClear = true;
    }
    var v = new T.Vector3();
    world = { layout: layout, show: show, dirty: function () { dirty = true; if (on) layout(); },
      enter: function () { layout(); intro = calm ? 0 : 1; clock = 0; build(active); show(active, 1, true); queue = calm ? [] : [1, 2, 3, 4, 5].map(function (d) { return (active + d) % N; }).filter(function (i) { return !built[i]; }); qT = 1.6; },
      frame: function (dt) {
        if (calm) { if (dirty) { dirty = false; cur.update(cur.still); camera(0.016); render(); } return; }
        clock += dt; intro += (0 - intro) * Math.min(1, dt * 2.4); if (intro < 0.0005) intro = 0;
        cur.t += dt; cur.update(cur.t); if (old) { old.t += dt; old.update(old.t); }
        camera(dt);
        if (sw) {
          sw.t += dt; var e = io(sw.t / sw.dur), x = lerp(2.45, -2.45, e); v.set(Math.cos(sway), 0, -Math.sin(sway)).multiplyScalar(sw.dir); cur.side.normal.copy(v); cur.side.constant = -x; old.side.normal.copy(v).negate(); old.side.constant = x;
          wipe.visible = true; wipe.position.set(v.x * x, 1.35, v.z * x); wipe.rotation.y = sway; var a = Math.sin(Math.PI * clamp(sw.t / sw.dur, 0, 1)); wl.material.opacity = a; wc.material.opacity = a; wLight.intensity = 3 * a;
          if (sw.t >= sw.dur) { old.group.visible = false; old = null; sw = null; wipe.visible = false; wLight.intensity = 0; cur.side.normal.set(1, 0, 0); cur.side.constant = 99; }
        }
        render();
        /* ostale scene se pripreme u pozadini, jedna po jedna, da promena ne zastane */
        if (queue.length && !sw && (qT -= dt) < 0) { qT = 0.35; var b = build(queue.shift()); b.group.visible = true; R.compile(scene, cam); b.group.visible = b === cur; }
      }
    };
  }

  function enter() { on = true; root.scrollTop = 0; select(active, true); if (world) world.enter(); }
  document.addEventListener("lynx:enter", function (e) { if (e.detail.id === "usluge") enter(); });
  document.addEventListener("lynx:leave", function (e) { if (e.detail.id === "usluge") on = false; });
  new ResizeObserver(function () { if (on && world) world.layout(); }).observe(area);
  g.LynxServices = { attach: attach, frame: function (dt) { if (on && world) world.frame(dt); }, redraw: function () { if (world) world.dirty(); }, select: select, get active() { return on && !!world; } };
})(window);
