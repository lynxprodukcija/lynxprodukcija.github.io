/*
  PODEŠAVANJA BILIJARA
  Položaji su iz ugla igrača koji stoji iza bele kugle: [desno, napred], (0,0) je sredina stola.
  Desno ide od -1 do 1, napred od -2 do 2. Isti raspored važi za telefon i računar.
  Bela prvo razbije tri kugle, pa položaj kugli u meniju zavisi od "rack", "home" i "break".
  Posle svake izmene ovih brojeva pokreni: node tools/check-shots.js
*/
window.LYNX_TABLE = {
  sections: [
    { id: "radovi",  label: "Radovi",  number: 1, color: "#f2b10c" },
    { id: "usluge",  label: "Usluge",  number: 3, color: "#c3161c" },
    { id: "kontakt", label: "Kontakt", number: 8, color: "#0b0b0d", special: true }
  ],
  r: 0.13,
  home: [0.05632286269977821, -0.8542053665985379],                 // bela na početku
  break: { at: [-0.2507273503505707, -0.3224699072411609], speed: 4.631707724245129 },   // tačka gađanja i brzina
  rack: [                                                           // tri kugle zajedno, pre razbijanja
    ["usluge",  -0.0672436673972959, -0.3224699072411609],
    ["radovi",  -0.1987436673972959, -0.0946983072411609],
    ["kontakt",  0.0642563326027041, -0.0946983072411609]
  ],
  rupe: { radovi: [-1, 1], usluge: [1, 1], kontakt: [1, 1] }        // u koju rupu ide koja kugla
};
