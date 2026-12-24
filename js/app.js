/* Lynx Produkcija — imerzivno 3D iskustvo (Three.js + GSAP). Scene: intro → hub → usluge / radovi / kontakt. */
(function () {
'use strict';
var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function T(s) { return reduce ? 0.01 : s; }
function $(s) { return document.querySelector(s); }
function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
function M() { return innerWidth < 820; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function sstep(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }
var lowEnd = M() || (navigator.hardwareConcurrency || 8) <= 4;
var cfg = window.LYNX_CONFIG || {};
/* ---------- sadržaj (jedan izvor: js/content.js) ---------- */
var C = window.LYNX_CONTENT || null;
C = C || {}; C.texts = C.texts || {}; C.contact = C.contact || {}; C.social = C.social || {}; C.services = C.services || []; C.projects = C.projects || [];
var SVD = ['Montaža', '3D Animacije', 'Long Form', 'Grafički dizajn', 'Thumbnailovi', 'Short Form'];
var CATS = ['Montaža', '3D Animacije', 'Long Form', 'Grafički dizajn', 'Thumbnailovi', 'Short Form'];
var CATC = { 'Montaža': '#9b7bff', '3D Animacije': '#19d3a2', 'Long Form': '#3d9bff', 'Grafički dizajn': '#ff4fa3', 'Thumbnailovi': '#ffc233', 'Short Form': '#ff6b35' };
function svc(j) { var s = C.services[j] || {}; return { name: s.name || SVD[j], desc: s.desc || '', content: s.content || '', image: s.image || '', video: s.video || '' }; }
function telHref(s) { return 'tel:+381' + String(s).replace(/\D/g, '').replace(/^0/, ''); }
function bindContent() {
  var t = C.texts, ct = C.contact, so = C.social;
  function set(id, v) { var e = $(id); if (e && v) e.textContent = v; }
  set('#t-title', t.heroTitle); set('#t-hl', t.heroHighlight); set('#t-sub', t.heroSub); set('#t-start', t.startBtn);
  set('#c-title', t.contactTitle); set('#c-hl', t.contactHighlight); set('#c-send', t.sendBtn); set('#c-handle', ct.handle);
  var ch = $('#c-handle'); if (ch && ct.handle) { if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ct.handle)) ch.href = 'mailto:' + ct.handle; else ch.removeAttribute('href'); }
  [0, 1].forEach(function (i) { var e = $('#c-p' + (i + 1)), p = (ct.phones || [])[i]; if (e && p) { e.textContent = p; e.href = telHref(p); } });
  if (so.instagram) $('#s-ig').href = so.instagram; if (so.tiktok) $('#s-tt').href = so.tiktok;
}
bindContent();

/* ---------- renderer ---------- */
var cv = $('#gl'), R;
try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: !lowEnd, powerPreference: 'high-performance' }); }
catch (e) { document.body.classList.add('nogl'); return; }
R.setPixelRatio(Math.min(devicePixelRatio || 1, lowEnd ? 1.5 : 2));
R.setSize(innerWidth, innerHeight, false);
R.outputEncoding = THREE.sRGBEncoding;
R.toneMapping = THREE.ACESFilmicToneMapping;
R.toneMappingExposure = 1.15;
var scene = new THREE.Scene();
scene.background = new THREE.Color(0x05040a);
scene.fog = new THREE.FogExp2(0x070615, 0.03);
var camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 120);
function fixCam() { camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 64 : 50; camera.updateProjectionMatrix(); }
fixCam();

var comp = null, bloom = null, ditherPass = null;
if (!lowEnd && THREE.EffectComposer) {
  comp = new THREE.EffectComposer(R);
  comp.addPass(new THREE.RenderPass(scene, camera));
  bloom = new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.62, 0.55, 0.22);
  comp.addPass(bloom);
  comp.addPass(new THREE.ShaderPass(THREE.GammaCorrectionShader));
  ditherPass = new THREE.ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D tDiffuse;uniform float uT;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec4 c=texture2D(tDiffuse,vUv);float n=h(gl_FragCoord.xy+uT)-.5;gl_FragColor=vec4(c.rgb+n/220.,c.a);}' });
  comp.addPass(ditherPass);
}

/* ---------- okruženje (reflekcije) ---------- */
function makeEnv() {
  var c = document.createElement('canvas'); c.width = 512; c.height = 256;
  var g = c.getContext('2d'), bg = g.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#0b0a24'); bg.addColorStop(0.55, '#05040a'); bg.addColorStop(1, '#120a05');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 256);
  function blob(x, y, r, col) { var rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, 512, 256); }
  blob(120, 90, 90, 'rgba(255,150,40,1)'); blob(330, 70, 70, 'rgba(120,80,255,.9)'); blob(450, 150, 80, 'rgba(40,110,255,.7)'); blob(230, 200, 60, 'rgba(255,90,30,.7)');
  var t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.encoding = THREE.sRGBEncoding;
  var pm = new THREE.PMREMGenerator(R), e = pm.fromEquirectangular(t).texture; t.dispose(); pm.dispose(); return e;
}
scene.environment = makeEnv();
function dotTex() {
  var c = document.createElement('canvas'); c.width = c.height = 64;
  var g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
var dot = dotTex();

/* ---------- svetla ---------- */
scene.add(new THREE.AmbientLight(0x3a2a7a, 0.45));
var key = new THREE.PointLight(0xff8a00, 2.2, 24); key.position.set(3, 3, 5); scene.add(key);
var rimP = new THREE.PointLight(0x6a3df0, 2.2, 24); rimP.position.set(-5, 2, -3); scene.add(rimP);
var rimB = new THREE.PointLight(0x1d4fd8, 1.6, 24); rimB.position.set(5, -1, -4); scene.add(rimB);

/* ---------- čestice ---------- */
var NP = lowEnd ? 380 : 950, pp = new Float32Array(NP * 3), pc = new Float32Array(NP * 3);
var pcols = [[1, 0.78, 0.3], [1, 0.5, 0.1], [0.6, 0.5, 1], [0.9, 0.95, 1]];
for (var i = 0; i < NP; i++) {
  var th = Math.random() * 6.283, ph = Math.acos(2 * Math.random() - 1), rr = 3.5 + Math.pow(Math.random(), 0.7) * 15;
  pp[i * 3] = Math.sin(ph) * Math.cos(th) * rr; pp[i * 3 + 1] = Math.cos(ph) * rr * 0.7; pp[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * rr;
  var cc = pcols[i % 4], k = 0.45 + Math.random() * 0.55; pc[i * 3] = cc[0] * k; pc[i * 3 + 1] = cc[1] * k; pc[i * 3 + 2] = cc[2] * k;
}
var pg = new THREE.BufferGeometry();
pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
var pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.07, map: dot, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
scene.add(pts);

/* ---------- pod ---------- */
var floorG = new THREE.Group(); floorG.position.y = -2.4; scene.add(floorG);
var grid = new THREE.GridHelper(44, 44, 0x3a2060, 0x1d1038); grid.material.transparent = true; grid.material.opacity = 0.26; floorG.add(grid);
var glowC = document.createElement('canvas'); glowC.width = glowC.height = 128; var gg = glowC.getContext('2d'), gr0 = gg.createRadialGradient(64, 64, 0, 64, 64, 64); gr0.addColorStop(0, 'rgba(255,170,80,.5)'); gr0.addColorStop(0.4, 'rgba(255,140,60,.16)'); gr0.addColorStop(1, 'rgba(255,120,40,0)'); gg.fillStyle = gr0; gg.fillRect(0, 0, 128, 128);
var disc = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glowC), transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
disc.rotation.x = -Math.PI / 2; disc.position.y = 0.02; floorG.add(disc);

/* ---------- centralni objekat ---------- */
var hero = new THREE.Group(), spin = new THREE.Group(); hero.add(spin); scene.add(hero);
var coreMat = new THREE.MeshStandardMaterial({ color: 0x1a0f08, metalness: 1, roughness: 0.2, emissive: 0xff6a00, emissiveIntensity: 0.35, flatShading: true, envMapIntensity: 1.8 });
var core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), coreMat); spin.add(core);
var wireMat = new THREE.LineBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0.45 });
spin.add(new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.32, 1)), wireMat));
var coreLight = new THREE.PointLight(0xff8a00, 2.2, 14); hero.add(coreLight);
var sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xff8a20, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sunHalo.scale.set(5.4, 5.4, 1); hero.add(sunHalo);

