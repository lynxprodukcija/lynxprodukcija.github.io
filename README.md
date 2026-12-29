# Lynx Produkcija: bilijar sajt

Statički sajt (HTML, CSS, JavaScript, Three.js r128). Nema build koraka. Biblioteka i fontovi su u folderu, pa sajt ništa ne učitava sa drugih servera i radi bez claude.ai.

```
index.html         struktura i sekcije Radovi, Usluge, Kontakt (sadržaj ide u .content)
css/style.css      izgled (boje su u :root)
js/config.js       kugle: nazivi, brojevi, boje i položaji, posebno za telefon i računar
js/physics.js      kotrljanje, sudari, mantinele, rupe
js/scene.js        sala, sto, kugle, štap, svetlo
js/app.js          tok: udarac, meni, kamera, prelazi
tools/check-shots.js   provera da svaki udarac ubacuje pravu kuglu: node tools/check-shots.js
js/content.js, videos/ sadržaj starog sajta, sačuvan za sekcije; stranica ga još ne učitava
```

Kod koji treba da se pokrene kad se sekcija otvori: `document.addEventListener("lynx:enter", e => e.detail.id)`, a pri izlasku `"lynx:leave"`.

Direktni linkovi: `#radovi`, `#usluge`, `#kontakt`, `#sto`.

Pokretanje na računaru: `python -m http.server 8000`, pa http://localhost:8000.
