/*
  PODEŠAVANJA BILIJARA
  Položaji su u koordinatama ekrana: [desno, gore], (0,0) je sredina stola.
  Telefon (uspravno):  desno od -1 do 1, gore od -2 do 2.
  Računar (položeno):  desno od -2 do 2, gore od -1 do 1.
  "rupa" je rupa u koju kugla ulazi: znak [desno, gore].
  Posle izmene položaja pokreni: node tools/check-shots.js
*/
window.LYNX_TABLE = {
  sections: [
    { id: "radovi",  label: "Radovi",  number: 1, color: "#f2b10c" },
    { id: "usluge",  label: "Usluge",  number: 3, color: "#c3161c" },
    { id: "kontakt", label: "Kontakt", number: 8, color: "#0b0b0d", special: true }
  ],
  portrait: {
    r: 0.138,
    home: [0.05, -0.5],
    /* prvi udarac: ugao od "gore" udesno (stepeni) i brzina */
    break: { angle: 35, speed: 4.7 },
    balls: {
      radovi:  { at: [-0.46, 0.18], rupa: [-1, 1], from: [-1, 0] },
      usluge:  { at: [0.46, 0.18],  rupa: [1, 1],  from: [1, 0] },
      kontakt: { at: [0.08, 0.95],    rupa: [1, 1],  from: [1, 1] }
    }
  },
  landscape: {
    r: 0.105,
    home: [-0.5, -0.12],
    break: { angle: 53, speed: 4.85 },
    balls: {
      radovi:  { at: [0.0, 0.4],   rupa: [1, 1],  from: [0, 1] },
      usluge:  { at: [0.68, -0.3], rupa: [1, -1], from: [0, -1] },
      kontakt: { at: [1.25, 0.36], rupa: [1, 1], from: [1, 1] }
    }
  }
};
