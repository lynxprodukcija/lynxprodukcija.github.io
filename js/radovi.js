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
    zvuk        upiši false ako video nema zvuk, pa se dugme za zvuk ne prikazuje (može da se izostavi)
    link        umesto videa: adresa koja se otvara, npr. za web sajt (može da se izostavi)

  Primer: radovi: [{ naslov: "Podcast epizoda", video: "videos/podcast.mp4", slika: "assets/radovi/podcast.jpg", odnos: "16:9", trajanje: "12:40" }]
*/
window.LYNX_RADOVI = {
  segmenti: [
    { naslov: "YouTube", podnaslov: "Long Form", slika: "assets/radovi/youtube.jpg", radovi: [
      { naslov: "Long Form 1", video: "videos/youtube-1.mp4", slika: "assets/radovi/youtube-1.jpg", odnos: "16:9", trajanje: "0:21", isecak: "videos/youtube-1-preview.mp4", zvuk: false }
    ] },
    { naslov: "Instagram", podnaslov: "Short Form", slika: "assets/radovi/instagram.jpg", radovi: [
      { naslov: "Short Form 1", video: "videos/video-1.mp4", slika: "assets/radovi/short-form-reel.jpg", odnos: "9:16", trajanje: "0:23", isecak: "videos/short-form-reel-preview.mp4" },
      { naslov: "Short Form 2", video: "videos/instagram-2.mp4", slika: "assets/radovi/instagram-2.jpg", odnos: "9:16", trajanje: "0:24" },
      { naslov: "Short Form 3", video: "videos/instagram-5.mp4", slika: "assets/radovi/instagram-5.jpg", odnos: "9:16", trajanje: "0:24" }
    ] },
    { naslov: "TikTok", podnaslov: "Short Form", slika: "assets/radovi/tiktok.jpg", radovi: [
      { naslov: "Short Form 1", video: "videos/tiktok-1.mp4", slika: "assets/radovi/tiktok-1.jpg", odnos: "9:16", trajanje: "0:24", isecak: "videos/tiktok-1-preview.mp4" },
      { naslov: "Short Form 2", video: "videos/tiktok-2.mp4", slika: "assets/radovi/tiktok-2.jpg", odnos: "9:16", trajanje: "0:22" },
      { naslov: "Short Form 3", video: "videos/tiktok-3.mp4", slika: "assets/radovi/tiktok-3.jpg", odnos: "9:16", trajanje: "0:19" }
    ] },
    { naslov: "3D Animacije", podnaslov: "", slika: "assets/radovi/animacije.jpg", radovi: [
      { naslov: "3D Animacija 1", video: "videos/animacija-1.mp4", slika: "assets/radovi/animacija-1.jpg", odnos: "16:9", trajanje: "0:10", isecak: "videos/animacija-1-preview.mp4", zvuk: false },
      { naslov: "3D Animacija 2", video: "videos/animacija-2.mp4", slika: "assets/radovi/animacija-2.jpg", odnos: "16:9", trajanje: "0:10", zvuk: false }
    ] },
    { naslov: "Motion Graphics", podnaslov: "Reklame", slika: "assets/radovi/motion.jpg", radovi: [
      { naslov: "Motion 1", video: "videos/motion-1.mp4", slika: "assets/radovi/motion-1.jpg", odnos: "9:16", trajanje: "0:40", isecak: "videos/motion-1-preview.mp4" },
      { naslov: "Motion 2", video: "videos/motion-2.mp4", slika: "assets/radovi/motion-2.jpg", odnos: "9:16", trajanje: "0:34" }
    ] },
    { naslov: "Before & After", podnaslov: "Video montaža", slika: "assets/radovi/beforeafter.jpg", radovi: [
      { naslov: "Pre i posle 1", video: "videos/before-after-1.mp4", slika: "assets/radovi/before-after-1.jpg", odnos: "9:16", trajanje: "0:26", isecak: "videos/before-after-1-preview.mp4" },
      { naslov: "Pre i posle 2", video: "videos/before-after-2.mp4", slika: "assets/radovi/before-after-2.jpg", odnos: "9:16", trajanje: "0:21" },
      { naslov: "Pre i posle 3", video: "videos/before-after-3.mp4", slika: "assets/radovi/before-after-3.jpg", odnos: "9:16", trajanje: "0:29" },
      { naslov: "Pre i posle 4", video: "videos/before-after-4.mp4", slika: "assets/radovi/before-after-4.jpg", odnos: "9:16", trajanje: "0:32" }
    ] },
    { naslov: "Kreiranje WebSite-a", podnaslov: "", slika: "assets/radovi/website.jpg", radovi: [] },
    { naslov: "Music Dizajn", podnaslov: "Sound Reduce", slika: "assets/radovi/muzika.jpg", radovi: [] }
  ]
};
