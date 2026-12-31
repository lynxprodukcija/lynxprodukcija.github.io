/* KONTAKT: forma i podaci (iz js/content.js), a iza njih noćna soba sa pogledom na grad.
   Prizor je jedna fotografija razdvojena na sobu (soba.jpg), grad iza stakla (grad.jpg) i masku (maska.png: R staklo, G dubina, B lampa),
   pa se pri pomeranju soba i grad kreću različito. Jedan pravougaonik i jedan šejder: lako za telefon. */
(function (g) {
  "use strict";
  var C = g.LYNX_CONTENT, cfg = g.LYNX_CONFIG || {}, root = document.getElementById("s-kontakt"), $ = function (s) { return root.querySelector(s); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, on = false, world = null;

  /* ================= podaci ================= */
  function set(s, t) { $(s).textContent = t || ""; }
  set("#c-title", C.texts.contactTitle); set("#c-hl", C.texts.contactHighlight); set("#c-send", C.texts.sendBtn); set("#c-handle", C.contact.handle);
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(C.contact.handle)) $("#c-handle").href = "mailto:" + C.contact.handle;
  [0, 1].forEach(function (i) { var e = $("#c-p" + (i + 1)), p = (C.contact.phones || [])[i]; if (!p) { e.parentNode.hidden = true; return; } e.textContent = p; e.href = "tel:+381" + p.replace(/\D/g, "").replace(/^0/, ""); });
  $("#s-ig").href = C.social.instagram; $("#s-tt").href = C.social.tiktok;

  /* ================= forma ================= */
  var form = $("#form"), msg = $("#fmsg");
  form.addEventListener("submit", function (e) { e.preventDefault(); send(); });
  function send() {
    var bad = [].filter.call(form.elements, function (f) { var b = f.willValidate && !f.checkValidity(); if (f.name) f.setAttribute("aria-invalid", b); return b; })[0];
    if (bad) { msg.textContent = bad.name === "email" && bad.value ? "Proveri email adresu." : "Popuni sva polja."; bad.focus(); return; }
    var fd = new FormData(form), text = "Ime: " + fd.get("name") + "\nEmail: " + fd.get("email") + "\n\n" + fd.get("msg");
    if (cfg.formEndpoint) {
      msg.textContent = "Šaljem…";
      fetch(cfg.formEndpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw 0; msg.textContent = "Poruka je poslata. Javljamo se uskoro."; form.reset(); })
        .catch(function () { msg.textContent = "Slanje nije uspelo. Javi nam se na telefon ili Instagram."; });
      return;
    }
    var copied = navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject();
    copied.then(function () { msg.textContent = "Poruka je kopirana. Nalepi je u Instagram poruku koja se otvara."; }, function () { msg.textContent = "Poruka nije kopirana. Javi nam se na telefon ili Instagram."; });
    window.open(cfg.instagramDM || C.social.instagram, "_blank", "noopener");
  }
  form.addEventListener("input", function (e) { if (e.target.getAttribute("aria-invalid") === "true" && e.target.checkValidity()) e.target.setAttribute("aria-invalid", "false"); });

  /* ================= prizor ================= */
  function attach(stage) {
    var T = g.THREE, R = stage.renderer, U = null, scene, cam, W = 1, H = 1, t = 0, ready = 0, dirty = true, ptr = { x: 0, y: 0, tx: 0, ty: 0 }, glow = 0, shown = 0;
    var IW = 1904, IH = 1067, VX = 952, VY = 478, L = { s: 1, cx: 0, cy: 0 };
    function make() {
      var ld = new T.TextureLoader(), V2 = T.Vector2;
      function tex(n) { var x = ld.load("assets/kontakt/" + n, function () { ready++; dirty = true; }); x.generateMipmaps = false; x.minFilter = T.LinearFilter; return x; }
      U = { room: { value: tex("soba.jpg") }, city: { value: tex("grad.jpg") }, mask: { value: tex("maska.png") }, uRes: { value: new V2() }, uC: { value: new V2() }, uS: { value: 1 }, uM: { value: new V2() }, uZ: { value: 0 }, uT: { value: 0 }, uCity: { value: 0 }, uWarm: { value: 0 }, uLamp: { value: 0 }, uFy: { value: new V2(1e5, 1e6) }, uFx: { value: new V2(1e5, 1e6) }, uDim: { value: 1 } };
      scene = new T.Scene(); cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      var q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, toneMapped: false,
        vertexShader: "void main(){ gl_Position=vec4(position.xy,0.,1.); }",
        fragmentShader: [
          "uniform sampler2D room,city,mask; uniform vec2 uRes,uC,uM,uFy,uFx; uniform float uS,uZ,uT,uCity,uWarm,uLamp,uDim;",
          "const vec2 I=vec2(1904.,1067.),VP=vec2(952.,478.);",
          "vec2 uv(vec2 q){ vec2 p=(q+VP)/I; return vec2(p.x,1.-p.y); }",
          "float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }",
          "void main(){",
          " vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), s=(px-uC)/uS, q=s;",
          /* dubina: bliži predmeti se pomeraju više */
          " for(int i=0;i<4;i++){ float d=1.+2.2*texture2D(mask,clamp(uv(q),.001,.999)).g; q=s/(1.+uZ*d)-uM*d; }",
          " vec2 a=uv(q); vec3 m=texture2D(mask,clamp(a,.001,.999)).rgb, c=texture2D(room,clamp(a,.001,.999)).rgb;",
          " float w=smoothstep(.015,.11,c.r-c.b);",
          " c*=mix(.16,1.,mix(uWarm,uLamp,m.b)*w+(1.-w)*max(uWarm,uCity*.4)); c+=vec3(1.,.55,.22)*c*m.b*uLamp*.35;",
          /* grad: prozori se pale i gase, avenijom idu svetla */
          " vec2 k=s/(1.+uZ*.1)-uM*.12, cu=(uv(k)-vec2(.272059,1.-.689784))/vec2(.741071-.272059,.689784-.206186); vec3 n=texture2D(city,clamp(cu,.002,.998)).rgb;",
          " float l=dot(n,vec3(.4,.4,.2)), h=hash(floor((k+VP)/vec2(5.,6.))), tw=step(.8,h)*smoothstep(.2,.45,l); n*=1.-.72*tw*smoothstep(-.1,.5,sin(uT*(.25+h*.9)+h*90.));",
          " vec2 av=k+VP; float lane=1.-smoothstep(4.,20.,abs(av.x-937.-(av.y-630.)*-.04)); lane*=smoothstep(545.,590.,av.y); n*=1.+lane*(.9*sin(av.y*.42+uT*2.6)*step(av.x,937.)+.9*sin(av.y*.42-uT*2.1)*step(937.,av.x));",
          " n*=mix(.05,1.12,uCity);",
          " c=mix(c,n,m.r);",
          " float f=max(smoothstep(uFy.x,uFy.y,px.y),smoothstep(uFx.x,uFx.y,px.x)*.93); f=max(f,max(smoothstep(0.,-40.,a.y*I.y),smoothstep(I.y-40.,I.y,(1.-a.y)*I.y)));",
          " c*=mix(.3,1.,smoothstep(uRes.x*0.,uS*230.,px.y)); c=mix(c*uDim,vec3(.022,.014,.010),f); c+=(hash(gl_FragCoord.xy+fract(uT))-.5)/255.; gl_FragColor=vec4(c,1.); }"].join("\n") }));
      q.frustumCulled = false; scene.add(q);
    }
    function layout() {
      W = root.clientWidth; H = root.clientHeight; if (!W || !H) return; dirty = true;
      if (W < H) { L.s = Math.max(W / 985, 0); L.cx = (VX - 1046) * L.s + W / 2; L.cy = VY * L.s - Math.min(20, W * 0.03); }     // telefon: prozor, sofa i lampa u gornjem delu
      else { L.s = Math.max(W / IW, H / IH) * 1.05; var x = Math.min(W * 0.5, W * 0.36 + 60); L.cx = Math.min(VX * L.s - 12, Math.max(W - (IW - VX) * L.s, x)); L.cy = H * 0.45; }
    }
    if (!calm) addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") { ptr.tx = e.clientX / innerWidth * 2 - 1; ptr.ty = e.clientY / innerHeight * 2 - 1; } });
    function ease(a, b) { var k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); }
    world = { layout: layout, dirty: function () { dirty = true; },
      enter: function () { if (!U) make(); layout(); t = calm ? 9 : 0; shown = 0; dirty = true; },
      frame: function (dt) {
        if (ready < 3) dt = 0; else if (!calm) t += dt;
        if (calm && !dirty) return; dirty = false;
        ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 2.5); ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 2.5); glow += ((form.contains(document.activeElement) && document.activeElement.name ? 1 : 0) - glow) * Math.min(1, dt * 3);
        var dpr = R.getPixelRatio(), sc = root.scrollTop, tall = W < H, top = $(".k-title").getBoundingClientRect().top - root.getBoundingClientRect().top, a = calm ? 0 : 1;
        U.uRes.value.set(W * dpr, H * dpr); U.uC.value.set(L.cx * dpr, (L.cy - (tall ? sc * 0.55 : 0)) * dpr); U.uS.value = L.s * dpr; U.uT.value = t;
        U.uM.value.set((-ptr.x * 7 + Math.sin(t * 0.22) * 5) * a, (-ptr.y * 3 + Math.sin(t * 0.17) * 1.6) * a); U.uZ.value = 0.012 + a * (0.05 * (1 - Math.exp(-t * 0.8)) - 0.02);
        U.uCity.value = ease(0, 1.3); U.uWarm.value = ease(0.7, 2.3); U.uLamp.value = ease(0.45, 0.8) * (0.86 + 0.02 * Math.sin(t * 1.3) + 0.3 * glow);
        if (tall) { U.uFy.value.set((top - 95) * dpr, (top + 45) * dpr); U.uFx.value.set(1e5, 1e6); } else { var p = $(".k-in").getBoundingClientRect().left - root.getBoundingClientRect().left; U.uFy.value.set(1e5, 1e6); U.uFx.value.set((p - W * 0.16) * dpr, (p + 20) * dpr); }
        U.uDim.value = ready < 3 ? 0 : 1; R.render(scene, cam);
      } };
  }
  function enter() { on = true; root.scrollTop = 0; if (world) world.enter(); }
  document.addEventListener("lynx:enter", function (e) { if (e.detail.id === "kontakt") enter(); });
  document.addEventListener("lynx:leave", function (e) { if (e.detail.id === "kontakt") { on = false; if (document.activeElement && root.contains(document.activeElement)) document.activeElement.blur(); } });
  root.addEventListener("scroll", function () { if (world) world.dirty(); }, { passive: true });
  new ResizeObserver(function () { if (on && world) world.layout(); }).observe(root);
  g.LynxContact = { attach: attach, frame: function (dt) { if (on && world) world.frame(dt); }, redraw: function () { if (world) world.dirty(); }, get active() { return on && !!world; } };
})(window);