var ring = new THREE.Group(); ring.rotation.x = 0.3; hero.add(ring);
var ringIn = new THREE.Group(); ring.add(ringIn);
var pal = [0xff8a00, 0x7a4dff, 0xffc233, 0x2f6bff];
var fb = new THREE.BoxGeometry(0.78, 0.5, 0.05), fe = new THREE.EdgesGeometry(fb), fpl = new THREE.PlaneGeometry(0.68, 0.4);
var frameMat = new THREE.MeshStandardMaterial({ color: 0x140d09, metalness: 0.9, roughness: 0.3, envMapIntensity: 1.2 });
var edgeMat = new THREE.LineBasicMaterial({ color: 0xffc233, transparent: true, opacity: 0.8 });
var NF = 22, frames = [];
for (i = 0; i < NF; i++) {
  var a = i / NF * Math.PI * 2, g = new THREE.Group();
  g.position.set(Math.cos(a) * 2.9, 0, Math.sin(a) * 2.9);
  g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a));
  var body = new THREE.Mesh(fb, frameMat), em = ([0, 4, 7, 11, 15, 18].indexOf(i) >= 0) ? edgeMat.clone() : edgeMat; g.add(body); g.add(new THREE.LineSegments(fe, em)); g.userData = { body: body, edge: em };
  var scr = new THREE.Mesh(fpl, new THREE.MeshBasicMaterial({ color: pal[i % 4], transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, fog: false }));
  scr.position.z = 0.03; g.add(scr);
  var scr2 = scr.clone(); scr2.position.z = -0.03; g.add(scr2); ringIn.add(g); frames.push(g);
}
/* nazivi usluga: tekst na spoljnoj strani šest POSTOJEĆIH pravougaonika (geometrija panela se ne menja) */
var SVF = [0, 4, 7, 11, 15, 18], decals = [], txtA = { v: 0 };
function decalTex(j, tex) {
  var c = tex ? tex.image : document.createElement('canvas'); c.width = 680; c.height = 400; var g = c.getContext('2d');
  g.clearRect(0, 0, 680, 400); g.textAlign = 'center'; g.textBaseline = 'middle';
  var s = 92; g.font = '800 ' + s + 'px Sora,Manrope,sans-serif'; var w = g.measureText(svc(j).name).width; if (w > 580) { s = Math.floor(s * 580 / w); g.font = '800 ' + s + 'px Sora,Manrope,sans-serif'; }
  g.shadowColor = 'rgba(255,255,255,.7)'; g.shadowBlur = 16; g.fillStyle = '#1a0f2e'; g.fillText(svc(j).name, 340, 205);
  g.shadowBlur = 0; g.fillText(svc(j).name, 340, 205);
  if (tex) { tex.needsUpdate = true; return tex; } var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
}
SVF.forEach(function (fi0, j) {
  var fi = SVF[(6 - j) % 6];
  var mat = new THREE.MeshBasicMaterial({ map: decalTex(j), transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false });
  var d = new THREE.Mesh(fpl, mat); d.position.z = -0.036; d.rotation.y = Math.PI; d.userData.j = j; frames[fi].add(d); decals.push(d);
  var mat2 = new THREE.MeshBasicMaterial({ map: mat.map, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false }); var d2 = new THREE.Mesh(fpl, mat2); d2.position.z = 0.036; d2.userData.j = j; frames[fi].add(d2); decals.push(d2);
});
var svBodies = [], svEdges = [], svFrame = [], svHv = [];
for (var jj = 0; jj < 6; jj++) { var fr = frames[SVF[(6 - jj) % 6]]; svFrame.push(fr); svBodies.push(fr.userData.body); svEdges.push(fr.userData.edge); svHv.push({ v: 0 }); }
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { decals.forEach(function (d) { decalTex(d.userData.j, d.material.map); }); });

/* sateliti = šest usluga */
var svcCols = [0x9b7bff, 0x19d3a2, 0x3d9bff, 0xff4fa3, 0xffc233, 0xff6b35];
var sgeo = [new THREE.BoxGeometry(0.7, 0.52, 0.14), new THREE.IcosahedronGeometry(0.42, 0), new THREE.BoxGeometry(1, 0.5, 0.08), new THREE.TorusKnotGeometry(0.28, 0.09, 64, 8), new THREE.BoxGeometry(0.82, 0.5, 0.05), new THREE.BoxGeometry(0.38, 0.68, 0.06)];
var sats = new THREE.Group(); hero.add(sats); var sat = [];
for (i = 0; i < 6; i++) {
  var sm = new THREE.Mesh(sgeo[i], new THREE.MeshStandardMaterial({ color: svcCols[i], metalness: 0.55, roughness: 0.25, emissive: svcCols[i], emissiveIntensity: 0.16, envMapIntensity: 0.9 }));
  var sa = i / 6 * Math.PI * 2; sm.position.set(Math.cos(sa) * 2.3, Math.sin(i * 1.3) * 0.5, Math.sin(sa) * 2.3);
  sm.scale.setScalar(0); sm.userData = { h: 0 }; sats.add(sm); sat.push(sm);
}

