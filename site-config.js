/**
 * Lía (@lia_rtist) — Website Configuration
 * Edit this single file anytime to update your booking email, social links,
 * featured YouTube performance videos, or temporary tour announcements!
 */
window.LIA_CONFIG = {
  artistName: "Lía",
  handle: "@lia_rtist",
  bookingEmail: "hello.liartist@gmail.com",

  /**
   * Temporary Tour / Guest Window Announcement
   * - Set `enabled: false` to hide immediately at any time.
   * - `autoHideAfter` (YYYY-MM-DD) automatically hides all temporary tour badges
   *   and conditions on that date, leaving your evergreen portfolio intact.
   */
  activeTour: {
    enabled: true,
    autoHideAfter: "2027-08-01",
    baseTag: "BASE: LÜNEBURG, DE",
    en: {
      chip: "Europe Tour · July 2027",
      shortChip: "EUROPE 2027",
      passKicker: "NOW BOOKING · EUROPE 2027",
      passRoute: "Santiago, Chile → Lüneburg, Germany · July 2027",
      spotlightEyebrow: "✦ SPECIAL TOUR WINDOW · JULY 2027",
      spotlightTitle: "European Convention Availability",
      spotlightSub: "Based in Lüneburg, Germany throughout July 2027 — transatlantic flights and base stay are already covered.",
      cond1Title: "Tour Base (July 2027)",
      cond1Desc: "Lüneburg, Germany — transatlantic flights and base accommodation are already fully covered.",
      cond2Title: "Event Requirements",
      cond2Desc: "Intra-European travel (from Lüneburg / Hamburg) and on-site catering during event days.",
      cond3Title: "Accommodation",
      cond3Desc: "Only required for multi-day convention appearances or late-night show departures."
    },
    es: {
      chip: "Gira Europa · Julio 2027",
      shortChip: "EUROPA 2027",
      passKicker: "BOOKING ABIERTO · EUROPA 2027",
      passRoute: "Santiago, Chile → Lüneburg, Alemania · Julio 2027",
      spotlightEyebrow: "✦ VENTANA ESPECIAL DE GIRA · JULIO 2027",
      spotlightTitle: "Disponibilidad para Convenciones en Europa",
      spotlightSub: "Con base en Lüneburg, Alemania durante julio 2027 — vuelos transatlánticos y estadía base ya cubiertos.",
      cond1Title: "Base (Julio 2027)",
      cond1Desc: "Lüneburg, Alemania — vuelos transatlánticos y alojamiento base ya se encuentran cubiertos.",
      cond2Title: "Requisitos del Evento",
      cond2Desc: "Traslado intraeuropeo (desde Lüneburg / Hamburgo) y catering durante los días del evento.",
      cond3Title: "Alojamiento",
      cond3Desc: "Solo requerido para eventos de varios días o salidas nocturnas tarde."
    }
  },

  socials: {
    youtube: "https://youtube.com/@lia_rtist",
    instagram: "https://instagram.com/lia_rtist",
    x: "https://x.com/lia_rtist",
    tiktok: "https://tiktok.com/@lia_rtist",
    coversPlaylist: "https://youtube.com/@lia_rtist/videos",
    liveStagesPlaylist: "https://youtube.com/@lia_rtist/videos",
    fancamsLink: "https://instagram.com/lia_rtist"
  },

  photos: {
    hero: "assets/photos/hero.jpg",
    about: "assets/photos/about.jpg",
    stage: "assets/photos/stage.jpg",
    biolink: "../assets/photos/biolink.jpg"
  },

  /**
   * Featured Performance Videos (Portfolio Media Section)
   * Paste any 11-character YouTube Video ID into `youtubeId` to embed directly on the page.
   */
  videos: [
    {
      youtubeId: "",
      titleKey: "vid1Title",
      tagKey: "vid1Tag",
      fallbackUrl: "https://youtube.com/@lia_rtist"
    },
    {
      youtubeId: "",
      titleKey: "vid2Title",
      tagKey: "vid2Tag",
      fallbackUrl: "https://youtube.com/@lia_rtist"
    }
  ]
};
