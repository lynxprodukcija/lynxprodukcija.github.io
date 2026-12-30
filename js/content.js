/*
  SADRŽAJ SAJTA. Ovde menjaš tekstove, usluge, radove, kontakt i linkove.
  Uputstvo je u README.md. Posle izmene pazi da ostanu navodnici i zarezi.

  Radovi u galeriji se menjaju u js/radovi.js. Lista "projects" je iz starog sajta i ne prikazuje se.

  Rad (projects):
    title     naslov
    category  "Montaža", "3D Animacije", "Long Form", "Grafički dizajn", "Thumbnailovi" ili "Short Form"
    ratio     "16:9" (horizontalni) ili "9:16" (vertikalni)
    thumb     slika, npr. "assets/podcast.jpg" (može prazno)
    video     video, npr. "videos/podcast.mp4" (može prazno, tada piše USKORO)
*/
window.LYNX_CONFIG = {
  /* Adresa servisa koji prima poruke iz kontakt forme (npr. Formspree: "https://formspree.io/f/xxxxxxx").
     Dok je prazno, forma kopira poruku i otvara Instagram poruku. */
  formEndpoint: "",
  instagramDM: "https://ig.me/m/lynxprodukcija"
};

window.LYNX_CONTENT = {
  "texts": {
    "heroTitle": "Priče koje ostavljaju",
    "heroHighlight": "trag.",
    "heroSub": "Od ideje do vizuelnog iskustva koje se pamti.",
    "startBtn": "Započni iskustvo",
    "contactTitle": "Imate ideju? Hajde da je pretvorimo u",
    "contactHighlight": "stvarnost.",
    "sendBtn": "Pošalji upit"
  },
  "contact": {
    "handle": "lynxprodukcija@gmail.com",
    "phones": ["061 175 7214", "069 163 4149"],
    "email": ""
  },
  "social": {
    "instagram": "https://www.instagram.com/lynxprodukcija",
    "tiktok": "https://www.tiktok.com/@lynxprodukcija"
  },
  "services": [
    {"name": "Montaža", "desc": "Ritam, rezovi i priča koja gledaoca drži ispred ekrana.", "content": "", "image": "", "video": ""},
    {"name": "3D Animacije", "desc": "3D elementi, modeli i scene koji projektu daju potpuno novu dimenziju.", "content": "", "image": "", "video": ""},
    {"name": "Long Form", "desc": "YouTube videi, podcasti i dokumentarci.", "content": "", "image": "", "video": ""},
    {"name": "Grafički dizajn", "desc": "Logoi, vizuelni identitet i grafika za brendove.", "content": "", "image": "", "video": ""},
    {"name": "Thumbnailovi", "desc": "Naslovne slike dizajnirane da privuku pažnju.", "content": "", "image": "", "video": ""},
    {"name": "Short Form", "desc": "Shorts, Reels i TikTok klipovi sa dinamičnom montažom.", "content": "", "image": "", "video": ""}
  ],
  "projects": [
    {"title": "Podcast epizoda", "category": "Long Form", "desc": "", "ratio": "16:9", "thumb": "", "video": ""},
    {"title": "Reklama za brend", "category": "Montaža", "desc": "", "ratio": "16:9", "thumb": "", "video": ""},
    {"title": "3D intro", "category": "3D Animacije", "desc": "", "ratio": "16:9", "thumb": "", "video": ""},
    {"title": "Vizuelni identitet", "category": "Grafički dizajn", "desc": "", "ratio": "16:9", "thumb": "", "video": ""},
    {"title": "Short Form reel", "category": "Short Form", "desc": "", "ratio": "9:16", "thumb": "", "video": "videos/video-1.mp4"},
    {"title": "Short Form", "category": "Short Form", "desc": "", "ratio": "9:16", "thumb": "", "video": ""},
    {"title": "Thumbnail serija", "category": "Thumbnailovi", "desc": "", "ratio": "16:9", "thumb": "", "video": ""},
    {"title": "Dokumentarac", "category": "Long Form", "desc": "", "ratio": "16:9", "thumb": "", "video": ""},
    {"title": "Motion grafika", "category": "3D Animacije", "desc": "", "ratio": "16:9", "thumb": "", "video": ""},
    {"title": "Intervju", "category": "Montaža", "desc": "", "ratio": "16:9", "thumb": "", "video": ""}
  ]
};
