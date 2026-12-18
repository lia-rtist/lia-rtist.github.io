/**
 * Lía (@lia_rtist) — Website Configuration
 * Edit this single file anytime to update your booking email, social links,
 * featured performance videos, or temporary tour announcements!
 */
window.LIA_CONFIG = {
  artistName: "Lía",
  handle: "@lia_rtist",
  bookingEmail: "hello.liartist@gmail.com",
  // Direct AJAX form delivery to hello.liartist@gmail.com (first submission sends a 1-time activation email)
  // You can also swap this for a Formspree URL anytime.
  bookingFormEndpoint: "https://formsubmit.co/ajax/hello.liartist@gmail.com",
  siteLinksUrl: "https://lia-rtist.github.io/links/",

  /**
   * Temporary Tour / Guest Window Announcement
   * - Set `enabled: false` to hide immediately at any time.
   * - `autoHideAfter` (YYYY-MM-DD) automatically hides all temporary Germany / July 2027
   *   notices on that date, leaving your evergreen Chile & international portfolio intact.
   */
  activeTour: {
    enabled: true,
    autoHideAfter: "2027-08-01",
    en: {
      baseTag: "CHILE (→ JUNE) · LÜNEBURG, DE (JULY 2027)",
      chip: "Chile Now · Europe July 2027",
      shortChip: "CHILE · EUROPE JULY 2027",
      passKicker: "NOW BOOKING · CHILE & EUROPE",
      passRoute: "Chile (through late June) · Lüneburg, DE (July 2027)",
      spotlightEyebrow: "✦ 2027 BOOKING SCHEDULE",
      spotlightTitle: "Available in Chile (Through Late June) & Europe (July 2027)",
      spotlightSub: "Currently booking events across Chile before departing for Germany at the end of June 2027. Throughout July 2027, I will be based in Lüneburg, Germany with transatlantic flights and base stay already covered.",
      cond1Title: "Chile (Now – Late June 2027)",
      cond1Desc: "Available for conventions, anime & pop-culture events, live shows, and bilingual MC hosting across Chile.",
      cond2Title: "Europe Base (July 2027)",
      cond2Desc: "Based in Lüneburg, Germany — transatlantic flights & base stay covered; only intra-European travel and event catering needed.",
      cond3Title: "Accommodation",
      cond3Desc: "Only required for out-of-region events, multi-day conventions, or late-night show departures."
    },
    es: {
      baseTag: "CHILE (→ JUNIO) · LÜNEBURG, DE (JULIO 2027)",
      chip: "Chile ahora · Europa julio 2027",
      shortChip: "CHILE · EUROPA JULIO 2027",
      passKicker: "BOOKING ABIERTO · CHILE Y EUROPA",
      passRoute: "Chile (hasta fines de junio) · Lüneburg, DE (julio 2027)",
      spotlightEyebrow: "✦ AGENDA DE BOOKING 2027",
      spotlightTitle: "Disponible en Chile (hasta fines de junio) y Europa (julio 2027)",
      spotlightSub: "Actualmente disponible para cualquier evento o convención en Chile antes de mi viaje a Alemania a fines de junio de 2027. Durante julio de 2027 tendré base en Lüneburg, Alemania con vuelos transatlánticos y estadía base ya cubiertos.",
      cond1Title: "Chile (ahora – fines de junio 2027)",
      cond1Desc: "Disponible para convenciones, eventos de anime y cultura pop, shows en vivo y conducción bilingüe en Chile.",
      cond2Title: "Base Europa (julio 2027)",
      cond2Desc: "Base en Lüneburg, Alemania — vuelos transatlánticos y estadía base cubiertos; solo traslado intraeuropeo y catering.",
      cond3Title: "Alojamiento",
      cond3Desc: "Solo requerido para eventos fuera de región, convenciones de varios días o salidas nocturnas tarde."
    }
  },

  socials: {
    youtube: "https://youtube.com/@lia_rtist",
    instagram: "https://instagram.com/lia_rtist",
    x: "https://x.com/lia_rtist",
    tiktok: "https://tiktok.com/@lia_rtist",
    coversPlaylist: "https://youtube.com/@lia_rtist/videos",
    liveStagesPlaylist: "https://www.instagram.com/reel/DFnXgQ3xdZ9/",
    fancamsLink: "https://www.instagram.com/p/Dfk0qNfkYS1/"
  },

  photos: {
    hero: "assets/photos/hero.jpg",
    about: "assets/photos/about.jpg",
    stage: "assets/photos/stage.jpg",
    biolink: "../assets/photos/biolink.jpg"
  },

  /**
   * Showcased Performance Videos (ONLY these 3 videos are displayed)
   * - type: "youtube" renders a live playable embed directly on the page
   * - type: "reel" renders a branded Pearl Aqua Instagram Reel showcase card
   */
  videos: [
    {
      type: "youtube",
      youtubeId: "Eacumfte8G8",
      url: "https://youtu.be/Eacumfte8G8?si=2xqeqMay5Bft5Zdg",
      titleKey: "vidKpopTitle",
      tagKey: "vidKpopTag"
    },
    {
      type: "reel",
      reelCode: "C-3qL36vOR3",
      url: "https://www.instagram.com/reel/C-3qL36vOR3/",
      titleKey: "vidAcousticTitle",
      tagKey: "vidAcousticTag"
    },
    {
      type: "reel",
      reelCode: "DFnXgQ3xdZ9",
      url: "https://www.instagram.com/reel/DFnXgQ3xdZ9/",
      titleKey: "vidCitypopTitle",
      tagKey: "vidCitypopTag"
    }
  ],

  /**
   * Past Conventions & Live Stages (displayed in Stage Archive)
   */
  conventions: [
    "AEX (Anime Expo)",
    "Otagamer",
    "KoreaPop",
    "Minami Convention",
    "Expo Hobbie"
  ],

  /**
   * Vocal & Mixing Audio Showcase (auto-activates the studio player in #media)
   * Add more entries anytime to showcase additional covers, harmonies, or studio mixes.
   */
  audioSamples: [
    {
      tagEn: "VOCALS · HARMONIES · STUDIO MIX",
      tagEs: "VOZ · ARMONÍAS · MEZCLA DE ESTUDIO",
      titleEn: "Our Christmas Song — Poppin' Party",
      titleEs: "Our Christmas Song — Poppin' Party",
      creditEn: "Lead vocals, layered harmonies & full studio vocal mixing by Lía",
      creditEs: "Voz principal, armonías vocales y mezcla de estudio por Lía",
      badgesEn: ["Lead & Harmonies", "In-House Vocal Mix", "320 kbps Studio Audio"],
      badgesEs: ["Voz y Armonías", "Mezcla de Estudio", "Audio 320 kbps"],
      duration: "4:20",
      src: "assets/audio/lia-vocal-mix-showcase.mp3"
    }
  ],

  /**
   * Live Stage Photo Strip in Stage Archive (click any photo to expand in full lightbox!)
   */
  liveGallery: [
    {
      src: "assets/photos/live-kibatsu.jpg",
      pos: "center 22%",
      captionEn: "Kibatsu Melody · Convention Stage",
      captionEs: "Kibatsu Melody · Escenario de Convención"
    },
    {
      src: "assets/photos/live-idol.jpg",
      pos: "center 26%",
      captionEn: "Idol Live Stage Performance",
      captionEs: "Presentación Idol en Vivo"
    },
    {
      src: "assets/photos/live-acoustic.jpg",
      pos: "center 20%",
      captionEn: "Acoustic Ukulele Live Session",
      captionEs: "Sesión Acústica en Vivo con Ukelele"
    },
    {
      src: "assets/photos/live-solo.jpg",
      pos: "center 24%",
      captionEn: "Solo Mainstage · LED Backdrop",
      captionEs: "Show Solista · Escenario Principal"
    }
  ]
};