/* ---------- stanja scena ---------- */
var cam = { x: 0, y: 0.5, z: 8.6, lx: 0, ly: 0.8, lz: 0 };
var fx = { ring: 1, glow: 0.4, light: 2.4, wire: 0.45, sat: 0, gal: 0, rs: 0.12 };
function S(n) {
  var m = M();
  return {
    intro: { c: [0, 0.5, m ? 10.5 : 8.6], l: [0, 0.5, 0], h: m ? [0, -1.7, 0] : [3.3, 0.1, 0], s: m ? 0.55 : 0.78, fx: { ring: 1, glow: 0.4, light: 2.4, wire: 0.45, sat: 0, gal: 0, rs: 0.12 } },
    hub: { c: [0, 0.5, m ? 9.5 : 7.4], l: [0, 0.3, 0], h: [0, m ? 0.6 : 0.15, 0], s: m ? 0.6 : 1, fx: { ring: 1, glow: 0.4, light: 2.4, wire: 0.45, sat: 0, gal: 0, rs: 0.12 } },
    usluge: { c: [0, 0.5, m ? 9.5 : 7.4], l: [0, 0.3, 0], h: [0, m ? 0.6 : 0.15, 0], s: m ? 0.6 : 1, fx: { ring: 1, glow: 0.4, light: 2.4, wire: 0.45, sat: 0, gal: 0, rs: 0 } },
    radovi: { c: [0, 0, 0], l: [0, 0, -10], h: m ? [0, 0.6, 0] : [0, 0.15, 0], s: 0.01, fx: { ring: 1, glow: 0.4, light: 2.4, wire: 0.45, sat: 0, gal: 1, rs: 0.2 } },
    kontakt: { c: [0, 0.4, m ? 9.2 : 6.4], l: [0, 0.2, 0], h: m ? [0, 3.5, 0] : [-2.1, 0.1, 0], s: m ? 0.55 : 1.15, fx: { ring: 1.3, glow: 0.4, light: 2.4, wire: 0.45, sat: 0, gal: 0, rs: 0.1 } }
  }[n];
}
(function(){var s0=S('intro');hero.position.set(s0.h[0],s0.h[1],s0.h[2]);hero.scale.setScalar(s0.s);cam.x=s0.c[0];cam.y=s0.c[1];cam.z=s0.c[2];cam.lx=s0.l[0];cam.ly=s0.l[1];cam.lz=s0.l[2];})();

