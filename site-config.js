/**
 * Lía (@lia_rtist) — Website Configuration
 * Edit this single file anytime to update your booking email, social links,
 * featured YouTube performance videos, or photo filenames!
 */
window.LIA_CONFIG = {
  artistName: "Lía",
  handle: "@lia_rtist",
  bookingEmail: "booking@lia-rtist.com", // Replace with your real booking email

  socials: {
    youtube: "https://youtube.com/@lia_rtist",
    instagram: "https://instagram.com/lia_rtist",
    x: "https://x.com/lia_rtist",
    tiktok: "https://tiktok.com/@lia_rtist",
    coversPlaylist: "https://youtube.com/@lia_rtist/videos",
    liveStagesPlaylist: "https://youtube.com/@lia_rtist/videos",
    fancamsLink: "https://instagram.com/lia_rtist"
  },

  /**
   * Drop your own high-resolution photos into `assets/photos/` with these names.
   * Until a photo file is placed there, a branded Pearl Aqua placeholder appears automatically.
   */
  photos: {
    hero: "assets/photos/hero.jpg",
    about: "assets/photos/about.jpg",
    stage: "assets/photos/stage.jpg",
    setlist: "assets/photos/setlist.jpg",
    biolink: "../assets/photos/biolink.jpg"
  },

  /**
   * Featured Performance Videos (Portfolio Media Section)
   * Paste any YouTube Video ID (the 11 characters after `v=` or `youtu.be/`, e.g. "dQw4w9WgXcQ")
   * into `youtubeId` to render an instant playable YouTube embed right on the page!
   * Leave `youtubeId: ""` to show a branded Pearl Aqua stage card linking to your YouTube channel.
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
