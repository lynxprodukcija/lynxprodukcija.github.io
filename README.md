# Lynx Produkcija — 3D sajt

Statički sajt: HTML + CSS + JavaScript (Three.js i GSAP). Nema build koraka i ništa ne treba da se instalira.
Biblioteke, fontovi i videi su u folderu, pa sajt ne učitava ništa sa drugih servera.

## Šta je u folderu

```
index.html       struktura stranice
js/content.js    SADRŽAJ: tekstovi, usluge, radovi, kontakt, linkovi (ovo menjaš)
js/app.js        3D scene, kamera, galerija, uvod
css/style.css    dizajn (boje su u :root na vrhu)
css/fonts.css    učitavanje fontova iz assets/fonts/
assets/          logo, ikonica i fontovi
vendor/          Three.js r128 i GSAP 3.12.5
videos/          video fajlovi
```

## Izmena sadržaja

Sve je u `js/content.js`. Na GitHub-u otvori fajl, klikni na olovku, izmeni tekst između navodnika i sačuvaj sa **Commit changes**.
Izmena se obično vidi za nekoliko minuta. Ako i dalje vidiš staro, osveži stranicu sa Ctrl+F5.

Admin panel („Uredi sadržaj") ne postoji u ovoj verziji, jer GitHub Pages nema server koji bi čuvao izmene.

### Dodavanje videa

1. Ubaci fajl u `videos/` (npr. `videos/podcast.mp4`). Na GitHub-u preko pregledača fajl može da ima najviše 25 MB.
2. U `js/content.js`, u listi `projects`, upiši putanju u `"video"` tog rada: `"video": "videos/podcast.mp4"`.
3. `"ratio"` je `"16:9"` za horizontalni ili `"9:16"` za vertikalni video.

Rad bez videa i slike prikazuje natpis USKORO. Preporuka za video: MP4 (H.264 + AAC), sa uključenim „Fast start / optimize for web".

### Kontakt forma

Dok je `formEndpoint` u `js/content.js` prazan, forma kopira poruku i otvara Instagram.
Da bi upiti stizali na mejl, napravi formu na servisu kao što je Formspree i upiši njenu adresu u `formEndpoint`.

## Pokretanje na svom računaru

Pokreni server u ovom folderu, jer se dvoklikom na `index.html` video neće prikazati u 3D galeriji:

```
python -m http.server 8000
```

pa otvori http://localhost:8000.

## Drugi hosting ili domen

Postavi sadržaj foldera tako da je `index.html` u korenu sajta. Za sopstveni domen na GitHub Pages: Settings → Pages → Custom domain.
Kad promeniš adresu, promeni je i u `og:url` i `og:image` u `index.html`.
