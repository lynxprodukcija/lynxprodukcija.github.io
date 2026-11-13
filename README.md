# Lynx Produkcija — sajt

Običan statički sajt: **HTML + CSS + JavaScript**. Ne koristi React/TypeScript, Node.js, npm niti bilo kakav build korak,
pa ne treba ništa da se instalira. Ne zavisi ni od kakve platforme, AI servisa ni baze podataka.

## Šta je u folderu

```
index.html          glavna stranica (tekstovi, usluge, kontakt, linkovi)
css/style.css       ceo dizajn (boje su u :root na vrhu fajla)
js/main.js          video galerija, hover efekti kartica, glatko skrolovanje
js/space.js         animirana svemirska pozadina (zvezde i čestice)
js/videos.js        LISTA VIDEA — ovde dodaješ i uklanjaš videe
assets/logo.png     logo (providna pozadina)
assets/favicon.png  ikonica u tabu pregledača
videos/             tvoji video fajlovi
robots.txt          dozvola pretraživačima
```

## Potrebno

- Bilo koji moderan pregledač (Chrome, Edge, Firefox, Safari).
- Za objavu: bilo koji hosting koji služi statičke fajlove.
- Jedina spoljna veza su **Google Fonts** (fontovi Sora i Manrope), učitavaju se iz `index.html`. Ako se ne učitaju,
  sajt koristi rezervne sistemske fontove. Za potpunu nezavisnost vidi „Fontovi lokalno" ispod.

## Pokretanje na svom računaru

Dvoklik na `index.html` otvara sajt u pregledaču. Ako želiš da ga pokreneš kao pravi server (ispravnije za video):

```
cd lynx-produkcija
python -m http.server 8000
```

pa otvori http://localhost:8000.

## Postavljanje na hosting

Postavi **sadržaj** foldera (ne sam folder) tako da je `index.html` u korenu sajta.

- **Klasičan hosting (cPanel / FTP):** uploaduj sve u `public_html` (ili folder domena) preko File Manager-a ili FileZilla.
- **Netlify:** na app.netlify.com izaberi „Add new site → Deploy manually" i prevuci folder.
- **Cloudflare Pages:** „Create project → Direct upload", prevuci folder.
- **GitHub Pages:** stavi fajlove u repozitorijum, pa Settings → Pages → izaberi granu.

## Povezivanje domena (npr. lynxprodukcija.com)

1. Kupi domen kod registrara (Namecheap, GoDaddy, domaći registrar…).
2. **Ako hostuješ kod provajdera hostinga:** u panelu registrara postavi *nameservere* koje ti da hosting, pa u hosting panelu dodaj domen.
3. **Ako koristiš Netlify / Cloudflare Pages / GitHub Pages:** u njihovom podešavanju izaberi „Add custom domain", pa kod registrara dodaj DNS zapise koje ti prikažu
   (obično `A` zapis za koren domena i `CNAME` za `www`).
4. Uključi besplatan SSL (https). Većina hostinga to radi automatski.
5. DNS promena može da traje do nekoliko sati.

## Izmene sadržaja

| Šta menjaš | Gde |
|---|---|
| Naslov i podnaslov | `index.html`, sekcija `class="hero"` |
| Usluge (naziv, opis, ikonica) | `index.html`, sekcija `id="usluge"`, svaka kartica je jedan `<div class="svc ...">` |
| Boja kartice usluge | `css/style.css`, `.c1` do `.c6` |
| Telefoni, @ nalog, Instagram, TikTok | `index.html`, sekcija `id="kontakt"` |
| Glavne boje | `css/style.css`, `:root { --y, --o, --r ... }` |
| Logo | zameni `assets/logo.png` (providna PNG, isto ime) |
| Videi | `js/videos.js` |

### Dodavanje videa

1. Kopiraj fajl u folder `videos/` (npr. `videos/reel-2.mp4`).
2. U `js/videos.js` dodaj red:
   `{ title: "Naziv", src: "videos/reel-2.mp4", ratio: "16:9" }`
   Za vertikalni video stavi `ratio: "9:16"`. Ako izostaviš `ratio`, sajt ga sam prepozna.
3. Sačuvaj i ponovo uploaduj `js/videos.js` i video fajl.

Prvi horizontalni video iz liste prikazuje se u velikom okviru na vrhu stranice, a vertikalni su u zasebnoj mreži ispod horizontalnih.
Na sopstvenom hostingu nema ograničenja od 20 MB, ograničenje je samo prostor i brzina tvog hostinga.
Preporuka: MP4 (H.264 + AAC), 1080p, 4–8 Mbps, sa uključenim „Fast start / optimize for web" pri izvozu.

### Fontovi lokalno (opciono)

1. Preuzmi Sora (300, 400, 600, 800) i Manrope (400, 500, 700) kao `.woff2` (npr. preko google-webfonts-helper).
2. Stavi ih u `assets/fonts/` i dodaj `@font-face` pravila na vrh `css/style.css`.
3. Obriši tri `fonts.googleapis.com` / `fonts.gstatic.com` linka iz `index.html`.

### Svemirska pozadina

`js/space.js`: broj čestica je u funkciji `cnt()`, brzina i veličina u `make()`, a pokreti u `tick()`.
Animacija se sama pauzira kad je tab skriven i isključuje se ako korisnik ima uključeno „smanji animacije" u sistemu.

## Šta je uklonjeno u odnosu na verziju na claude.ai

U izvozu nema trake za dodavanje videa direktno sa sajta (ona radi samo na claude.ai). Umesto nje videe dodaješ preko `js/videos.js`, kako je opisano gore.
Nema platformskih skripti, oznaka ni linkova.
