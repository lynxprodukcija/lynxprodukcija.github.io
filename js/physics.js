/* Fizika stola u ravni (x je duža osa, z kraća). Bez zavisnosti od prikaza, pa radi i u Node-u. */
(function (g) {
  "use strict";
  var L = 2, W = 1, GAP = 0.30, SIDE = 0.2;                       // ivica igrališta (nos mantinele)
  var STEP = 1 / 480, ROLL = 1.15;        // korak i usporenje kotrljanja
  var E_BALL = 0.95, E_RAIL = 0.74;
  var POCKETS = [];
  [-1, 1].forEach(function (sx) {
    [-1, 1].forEach(function (sz) { POCKETS.push({ x: sx * 2.04, z: sz * 1.04, ax: sx * 1.95, az: sz * 0.95, r: 0.19, corner: true, sx: sx, sz: sz }); });
  });
  [-1, 1].forEach(function (sz) { POCKETS.push({ x: 0, z: sz * 1.1, ax: 0, az: sz * 1.04, r: 0.17, corner: false, sx: 0, sz: sz }); });

  /* ekran -> sto: uspravno je "gore" na ekranu duža osa stola */
  function toTable(u, v, portrait) { return portrait ? { x: v, z: u } : { x: u, z: -v }; }
  function pocketAt(sign, portrait) {
    var p = toTable(sign[0], sign[1], portrait);
    return POCKETS.filter(function (q) { return q.sx === Math.sign(p.x) && q.sz === Math.sign(p.z); })[0];
  }
  function makeBall(id, r) { return { id: id, r: r, x: 0, z: 0, vx: 0, vz: 0, on: true, potted: null, lock: null }; }

  /* Tačka u koju bela mora da stigne da bi ciljna kugla otišla u rupu. */
  function aim(white, target, pocket) {
    var dx = pocket.ax - target.x, dz = pocket.az - target.z, d = Math.hypot(dx, dz);
    var gx = target.x - dx / d * (white.r + target.r), gz = target.z - dz / d * (white.r + target.r);
    var ax = gx - white.x, az = gz - white.z, a = Math.hypot(ax, az);
    return { x: ax / a, z: az / a, gx: gx, gz: gz, cut: Math.acos((ax * dx + az * dz) / (a * d)) };
  }

  function step(balls, onHit) {
    var i, j, k, b, moving = false;
    for (i = 0; i < balls.length; i++) {
      b = balls[i];
      if (!b.on || b.potted) continue;
      var v = Math.hypot(b.vx, b.vz);
      if (v === 0) continue;
      var nv = Math.max(0, v - ROLL * STEP), f = nv / v;
      b.vx *= f; b.vz *= f;
      b.x += b.vx * STEP; b.z += b.vz * STEP;
      if (nv > 0) moving = true;
      /* otvor rupe: tu nema mantinele (isti razmaci kao u modelu stola) */
      var mouth = (Math.abs(b.x) > L - GAP && Math.abs(b.z) > W - GAP) || (Math.abs(b.x) < SIDE - b.r * 0.4 && Math.abs(b.z) > W - b.r);
      for (k = 0; k < POCKETS.length; k++) {
        var p = POCKETS[k], dp = Math.hypot(b.x - p.x, b.z - p.z);
        if (dp < p.r * 0.78 || (mouth && dp < 0.45 && (Math.abs(b.x) > L || Math.abs(b.z) > W))) { b.potted = p; break; }
      }
      if (b.potted || mouth) continue;
      if (Math.abs(b.x) > L - b.r && b.x * b.vx > 0) { b.vx *= -E_RAIL; b.x = Math.sign(b.x) * (L - b.r); }
      if (Math.abs(b.z) > W - b.r && b.z * b.vz > 0) { b.vz *= -E_RAIL; b.z = Math.sign(b.z) * (W - b.r); }
    }
    for (i = 0; i < balls.length; i++) for (j = i + 1; j < balls.length; j++) {
      var A = balls[i], B = balls[j];
      if (!A.on || !B.on || A.potted || B.potted) continue;
      var nx = B.x - A.x, nz = B.z - A.z, d = Math.hypot(nx, nz), R = A.r + B.r;
      if (d >= R || d === 0) continue;
      nx /= d; nz /= d;
      var push = (R - d) / 2; A.x -= nx * push; A.z -= nz * push; B.x += nx * push; B.z += nz * push;
      var rel = (A.vx - B.vx) * nx + (A.vz - B.vz) * nz;
      if (rel <= 0) continue;
      var imp = rel * (1 + E_BALL) / 2;
      A.vx -= imp * nx; A.vz -= imp * nz; B.vx += imp * nx; B.vz += imp * nz;
      /* izabrana kugla ide tačno ka svojoj rupi (briše sitnu grešku koraka) */
      if (B.lock) { var s = Math.hypot(B.vx, B.vz), lx = B.lock.ax - B.x, lz = B.lock.az - B.z, l = Math.hypot(lx, lz); B.vx = s * lx / l; B.vz = s * lz / l; B.lock = null; }
      if (onHit) onHit(A, B, rel);
    }
    return moving;
  }

  /* Razbijanje: vraća mesto svake kugle kad se sve zaustavi. onStep služi za praćenje rotacije. */
  function rack(c) {
    var w = makeBall("bela", c.r), h = toTable(c.home[0], c.home[1], true), t = toTable(c.break.at[0], c.break.at[1], true);
    var dx = t.x - h.x, dz = t.z - h.z, d = Math.hypot(dx, dz); w.x = h.x; w.z = h.z;
    return { dir: { x: dx / d, z: dz / d }, balls: [w].concat(c.rack.map(function (q) { var b = makeBall(q[0], c.r), p = toTable(q[1], q[2], true); b.x = p.x; b.z = p.z; return b; })) };
  }
  function breakShot(c, onStep) {
    var k = rack(c), w = k.balls[0], n = 0, rest = {}, start = {}, ok = true;
    k.balls.forEach(function (b) { start[b.id] = { x: b.x, z: b.z }; });
    w.vx = k.dir.x * c.break.speed; w.vz = k.dir.z * c.break.speed;
    do { n++; var go = step(k.balls); if (onStep) onStep(k.balls); } while (go && n < 5000);
    k.balls.forEach(function (b) { rest[b.id] = { x: b.x, z: b.z }; if (b.potted) ok = false; });
    return { dir: k.dir, speed: c.break.speed, start: start, rest: rest, ok: ok, time: n * STEP };
  }

  g.LynxPhysics = { breakShot: breakShot, L: L, W: W, GAP: GAP, SIDE: SIDE, STEP: STEP, ROLL: ROLL, POCKETS: POCKETS, toTable: toTable, pocketAt: pocketAt, makeBall: makeBall, aim: aim, step: step };
})(typeof window !== "undefined" ? window : globalThis);
