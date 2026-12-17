# Lía (`@lia_rtist`) — Official Artist Portfolio & Bio-Link Website

Custom Pearl Aqua & Midnight Navy artist website built for free static hosting on **GitHub Pages** — zero build step required.

## Included Pages
- **`/` (`index.html`)** — Full Showact & Convention Portfolio with instant **English (`EN`) / Deutsch (`DE`) / Español (`ES`)** switcher (supports direct language links like `/?lang=de` or `/?lang=es`).
- **`/links/` (`links/index.html`)** — Dedicated mobile-first Bio-Link page featuring your Diamond Orbit logo, social icons, 5 quick-link buttons, and refined handwritten signature.

## How to Customize in 60 Seconds
1. **Booking email, social URLs & YouTube video embeds:** Edit `site-config.js`.
   - To embed a live playable YouTube performance video, paste its 11-character video ID into `videos[0].youtubeId` or `videos[1].youtubeId`.
2. **Add your photos:** Drop `hero.jpg`, `about.jpg`, `stage.jpg`, `setlist.jpg`, and `biolink.jpg` into `assets/photos/`. Branded Pearl Aqua placeholders automatically vanish the moment each photo is present.
3. **Edit text in any language:** Update `js/translations.js`.
4. **Publish updates:**
   ```powershell
   git add .
   git commit -m "Update photos and videos"
   git push
   ```
   GitHub Actions automatically deploys your updated site to GitHub Pages within ~30 seconds.
