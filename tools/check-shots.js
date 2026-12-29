/* Provera: razbijanje ostavlja sve kugle na stolu, a svaki udarac ubacuje izabranu kuglu. */
globalThis.window = globalThis;
require("../js/config.js"); require("../js/physics.js");
const P = LynxPhysics, C = LYNX_TABLE, br = P.breakShot(C); let bad = br.ok ? 0 : 1;
console.log("razbijanje", br.ok ? "OK" : "GREŠKA", br.time.toFixed(2) + "s", JSON.stringify(br.rest));
/* osetljivost: sićna razlika u računanju među pregledačima ne sme da promeni raspored */
const c2 = JSON.parse(JSON.stringify(C)); c2.break.speed *= 1 + 1e-12; const b2 = P.breakShot(c2);
const drift = Math.max(...Object.keys(br.rest).map(k => Math.hypot(br.rest[k].x - b2.rest[k].x, br.rest[k].z - b2.rest[k].z)));
console.log("osetljivost", drift.toExponential(1)); if (drift > 1e-3) bad++;
for (const s of C.sections) {
  const all = ["bela", ...C.rack.map(q => q[0])].map(k => Object.assign(P.makeBall(k, C.r), br.rest[k]));
  const w = all[0], t = all.find(b => b.id === s.id), pk = P.pocketAt(C.rupe[s.id], true), a = P.aim(w, t, pk), hits = [];
  w.vx = a.x * 4.4; w.vz = a.z * 4.4; t.lock = pk; let n = 0;
  while (!t.potted && n++ < 3000) P.step(all, (A, B) => hits.push(A.id + ">" + B.id));
  const ok = t.potted === pk && hits.length === 1; if (!ok) bad++;
  console.log(" ", s.id, ok ? "OK" : "GREŠKA", "ugao", (a.cut * 57.3).toFixed(0) + "°", (n * P.STEP).toFixed(2) + "s", hits.join(" "));
}
process.exit(bad ? 1 : 0);
