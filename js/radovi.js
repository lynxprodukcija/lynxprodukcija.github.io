/*
  RADOVI: ovde se menja sadržaj galerije. Animacija je u js/gallery.js i ne mora da se dira.

  Segment (kartica):
    naslov, podnaslov   tekst na kartici
    slika               naslovna slika segmenta, koristi se dok segment nema rad
    radovi              lista radova; dok je prazna, na kartici piše "Uskoro"

  Rad (unutar "radovi"):
    naslov      naziv rada
    video       putanja do videa, npr. "videos/podcast.mp4"
    slika       slika pre puštanja, npr. "assets/radovi/podcast.jpg"
    odnos       "16:9", "9:16" ili "1:1"
    trajanje    npr. "1:24" (može da se izostavi)
    isecak      kratak video bez zvuka koji se vrti na aktivnoj kartici (može da se izostavi)
    link        umesto videa: adresa koja se otvara, npr. za web sajt (može da se izostavi)

  Primer: radovi: [{ naslov: "Podcast epizoda", video: "videos/podcast.mp4", slika: "assets/radovi/podcast.jpg", odnos: "16:9", trajanje: "12:40" }]
*/
window.LYNX_RADOVI = {
  uvod: { red: ["Video sa", "karakterom", "uz *Lynx* montažu"], opis: "Videi koji imaju dušu." },
  segmenti: [
    { naslov: "YouTube", podnaslov: "Long Form", slika: "assets/radovi/youtube.jpg", radovi: [] },
    { naslov: "Instagram", podnaslov: "Short Form", slika: "assets/radovi/instagram.jpg", radovi: [
      { naslov: "Short Form reel", video: "videos/video-1.mp4", slika: "assets/radovi/short-form-reel.jpg", odnos: "9:16", trajanje: "0:23", isecak: "videos/short-form-reel-preview.mp4" }
    ] },
    { naslov: "TikTok", podnaslov: "Short Form", slika: "assets/radovi/tiktok.jpg", radovi: [] },
    { naslov: "3D Animacije", podnaslov: "", slika: "assets/radovi/animacije.jpg", radovi: [] },
    { naslov: "Motion Graphics", podnaslov: "Reklame", slika: "assets/radovi/motion.jpg", radovi: [] },
    { naslov: "Before & After", podnaslov: "Video montaža", slika: "assets/radovi/beforeafter.jpg", radovi: [] },
    { naslov: "Kreiranje WebSite-a", podnaslov: "", slika: "assets/radovi/website.jpg", radovi: [] },
    { naslov: "Music Dizajn", podnaslov: "Sound Reduce", slika: "assets/radovi/muzika.jpg", radovi: [] }
  ]
};
