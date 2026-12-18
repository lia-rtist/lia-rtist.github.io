/**
 * Lía (@lia_rtist) — Interactive Trilingual App, Setlist Tabs, YouTube Embeds & Ambient Starfield
 */
(function () {
  const cfg = window.LIA_CONFIG || {};
  const dict = window.LIA_I18N || {};

  // Prevent hyphenated words (e.g. K-Pop, J-Pop, high-energy) from splitting across lines
  // Also supports explicit "\n" line breaks for intentional headline stacking
  function setNoBreakText(el, str) {
    const text = String(str);
    const hasBreak = text.includes("\n");
    const hasHyphen = /[A-Za-zÀ-ÿ0-9]+-[A-Za-zÀ-ÿ0-9]+/.test(text);
    if (!hasBreak && !hasHyphen) {
      el.textContent = text;
      return;
    }
    el.textContent = "";
    const wrap = document.createElement("span");
    const lines = text.split("\n");
    lines.forEach((line, lineIdx) => {
      if (lineIdx > 0) wrap.appendChild(document.createElement("br"));
      const parts = line.split(/([A-Za-zÀ-ÿ0-9]+(?:-[A-Za-zÀ-ÿ0-9]+)+)/g);
      parts.forEach((part, idx) => {
        if (!part) return;
        if (idx % 2 === 1) {
          const span = document.createElement("span");
          span.className = "nb";
          span.textContent = part;
          wrap.appendChild(span);
        } else {
          wrap.appendChild(document.createTextNode(part));
        }
      });
    });
    el.appendChild(wrap);
  }

  // 1b. Modular Temporary Tour Engine (auto-hides on/after site-config.js activeTour.autoHideAfter)
  function isTourActive() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("tour") === "off") return false;
    if (params.get("tour") === "on") return true;
    const tour = cfg.activeTour;
    if (!tour || !tour.enabled) return false;
    if (tour.autoHideAfter) {
      const now = new Date();
      const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      if (todayIso >= tour.autoHideAfter) return false;
    }
    return true;
  }

  function applyTourState(lang) {
    const active = isTourActive();
    const tour = cfg.activeTour || {};
    const tStrings = (tour[lang] || tour.en || {});
    const baseStrings = dict[lang] || dict.en || {};

    document.querySelectorAll("[data-tour-only]").forEach(el => {
      el.hidden = !active;
    });
    document.querySelectorAll("[data-evergreen-only]").forEach(el => {
      el.hidden = active;
    });

    // Populate tour-specific fields when active
    if (active) {
      document.querySelectorAll("[data-tour-field]").forEach(el => {
        const key = el.getAttribute("data-tour-field");
        if (key === "baseTag" && tour.baseTag) {
          setNoBreakText(el, tour.baseTag);
        } else if (tStrings[key] !== undefined) {
          setNoBreakText(el, tStrings[key]);
        }
      });
    }

    // Dynamic Hero elements that gracefully revert to evergreen copy once tour expires
    const heroChip = document.getElementById("hero-status-chip");
    if (heroChip) {
      setNoBreakText(heroChip, active && tStrings.chip ? tStrings.chip : (baseStrings.heroEvergreenChip || ""));
    }
    const passKicker = document.getElementById("hero-pass-kicker");
    if (passKicker) {
      setNoBreakText(passKicker, active && tStrings.passKicker ? tStrings.passKicker : (baseStrings.heroEvergreenPassLabel || ""));
    }
    const passRoute = document.getElementById("hero-pass-route");
    if (passRoute) {
      setNoBreakText(passRoute, active && tStrings.passRoute ? tStrings.passRoute : (baseStrings.heroEvergreenRoute || ""));
    }
  }

  // 1. Bilingual Language Engine (?lang=en|es + localStorage)
  function detectLang() {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param && dict[param.toLowerCase()]) return param.toLowerCase();
    const saved = localStorage.getItem("lia_site_lang");
    if (saved && dict[saved]) return saved;
    const nav = (navigator.language || "en").slice(0, 2).toLowerCase();
    if (dict[nav]) return nav;
    return "en";
  }

  let currentLang = detectLang();

  function applyLanguage(lang) {
    if (!dict[lang]) lang = "en";
    currentLang = lang;
    localStorage.setItem("lia_site_lang", lang);
    document.documentElement.lang = lang;

    const strings = dict[lang];
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (strings[key] !== undefined) {
        if (el.tagName === "OPTION") el.textContent = strings[key];
        else setNoBreakText(el, strings[key]);
      }
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(el => {
      const key = el.getAttribute("data-i18n-ph");
      if (strings[key] !== undefined) el.setAttribute("placeholder", strings[key]);
    });

    document.querySelectorAll(".lang-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });

    // Apply temporary tour state (auto-hides on/after activeTour.autoHideAfter)
    applyTourState(lang);
    // Update active setlist panel text
    renderActiveSetlist();
    // Update video cards, past conventions, audio player & live gallery
    renderVideos();
    renderConventions();
    renderAudioPlayer();
    renderLiveGallery();
  }

  document.querySelectorAll(".lang-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      applyLanguage(btn.dataset.lang);
      const url = new URL(window.location.href);
      url.searchParams.set("lang", btn.dataset.lang);
      window.history.replaceState({}, "", url.toString());
    });
  });

  // 2. Wire Dynamic Links & Email from site-config.js
  function wireLinks() {
    if (!cfg.socials) return;
    const map = {
      "link-youtube": cfg.socials.youtube,
      "link-instagram": cfg.socials.instagram,
      "link-x": cfg.socials.x,
      "link-tiktok": cfg.socials.tiktok,
      "link-covers": cfg.socials.coversPlaylist,
      "link-stages": cfg.socials.liveStagesPlaylist,
      "link-fancams": cfg.socials.fancamsLink,
      "link-mailto": `mailto:${cfg.bookingEmail}?subject=Booking%20Inquiry%20%E2%80%94%20L%C3%ADa%20(@lia_rtist)`
    };
    Object.entries(map).forEach(([attr, href]) => {
      document.querySelectorAll(`[data-href="${attr}"]`).forEach(a => {
        if (href) a.setAttribute("href", href);
      });
    });

    const copyBtn = document.getElementById("btn-copy-email");
    const toast = document.getElementById("copy-toast");
    if (copyBtn && cfg.bookingEmail) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(cfg.bookingEmail);
          if (toast) toast.textContent = `${dict[currentLang].bookCopied} (${cfg.bookingEmail})`;
        } catch {
          if (toast) toast.textContent = cfg.bookingEmail;
        }
        setTimeout(() => { if (toast) toast.textContent = ""; }, 3500);
      });
    }
  }

  // 3. Graceful Local Photo Loader (shows branded placeholder if photo file isn't added yet)
  function initPhotos() {
    document.querySelectorAll("img[data-photo-key]").forEach(img => {
      const key = img.getAttribute("data-photo-key");
      const src = cfg.photos && cfg.photos[key];
      const frame = img.closest(".photo-frame, .biolink-hero");
      if (!src) { img.style.display = "none"; return; }
      img.addEventListener("load", () => {
        if (frame) frame.classList.add("has-photo");
        img.style.display = "block";
      });
      img.addEventListener("error", () => {
        img.style.display = "none";
        if (frame) frame.classList.remove("has-photo");
      });
      img.src = src;
    });
  }

  // 4. Interactive Setlist Tabs
  let activeSetlist = "anisong";
  const SETLIST_KEYS = {
    anisong: { desc: "setAnisongDesc", tracks: "setAnisongTracks" },
    ballads: { desc: "setBalladsDesc", tracks: "setBalladsTracks" },
    jpop:    { desc: "setJpopDesc",    tracks: "setJpopTracks" },
    kpop:    { desc: "setKpopDesc",    tracks: "setKpopTracks" }
  };

  function renderActiveSetlist() {
    const descEl = document.getElementById("setlist-desc");
    const tracksEl = document.getElementById("setlist-tracks");
    if (!descEl || !tracksEl) return;
    const strings = dict[currentLang] || dict.en;
    const keys = SETLIST_KEYS[activeSetlist] || SETLIST_KEYS.anisong;
    setNoBreakText(descEl, strings[keys.desc] || "");
    setNoBreakText(tracksEl, strings[keys.tracks] || "");
  }

  document.querySelectorAll(".setlist-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      activeSetlist = tab.dataset.set;
      document.querySelectorAll(".setlist-tab").forEach(t => t.classList.toggle("active", t === tab));
      renderActiveSetlist();
    });
  });

  // 5. Featured Performance Videos (Playable YouTube embed + Embedded Instagram Reels)
  let videosMounted = false;
  function extractReelCode(v) {
    if (v.reelCode) return v.reelCode.trim();
    const m = String(v.url || "").match(/\/reel\/([^/?#]+)/i);
    return m ? m[1] : "";
  }

  function renderVideos() {
    const ytSlot = document.getElementById("video-yt-slot");
    const reelsWrap = document.getElementById("reels-embed-wrap");
    const reelsGrid = document.getElementById("reels-embed-grid");
    if (!cfg.videos) return;
    const strings = dict[currentLang] || dict.en;
    const ytItems = cfg.videos.filter(v => v.type === "youtube" && v.youtubeId);
    const reelItems = cfg.videos.filter(v => v.type === "reel" && v.url);

    if (!videosMounted) {
      videosMounted = true;
      if (ytSlot) {
        ytSlot.innerHTML = ytItems.map((v, i) => {
          const id = v.youtubeId.trim();
          const href = v.url || `https://youtu.be/${encodeURIComponent(id)}`;
          return `<div class="yt-featured-card" data-yt-idx="${i}">
            <div class="yt-frame-wrap">
              <iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}" title="YouTube performance" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
            </div>
            <div class="yt-meta-bar">
              <div>
                <div class="video-tag" data-vid-tag></div>
                <h4 class="video-title" data-vid-title></h4>
              </div>
              <a href="${href}" target="_blank" rel="noopener" class="video-cta-mini" data-vid-cta></a>
            </div>
          </div>`;
        }).join("");
      }

      if (reelsWrap && reelsGrid) {
        if (!reelItems.length) {
          reelsWrap.hidden = true;
        } else {
          reelsWrap.hidden = false;
          const igSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`;
          reelsGrid.innerHTML = reelItems.map((v, i) => {
            const code = extractReelCode(v);
            const embedSrc = code ? `https://www.instagram.com/reel/${encodeURIComponent(code)}/embed/` : "";
            return `<div class="reel-embed-card prism-hover" data-reel-idx="${i}">
              <div class="reel-embed-head">
                <div>
                  <div class="reel-badge">${igSvg}<span data-reel-tag></span></div>
                  <h4 class="video-title" style="margin-top:4px;" data-reel-title></h4>
                </div>
                <a href="${v.url}" target="_blank" rel="noopener" class="video-cta-mini" data-reel-cta></a>
              </div>
              ${embedSrc ? `<div class="reel-iframe-frame">
                <iframe src="${embedSrc}" title="Instagram Reel" loading="lazy" allowtransparency="true" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowfullscreen scrolling="no"></iframe>
              </div>` : ""}
            </div>`;
          }).join("");
          bindPrismHover(reelsGrid);
        }
      }
    }

    // Update bilingual labels in-place without reloading embedded players
    if (ytSlot) {
      ytItems.forEach((v, i) => {
        const card = ytSlot.querySelector(`[data-yt-idx="${i}"]`);
        if (!card) return;
        const title = strings[v.titleKey] || "K-Pop Vocal Cover";
        const tag = strings[v.tagKey] || "YOUTUBE";
        const cta = strings.vidWatchYtCta || "Watch on YouTube ↗";
        const tagEl = card.querySelector("[data-vid-tag]");
        const titleEl = card.querySelector("[data-vid-title]");
        const ctaEl = card.querySelector("[data-vid-cta]");
        if (tagEl) setNoBreakText(tagEl, tag);
        if (titleEl) setNoBreakText(titleEl, title);
        if (ctaEl) ctaEl.textContent = cta;
      });
    }

    if (reelsGrid) {
      reelItems.forEach((v, i) => {
        const card = reelsGrid.querySelector(`[data-reel-idx="${i}"]`);
        if (!card) return;
        const title = strings[v.titleKey] || "Live Reel";
        const tag = strings[v.tagKey] || "IG REEL";
        const cta = strings.vidWatchReelCta || "Watch Reel on Instagram ↗";
        const tagEl = card.querySelector("[data-reel-tag]");
        const titleEl = card.querySelector("[data-reel-title]");
        const ctaEl = card.querySelector("[data-reel-cta]");
        if (tagEl) setNoBreakText(tagEl, tag);
        if (titleEl) setNoBreakText(titleEl, title);
        if (ctaEl) ctaEl.textContent = cta;
      });
    }
  }

  // 5a. Render Selected Conventions & Stages Credibility Strip
  function renderConventions() {
    const wrap = document.getElementById("conventions-wrap");
    const list = document.getElementById("conventions-list");
    if (!wrap || !list) return;
    const items = Array.isArray(cfg.pastConventions) ? cfg.pastConventions : [];
    if (!items.length) { wrap.hidden = true; return; }
    wrap.hidden = false;
    list.innerHTML = items.map(name => `<span class="convention-pill"><span class="conv-star" aria-hidden="true">✦</span><span>${name}</span></span>`).join("");
  }

  // 5b. Sync Latest YouTube Cover Card on /links automatically with site-config.js
  function syncLinksLatestYoutube() {
    const card = document.getElementById("hub-yt-latest");
    const img = document.getElementById("hub-yt-thumb-img");
    if (!card || !cfg.videos) return;
    const yt = cfg.videos.find(v => v.type === "youtube" && v.youtubeId);
    if (!yt) { card.hidden = true; return; }
    card.href = yt.url || `https://youtu.be/${encodeURIComponent(yt.youtubeId)}`;
    if (img) img.src = `https://i.ytimg.com/vi/${encodeURIComponent(yt.youtubeId)}/hqdefault.jpg`;
  }

  // 5c. Built-In Studio Vocal & Mixing Audio Player (auto-shows when audioSamples has entries)
  let activeAudioIdx = -1;
  let audioEventsBound = false;

  function formatAudioTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const total = Math.floor(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  function updateAudioDeckUI() {
    const audioEl = document.getElementById("vocal-audio-el");
    const list = document.getElementById("vocal-player-list");
    if (!audioEl || !list) return;
    const playIcon = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.53.85l10.8-6.86a1 1 0 0 0 0-1.7L9.53 4.29A1 1 0 0 0 8 5.14z"/></svg>`;
    const pauseIcon = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1.2"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2"/></svg>`;
    const volOnIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
    const volOffIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;

    list.querySelectorAll(".audio-deck-card").forEach(card => {
      const idx = Number(card.dataset.audioIdx);
      const isActive = idx === activeAudioIdx;
      const isPlaying = isActive && !audioEl.paused && !audioEl.ended;
      card.classList.toggle("is-playing", isPlaying);

      const playBtn = card.querySelector(".audio-play-orb");
      if (playBtn) {
        playBtn.innerHTML = isPlaying ? pauseIcon : playIcon;
        playBtn.setAttribute("aria-label", isPlaying ? "Pause audio" : "Play audio");
      }

      const seek = card.querySelector(".audio-seek");
      const timeEl = card.querySelector(".audio-time");
      const muteBtn = card.querySelector(".audio-mute-btn");
      const fallbackDur = card.dataset.duration || "0:00";

      if (isActive && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        const pct = Math.min(100, Math.max(0, (audioEl.currentTime / audioEl.duration) * 100));
        if (seek) {
          seek.value = String(pct);
          seek.style.setProperty("--progress", `${pct.toFixed(2)}%`);
        }
        if (timeEl) {
          timeEl.textContent = `${formatAudioTime(audioEl.currentTime)} / ${formatAudioTime(audioEl.duration)}`;
        }
      } else if (!isActive) {
        if (seek) {
          seek.value = "0";
          seek.style.setProperty("--progress", "0%");
        }
        if (timeEl) {
          timeEl.textContent = `0:00 / ${fallbackDur}`;
        }
      }

      if (muteBtn) {
        muteBtn.innerHTML = audioEl.muted ? volOffIcon : volOnIcon;
        muteBtn.setAttribute("aria-label", audioEl.muted ? "Unmute audio" : "Mute audio");
      }
    });
  }

  function renderAudioPlayer() {
    const wrap = document.getElementById("vocal-player-wrap");
    const list = document.getElementById("vocal-player-list");
    const audioEl = document.getElementById("vocal-audio-el");
    if (!wrap || !list || !audioEl) return;
    const items = Array.isArray(cfg.audioSamples) ? cfg.audioSamples : [];
    if (!items.length) { wrap.hidden = true; return; }
    wrap.hidden = false;

    if (activeAudioIdx === -1 && items.length > 0) {
      activeAudioIdx = 0;
      audioEl.src = items[0].src;
    }

    list.innerHTML = items.map((item, idx) => {
      const isEs = currentLang === "es";
      const tag = (isEs ? item.tagEs : item.tagEn) || item.tag || "VOCAL & MIX";
      const title = (isEs ? item.titleEs : item.titleEn) || item.titleEn || "Vocal & Mixing Showcase";
      const credit = (isEs ? item.creditEs : item.creditEn) || "";
      const badges = (isEs ? item.badgesEs : item.badgesEn) || [];
      const dur = item.duration || "0:00";

      const chipsHtml = badges.length
        ? `<div class="audio-skill-chips">${badges.map(b => `<span class="audio-skill-chip">${b}</span>`).join("")}</div>`
        : "";

      return `<div class="audio-deck-card" data-audio-idx="${idx}" data-duration="${dur}">
        <button type="button" class="audio-play-orb" data-action="toggle" aria-label="Play audio"></button>
        <div class="audio-deck-main">
          <div class="audio-deck-top">
            <div class="audio-deck-meta">
              <div class="video-tag">${tag}</div>
              <h4 class="audio-deck-title">${title}</h4>
              ${credit ? `<p class="audio-deck-credit">${credit}</p>` : ""}
            </div>
            <span class="audio-eq-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
          </div>
          <div class="audio-scrubber-row">
            <input type="range" class="audio-seek" min="0" max="100" step="0.1" value="0" aria-label="Seek audio position" />
            <span class="audio-time">0:00 / ${dur}</span>
            <button type="button" class="audio-mute-btn" data-action="mute" aria-label="Mute audio"></button>
          </div>
          ${chipsHtml}
        </div>
      </div>`;
    }).join("");

    list.querySelectorAll(".video-tag, .audio-deck-title, .audio-deck-credit, .audio-skill-chip").forEach(el => {
      setNoBreakText(el, el.textContent);
    });

    list.querySelectorAll(".audio-deck-card").forEach(card => {
      const idx = Number(card.dataset.audioIdx);
      const toggleBtn = card.querySelector('[data-action="toggle"]');
      const seek = card.querySelector(".audio-seek");
      const muteBtn = card.querySelector('[data-action="mute"]');

      if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
          if (activeAudioIdx === idx) {
            if (audioEl.paused) {
              audioEl.play().catch(() => {});
            } else {
              audioEl.pause();
            }
          } else {
            activeAudioIdx = idx;
            audioEl.src = items[idx].src;
            audioEl.currentTime = 0;
            audioEl.play().catch(() => {});
          }
          updateAudioDeckUI();
        });
      }

      if (seek) {
        seek.addEventListener("input", () => {
          const pct = Number(seek.value);
          seek.style.setProperty("--progress", `${pct.toFixed(2)}%`);
          if (activeAudioIdx !== idx) {
            activeAudioIdx = idx;
            audioEl.src = items[idx].src;
          }
          if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
            audioEl.currentTime = (pct / 100) * audioEl.duration;
          }
          updateAudioDeckUI();
        });
      }

      if (muteBtn) {
        muteBtn.addEventListener("click", () => {
          audioEl.muted = !audioEl.muted;
          updateAudioDeckUI();
        });
      }
    });

    if (!audioEventsBound) {
      audioEventsBound = true;
      ["timeupdate", "loadedmetadata", "play", "pause", "ended", "volumechange"].forEach(evt => {
        audioEl.addEventListener(evt, updateAudioDeckUI);
      });
    }

    updateAudioDeckUI();
    bindPrismHover(wrap);
  }

  // 5d. Live Stage Gallery Strip + Fullscreen Lightbox
  function initLightbox() {
    const modal = document.getElementById("lightbox-modal");
    const closeBtn = document.getElementById("btn-close-lightbox");
    if (!modal) return;
    const close = () => { modal.hidden = true; document.body.style.overflow = ""; };
    if (closeBtn) closeBtn.addEventListener("click", close);
    modal.addEventListener("click", e => { if (e.target === modal) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) close(); });
  }

  function openLightbox(src, caption) {
    const modal = document.getElementById("lightbox-modal");
    const img = document.getElementById("lightbox-img");
    const cap = document.getElementById("lightbox-caption");
    if (!modal || !img) return;
    img.src = src;
    img.alt = caption || "Live Stage";
    if (cap) {
      cap.textContent = "";
      cap.hidden = true;
    }
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function renderLiveGallery() {
    const wrap = document.getElementById("live-gallery-wrap");
    const grid = document.getElementById("live-gallery-grid");
    if (!wrap || !grid) return;
    const photos = Array.isArray(cfg.liveGallery) ? cfg.liveGallery : [];
    if (!photos.length) { wrap.hidden = true; return; }
    wrap.hidden = false;
    grid.innerHTML = photos.map((p, idx) => {
      const alt = (currentLang === "es" ? p.captionEs : p.captionEn) || "Live Stage";
      const pos = p.pos || "center 20%";
      return `<button type="button" class="live-moment-tile" data-live-idx="${idx}" aria-label="${alt}">
        <img src="${p.src}" alt="${alt}" style="object-position:${pos};" loading="lazy" />
      </button>`;
    }).join("");
    grid.querySelectorAll("[data-live-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        const p = photos[Number(btn.dataset.liveIdx)];
        if (!p) return;
        const alt = (currentLang === "es" ? p.captionEs : p.captionEn) || "";
        openLightbox(p.src, alt);
      });
    });
  }

  // 6. Mobile Navigation Drawer
  function initMobileNav() {
    const btn = document.getElementById("nav-menu-btn");
    const drawer = document.getElementById("mobile-drawer");
    if (!btn || !drawer) return;
    const toggle = (forceOpen) => {
      const open = forceOpen !== undefined ? forceOpen : drawer.hidden;
      drawer.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
    };
    btn.addEventListener("click", () => toggle());
    drawer.querySelectorAll("a").forEach(a => a.addEventListener("click", () => toggle(false)));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !drawer.hidden) toggle(false); });
  }

  // 7. Booking Form Modal (direct AJAX to hello.liartist@gmail.com + mailto fallback)
  function initBookingModal() {
    const modal = document.getElementById("booking-modal");
    const openBtn = document.getElementById("btn-open-booking");
    const closeBtn = document.getElementById("btn-close-booking");
    const form = document.getElementById("booking-form");
    const statusEl = document.getElementById("bf-status");
    const submitBtn = document.getElementById("bf-submit");
    if (!modal || !openBtn || !form) return;

    const setOpen = (show) => {
      modal.hidden = !show;
      document.body.style.overflow = show ? "hidden" : "";
    };
    openBtn.addEventListener("click", () => setOpen(true));
    if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
    modal.addEventListener("click", e => { if (e.target === modal) setOpen(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) setOpen(false); });
    if (new URLSearchParams(window.location.search).get("booking") === "1") setOpen(true);

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const strings = dict[currentLang] || dict.en;
      const fd = new FormData(form);
      const payload = {
        name: fd.get("name"),
        email: fd.get("email"),
        event_location: fd.get("event_location"),
        tentative_date: fd.get("tentative_date") || "-",
        inquiry_type: fd.get("inquiry_type"),
        message: fd.get("message"),
        _subject: `Booking Inquiry (${fd.get("inquiry_type")}) — ${fd.get("event_location")}`
      };

      submitBtn.disabled = true;
      submitBtn.textContent = strings.formSending || "Sending...";
      statusEl.textContent = "";

      const endpoint = cfg.bookingFormEndpoint;
      if (endpoint) {
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify(payload)
          });
          if (res.ok) {
            statusEl.textContent = strings.formSuccess || "Message sent!";
            form.reset();
            submitBtn.disabled = false;
            submitBtn.textContent = strings.formSubmit || "Send Message";
            return;
          }
        } catch (_) { /* Fall through to prefilled mailto */ }
      }

      // Graceful fallback: prefilled mailto so no inquiry is ever lost
      statusEl.textContent = strings.formFallback || "Opening email app...";
      const body = `Name: ${payload.name}\nEmail: ${payload.email}\nEvent / Location: ${payload.event_location}\nTentative Date: ${payload.tentative_date}\nType: ${payload.inquiry_type}\n\n${payload.message}`;
      window.location.href = `mailto:${cfg.bookingEmail || "hello.liartist@gmail.com"}?subject=${encodeURIComponent(payload._subject)}&body=${encodeURIComponent(body)}`;
      submitBtn.disabled = false;
      submitBtn.textContent = strings.formSubmit || "Send Message";
    });
  }

  // 8. Instant QR Share Modal on /links
  function initQrModal() {
    const modal = document.getElementById("qr-modal");
    const openBtn = document.getElementById("btn-open-qr");
    const closeBtn = document.getElementById("btn-close-qr");
    const closeBtn2 = document.getElementById("btn-close-qr-2");
    const saveBtn = document.getElementById("btn-save-qr");
    const canvas = document.getElementById("qr-canvas");
    if (!modal || !openBtn || !canvas) return;

    const targetUrl = cfg.siteLinksUrl || "https://lia-rtist.github.io/links/";
    const setOpen = (show) => {
      modal.hidden = !show;
      document.body.style.overflow = show ? "hidden" : "";
      if (show && window.LIA_QR) {
        window.LIA_QR.render(canvas, targetUrl, "#071426", "#FFFFFF");
      }
    };
    openBtn.addEventListener("click", () => setOpen(true));
    if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
    if (closeBtn2) closeBtn2.addEventListener("click", () => setOpen(false));
    modal.addEventListener("click", e => { if (e.target === modal) setOpen(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) setOpen(false); });
    if (new URLSearchParams(window.location.search).get("qr") === "1") setOpen(true);
    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        if (window.LIA_QR) window.LIA_QR.render(canvas, targetUrl, "#071426", "#FFFFFF");
        const a = document.createElement("a");
        a.download = "lia-rtist-links-qr.png";
        a.href = canvas.toDataURL("image/png");
        a.click();
      });
    }
  }

  // 9. Prismatic Hover Spotlight + Gentle Scroll Reveal
  function bindPrismHover(root = document) {
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;
    root.querySelectorAll(".prism-hover").forEach(card => {
      if (card.dataset.prismBound) return;
      card.dataset.prismBound = "1";
      card.addEventListener("mousemove", e => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  function initScrollReveal() {
    const els = document.querySelectorAll("[data-reveal]");
    if (!els.length) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach(el => el.classList.add("is-visible"));
      return;
    }
    if (!("IntersectionObserver" in window)) {
      els.forEach(el => el.classList.add("is-visible"));
      return;
    }
    document.documentElement.classList.add("reveal-ready");
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    els.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) el.classList.add("is-visible");
      else obs.observe(el);
    });
  }

  // 6. Subtle Pearl Aqua Ambient Starfield
  function initStarfield() {
    const canvas = document.getElementById("starfield-canvas");
    if (!canvas) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    const stars = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.2 + (i % 4) * 0.7,
      speed: 0.00018 + (i % 5) * 0.00006,
      phase: i * 0.9,
      aqua: i % 2 === 0
    }));

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resize);
    resize();

    function loop(ts) {
      const t = ts * 0.001;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        s.y -= s.speed;
        if (s.y < -0.02) s.y = 1.02;
        const alpha = 0.22 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.8 + s.phase));
        ctx.fillStyle = s.aqua ? `rgba(121,229,203,${alpha})` : `rgba(125,211,252,${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  wireLinks();
  initPhotos();
  syncLinksLatestYoutube();
  applyLanguage(currentLang);
  initMobileNav();
  initBookingModal();
  initLightbox();
  initQrModal();
  bindPrismHover();
  initScrollReveal();
  initStarfield();
})();
