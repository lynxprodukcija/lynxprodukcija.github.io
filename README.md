# Lynx Produkcija: bilijar sajt

Statički sajt (HTML, CSS, JavaScript, Three.js r128). Nema build koraka. Biblioteka i fontovi su u folderu, pa sajt ništa ne učitava sa drugih servera i radi bez claude.ai.

```
index.html         struktura i sekcije Radovi, Usluge, Kontakt (sadržaj ide u .content)
css/style.css      izgled (boje su u :root)
js/config.js       kugle, raspored pre razbijanja, prvi udarac i rupe
js/physics.js      kotrljanje, sudari, mantinele, rupe
js/scene.js        sala, sto, kugle, štap, svetlo
js/app.js          tok: udarac, meni, kamera, prelazi
tools/check-shots.js   provera da svaki udarac ubacuje pravu kuglu: node tools/check-shots.js
js/radovi.js       SADRŽAJ sekcije Radovi: segmenti, videi, slike, tekstovi (ovde se dodaje rad)
js/gallery.js      galerija Radovi: prevlačenje, kugle na ivici, gledanje videa
assets/radovi/     naslovne slike segmenata i radova
videos/            video-1.mp4 i njegov kratak isečak su u segmentu Instagram
js/content.js      TEKSTOVI: usluge (services), kontakt, telefoni, linkovi i adresa forme (formEndpoint)
js/usluge.js       Usluge: šest malih 3D scena i izbor usluge
js/kontakt.js      Kontakt: forma i noćna soba sa pogledom na grad
assets/usluge/     slike na predmetima u scenama
assets/kontakt/    fotografija razdvojena na sobu, grad i masku dubine
```

## Dodavanje rada

Stavi video u `videos/`, sliku u `assets/radovi/`, pa u `js/radovi.js` upiši rad u listu `radovi` željenog segmenta. Primer i objašnjenje polja su na vrhu tog fajla. Dok je lista prazna, na kartici piše "Uskoro". Segment može da ima više radova: tada je jedan video u centru, a ostali su manji levo i desno, istim redom kao u listi, i niz ide u krug.

## Usluge i Kontakt

Nazivi i opisi usluga menjaju se u `js/content.js`. Prva usluga dobija prvu scenu iz liste `SCENE` na dnu `js/usluge.js`, druga drugu, i tako redom.

Dok je `formEndpoint` prazan, forma ne šalje email: kopira poruku i otvara Instagram. Za slanje na email upiši adresu servisa (npr. Formspree).

## Za programera

Kod koji treba da se pokrene kad se sekcija otvori: `document.addEventListener("lynx:enter", e => e.detail.id)`, a pri izlasku `"lynx:leave"`.

Direktni linkovi: `#radovi`, `#usluge`, `#kontakt`, `#sto`.

Pokretanje na računaru: `python -m http.server 8000`, pa http://localhost:8000.
