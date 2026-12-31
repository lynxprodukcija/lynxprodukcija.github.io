/*
  PODEŠAVANJA BILIJARA
  Položaji su iz ugla igrača koji stoji iza bele kugle: [desno, napred], (0,0) je sredina stola.
  Desno ide od -1 do 1, napred od -2 do 2. Isti raspored važi za telefon i računar.
  Bela prvo razbije tri kugle, pa položaj kugli u meniju zavisi od "rack", "home" i "break".
  Bela, kugla i njena rupa stoje skoro na istoj pravoj, pa nišan gađa pravo u kuglu.
  Posle svake izmene ovih brojeva pokreni: node tools/check-shots.js
*/
window.LYNX_TABLE = {
  sections: [
    { id: "radovi",  label: "Radovi",  number: 1, color: "#f2b10c" },
    { id: "usluge",  label: "Usluge",  number: 3, color: "#c3161c" },
    { id: "kontakt", label: "Kontakt", number: 8, color: "#0b0b0d", special: true }
  ],
  r: 0.13,
  home: [0.04306960223353008, -1.252482111222329],                 // bela na početku
  break: { at: [-0.08533412501392175, -0.38787787461653406], speed: 6.124709007376914 },   // tačka gađanja i brzina
  rack: [                                                           // tri kugle zajedno, pre razbijanja
    ["usluge", -0.09090419905333252, -0.38787787461653406],
    ["kontakt", -0.2873282064637126, -0.2129875966910674],
    ["radovi", -0.03765677920014762, -0.13032455532326873]
  ],
  rupe: { radovi: [-1, 1], usluge: [1, 0], kontakt: [1, 1] }        // u koju rupu ide koja kugla
};