/* ---------- galerija (Radovi) ---------- */
var THs = [], gal = null, items = [], panels = [], galMode = false, yaw = 0, yawT = 0, hov = -1, GR = 5.0, STEP = 0.7854, maxYaw = 1;
var raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2();
function spread(list) {
  var l = list.slice(), n = l.length; if (n < 3) return l;
  for (var i = 1; i < n; i++) if (l[i].category === l[i - 1].category) { for (var j = i + 1; j < n; j++) if (l[j].category !== l[i - 1].category) { l.splice(i, 0, l.splice(j, 1)[0]); break; } }
  if (l[n - 1].category === l[0].category) { var last = l.pop(); for (var k = 1; k < l.length; k++) if (l[k].category !== last.category && l[k - 1].category !== last.category) { l.splice(k, 0, last); last = null; break; } if (last) l.push(last); }
  return l;
}
function projects() { return spread(C.projects.map(function (p) { return { title: p.title || 'Bez naziva', category: p.category || '', desc: p.desc || '', src: p.video || '', image: p.thumb || '', ratio: p.ratio, c: CATC[p.category] || '#ff8a00' }; })); }
function phTex(p, w, h) {
  var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d');
  var gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, p.c); gr.addColorStop(0.55, '#120c1e'); gr.addColorStop(1, '#05040a');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.globalAlpha = 0.12; g.strokeStyle = '#fff'; g.lineWidth = 1;
  for (var x = 0; x < w; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (var y = 0; y < h; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = '#fff'; g.textBaseline = 'top';
  var s = Math.round(w / 15);
  g.font = '700 ' + s + 'px Sora,sans-serif'; g.fillText(p.title, w * 0.07, h * 0.62, w * 0.86);
  g.font = '600 ' + Math.round(s * 0.45) + 'px Sora,sans-serif'; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText(p.category.toUpperCase(), w * 0.07, h * 0.52);
  g.fillStyle = '#ffd23f'; g.fillText('USKORO', w * 0.07, h * 0.82);
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; var m = w * 0.04, L = w * 0.06;
  [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]].forEach(function (q) { g.beginPath(); g.moveTo(q[0] + q[2] * L, q[1]); g.lineTo(q[0], q[1]); g.lineTo(q[0], q[1] + q[3] * L); g.stroke(); });
  var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
}
function dims(r) { return r === '9:16' ? [1.5, 2.67] : [3.0, 1.69]; }
function sizePanel(P, w, h) {
  P.userData.w = w; P.userData.h = h;
  P.userData.back.geometry.dispose(); P.userData.back.geometry = new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.06);
  P.userData.scr.geometry.dispose(); P.userData.scr.geometry = new THREE.PlaneGeometry(w, h);
  P.userData.halo.geometry.dispose(); P.userData.halo.geometry = new THREE.PlaneGeometry(w + 1.1, h + 1.1);
}
function buildGal() {
  items = projects(); gal = new THREE.Group(); gal.visible = false; scene.add(gal);
  var n = items.length; STEP = Math.PI * 2 / n;
  var gap = 0.45, ws = items.map(function (it) { return dims(it.ratio)[0]; }), Ltot = 0; ws.forEach(function (w) { Ltot += w + gap; }); GR = Ltot / (2 * Math.PI);
  var acc = 0; THs = ws.map(function (w) { var c0 = (acc + w / 2) / GR; acc += w + gap; return c0; }); var th0 = THs[0]; THs = THs.map(function (v) { return v - th0; });
  items.forEach(function (it, i) {
    var P = new THREE.Group(), d = dims(it.ratio), th = THs[i];
    var back = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.06), new THREE.MeshStandardMaterial({ color: 0x120c08, metalness: 0.9, roughness: 0.3, emissive: 0x442200, emissiveIntensity: 0.4 }));
    var mat = new THREE.MeshBasicMaterial({ toneMapped: false, fog: false });
    var scr = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); scr.position.z = 0.035;
    var halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: dot, color: new THREE.Color(it.c), transparent: true, opacity: 0.17, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); halo.position.z = -0.08;
    P.add(halo); P.add(back); P.add(scr);
    P.userData = { i: i, back: back, scr: scr, halo: halo, hv: 0, th: th, y0: (i % 2 ? 0.28 : -0.12), mat: mat, video: null };
    back.userData.idx = i;
    sizePanel(P, d[0], d[1]);
    mat.map = phTex(it, d[1] > d[0] ? 360 : 640, d[1] > d[0] ? 640 : 360);
    if (it.image) new THREE.TextureLoader().load(it.image, function (t) { t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; P.userData.imgTex = t; mat.map = t; mat.needsUpdate = true; });
    if (it.src) attachVideo(P, it);
    P.position.set(Math.sin(th) * GR, P.userData.y0, -Math.cos(th) * GR); P.rotation.y = -th; P.scale.setScalar(0.001);
    gal.add(P); panels.push(P);
  });
}
function attachVideo(P, it) {
  var v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous'; v.src = it.src;
  P.userData.video = v;
  v.addEventListener('loadeddata', function () {
    try {
      if (!it.ratio) { var r = v.videoWidth / v.videoHeight; var d = r < 1 ? dims('9:16') : dims('16:9'); sizePanel(P, d[0], d[1]); it.ratio = r < 1 ? '9:16' : '16:9'; }
      v.currentTime = 0.1;
      var vt = new THREE.VideoTexture(v); vt.encoding = THREE.sRGBEncoding; vt.minFilter = THREE.LinearFilter; vt.generateMipmaps = false;
      P.userData.vt = vt; if (!P.userData.imgTex) { P.userData.mat.map = vt; P.userData.mat.needsUpdate = true; }
      v.addEventListener('seeked', function () { vt.needsUpdate = true; });
    } catch (e) { /* ostaje placeholder */ }
  });
}
function angAt(k) { var n = THs.length || 1; return THs[((k % n) + n) % n] + Math.PI * 2 * Math.floor(k / n); }
function nearestK(y) { var n = THs.length || 1, k0 = Math.floor(y / (Math.PI * 2)) * n, best = k0, bd = 1e9; for (var k = k0 - n; k <= k0 + 2 * n; k++) { var d = Math.abs(angAt(k) - y); if (d < bd) { bd = d; best = k; } } return best; }
function pick(e) {
  if (!gal) return -1;
  ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  var hit = raycaster.intersectObjects(panels.map(function (p) { return p.userData.back; }), false);
  return hit.length ? hit[0].object.userData.idx : -1;
}
var tip = $('#tip');
function setHover(i, e) {
  if (i !== hov) {
    if (hov >= 0) { gsap.to(panels[hov].userData, { hv: 0, duration: 0.5, ease: 'power3.out' }); var pv = panels[hov].userData.video; if (pv) pv.pause(); var pu = panels[hov].userData; if (pu.imgTex) { pu.mat.map = pu.imgTex; pu.mat.needsUpdate = true; } }
    hov = i;
    if (i >= 0) { gsap.to(panels[i].userData, { hv: 1, duration: 0.6, ease: 'power3.out' }); var nv = panels[i].userData.video; if (nv && panels[i].userData.vt) { panels[i].userData.mat.map = panels[i].userData.vt; panels[i].userData.mat.needsUpdate = true; } if (nv) { var pr = nv.play(); if (pr && pr.catch) pr.catch(function () {}); } tip.innerHTML = '<small>' + items[i].category + '</small>' + items[i].title; tip.classList.add('on'); cv.style.cursor = 'pointer'; }
    else { tip.classList.remove('on'); cv.style.cursor = ''; }
  }
  if (i >= 0 && e) tip.style.transform = 'translate(' + (e.clientX + 14) + 'px,' + (e.clientY + 14) + 'px)';
}
var modal = $('#modal'), mbox = $('#mbox');
function openProject(i) {
  var it = items[i]; mbox.innerHTML = '';
  if (it.src) { var v = document.createElement('video'); v.src = it.src; v.controls = true; v.autoplay = true; v.playsInline = true; mbox.appendChild(v); }
  else if (it.image) { var im = document.createElement('img'); im.className = 'big'; im.src = it.image; im.alt = it.title; mbox.appendChild(im); }
  else { var d = document.createElement('div'); d.className = 'ph'; d.innerHTML = '<img src="assets/logo.png" alt=""><br>Ovaj projekat stiže uskoro.'; mbox.appendChild(d); }
  var h = document.createElement('h3'); h.textContent = it.title; var s = document.createElement('small'); s.textContent = it.category; mbox.appendChild(h); mbox.appendChild(s);
  if (it.desc) { var p = document.createElement('p'); p.textContent = it.desc; mbox.appendChild(p); }
  panels.forEach(function (p) { if (p.userData.video) p.userData.video.pause(); });
  modal.classList.add('on'); modal.setAttribute('aria-hidden', 'false');
}
function openService(j) {
  var s = svc(j); mbox.innerHTML = '';
  if (s.video) { var v = document.createElement('video'); v.src = s.video; v.controls = true; v.autoplay = true; v.muted = true; v.playsInline = true; mbox.appendChild(v); }
  else if (s.image) { var im = document.createElement('img'); im.className = 'big'; im.src = s.image; im.alt = s.name; mbox.appendChild(im); }
  var h = document.createElement('h3'); h.textContent = s.name; mbox.appendChild(h);
  if (s.desc) { var p = document.createElement('p'); p.textContent = s.desc; mbox.appendChild(p); }
  if (s.content) { var p2 = document.createElement('p'); p2.className = 'long'; p2.textContent = s.content; mbox.appendChild(p2); }
  var b = document.createElement('button'); b.className = 'cta'; b.innerHTML = '<span></span> <i>→</i>'; b.firstChild.textContent = C.texts.sendBtn || 'Pošalji upit'; b.onclick = function () { closeModal(); go('kontakt'); }; mbox.appendChild(b);
  modal.classList.add('on'); modal.setAttribute('aria-hidden', 'false');
}
function closeModal() { modal.classList.remove('on'); modal.setAttribute('aria-hidden', 'true'); var v = mbox.querySelector('video'); if (v) v.pause(); setTimeout(function () { mbox.innerHTML = ''; }, 400); }
$('#mclose').onclick = closeModal; modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

