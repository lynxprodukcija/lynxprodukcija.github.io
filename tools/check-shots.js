/* Provera: razbijanje ostavlja sve kugle na stolu, a svaki udarac ubacuje izabranu kuglu. */
globalThis.window = globalThis;
require("../js/config.js"); require("../js/physics.js");
const P = LynxPhysics, C = LYNX_TABLE, br = P.breakShot(C); let bad = br.ok ? 0 : 1;
console.log("razbijanje", br.ok ? "OK" : "GREŠKA", br.time.toFixed(2) + "s", JSON.stringify(br.rest));
/* osetljivost: sićna razlika u računanju među pregledačima ne sme da promeni raspored */
const c2 = JSON.parse(JSON.stringify(C)); c2.break.speed *= 1 + 1e-12; const b2 = P.breakShot(c2);
const drift = Math.max(...Object.keys(br.rest).map(k => Math.hypot(br.rest[k].x - b2.rest[k].x, br.rest[k].z - b2.rest[k].z)));
console.log("osetljivost", drift.toExponential(1)); if (drift > 1e-3) bad++;
/* najmanji razmak kugle od mantinele na putu do rupe (minus znači da prolazi kroz nju) */
const noses = [], X = P.L - P.GAP, Z = P.W - P.GAP;
for (const a of [-1, 1]) { for (const b of [-1, 1]) noses.push([b * P.SIDE, a, b * X, a], [b * X, a, b * 1.86, a * 1.105], [b * P.SIDE, a, b * 0.165, a * 1.105], [b * 2, a * Z, b * 2.105, a * 0.86]); noses.push([a * 2, -Z, a * 2, Z]); }
const gap = b => Math.min(...noses.map(([x, z, x2, z2]) => { const dx = x2 - x, dz = z2 - z, h = Math.max(0, Math.min(1, ((b.x - x) * dx + (b.z - z) * dz) / (dx * dx + dz * dz))); return Math.hypot(b.x - x - dx * h, b.z - z - dz * h) - b.r; }));
for (const s of C.sections) {
  const all = ["bela", ...C.rack.map(q => q[0])].map(k => Object.assign(P.makeBall(k, C.r), br.rest[k]));
  const w = all[0], t = all.find(b => b.id === s.id), pk = P.pocketAt(C.rupe[s.id], true), a = P.aim(w, t, pk), hits = [];
  w.vx = a.x * 4.4; w.vz = a.z * 4.4; t.lock = pk; let n = 0, room = 9;
  while (!t.potted && n++ < 3000) { P.step(all, (A, B) => hits.push(A.id + ">" + B.id)); room = Math.min(room, gap(t)); }
  const ok = t.potted === pk && hits.length === 1 && room > 0.005; if (!ok) bad++;
  console.log(" ", s.id, ok ? "OK" : "GREŠKA", "ugao", (a.cut * 57.3).toFixed(0) + "°", (n * P.STEP).toFixed(2) + "s", hits.join(" "), "razmak od mantinele", room.toFixed(3), "do centra rupe", Math.hypot(t.x - pk.x, t.z - pk.z).toFixed(3));
}
process.exit(bad ? 1 : 0);
