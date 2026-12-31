/* Sala, sto, kugle i štap. Sve je napravljeno u kodu, bez slika i modela, pa se učitava brzo.
   Senke i odsjaji kugli računaju se tačno u šejderu (bez shadow mapa i bez post-procesinga) zbog telefona. */
(function (g) {
  "use strict";
  var P = g.LynxPhysics, T = g.THREE;
  var FLOOR = -1.75, TOP = 0.165;
  var LAMP = [new T.Vector3(-0.95, 2.7, 0), new T.Vector3(0.95, 2.7, 0)];

  function col(hex) { return new T.Color(hex).convertSRGBToLinear(); }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function canvas(w, h, draw) { var c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); return c; }
  function texture(c, repeat) {
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  }

  /* ---------- teksture ---------- */
  function feltTex() {
    return texture(canvas(512, 512, function (x, w, h) {
      var r = rng(7), d = x.createImageData(w, h), i;
      for (i = 0; i < w * h; i++) { var n = 205 + (r() - 0.5) * 62; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = n; d.data[i * 4 + 3] = 255; }
      x.putImageData(d, 0, 0);
      for (i = 0; i < 2600; i++) {
        x.strokeStyle = r() > 0.5 ? "rgba(255,255,255,.10)" : "rgba(0,0,0,.10)"; x.lineWidth = 1;
        var a = r() * w, b = r() * h, k = r() * 6.28, l = 4 + r() * 9; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(k) * l, b + Math.sin(k) * l); x.stroke();
      }
    }), true);
  }
  function woodTex() {
    return texture(canvas(1024, 256, function (x, w, h) {
      var r = rng(21), i; x.fillStyle = "#33241b"; x.fillRect(0, 0, w, h);
      for (i = 0; i < 420; i++) {
        var y = r() * h, a = 3 + r() * 5, f = r() * 6.28; x.strokeStyle = r() > 0.45 ? "rgba(12,7,5," + (0.1 + r() * 0.3) + ")" : "rgba(128,86,58," + (0.05 + r() * 0.14) + ")"; x.lineWidth = 0.5 + r() * 1.8;
        x.beginPath(); for (var s = 0; s <= w; s += 64) x.lineTo(s, y + Math.sin(s / w * 6.2832 + f) * a); x.stroke();
      }
    }), true);
  }
  function floorTex() {
    var N = 5, U = 2 * N, S = 1000 / U;
    return texture(canvas(1000, 1000, function (x) {
      function plank(px, py, w, h, id) {
        var r = rng(id * 977 + 13), l = 19 + r() * 17, i;
        x.save(); x.beginPath(); x.rect(px * S, py * S, w * S, h * S); x.clip();
        x.fillStyle = "rgb(" + (l * 1.18 | 0) + "," + (l * 0.93 | 0) + "," + (l * 0.8 | 0) + ")"; x.fillRect(px * S, py * S, w * S, h * S);
        for (i = 0; i < 26; i++) {
          x.strokeStyle = r() > 0.5 ? "rgba(0,0,0,.28)" : "rgba(120,84,58,.13)"; x.lineWidth = 0.6 + r() * 2; x.beginPath();
          if (w > h) { var y = (py + r() * h) * S; x.moveTo(px * S, y); x.lineTo((px + w) * S, y + (r() - 0.5) * 9); }
          else { var q = (px + r() * w) * S; x.moveTo(q, py * S); x.lineTo(q + (r() - 0.5) * 9, (py + h) * S); }
          x.stroke();
        }
        x.restore(); x.strokeStyle = "rgba(0,0,0,.85)"; x.lineWidth = 3; x.strokeRect(px * S, py * S, w * S, h * S);
      }
      for (var j = -2; j <= 2; j++) for (var k = -U; k <= 2 * U; k++) {
        var m = ((k % U) + U) % U;
        plank(k + U * j, k, N, 1, m + 1); plank(k + N + U * j, k + 1 - N, 1, N, m + 40);
      }
    }), true);
  }
  function ballTex(color, number, stripe) {
    return texture(canvas(1536, 768, function (x, w, h) {
      x.fillStyle = stripe ? "#f6efdf" : color; x.fillRect(0, 0, w, h); if (stripe) { x.fillStyle = color; x.fillRect(0, h * 0.27, w, h * 0.46); }
      [0.25, 0.75].forEach(function (u) {
        x.fillStyle = "#f6efdf"; x.beginPath(); x.arc(u * w, h / 2, 118, 0, 7); x.fill();
        x.fillStyle = "#121212"; x.font = "900 190px 'Big Shoulders', Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "alphabetic";
        var m = x.measureText(number), up = m.actualBoundingBoxAscent || 120, dn = m.actualBoundingBoxDescent || 0;
        x.fillText(number, u * w, h / 2 + (up - dn) / 2);
      });
    }));
  }
  /* bela kugla sa šest crvenih tačaka, kao u profesionalnom bilijaru: po njima se vidi kotrljanje */
  function cueBallTex() {
    return texture(canvas(1024, 512, function (x, w, h) {
      x.fillStyle = "#f7f1e3"; x.fillRect(0, 0, w, h); x.fillStyle = "#b3191d";
      [0, 0.25, 0.5, 0.75, 1].forEach(function (u) { x.beginPath(); x.arc(u * w, h / 2, 15, 0, 7); x.fill(); });
      x.fillRect(0, 0, w, 15); x.fillRect(0, h - 15, w, 15);
    }));
  }
  function glowTex(stops) {
    return texture(canvas(128, 128, function (x) { var q = x.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(function (s) { q.addColorStop(s[0], s[1]); }); x.fillStyle = q; x.fillRect(0, 0, 128, 128); }));
  }
  function rugTex() {
    return texture(canvas(512, 768, function (x, w, h) {
      x.fillStyle = "#8f8168"; x.fillRect(0, 0, w, h);
      [[14, "#241913"], [26, "#8f8168"], [34, "#241913"], [96, "#8f8168"], [104, "#241913"], [112, "#3d1512"]].forEach(function (b) { x.fillStyle = b[1]; x.fillRect(b[0], b[0], w - 2 * b[0], h - 2 * b[0]); });
      function flower(a, b, s, c) { x.strokeStyle = c; x.lineWidth = 3; for (var i = 0; i < 8; i++) { x.beginPath(); x.ellipse(a + Math.cos(i * 0.785) * s * 0.5, b + Math.sin(i * 0.785) * s * 0.5, s * 0.46, s * 0.17, i * 0.785, 0, 7); x.stroke(); } }
      for (var i = 65; i < w; i += 63.6) { flower(i, 65, 24, "#a3947a"); flower(i, h - 65, 24, "#a3947a"); }
      for (i = 129; i < h - 80; i += 63.6) { flower(65, i, 24, "#a3947a"); flower(w - 65, i, 24, "#a3947a"); }
      for (var a = 170; a < w - 120; a += 86) for (var b = 170; b < h - 120; b += 86) flower(a, b, 36, "#85644a");
    }));
  }

  /* ---------- geometrija ---------- */
  function extrude(shape, depth, bevel) {
    var e = new T.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 20 });
    e.rotateX(Math.PI / 2); return e;
  }
  function mirrorZ(geo) {
    var q = geo.clone(), i; q.scale(1, 1, -1);
    ["position", "normal", "uv"].forEach(function (n) {
      var a = q.attributes[n], s = a.itemSize, r = a.array;
      for (i = 0; i < a.count; i += 3) for (var k = 0; k < s; k++) { var t = r[(i + 1) * s + k]; r[(i + 1) * s + k] = r[(i + 2) * s + k]; r[(i + 2) * s + k] = t; }
    });
    return q;
  }
  /* mantinela: s je duž ivice, t je od centra ka spolja */
  function cushion(s0, s1, b0, b1, nose, map) {
    var v = [], uv = [];
    var c = { n0: [s0, nose, 0.138], n1: [s1, nose, 0.138], m0: [s0, nose + 0.012, 0.108], m1: [s1, nose + 0.012, 0.108], t0: [b0, nose + 0.105, TOP], t1: [b1, nose + 0.105, TOP], d0: [s0, nose + 0.05, 0], d1: [s1, nose + 0.05, 0], e0: [b0, nose + 0.105, 0], e1: [b1, nose + 0.105, 0] };
    function tri(a, b, d) { [a, b, d].forEach(function (k) { var p = c[k], w = map(p[0], p[1]); v.push(w[0], p[2], w[1]); uv.push(w[0] * 2, (w[1] + p[2]) * 2); }); }
    function quad(a, b, d, e) { tri(a, b, d); tri(a, d, e); }
    quad("n0", "n1", "t1", "t0"); quad("m0", "m1", "n1", "n0"); quad("d0", "d1", "m1", "m0");
    quad("n0", "t0", "e0", "d0"); quad("n1", "t1", "e1", "d1");
    var b = new T.BufferGeometry(); b.setAttribute("position", new T.Float32BufferAttribute(v, 3)); b.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); b.computeVertexNormals(); return b;
  }

  function create(cv) {
    var renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" });
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
    var scene = new T.Scene(); scene.background = col("#050404"); scene.fog = new T.Fog(scene.background, 12, 24);
    var camera = new T.PerspectiveCamera(32, 1, 0.03, 40);

    /* zajedničke promenljive za šejdere */
    var U = {
      uBalls: { value: [0, 1, 2, 3].map(function () { return new T.Vector4(0, -9, 0, 0); }) },
      uCols: { value: [0, 1, 2, 3].map(function () { return new T.Color(1, 1, 1); }) },
      uLampA: { value: LAMP[0] }, uLampB: { value: LAMP[1] }, uLamp: { value: 0 },
      uCueA: { value: new T.Vector3(0, -9, 0) }, uCueB: { value: new T.Vector3(1, -9, 0) }, uCueOn: { value: 0 },
      uRings: { value: [new T.Vector4(0, 0, 0, 0), new T.Vector4(0, 0, 0, 0)] },
      uAimA: { value: new T.Vector2() }, uAimB: { value: new T.Vector2() }, uAim: { value: 0 },
      uPockets: { value: P.POCKETS.map(function (p) { return new T.Vector3(p.x, p.z, p.r - 0.012); }) },
      uFill: { value: 0.05 }
    };
    function patch(mat, extra, head, body, key) {
      mat.customProgramCacheKey = function () { return key; };
      mat.onBeforeCompile = function (s) {
        Object.keys(U).forEach(function (k) { s.uniforms[k] = U[k]; });
        Object.keys(extra).forEach(function (k) { s.uniforms[k] = extra[k]; });
        s.vertexShader = "varying vec3 vWP; varying vec3 vWN;\n" + s.vertexShader.replace("#include <fog_vertex>", "#include <fog_vertex>\n vWP=(modelMatrix*vec4(transformed,1.)).xyz; vWN=normalize(mat3(modelMatrix)*objectNormal);");
        s.fragmentShader = "varying vec3 vWP; varying vec3 vWN;\n" + head + "\n" + s.fragmentShader.replace("#include <tonemapping_fragment>", body + "\n#include <tonemapping_fragment>");
      };
    }

    /* ---------- svetlo ---------- */
    var hemi = new T.HemisphereLight(col("#4a5670"), col("#2a1a10"), 0.55); scene.add(hemi);
    var spots = LAMP.map(function (p) {
      var s = new T.SpotLight(col("#ffe2b8"), 0, 14, 0.86, 1, 1.6); s.position.copy(p); s.target.position.set(p.x * 0.8, 0, 0); scene.add(s, s.target); return s;
    });
    var cool = new T.DirectionalLight(col("#5f7fb8"), 0.16); cool.position.set(-5, 5, 6); scene.add(cool);
    var room = new T.Group(); scene.add(room);
    var warm = [new T.PointLight(col("#ffab58"), 0, 7, 1.6), new T.PointLight(col("#ffab58"), 0, 7, 1.6)];
    warm.forEach(function (l) { room.add(l); });

    /* okruženje samo za metal, drvo i kožu */
    var es = new T.Scene(); es.background = col("#0a0908");
    [[-3, 5, -3, 1.2, "#ffc987", 16], [3, 5, -3, 1.2, "#ffc987", 16], [-7, 2, 2, 1.6, "#ff9a4a", 3], [6, 3, 6, 2, "#5a78b0", 2]].forEach(function (a) {
      var m = new T.Mesh(new T.SphereGeometry(a[3], 12, 8), new T.MeshBasicMaterial({ color: col(a[4]).multiplyScalar(a[5]) })); m.position.set(a[0], a[1], a[2]); es.add(m);
    });
    var pm = new T.PMREMGenerator(renderer), env = pm.fromScene(es, 0.03).texture; pm.dispose();
    function std(o) { return new T.MeshStandardMaterial(Object.assign({ envMap: env, envMapIntensity: 0.7 }, o)); }

    /* ---------- sto ---------- */
    var table = new T.Group(); scene.add(table);
    function add(geo, mat, parent) { var m = new T.Mesh(geo, mat); (parent || table).add(m); return m; }
    var FELT = "#0b6b52", felt = feltTex(), wood = woodTex();

    var bedGeo = new T.PlaneGeometry(4.24, 2.24); bedGeo.rotateX(-Math.PI / 2);
    (function () { var a = bedGeo.attributes.uv; for (var i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * 8.48, a.getY(i) * 4.48); })();
    var bedMat = new T.MeshStandardMaterial({ color: col(FELT), map: felt, roughness: 1 });
    patch(bedMat, {}, [
      "uniform vec4 uBalls[4]; uniform vec3 uLampA,uLampB,uCueA,uCueB; uniform float uCueOn,uAim,uLamp; uniform vec4 uRings[2]; uniform vec2 uAimA,uAimB; uniform vec3 uPockets[6];",
      "float sph(vec3 p,vec3 l,vec4 b){ vec3 d=normalize(l-p),c=b.xyz-p; float t=max(dot(c,d),0.),w=.012+.15*t; return smoothstep(b.w-w,b.w+w,length(c-d*t)); }",
      "vec2 seg(vec2 p,vec2 a,vec2 b){ vec2 q=b-a; float h=clamp(dot(p-a,q)/max(dot(q,q),1e-5),0.,1.); return vec2(length(p-a-q*h),h); }",
      "float cue(vec3 p,vec3 l){ vec3 a=l+(uCueA-l)*l.y/(l.y-uCueA.y),b=l+(uCueB-l)*l.y/(l.y-uCueB.y); vec2 s=seg(p.xz,a.xz,b.xz); float r=mix(.016,.034,s.y),w=.012+.11*mix(uCueA.y,uCueB.y,s.y); return 1.-(1.-smoothstep(r-w,r+w,s.x))*.8; }",
      "float dots(vec2 p,vec2 a,vec2 b,float r){ vec2 q=b-a; float L=length(q); vec2 d=q/max(L,1e-4); float t=dot(p-a,d); if(t<r||t>L) return 0.; float c=(floor(t/.085)+.5)*.085; return 1.-smoothstep(.009,.018,length(p-a-d*c)); }"
    ].join("\n"), [
      "float hole=9.; for(int i=0;i<6;i++) hole=min(hole,distance(vWP.xz,uPockets[i].xy)-uPockets[i].z); if(hole<0.) discard;",
      "float a=1.,b=1.,ao=1.;",
      "for(int i=0;i<4;i++){ vec4 q=uBalls[i]; if(q.w<=0.) continue; a*=sph(vWP,uLampA,q); b*=sph(vWP,uLampB,q); vec3 c=q.xyz-vWP; float l=length(c); ao*=1.-.85*clamp(c.y/l,0.,1.)*q.w*q.w/(l*l); }",
      "if(uCueOn>.5){ a*=cue(vWP,uLampA); b*=cue(vWP,uLampB); }",
      "float wa=1./(.6+dot(vWP.xz-uLampA.xz,vWP.xz-uLampA.xz)),wb=1./(.6+dot(vWP.xz-uLampB.xz,vWP.xz-uLampB.xz));",
      "float sh=mix(.16,1.,(a*wa+b*wb)/(wa+wb))*ao;",
      "float e=min(2.05-abs(vWP.x),1.05-abs(vWP.z)); sh*=mix(.22,1.,smoothstep(0.,.17,e))*smoothstep(0.,.035,hole);",
      "float pool=dot(vWP.xz*vec2(.42,.62),vWP.xz*vec2(.42,.62)); sh*=mix(.34,1.12,exp(-pool*1.5));",
      "gl_FragColor.rgb*=sh;",
      "vec3 gold=vec3(1.,.72,.34); float gl=0.;",
      "for(int i=0;i<2;i++){ vec4 r=uRings[i]; float d=distance(vWP.xz,r.xy); gl+=r.w*(exp(-pow((d-r.z)/.011,2.))+.3*exp(-pow((d-r.z)/.05,2.))); }",
      "gl+=uAim*.75*dots(vWP.xz,uAimA,uAimB,.16);",
      "gl_FragColor.rgb+=gold*gl*.8*smoothstep(0.,.05,e);"
    ].join("\n"), "platno");
    add(bedGeo, bedMat);

    var cushMat = new T.MeshStandardMaterial({ color: col("#0c6f55"), map: felt, roughness: 1, side: T.DoubleSide });
    var X1 = P.L - P.GAP;
    [-1, 1].forEach(function (z) {
      [-1, 1].forEach(function (x) { add(cushion(P.SIDE, X1, 0.165, 1.86, P.W, function (s, t) { return [s * x, t * z]; }), cushMat); });
    });
    [-1, 1].forEach(function (x) { add(cushion(-(P.W - P.GAP), P.W - P.GAP, -0.86, 0.86, P.L, function (s, t) { return [t * x, s]; }), cushMat); });

    var railMat = std({ map: wood, color: col("#85736a"), roughness: 0.42, envMapIntensity: 0.4 }), capMat = std({ color: col("#23262f"), metalness: 0.7, roughness: 0.4, envMapIntensity: 0.75 });
    var darkMat = std({ color: col("#060505"), roughness: 0.85, envMapIntensity: 0.25 });
    var C0 = 1.84, C1 = 0.84, XO = 2.38, ZO = 1.38, H = 0.3;
    var ls = new T.Shape(); ls.moveTo(-C0, 1.1); ls.lineTo(-0.17, 1.1); ls.absarc(0, 1.1, 0.17, Math.PI, 0, true); ls.lineTo(C0, 1.1); ls.lineTo(C0, ZO); ls.lineTo(-C0, ZO); ls.closePath();
    var ss = new T.Shape(); ss.moveTo(-C1, 2.1); ss.lineTo(C1, 2.1); ss.lineTo(C1, XO); ss.lineTo(-C1, XO); ss.closePath();
    function woodUV(geo) { var a = geo.attributes.uv; for (var i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * 0.45, a.getY(i) * 1.6); return geo; }
    var lg = woodUV(extrude(ls, H, 0.014)), sg = woodUV(extrude(ss, H, 0.014));
    [0, Math.PI].forEach(function (r) { var a = add(lg, railMat); a.position.y = TOP; a.rotation.y = r; var b = add(sg, railMat); b.position.y = TOP; b.rotation.y = r + Math.PI / 2; });
    var cs = new T.Shape(), a0 = Math.atan2(0.06, -0.18), a1 = Math.atan2(-0.18, 0.06), rc = 0.2;
    cs.moveTo(C0, 1.1); cs.absarc(2.04, 1.04, 0.19, a0, a1, true); cs.lineTo(2.1, C1); cs.lineTo(XO + 0.012, C1); cs.lineTo(XO + 0.012, ZO + 0.012 - rc); cs.absarc(XO + 0.012 - rc, ZO + 0.012 - rc, rc, 0, Math.PI / 2, false); cs.lineTo(C0, ZO + 0.012); cs.closePath();
    var cg = extrude(cs, H + 0.02, 0.016), cm = mirrorZ(cg);
    [cg, cm].forEach(function (q) { [0, Math.PI].forEach(function (r) { var m = add(q, capMat); m.position.y = TOP + 0.01; m.rotation.y = r; }); });
    var rs = new T.Shape(); rs.absarc(0, 0, 0.2, 0, Math.PI, false); rs.absarc(0, 0, 0.168, Math.PI, 0, true); rs.closePath();
    var rg = extrude(rs, 0.1, 0.006);
    [0, Math.PI].forEach(function (r) { var o = new T.Group(); o.rotation.y = r; table.add(o); add(rg, capMat, o).position.set(0, TOP + 0.012, 1.1); });
    /* rupe */
    var pit = new T.MeshBasicMaterial({ color: 0x000000 }), leather = std({ color: col("#0b0706"), roughness: 0.8, side: T.BackSide, envMapIntensity: 0.35 });
    P.POCKETS.forEach(function (p) {
      var c = add(new T.CylinderGeometry(p.r, p.r * 0.86, 0.34, 28, 1, true), leather); c.position.set(p.x, -0.17, p.z);
      var d = add(new T.CircleGeometry(p.r, 28), pit); d.rotation.x = -Math.PI / 2; d.position.set(p.x, -0.32, p.z);
    });
    /* sedefne tačke na ivici */
    var dotGeo = new T.CircleGeometry(0.016, 14); dotGeo.rotateX(-Math.PI / 2);
    var sights = [], q; [-1.5, -1, -0.5, 0.5, 1, 1.5].forEach(function (x) { sights.push([x, 1.255], [x, -1.255]); }); [-0.5, 0, 0.5].forEach(function (z) { sights.push([2.255, z], [-2.255, z]); });
    var dm = new T.InstancedMesh(dotGeo, std({ color: col("#cfc3a8"), roughness: 0.3 }), sights.length); sights.forEach(function (s, i) { dm.setMatrixAt(i, new T.Matrix4().makeTranslation(s[0], TOP + 0.002, s[1])); }); dm.frustumCulled = false; table.add(dm);
    /* telo stola */
    add(new T.BoxGeometry(4.5, 0.5, 2.5), darkMat).position.y = -0.58;
    add(new T.BoxGeometry(3.6, 1, 1.7), darkMat).position.y = -1.3;
    /* kreda */
    var chalk = new T.Group(); table.add(chalk);
    add(new T.BoxGeometry(0.1, 0.09, 0.1), std({ color: col("#2f6f9e"), roughness: 0.9 }), chalk);
    add(new T.CircleGeometry(0.034, 16), std({ color: col("#1b4666"), roughness: 1 }), chalk).rotation.x = -Math.PI / 2; chalk.children[1].position.y = 0.0455;
    chalk.rotation.y = 0.5;

    /* ---------- sala ---------- */
    var ft = floorTex(); ft.repeat.set(11, 11); ft.rotation = Math.PI / 4;
    var fl = add(new T.PlaneGeometry(34, 34), std({ map: ft, roughness: 0.5, envMapIntensity: 0.25 }), scene); fl.rotation.x = -Math.PI / 2; fl.position.y = FLOOR;
    var fs = add(new T.PlaneGeometry(8.4, 6), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: texture(canvas(256, 184, function (x, w, h) {
      x.shadowColor = "#000"; x.shadowBlur = 44; x.shadowOffsetX = 1000; for (var i = 0; i < 2; i++) x.fillRect(56 - 1000, 46, w - 112, h - 92);
    })) }), scene); fs.rotation.x = -Math.PI / 2; fs.position.y = FLOOR + 0.01;

    var seat = std({ color: col("#331409"), roughness: 0.42, envMapIntensity: 0.5 }), brass = std({ color: col("#8a6230"), metalness: 1, roughness: 0.34, envMapIntensity: 0.55 }), oak = std({ map: wood, color: col("#94735a"), roughness: 0.45 });
    var bulbMat = new T.MeshBasicMaterial({ color: col("#ffd79a").multiplyScalar(3) });
    var halo = glowTex([[0, "rgba(255,196,120,.85)"], [0.18, "rgba(255,160,76,.34)"], [0.5, "rgba(255,130,50,.08)"], [1, "rgba(255,120,40,0)"]]);
    var glows = [];
    function glow(parent, s, y, k) { var m = new T.Sprite(new T.SpriteMaterial({ map: halo, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); m.scale.setScalar(s); m.position.y = y; m.userData.k = k; parent.add(m); glows.push(m); return m; }
    function lathe(pts, mat, parent) { return add(new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), 36), mat, parent); }
    var places = [];
    function place(o, portrait, landscape) { room.add(o); places.push([o, portrait, landscape]); return o; }

    function stool() {
      var s = new T.Group(); lathe([[0, 1.02], [0.26, 1.03], [0.32, 1.0], [0.345, 0.94], [0.33, 0.88], [0.2, 0.86]], seat, s); lathe([[0.335, 0.9], [0.352, 0.885], [0.335, 0.87]], brass, s);
      for (var i = 0; i < 4; i++) { var l = add(new T.CylinderGeometry(0.022, 0.026, 0.95, 8), darkMat, s), a = i * 1.571 + 0.78; l.position.set(Math.cos(a) * 0.31, 0.44, Math.sin(a) * 0.31); l.rotation.set(Math.sin(a) * 0.16, 0, -Math.cos(a) * -0.16); }
      var r = add(new T.TorusGeometry(0.33, 0.014, 6, 36), brass, s); r.rotation.x = Math.PI / 2; r.position.y = 0.3; return s;
    }
    function candle(parent, x, y, z) {
      var c = new T.Group(); c.position.set(x, y, z); parent.add(c);
      lathe([[0, 0], [0.07, 0], [0.085, 0.05], [0.085, 0.16]], std({ color: col("#ff9d4a"), emissive: col("#ff7a24"), emissiveIntensity: 0.6, roughness: 0.2, side: T.DoubleSide }), c);
      add(new T.SphereGeometry(0.03, 10, 8), bulbMat, c).position.y = 0.09; glow(c, 1.0, 0.16, 0.9); return c;
    }
    function lamp() {
      var s = new T.Group();
      lathe([[0.03, 0.42], [0.06, 0.4], [0.07, 0.3], [0.13, 0.26], [0.24, 0.17], [0.31, 0.05], [0.335, -0.03], [0.32, -0.035], [0.29, 0.05], [0.2, 0.16]], brass, s).material.side = T.DoubleSide;
      add(new T.CylinderGeometry(0.008, 0.008, 5, 6), darkMat, s).position.y = 2.9;
      add(new T.SphereGeometry(0.1, 16, 12), bulbMat, s).position.y = 0.02; glow(s, 1.5, -0.03, 0.6); s.scale.setScalar(0.82); return s;
    }
    var leatherSeat = std({ color: col("#3a170c"), roughness: 0.5, envMapIntensity: 0.18 });
    function booth() {
      var s = new T.Group(), i;
      function pad(w, h, d, x, y, z) {           // zaobljen kožni jastuk
        var q = new T.Shape(), a = w / 2, b = d / 2, r = 0.08; q.moveTo(-a + r, -b); q.lineTo(a - r, -b); q.absarc(a - r, -b + r, r, -1.571, 0); q.lineTo(a, b - r); q.absarc(a - r, b - r, r, 0, 1.571); q.lineTo(-a + r, b); q.absarc(-a + r, b - r, r, 1.571, 3.1416); q.lineTo(-a, -b + r); q.absarc(-a + r, -b + r, r, 3.1416, 4.712);
        add(extrude(q, h - 0.12, 0.06), leatherSeat, s).position.set(x, y + h / 2 - 0.06, z);
      }
      for (i = -1; i <= 1; i += 2) { pad(0.62, 0.24, 0.84, -1.05, 0.5, i * 0.43); pad(0.62, 0.24, 0.84, 1.05, 0.5, i * 0.43); } pad(0.2, 1, 1.7, -1.46, 0.75, 0); pad(0.2, 1, 1.7, 1.46, 0.75, 0);
      add(new T.BoxGeometry(1.15, 0.07, 1.6), oak, s).position.y = 0.95; add(new T.CylinderGeometry(0.06, 0.09, 0.9, 10), darkMat, s).position.y = 0.45;
      candle(s, 0.05, 0.985, 0.15); return s;
    }
    function bar() {
      var s = new T.Group(); add(new T.BoxGeometry(1.3, 1.25, 7), darkMat, s).position.y = 0.62; add(new T.BoxGeometry(1.5, 0.09, 7.2), std({ map: wood, color: col("#a98667"), roughness: 0.3, envMapIntensity: 0.5 }), s).position.y = 1.29;
      var r = add(new T.CylinderGeometry(0.025, 0.025, 7, 8), brass, s); r.rotation.x = Math.PI / 2; r.position.set(0.85, 0.3, 0);
      candle(s, 0.3, 1.34, -1.1); candle(s, 0.1, 1.34, 1.5); return s;
    }
    function round() { var s = new T.Group(); lathe([[0, 1], [0.5, 1], [0.53, 0.98], [0.53, 0.95], [0.5, 0.93], [0, 0.93]], oak, s); add(new T.CylinderGeometry(0.05, 0.05, 0.93, 10), darkMat, s).position.y = 0.46; candle(s, 0, 1, 0); return s; }
    var rug = new T.Group(), rm = add(new T.PlaneGeometry(3, 4.5), new T.MeshStandardMaterial({ map: rugTex(), color: col("#8d8478"), roughness: 1 }), rug); rm.rotation.x = -Math.PI / 2; rm.position.y = 0.02;

    /* [desno, gore, visina od poda, ugao] za telefon i za računar */
    var lamps = [lamp(), lamp()]; place(lamps[0], [-0.66, 2.74, 2.35, 0], [-1.3, 2.0, 2.05, 0]); place(lamps[1], [0.66, 2.74, 2.35, 0], [1.3, 2.0, 2.05, 0]);
    place(bar(), [-3.3, 3.2, 0, 0], [-5.3, 0.4, 0, 0]);
    place(stool(), [-2.0, 3.75, 0, 0], [-3.95, 1.75, 0, 0]); place(stool(), [-1.65, -3.5, 0, 0], [-3.95, 0.25, 0, 0]); place(stool(), [-2.1, -2.2, 0, 0], [-3.95, -1.3, 0, 0]);
    place(booth(), [1.7, 4.6, 0, 0], [3.9, 3.5, 0, 0]); place(round(), [2.3, 0.6, 0, 0], [4.7, 0.6, 0, 0]);
    place(rug, [1.7, -4.4, 0, 0.12], [4.6, -2.7, 0, 0.1]);

    /* zidovi: vide se tek iz ugla igrača */
    var wallMat = new T.MeshBasicMaterial({ map: texture(canvas(1024, 384, function (x, w, h) {
      var g1 = x.createLinearGradient(0, 0, 0, h); g1.addColorStop(0, "#040504"); g1.addColorStop(1, "#0d1512"); x.fillStyle = g1; x.fillRect(0, 0, w, h);
      x.fillStyle = "#130c08"; x.fillRect(0, h * 0.56, w, h); x.fillStyle = "#24170f"; x.fillRect(0, h * 0.55, w, 7);
      for (var i = 0; i < 8; i++) { x.strokeStyle = "#050302"; x.lineWidth = 4; x.strokeRect(i * 128 + 16, h * 0.62, 96, h * 0.31); x.strokeStyle = "#22160e"; x.lineWidth = 1.5; x.strokeRect(i * 128 + 20, h * 0.62 + 4, 88, h * 0.31 - 8); }
      x.globalCompositeOperation = "lighter";
      [256, 768].forEach(function (a) { var q = x.createRadialGradient(a, h * 0.36, 4, a, h * 0.36, 190); q.addColorStop(0, "rgba(190,112,44,.75)"); q.addColorStop(0.3, "rgba(120,62,22,.32)"); q.addColorStop(1, "rgba(60,26,8,0)"); x.fillStyle = q; x.fillRect(0, 0, w, h); });
    })), fog: false });
    var walls = new T.Group(); scene.add(walls);
    [[0, -7.4, 0], [0, 7.4, Math.PI], [-7.4, 0, Math.PI / 2], [7.4, 0, -Math.PI / 2]].forEach(function (a) {
      var o = new T.Group(); o.position.set(a[0], FLOOR, a[1]); o.rotation.y = a[2]; walls.add(o); add(new T.PlaneGeometry(14.8, 5.55), wallMat, o).position.y = 2.77;
      [-3.7, 3.7].forEach(function (x) { var c = new T.Group(); c.position.set(x, 3.5, 0.12); o.add(c); var m = lathe([[0.05, -0.12], [0.1, 0.1], [0.12, 0.16]], brass, c); m.material.side = T.DoubleSide; add(new T.SphereGeometry(0.07, 12, 8), bulbMat, c).position.y = 0.14; glow(c, 1.6, 0.16, 0.8); });
    });

    /* prašina u svetlu */
    var dn = 70, dp = new Float32Array(dn * 3), rr = rng(5); for (var i = 0; i < dn; i++) { dp[i * 3] = (rr() - 0.5) * 5; dp[i * 3 + 1] = 0.3 + rr() * 2; dp[i * 3 + 2] = (rr() - 0.5) * 3; }
    var dg = new T.BufferGeometry(); dg.setAttribute("position", new T.BufferAttribute(dp, 3));
    var dustMat = new T.PointsMaterial({ size: 0.022, map: glowTex([[0, "#fff"], [0.4, "rgba(255,255,255,.5)"], [1, "rgba(255,255,255,0)"]]), color: col("#ffd9a0"), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
    var dust = new T.Points(dg, dustMat); scene.add(dust);

    /* ---------- kugle ---------- */
    var ballGeo = new T.SphereGeometry(1, 64, 40);
    var HEAD = [
      "uniform vec4 uBalls[4]; uniform vec3 uCols[4]; uniform vec3 uLampA,uLampB; uniform float uLamp,uFill; uniform int uSelf;",
      "vec3 lampDisc(vec3 p,vec3 R,vec3 l){ float t=(l.y-p.y)/max(R.y,.001); vec2 d=p.xz+R.xz*t-l.xz; float q=length(d*vec2(.8,1.)); return vec3(1.,.83,.58)*(9.*(1.-smoothstep(.36,.46,q))+.5*exp(-q*q*.6)); }",
      "vec3 felt(vec2 q){ float k=1./(1.+dot(q*vec2(.55,1.),q*vec2(.55,1.))); float ins=step(abs(q.x),2.05)*step(abs(q.y),1.05); return mix(vec3(.018,.010,.006),vec3(.012,.21,.125)*k,ins); }"
    ].join("\n");
    var BODY = [
      "vec3 N=normalize(vWN),V=normalize(cameraPosition-vWP),R=reflect(-V,N);",
      "vec3 rc; if(R.y<0.) rc=felt(vWP.xz-R.xz*vWP.y/R.y)*uLamp; else { rc=mix(vec3(.030,.018,.010),vec3(.006,.006,.008),smoothstep(0.,.5,R.y)); rc+=(lampDisc(vWP,R,uLampA)+lampDisc(vWP,R,uLampB))*smoothstep(0.,.1,R.y)*uLamp; }",
      "for(int i=0;i<4;i++){ vec4 q=uBalls[i]; if(i==uSelf||q.w<=0.) continue; vec3 o=vWP-q.xyz; float b=dot(o,R),c=dot(o,o)-q.w*q.w,h=b*b-c; if(h>0.&&-b-sqrt(h)>0.){ vec3 n=normalize(o+R*(-b-sqrt(h))); rc=uCols[i]*(.12+.6*max(n.y,0.))*uLamp; } }",
      "float fr=.045+.955*pow(1.-max(dot(N,V),0.),5.);",
      "float low=.5-.5*N.y; float ao=mix(1.,.28,smoothstep(.5,1.,low));",
      "gl_FragColor.rgb*=ao; gl_FragColor.rgb+=diffuseColor.rgb*vec3(.02,.30,.18)*low*ao*uLamp*.8;",
      "gl_FragColor.rgb+=diffuseColor.rgb*vec3(1.,.9,.76)*uFill*smoothstep(-.1,1.,dot(N,V))*ao; gl_FragColor.rgb+=rc*fr*mix(1.,ao,.6);"
    ].join("\n");
    function ball(idx, tex, color) {
      var m = new T.MeshStandardMaterial({ map: tex, roughness: 0.32 }); patch(m, { uSelf: { value: idx } }, HEAD, BODY, "kugla");
      var b = new T.Mesh(ballGeo, m); b.visible = false; U.uCols.value[idx].copy(col(color)); scene.add(b); return b;
    }

    /* ---------- štap ---------- */
    var cue = new T.Group(), CUE = 2.95; scene.add(cue);
    (function () {
      function part(a, b, ra, rb, m) { var q = add(new T.CylinderGeometry(rb, ra, b - a, 18, 1), m, cue); q.rotation.x = Math.PI / 2; q.position.z = (a + b) / 2; }
      function rad(t) { return 0.018 + 0.021 * t; }
      var maple = std({ color: col("#e0b981"), roughness: 0.32 }), black = std({ color: col("#141110"), roughness: 0.4 }), ivory = std({ color: col("#efe6d2"), roughness: 0.35 }), rose = std({ map: wood, color: col("#ffb58a"), roughness: 0.3 });
      [[0, 0.012, std({ color: col("#2f6f9e"), roughness: 1 })], [0.012, 0.05, ivory], [0.05, 1.45, maple], [1.45, 1.48, brass], [1.48, 1.85, maple], [1.85, 1.88, ivory], [1.88, 2.42, black], [2.42, 2.45, ivory], [2.45, 2.88, rose], [2.88, CUE, ivory]].forEach(function (s) { part(s[0], s[1], rad(s[0] / CUE), rad(s[1] / CUE), s[2]); });
    })();

    var api = {
      renderer: renderer, scene: scene, camera: camera, U: U, cue: cue, cueLength: CUE, balls: {}, dust: dust, lamps: lamps, walls: walls,
      kit: { col: col, woodTex: woodTex, ballTex: ballTex, glowTex: glowTex, env: env },
      addBall: function (id, idx, color, number) { return (api.balls[id] = ball(idx, number ? ballTex(color, String(number)) : cueBallTex(), number ? color : "#f7f1e3")); },
      setOrientation: function (portrait) {
        room.rotation.y = portrait ? -Math.PI / 2 : 0;
        places.forEach(function (p) { var a = portrait ? p[1] : p[2]; p[0].position.set(a[0], FLOOR + a[2], -a[1]); p[0].rotation.y = a[3]; });
        warm[0].position.set(portrait ? -0.7 : -4.1, 0.6, portrait ? -3.3 : -1.0); warm[1].position.set(portrait ? 0.9 : 3.0, 0.6, portrait ? -3.4 : -3.0);
        var c = P.toTable(portrait ? 1.25 : 1.25, portrait ? -1.25 : -1.255, portrait); chalk.position.set(c.x, TOP + 0.045, c.z);
      },
      /* jačina svetla: 0 ugašeno, 1 puno */
      light: function (k, roomK) {
        spots.forEach(function (s) { s.intensity = 1.5 * k; }); U.uLamp.value = k;
        warm.forEach(function (l) { l.intensity = 0.85 * roomK; }); hemi.intensity = 0.06 + 0.2 * roomK;
        glows.forEach(function (s) { s.material.opacity = s.userData.k * roomK; }); bulbMat.color.copy(col("#ffd79a")).multiplyScalar(0.1 + 2.9 * roomK);
        wallMat.color.setScalar(roomK); dustMat.opacity = 0.35 * k;
      }
    };
    api.light(0, 0);
    return api;
  }
  g.LynxScene = { create: create };
})(window);