var svH = -1;
function svPick(e) { ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); raycaster.setFromCamera(ndc, camera); var hit = raycaster.intersectObjects(svBodies, false); return hit.length ? svBodies.indexOf(hit[0].object) : -1; }
function svHover(j) { if (j === svH) return; if (svH >= 0) gsap.to(svHv[svH], { v: 0, duration: 0.45, ease: 'power2.out' }); svH = j; if (j >= 0) gsap.to(svHv[j], { v: 1, duration: 0.5, ease: 'power2.out' }); cv.style.cursor = j >= 0 ? 'pointer' : ''; }
/* ---------- unos: miš, dodir, točkić, tastatura ---------- */
var mx = 0, my = 0, smx = 0, smy = 0, drag = false, lx = 0, moved = 0;
var downIdx = -1, svDown = -1;
cv.addEventListener('pointerdown', function (e) { downIdx = (cur === 'radovi' && galMode) ? pick(e) : -1; svDown = (cur === 'usluge' && ub.v > 0.6) ? svPick(e) : -1; drag = true; lx = e.clientX; moved = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
cv.addEventListener('pointermove', function (e) {
  mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1;
  if (drag) { var dx = e.clientX - lx; lx = e.clientX; moved += Math.abs(dx); if (moved >= 6) { if (cur === 'radovi' && galMode) yawT -= dx * 0.0045; else if (cur === 'usluge') spT -= dx * 0.006; } }
  else if (cur === 'radovi' && galMode && e.pointerType === 'mouse') setHover(pick(e), e);
  else if (cur === 'usluge' && ub.v > 0.8 && e.pointerType === 'mouse') svHover(svPick(e));
});
cv.addEventListener('pointerup', function (e) {
  if (cur !== 'usluge' || ub.v < 0.6 || moved >= 6 || modal.classList.contains('on')) return;
  var j = svDown; if (j < 0) return;
  var cj = ((Math.round(spT) % 6) + 6) % 6, dd = (((j - cj) % 6) + 6) % 6; if (dd > 3) dd -= 6; spT = Math.round(spT) + dd; openService(j);
});
cv.addEventListener('pointerup', function (e) { drag = false; if (cur === 'usluge') spT = Math.round(spT); if (cur === 'radovi' && galMode && moved >= 6) yawT = angAt(nearestK(yawT)); if (cur === 'radovi' && galMode && moved < 6 && !modal.classList.contains('on')) { var i = downIdx; if (i >= 0) openProject(i); } });
cv.addEventListener('pointerleave', function () { if (hov >= 0) setHover(-1); svHover(-1); });
cv.addEventListener('wheel', function (e) { if (cur === 'usluge') { spT += (e.deltaY + e.deltaX) * 0.0015; clearTimeout(svSnap); svSnap = setTimeout(function () { spT = Math.round(spT); }, 140); } if (cur === 'radovi' && galMode) { yawT += (e.deltaY + e.deltaX) * 0.0015; clearTimeout(svSnap); svSnap = setTimeout(function () { yawT = angAt(nearestK(yawT)); }, 160); } }, { passive: true });
function nudge(d) { if (cur === 'usluge') { spT = Math.round(spT) + d; return; } if (cur === 'radovi' && galMode) yawT = angAt(nearestK(yawT) + d); }
$('#gprev').onclick = function () { nudge(-1); }; $('#gnext').onclick = function () { nudge(1); };
addEventListener('keydown', function (e) {
  if (e.key === 'Escape') { if (modal.classList.contains('on')) closeModal(); else if (started && cur !== 'radovi') go('radovi'); }
  else if (e.key === 'ArrowLeft') nudge(-1); else if (e.key === 'ArrowRight') nudge(1);
});

/* ---------- prelazi ---------- */
var cur = 'intro', started = false;
var gm = { v: 0 }, sunS = { v: 1 }, settle = { v: 0 }, tmpv = new THREE.Vector3(), qq = new THREE.Quaternion(), uu = new THREE.Vector3(), ub = { v: 0 }, sp = 0, spT = 0, sv = 0, svSnap = 0, hw = new THREE.Vector3(), fp = new THREE.Vector3(), fo = new THREE.Vector3(), svPos = new THREE.Vector3(), svLook = new THREE.Vector3();
function svA(j) { var n = Math.floor(j / 6), r = ((j % 6) + 6) % 6; return (r === 0 ? 0 : SVF[6 - r] / NF * Math.PI * 2 - Math.PI * 2) - n * Math.PI * 2; }
function svAng(s) { var j = Math.floor(s), f = s - j; return svA(j) + (svA(j + 1) - svA(j)) * f; }
function svcCam() {
  hero.updateMatrixWorld(true); var a = svAng(sp);
  fp.set(Math.cos(a) * 2.9, 0, Math.sin(a) * 2.9); ringIn.localToWorld(fp); hero.getWorldPosition(hw);
  fo.subVectors(fp, hw); fo.y = 0; var hd = fo.length() || 1; fo.divideScalar(hd);
  var dd = (M() ? 2.4 : 1.6) * hero.scale.x * Math.max(0.3, fx.ring);
  svPos.copy(fp).addScaledVector(fo, dd); svPos.y += 0.1 * hero.scale.x; svLook.copy(fp).lerp(hw, 0.22);
  if (settle.v > 0.001) { tmpv.subVectors(svPos, svLook).normalize(); svPos.addScaledVector(tmpv, 0.55 * settle.v * hero.scale.x); }
}
function flash() { /* svetlo je isto u svim scenama */ }
function applyNow(s) {
  cam.x = s.c[0]; cam.y = s.c[1]; cam.z = s.c[2]; cam.lx = s.l[0]; cam.ly = s.l[1]; cam.lz = s.l[2];
  hero.position.set(s.h[0], s.h[1], s.h[2]); hero.scale.setScalar(s.s); for (var k in s.fx) fx[k] = s.fx[k];
}
function applyScene(n, d) {
  var s = S(n);
  gsap.killTweensOf([cam, hero.position, hero.scale, fx, sunS, gm]);
  gsap.to(gm, { v: n === 'radovi' ? 1 : 0, duration: d, ease: 'power2.inOut' });
  gsap.to(cam, { x: s.c[0], y: s.c[1], z: s.c[2], lx: s.l[0], ly: s.l[1], lz: s.l[2], duration: d, ease: 'power2.inOut', onComplete: function () { if (cur === 'radovi') galMode = true; } });
  gsap.to(hero.position, { x: s.h[0], y: s.h[1], z: s.h[2], duration: d, ease: 'power2.inOut' });
  gsap.to(hero.scale, { x: s.s, y: s.s, z: s.s, duration: d, ease: 'power2.inOut' });
  var f = {}; for (var k in s.fx) f[k] = s.fx[k]; f.duration = d; f.ease = 'power2.inOut'; gsap.to(fx, f);
  gsap.to(sunS, { v: (n === 'kontakt' || n === 'intro' || n === 'usluge' || n === 'hub') ? 1 : 0, duration: d, ease: 'power2.inOut' });
  gsap.killTweensOf([ub, txtA]); gsap.to(ub, { v: n === 'usluge' ? 1 : 0, duration: d, ease: 'power2.inOut' }); gsap.to(txtA, { v: n === 'usluge' ? 1 : 0, duration: T(0.9), delay: n === 'usluge' ? T(1.3) : 0, ease: 'power2.out' });
}
function ruTransition() {
  var s = S('usluge'); gsap.killTweensOf([cam, hero.position, hero.scale, fx, sunS, ub, txtA, settle, gm]);
  gsap.timeline()
    .to(cam, { z: cam.z - 0.4, duration: T(0.8), ease: 'power2.inOut' }, 0)
    .to(fx, { gal: 0, duration: T(0.8), ease: 'power2.inOut' }, 0)
    .to('#veil', { opacity: 1, duration: T(0.8), ease: 'power2.inOut' }, 0)
    .add(function () { applyNow(s); gm.v = 0; sunS.v = 1; ub.v = 1; txtA.v = 0; settle.v = 1; })
    .to('#veil', { opacity: 0, duration: T(1.0), ease: 'power2.inOut' })
    .to(settle, { v: 0, duration: T(1.1), ease: 'power2.out' }, '<')
    .to(txtA, { v: 1, duration: T(0.9), ease: 'power2.out' }, '<0.15');
}
function go(n, instant) {
  if (n === 'upoznajte') { replayIntro(); return; }
  if (n === cur) return;
  var prev = cur; cur = n; galMode = false; setHover(-1); svHover(-1); document.body.dataset.scene = n;
  var d = instant ? 0.01 : T(2.3); try { history.replaceState(null, '', '#' + n); } catch (e) {}
  if (prev === 'radovi' && n === 'usluge' && !instant) ruTransition(); else applyScene(n, d);
  if (n === 'radovi') { if (!gal) buildGal(); var vi = -1; items.forEach(function (it, q) { if (vi < 0 && it.src) vi = q; }); yaw = yawT = angAt(Math.max(0, vi)); }
  $$('#nav button').forEach(function (b) { b.classList.toggle('on', b.dataset.go === n); });
  $('#p-kontakt').classList.toggle('open', n === 'kontakt');
  $('#gui').classList.toggle('on', n === 'radovi' || n === 'usluge'); $('#hint').textContent = n === 'usluge' ? 'Prevuci ili koristi strelice za sledeću uslugu' : 'Prevuci, skroluj ili koristi strelice · klikni na projekat';
}
$$('#nav button').forEach(function (b) { b.onclick = function () { if (started) go(b.dataset.go); }; });
$('#brand').onclick = function (e) { e.preventDefault(); if (started) go('radovi'); };

/* ---------- kontakt forma ---------- */
$('#form').addEventListener('submit', function (e) {
  e.preventDefault(); var f = e.target, m = $('#fmsg');
  if (!f.checkValidity()) { m.textContent = 'Popuni sva polja.'; return; }
  var fd = new FormData(f), text = 'Ime: ' + fd.get('name') + '\nEmail: ' + fd.get('email') + '\n\n' + fd.get('msg');
  if (cfg.formEndpoint) {
    m.textContent = 'Šaljem…';
    fetch(cfg.formEndpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw 0; m.textContent = 'Poruka je poslata. Javljamo se uskoro.'; f.reset(); })
      .catch(function () { m.textContent = 'Slanje nije uspelo. Javi nam se na telefon ili Instagram.'; });
  } else {
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
    m.textContent = 'Poruka je kopirana. Nalepi je u Instagram poruku koja se otvara.';
    window.open(cfg.instagramDM || 'https://www.instagram.com/lynxprodukcija', '_blank', 'noopener');
  }
});

/* ---------- petlja ---------- */
var clock = new THREE.Clock(), t = 0, parS = 1;
function frame() {
  requestAnimationFrame(frame);
  var dt = Math.min(clock.getDelta(), 0.05); t += dt;
  smx += (mx - smx) * 0.05; smy += (my - smy) * 0.05;
  yaw += (yawT - yaw) * (1 - Math.exp(-dt * 5.5)); parS += ((cur === 'radovi' ? 0.08 : 1) - parS) * 0.08;
  camera.position.set(cam.x + smx * 0.6 * parS, cam.y - smy * 0.3 * parS, cam.z);
  var lx2 = cam.lx, lz2 = cam.lz;
  lx2 += Math.sin(yaw) * 10 * gm.v; lz2 += (10 - Math.cos(yaw) * 10) * gm.v;
  var ly2 = cam.ly - smy * 0.6 * gm.v;
  if (ub.v > 0.001) {
    sv = sv; var om = 5.2, xx = sp - spT, tmp = (sv + om * xx) * dt; sv = (sv - om * tmp) * Math.exp(-om * dt); sp = spT + (xx + tmp) * Math.exp(-om * dt);
    svcCam(); camera.position.lerp(svPos, ub.v); lx2 += (svLook.x - lx2) * ub.v; ly2 += (svLook.y - ly2) * ub.v; lz2 += (svLook.z - lz2) * ub.v;
  }
  if (ub.v > 0.001) { ring.getWorldQuaternion(qq); uu.set(0, 1, 0).applyQuaternion(qq); camera.up.set(0, 1, 0).lerp(uu, ub.v).normalize(); } else camera.up.set(0, 1, 0);
  camera.lookAt(lx2, ly2, lz2);
  for (var di = 0; di < decals.length; di++) decals[di].material.opacity = txtA.v;
  for (var sj = 0; sj < 6; sj++) { svFrame[sj].scale.setScalar(1 + 0.07 * svHv[sj].v); svEdges[sj].opacity = 0.8 + 0.2 * svHv[sj].v; }
  spin.rotation.y += dt * (0.25 + fx.rs * 0.6); spin.rotation.x = Math.sin(t * 0.3) * 0.2;
  ringIn.rotation.y += dt * fx.rs; ring.rotation.z = Math.sin(t * 0.25) * 0.08;
  ring.scale.setScalar(fx.ring);
  for (var i = 0; i < frames.length; i++) frames[i].position.y = Math.sin(t * 0.8 + i) * 0.08;
  coreMat.emissiveIntensity = fx.glow * 0.85 * (0.92 + 0.08 * Math.sin(t * 2));
  coreLight.intensity = fx.light * 1.25; sunHalo.material.opacity = clamp(0.22 + fx.glow * 0.45, 0, 0.8); hero.visible = hero.scale.x > 0.02; wireMat.opacity = fx.wire; spin.scale.setScalar(Math.max(0.001, sunS.v)); sunHalo.visible = sunS.v > 0.02; sunHalo.material.opacity *= sunS.v;
  sats.rotation.y += dt * 0.22;
  for (i = 0; i < 6; i++) {
    var m = sat[i], k = sstep(fx.sat * 1.6 - i * 0.1);
    m.scale.setScalar(Math.max(0.0001, k * 0.8 * (1 + 0.55 * m.userData.h)));
    m.rotation.y += dt * (0.6 + m.userData.h * 2.5); m.rotation.x += dt * 0.25;
  }
  if (gal) {
    gal.visible = fx.gal > 0.01;
    for (i = 0; i < panels.length; i++) {
      var P = panels[i], u = P.userData, ks = sstep(fx.gal * 1.7 - i * 0.08), r = GR - 0.45 * u.hv;
      P.scale.setScalar(Math.max(0.001, ks * (1 + 0.07 * u.hv)));
      P.position.set(Math.sin(u.th) * r, u.y0 + Math.sin(t * 0.6 + i) * 0.06, -Math.cos(u.th) * r);
    }
  }
  pts.rotation.y += dt * 0.012; pts.rotation.x = Math.sin(t * 0.05) * 0.05;
  if (ditherPass) ditherPass.uniforms.uT.value = (t * 37) % 100;
  if (comp) comp.render(); else R.render(scene, camera);
}

function resize() {
  R.setSize(innerWidth, innerHeight, false); fixCam();
  if (comp) { comp.setSize(innerWidth, innerHeight); if (bloom) bloom.setSize(innerWidth, innerHeight); }
  var s = S(cur); if (s && !gsap.isTweening(cam)) {
    cam.x = s.c[0]; cam.y = s.c[1]; cam.z = s.c[2]; cam.lx = s.l[0]; cam.ly = s.l[1]; cam.lz = s.l[2];
    hero.position.set(s.h[0], s.h[1], s.h[2]); hero.scale.setScalar(s.s);
  }
}
addEventListener('resize', resize);

/* ---------- učitavanje i početak ---------- */
var steps = 0, total = 4, pctEl = $('#pct'), barEl = $('#loader .bar i'), shown = { v: 0 };
function step() {
  steps++; var target = steps / total * 100;
  gsap.to(shown, { overwrite: true, v: target, duration: T(0.6), ease: 'power2.out', onUpdate: function () { barEl.style.width = shown.v + '%'; pctEl.textContent = Math.round(shown.v) + '%'; }, onComplete: function () { if (steps >= total && shown.v >= 99.9) reveal(); } });
}
function reveal() {
  if (reveal.done) return; reveal.done = true;
  gsap.to('#loader', { opacity: 0, duration: T(0.8), delay: T(0.2), onComplete: function () { $('#loader').style.display = 'none'; } });
  var hh = (location.hash || '').slice(1);
  if (/^(usluge|radovi|kontakt)$/.test(hh)) { started = true; $('#ux').style.display = 'none'; document.body.classList.add('ui'); go(hh, true); return; }
  uxBegin();
}
frame();
step();                                                                  // 1: scena izgrađena
var ft = Promise.race([document.fonts && document.fonts.ready, new Promise(function (r) { setTimeout(r, 2500); })]);
ft.then(step);                                                           // 2: fontovi
var vids = window.LYNX_VIDEOS || [];
if (vids.length && vids[0].src) {                                        // 3: prvi video (metadata)
  var pv = document.createElement('video'); pv.preload = 'metadata'; pv.src = vids[0].src;
  var done = false; function d3() { if (!done) { done = true; step(); } }
  pv.addEventListener('loadedmetadata', d3); pv.addEventListener('error', d3); setTimeout(d3, 3000);
} else step();
setTimeout(step, T(900));                                                // 4: minimalno trajanje uvoda

/* ---------- Upoznajte nas: 2D uvod sa tri interakcije ---------- */
var UX = { stage: 0, active: false, lock: false, ready: false };
function uxInit() {
  if (UX.ready) return; UX.ready = true;
  function chars(el) { var t = el.textContent; el.textContent = ''; el.setAttribute('aria-label', t); for (var q = 0; q < t.length; q++) { var w = document.createElement('span'); w.className = 'ch'; w.setAttribute('aria-hidden', 'true'); var i = document.createElement('span'); i.className = 'i'; i.textContent = t[q]; w.appendChild(i); el.appendChild(w); } return el.querySelectorAll('.i'); }
  UX.lynx = chars($('#ux-lynx')); UX.hi = chars($('#ux-hi')); UX.hw = [];
  ['#t-title', '#t-hl'].forEach(function (sel) {
    var el = $(sel), words = el.textContent.trim().split(/\s+/); el.textContent = '';
    words.forEach(function (wd) { var w = document.createElement('span'); w.className = 'w'; var i = document.createElement('span'); i.className = 'i'; i.textContent = wd; w.appendChild(i); el.appendChild(w); UX.hw.push(i); });
  });
  $('#ux-hint').textContent = matchMedia('(hover:none)').matches ? 'Dodirni ekran za nastavak' : 'Klikni, Enter ili Space za nastavak';
}
function uxDots(k) { $$('#ux .ux-dots i').forEach(function (d, j) { d.classList.toggle('on', j === k); }); }
function uxReset() {
  uxInit(); $('#ux').style.display = 'block';
  gsap.set('#ux .ux-bg, #ux .ux-grid, #ux .ux-foot, #ux-hint', { clearProps: 'all' });
  gsap.set('#ux .ux-stage', { visibility: 'hidden' }); gsap.set('#ux .ux-rings, #ux .ux-rect', { opacity: 0 });
  gsap.set([UX.lynx, UX.hi, UX.hw], { yPercent: 115 });
  gsap.set('.ux-k, .ux-cap, #ux-prod, .ux-sub, .ux-chips span, .ux-mark, .ux-line, #ux-h', { opacity: 0, clearProps: 'transform,filter,letterSpacing' });
  UX.stage = 0; UX.lock = false; UX.active = true; started = false; uxDots(0);
}
function uxBegin() {
  uxReset(); document.body.dataset.scene = 'intro';
  gsap.set('#ux .s0', { visibility: 'visible' });
  gsap.fromTo('.ux-mark', { opacity: 0, scale: 0.9, filter: 'blur(14px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: T(1.7), ease: 'power3.out', delay: T(0.3) });
  gsap.fromTo('.ux-line', { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: T(1.3), ease: 'power3.inOut', delay: T(1.0) });
  gsap.fromTo('.ux-dots', { opacity: 0 }, { opacity: 1, duration: T(1), delay: T(1.3) });
  gsap.to('#ux-hint', { opacity: 1, duration: T(1), delay: T(2.1) });
}
function uxNext() {
  if (!UX.active || UX.lock || UX.stage >= 3) return;
  UX.lock = true; setTimeout(function () { UX.lock = false; }, reduce ? 60 : 950);
  UX.stage++; uxDots(UX.stage - 1 < 2 ? UX.stage : 2);
  if (UX.stage === 1) uxS1(); else if (UX.stage === 2) uxS2(); else uxS3();
}
function uxS1() {
  var m = M(), tl = gsap.timeline();
  tl.to('.ux-mark', { opacity: 0, y: -26, scale: 0.9, duration: T(0.6), ease: 'power2.in' }, 0).to('.ux-line', { opacity: 0, duration: T(0.4) }, 0)
    .set('#ux .s0', { visibility: 'hidden' }).set('#ux .s1', { visibility: 'visible' })
    .fromTo('.ux-k', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: T(0.9), ease: 'power3.out' }, 0.55)
    .fromTo(UX.lynx, { yPercent: 115 }, { yPercent: 0, duration: T(1.4), stagger: 0.08, ease: 'expo.out' }, 0.6)
    .fromTo('#ux-prod', { opacity: 0, letterSpacing: '0.75em' }, { opacity: 1, letterSpacing: '0.34em', duration: T(1.7), ease: 'power3.out' }, 1.0)
    .fromTo('.ux-cap', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: T(1.0), ease: 'power3.out' }, 1.6)
    .to('.ux-rings', { opacity: 1, duration: T(1.6) }, 0.7)
    .fromTo('.ux-rings circle', { strokeDashoffset: function (i, t) { return t.getTotalLength(); }, strokeDasharray: function (i, t) { return t.getTotalLength(); } }, { strokeDashoffset: 0, duration: T(2.2), ease: 'power2.inOut', stagger: 0.15 }, 0.7)
    .fromTo('.ux-rect.a', { opacity: 0, scale: 0.7, rotation: -10 }, { opacity: 1, scale: 1, rotation: -6, duration: T(1.4), ease: 'power3.out' }, 1.1)
    .fromTo('.ux-rect.b', { opacity: 0, scale: 0.7, rotation: 10 }, { opacity: 1, scale: 1, rotation: 7, duration: T(1.4), ease: 'power3.out' }, 1.3)
    .fromTo('.ux-rect.c', { opacity: 0, scale: 0.7, rotation: 6 }, { opacity: 1, scale: 1, rotation: 3, duration: T(1.4), ease: 'power3.out' }, 1.5);
  gsap.to(hero.position, { x: m ? 0 : 3.3, y: m ? -1.7 : 0.1, duration: T(2.2), ease: 'power2.inOut' });
}
function uxS2() {
  var m = M(), tl = gsap.timeline();
  tl.to(UX.lynx, { yPercent: -115, duration: T(0.75), stagger: 0.04, ease: 'power3.in' }, 0)
    .to('.ux-k, #ux-prod, .ux-cap', { opacity: 0, y: -16, duration: T(0.5), ease: 'power2.in' }, 0)
    .set('#ux .s1', { visibility: 'hidden' }).set('#ux .s2', { visibility: 'visible' }).set('#ux-h', { opacity: 1 })
    .fromTo(UX.hw, { yPercent: 115 }, { yPercent: 0, duration: T(1.3), stagger: 0.1, ease: 'expo.out' }, 0.85)
    .fromTo('.ux-sub', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: T(1.0), ease: 'power3.out' }, 1.7)
    .fromTo('.ux-chips span', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: T(0.8), stagger: 0.07, ease: 'power3.out' }, 2.0)
    .to('.ux-rect.a', { x: m ? -10 : -60, y: m ? 30 : 60, rotation: -3, duration: T(2.2), ease: 'power2.inOut' }, 0.5)
    .to('.ux-rect.b', { x: m ? 0 : 30, y: m ? -40 : -70, rotation: 2, duration: T(2.2), ease: 'power2.inOut' }, 0.5)
    .to('.ux-rect.c', { x: m ? 20 : 80, y: m ? -10 : -30, rotation: 8, duration: T(2.2), ease: 'power2.inOut' }, 0.5);
  gsap.to(hero.position, { x: m ? 0 : 3.0, y: m ? -1.9 : 0.0, duration: T(2.4), ease: 'power2.inOut' });
  gsap.to(hero.scale, { x: m ? 0.62 : 0.9, y: m ? 0.62 : 0.9, z: m ? 0.62 : 0.9, duration: T(2.4), ease: 'power2.inOut' });
}
function uxS3() {
  var tl = gsap.timeline();
  tl.to('#ux-h, .ux-sub, .ux-chips', { opacity: 0, y: -30, duration: T(0.6), stagger: 0.05, ease: 'power2.in' }, 0)
    .to('#ux .ux-rings, #ux .ux-rect, #ux .ux-foot', { opacity: 0, duration: T(0.7) }, 0)
    .set('#ux .s2', { visibility: 'hidden' }).set('#ux .s3', { visibility: 'visible' })
    .fromTo(UX.hi, { yPercent: 115 }, { yPercent: 0, duration: T(1.2), stagger: 0.05, ease: 'expo.out' }, 0.6)
    .add(function () { started = true; go('radovi'); }, 0.95)
    .to(UX.hi, { yPercent: -115, duration: T(0.8), stagger: 0.03, ease: 'power3.in' }, 2.1)
    .to('#ux .ux-bg, #ux .ux-grid', { opacity: 0, duration: T(1.3), ease: 'power2.inOut' }, 2.1)
    .add(function () { document.body.classList.add('ui'); }, 2.7)
    .add(function () { $('#ux').style.display = 'none'; UX.active = false; }, 3.6);
}
function replayIntro() {
  if (UX.active) return; closeModal(); setHover(-1); svHover(-1);
  document.body.classList.remove('ui'); $('#p-kontakt').classList.remove('open'); $('#gui').classList.remove('on');
  $$('#nav button').forEach(function (b) { b.classList.remove('on'); });
  cur = 'intro'; galMode = false; document.body.dataset.scene = 'intro';
  applyScene('intro', T(2.2)); uxBegin();
}
addEventListener('pointerdown', function (e) { if (!UX.active) return; if (e.target.closest && e.target.closest('button,a,input,textarea,select')) return; uxNext(); });
addEventListener('keydown', function (e) { if (!UX.active) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) uxNext(); } });
addEventListener('keyup', function (e) { if (UX.active && e.key === ' ') e.preventDefault(); });
window.__lynx = { dbg: { sunHalo: sunHalo, bloom: bloom, coreLight: coreLight, hero: hero, sunS: sunS, spin: spin, fmats: null, frames: frames, ring: ring, fx: fx }, pickAt: function (x, y) { return pick({ clientX: x, clientY: y }); }, yaws: function () { return [yaw, yawT, galMode, hov]; }, projPanel: function (i) { var v = new THREE.Vector3(); panels[i].userData.back.getWorldPosition(v); v.project(camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; }, opened: function () { var h = $('#mbox h3'); return modal.classList.contains('on') ? h && h.textContent : null; }, titles: function () { return items.map(function (x) { return x.title + '|' + x.category; }); }, stage: function () { return UX.stage; }, projX: function (i) { var v = new THREE.Vector3(); frames[i].getWorldPosition(v); v.project(camera); return v.x; }, svcFrame: function (j) { return SVF[(6 - j) % 6]; }, focus: function () { var n = items.length || 8; return ((nearestK(yawT) % n) + n) % n; }, sp: function () { return sp; } };
})();
