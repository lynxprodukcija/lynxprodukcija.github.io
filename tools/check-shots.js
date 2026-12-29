/* Provera: da li svaki udarac zaista ubacuje izabranu kuglu, na oba rasporeda. */
globalThis.window = globalThis;
require("../js/config.js"); require("../js/physics.js");
const P = LynxPhysics, C = LYNX_TABLE; let bad = 0;
for (const o of ["portrait", "landscape"]) {
  const por = o === "portrait", c = C[o], br = P.breakShot(c, por);
  console.log(o, "bela staje na", br.rest, br.potted ? "UPALA!" : "");
  if (br.potted) bad++;
  for (const id in c.balls) {
    const w = P.makeBall("bela", c.r); Object.assign(w, br.rest);
    const all = [w]; let t;
    for (const k in c.balls) { const b = P.makeBall(k, c.r); Object.assign(b, P.toTable(...c.balls[k].at, por)); all.push(b); if (k === id) t = b; }
    const pk = P.pocketAt(c.balls[id].rupa, por), a = P.aim(w, t, pk);
    w.vx = a.x * 4.4; w.vz = a.z * 4.4; t.lock = pk;
    let n = 0, hits = [];
    while (!t.potted && n++ < 3000) P.step(all, (A, B) => hits.push(A.id + ">" + B.id));
    const ok = t.potted === pk && hits.length === 1;
    if (!ok) bad++;
    console.log(" ", id, ok ? "OK" : "GREŠKA", "ugao", (a.cut * 57.3).toFixed(0) + "°", "vreme", (n * P.STEP).toFixed(2) + "s", hits.join(" "));
  }
}
process.exit(bad ? 1 : 0);
