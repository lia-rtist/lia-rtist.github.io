/**
 * Lía (@lia_rtist) — Interactive Trilingual App, Setlist Tabs, YouTube Embeds & Ambient Starfield
 */
(function () {
  const cfg = window.LIA_CONFIG || {};
  const dict = window.LIA_I18N || {};

  // Prevent hyphenated words (e.g. K-Pop, J-Pop, high-energy) from splitting across lines
  function setNoBreakText(el, str) {
    const text = String(str);
    const parts = text.split(/([A-Za-zÀ-ÿ0-9]+(?:-[A-Za-zÀ-ÿ0-9]+)+)/g);
    if (parts.length === 1) {
      el.textContent = text;
      return;
    }
    el.textContent = "";
    const wrap = document.createElement("span");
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
    // Update video cards, optional audio player & optional live gallery
    renderVideos();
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

  // 5. Featured Performance Video Cards (Playable YouTube embed + Branded Instagram Reel showcase cards)
  function renderVideos() {
    const grid = document.getElementById("video-pair");
    if (!grid || !cfg.videos) return;
    const strings = dict[currentLang] || dict.en;
    const ytItems = cfg.videos.filter(v => v.type === "youtube" && v.youtubeId);
    const reelItems = cfg.videos.filter(v => v.type === "reel" && v.url);

    const ytHtml = ytItems.map(v => {
      const id = v.youtubeId.trim();
      const title = strings[v.titleKey] || "K-Pop Vocal Cover";
      const tag = strings[v.tagKey] || "YOUTUBE";
      const cta = strings.vidWatchYtCta || "Watch on YouTube ↗";
      const href = v.url || `https://youtu.be/${encodeURIComponent(id)}`;
      return `<div class="yt-featured-card">
        <div class="yt-frame-wrap">
          <iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}" title="${title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
        </div>
        <div class="yt-meta-bar">
          <div>
            <div class="video-tag">${tag}</div>
            <h4 class="video-title">${title}</h4>
          </div>
          <a href="${href}" target="_blank" rel="noopener" class="video-cta-mini">${cta}</a>
        </div>
      </div>`;
    }).join("");

    const igSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`;
    const reelsHtml = reelItems.length ? `<div class="reels-pair">${reelItems.map(v => {
      const title = strings[v.titleKey] || "Live Reel";
      const tag = strings[v.tagKey] || "IG REEL";
      const cta = strings.vidWatchReelCta || "Watch Reel on Instagram ↗";
      if (v.thumbnail && v.thumbnail.trim()) {
        return `<a class="reel-card has-thumb prism-hover" href="${v.url}" target="_blank" rel="noopener">
          <div class="reel-thumb-wrap">
            <img src="${v.thumbnail}" alt="${title}" loading="lazy" />
            <div class="reel-thumb-scrim"></div>
          </div>
          <div class="reel-body">
            <div class="reel-top">
              <span class="reel-badge">${igSvg}<span>${tag}</span></span>
              <span class="reel-play-mini" aria-hidden="true">▶</span>
            </div>
            <h4 class="video-title">${title}</h4>
            <span class="video-cta-mini">${cta}</span>
          </div>
        </a>`;
      }
      return `<a class="reel-card prism-hover" href="${v.url}" target="_blank" rel="noopener">
        <div class="reel-top">
          <span class="reel-badge">${igSvg}<span>${tag}</span></span>
          <span class="reel-play-mini" aria-hidden="true">▶</span>
        </div>
        <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:10px;">
          <h4 class="video-title">${title}</h4>
          <span class="reel-eq-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        </div>
        <span class="video-cta-mini">${cta}</span>
      </a>`;
    }).join("")}</div>` : "";

    grid.innerHTML = ytHtml + reelsHtml;
    grid.querySelectorAll(".video-tag, .video-title").forEach(el => setNoBreakText(el, el.textContent));
    bindPrismHover(grid);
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

  // 5c. Optional Built-In Quick Vocal Audio Player (auto-shows when audioSamples has entries)
  let playingAudioIdx = -1;
  function renderAudioPlayer() {
    const wrap = document.getElementById("vocal-player-wrap");
    const list = document.getElementById("vocal-player-list");
    const audioEl = document.getElementById("vocal-audio-el");
    if (!wrap || !list || !audioEl) return;
    const items = Array.isArray(cfg.audioSamples) ? cfg.audioSamples : [];
    if (!items.length) { wrap.hidden = true; return; }
    wrap.hidden = false;
    list.innerHTML = items.map((item, idx) => {
      const title = (currentLang === "es" ? item.titleEs : item.titleEn) || item.titleEn || "Vocal Sample";
      const playing = playingAudioIdx === idx && !audioEl.paused;
      return `<button type="button" class="audio-pill-btn${playing ? " playing" : ""}" data-audio-idx="${idx}">
        <span class="reel-play-mini">${playing ? "❚❚" : "▶"}</span>
        <span>
          <span class="video-tag" style="display:block;margin-bottom:2px;">${item.tag || "VOCAL"}</span>
          <strong style="font-size:13.5px;">${title}</strong>
        </span>
      </button>`;
    }).join("");
    list.querySelectorAll("[data-audio-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.audioIdx);
        if (playingAudioIdx === idx && !audioEl.paused) {
          audioEl.pause();
          playingAudioIdx = -1;
        } else {
          playingAudioIdx = idx;
          audioEl.src = items[idx].src;
          audioEl.play().catch(() => {});
        }
        renderAudioPlayer();
      });
    });
    audioEl.onended = () => { playingAudioIdx = -1; renderAudioPlayer(); };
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
    if (cap) setNoBreakText(cap, caption || "");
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
      const cap = (currentLang === "es" ? p.captionEs : p.captionEn) || "Live Stage";
      const pos = p.pos || "center 20%";
      return `<button type="button" class="live-moment-tile" data-live-idx="${idx}" aria-label="${cap}">
        <img src="${p.src}" alt="${cap}" style="object-position:${pos};" loading="lazy" />
        <span class="live-moment-cap">${cap}</span>
      </button>`;
    }).join("");
    grid.querySelectorAll(".live-moment-cap").forEach(el => setNoBreakText(el, el.textContent));
    grid.querySelectorAll("[data-live-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        const p = photos[Number(btn.dataset.liveIdx)];
        if (!p) return;
        const cap = (currentLang === "es" ? p.captionEs : p.captionEn) || "";
        openLightbox(p.src, cap);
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
