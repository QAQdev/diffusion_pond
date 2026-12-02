/* ==========================================================================
   DiffusionPOND — Project Page Runtime (v3 Augen Cinema Edition)
   ========================================================================== */

(() => {
  "use strict";

  const DATA = window.POND_PAGE_DATA;
  if (!DATA) {
    console.error("POND_PAGE_DATA not loaded.");
    return;
  }

  /* ------------------------------------------------------------------------
     1. Frosted Floating Left Sidebar (Fades in cleanly below Hero Cinema Wall)
     ------------------------------------------------------------------------ */
  function initNav() {
    const mobileWrap = document.getElementById("mobileNav");
    const sideNav = document.getElementById("sideNav");
    const sidePct = document.getElementById("sideNavPct");
    const sideProgress = document.getElementById("sideNavProgress");
    const cinemaWall = document.getElementById("cinemaWall");

    const mobileLinks = Array.from(document.querySelectorAll(".mobile-nav__link"));
    const sideLinks = Array.from(document.querySelectorAll("[data-side-target]"));
    const sideSubLinks = Array.from(document.querySelectorAll("[data-side-sub]"));
    const bands = Array.from(document.querySelectorAll("[data-nav-theme]"));

    const sections = sideLinks
      .map(a => document.getElementById(a.dataset.sideTarget))
      .filter(Boolean);
    const subSections = sideSubLinks
      .map(a => document.getElementById(a.dataset.sideSub))
      .filter(Boolean);

    function themeAtY(probeY) {
      for (const band of bands) {
        const r = band.getBoundingClientRect();
        if (r.top <= probeY && r.bottom > probeY) {
          return band.dataset.navTheme || "light";
        }
      }
      return "light";
    }

    function update() {
      // Show frosted left sidebar only after the full-bleed Hero Cinema Wall scrolls clear
      if (sideNav && cinemaWall) {
        const wallRect = cinemaWall.getBoundingClientRect();
        const showSidebar = wallRect.bottom < window.innerHeight * 0.42;
        sideNav.classList.toggle("is-visible", showSidebar);
        sideNav.dataset.theme = themeAtY(window.innerHeight * 0.5);
      }

      if (mobileWrap) mobileWrap.dataset.theme = themeAtY(42);

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(100, Math.round((window.scrollY / maxScroll) * 100)));
      if (sidePct) sidePct.textContent = `${pct}%`;
      if (sideProgress) sideProgress.style.width = `${pct}%`;

      const scrollMarker = window.scrollY + 180;
      let currentId = sections[0]?.id || "overview";
      for (const sec of sections) {
        if (sec.offsetTop <= scrollMarker) currentId = sec.id;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40) {
        currentId = sections[sections.length - 1]?.id || currentId;
      }

      mobileLinks.forEach(a => a.classList.toggle("is-active", a.getAttribute("href").slice(1) === currentId));
      sideLinks.forEach(a => a.classList.toggle("is-active", a.dataset.sideTarget === currentId));

      let activeSubId = "";
      for (const sub of subSections) {
        const r = sub.getBoundingClientRect();
        if (r.top <= window.innerHeight * 0.45 && r.bottom > 120) activeSubId = sub.id;
      }
      sideSubLinks.forEach(a => a.classList.toggle("is-active", a.dataset.sideSub === activeSubId));
    }

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------------
     2. Widescreen Cinema Hero Wall + Optional Split-Compare + 3:33 Film Modal
     ------------------------------------------------------------------------ */
  function initCinemaHero() {
    const mainStage = document.getElementById("cinemaMain");
    const promoStage = document.getElementById("cinemaPromoStage");
    const promoMainVid = document.getElementById("cinemaPromoVid");
    const promoCover = document.getElementById("cinemaPromoCover");
    const backPromoBtn = document.getElementById("cinemaBackPromoBtn");
    const resetPromoBtn = document.getElementById("cinemaResetPromo");
    const beforeVid = document.getElementById("cinemaBeforeVid");
    const afterVid = document.getElementById("cinemaAfterVid");
    const divider = document.getElementById("cinemaDivider");
    const beforeLabel = document.getElementById("cinemaBeforeLabel");
    const afterLabel = document.getElementById("cinemaAfterLabel");
    const titleEl = document.getElementById("cinemaTitle");
    const subEl = document.getElementById("cinemaSub");
    const compareBtn = document.getElementById("cinemaCompareBtn");
    const mosaicTiles = Array.from(document.querySelectorAll(".mosaic-tile[data-cinema-key]"));

    const CLIPS = {
      tokyo: {
        title: "Wan2.1-T2V-14B · Tokyo Night Street",
        sub: "720p in 4 steps · +20.1% Gemini quality over rCM (+10.9% vs 50-step base)",
        before: "assets/video/wan14b/scene1_rcm.mp4",
        after: "assets/video/wan14b/scene1_ours.mp4",
        beforePoster: "assets/video/wan14b/scene1_rcm.jpg",
        afterPoster: "assets/video/wan14b/scene1_ours.jpg",
        beforeLabel: "rCM Init · 4 steps",
        afterLabel: "DiffusionPOND · 4 steps",
        btnLabel: "Compare vs rCM"
      },
      h3: {
        title: "MiniMax-H3 33B · Autumn Lake Kayak",
        sub: "Joint audio–video in 6 steps · 0.8005 Video · 0.7475 PAM · 6.9419 PQ",
        before: "assets/video/h3/pika.mp4",
        after: "assets/video/h3/ours.mp4",
        beforePoster: "assets/video/h3/pika.jpg",
        afterPoster: "assets/video/h3/ours.jpg",
        beforeLabel: "Pika Init · 6 steps",
        afterLabel: "DiffusionPOND · 6 steps",
        btnLabel: "Compare vs Pika"
      },
      candle: {
        title: "Wan2.1-T2V-14B · Candle Monster",
        sub: "720p in 4 steps · Richer fur texture, warm candlelight, and temporal stability",
        before: "assets/video/wan14b/scene0_rcm.mp4",
        after: "assets/video/wan14b/scene0_ours.mp4",
        beforePoster: "assets/video/wan14b/scene0_rcm.jpg",
        afterPoster: "assets/video/wan14b/scene0_ours.jpg",
        beforeLabel: "rCM Init · 4 steps",
        afterLabel: "DiffusionPOND · 4 steps",
        btnLabel: "Compare vs rCM"
      },
      cat: {
        title: "Wan2.1-T2V-1.3B · Garden Cat",
        sub: "480p in 4 steps · VBench 84.25 (beats 50-step & 4-step baselines in 764 GPUh)",
        before: "assets/video/wan13b/11-garden-cat/rcm.mp4",
        after: "assets/video/wan13b/11-garden-cat/ours.mp4",
        beforePoster: "assets/video/wan13b/11-garden-cat/rcm.jpg",
        afterPoster: "assets/video/wan13b/11-garden-cat/ours.jpg",
        beforeLabel: "rCM Init · 4 steps",
        afterLabel: "DiffusionPOND · 4 steps",
        btnLabel: "Compare vs rCM"
      },
      rio: {
        title: "Wan2.1-T2V-14B · Rio Astronaut",
        sub: "720p in 4 steps · Crisp spacesuit reflections and energetic alley sprint",
        before: "assets/video/wan14b/scene2_rcm.mp4",
        after: "assets/video/wan14b/scene2_ours.mp4",
        beforePoster: "assets/video/wan14b/scene2_rcm.jpg",
        afterPoster: "assets/video/wan14b/scene2_ours.jpg",
        beforeLabel: "rCM Init · 4 steps",
        afterLabel: "DiffusionPOND · 4 steps",
        btnLabel: "Compare vs rCM"
      },
      horse: {
        title: "Wan2.1-T2V-1.3B · Desert Horse",
        sub: "480p in 4 steps · Coherent galloping gait and golden-hour dust",
        before: "assets/video/wan13b/10-desert-horse/rcm.mp4",
        after: "assets/video/wan13b/10-desert-horse/ours.mp4",
        beforePoster: "assets/video/wan13b/10-desert-horse/rcm.jpg",
        afterPoster: "assets/video/wan13b/10-desert-horse/ours.jpg",
        beforeLabel: "rCM Init · 4 steps",
        afterLabel: "DiffusionPOND · 4 steps",
        btnLabel: "Compare vs rCM"
      },
      spring: {
        title: "Wan2.1-T2V-1.3B · Spring Painting",
        sub: "480p in 4 steps · Painterly petals, fine brushstroke texture, and calm flow",
        before: "assets/video/wan13b/05-spring-painting/rcm.mp4",
        after: "assets/video/wan13b/05-spring-painting/ours.mp4",
        beforePoster: "assets/video/wan13b/05-spring-painting/rcm.jpg",
        afterPoster: "assets/video/wan13b/05-spring-painting/ours.jpg",
        beforeLabel: "rCM Init · 4 steps",
        afterLabel: "DiffusionPOND · 4 steps",
        btnLabel: "Compare vs rCM"
      },
      skating: {
        title: "Wan2.1-T2V-1.3B · Speed Skating",
        sub: "480p in 4 steps · Sharp athletic posture through high-speed rink turns",
        before: "assets/video/wan13b/14-speed-skating/rcm.mp4",
        after: "assets/video/wan13b/14-speed-skating/ours.mp4",
        beforePoster: "assets/video/wan13b/14-speed-skating/rcm.jpg",
        afterPoster: "assets/video/wan13b/14-speed-skating/ours.jpg",
        beforeLabel: "rCM Init · 4 steps",
        afterLabel: "DiffusionPOND · 4 steps",
        btnLabel: "Compare vs rCM"
      }
    };

    let currentKey = "promo";
    let comparing = false;
    let splitPct = 50;
    let dragging = false;
    let loadedBeforeKey = null;

    function ensureBeforeLoaded(key) {
      const clip = CLIPS[key];
      if (!clip || !beforeVid) return;
      if (loadedBeforeKey !== key) {
        beforeVid.poster = clip.beforePoster;
        beforeVid.src = clip.before;
        beforeVid.load();
        loadedBeforeKey = key;
      }
    }

    function applySplit() {
      if (!comparing) {
        afterVid.style.clipPath = "inset(0 0 0 0%)";
        return;
      }
      const p = Math.max(6, Math.min(94, splitPct));
      afterVid.style.clipPath = `inset(0 0 0 ${p.toFixed(2)}%)`;
      divider.style.left = `${p.toFixed(2)}%`;
    }

    function setComparing(on) {
      if (currentKey === "promo" || !CLIPS[currentKey]) on = false;
      comparing = on;
      mainStage.classList.toggle("is-comparing", comparing);
      compareBtn.classList.toggle("is-active", comparing);
      compareBtn.setAttribute("aria-pressed", String(comparing));
      if (CLIPS[currentKey]) {
        compareBtn.textContent = comparing ? "Exit Split" : CLIPS[currentKey].btnLabel;
      }
      if (comparing) {
        ensureBeforeLoaded(currentKey);
        splitPct = 50;
        if (Math.abs(beforeVid.currentTime - afterVid.currentTime) > 0.1) {
          beforeVid.currentTime = afterVid.currentTime;
        }
        beforeVid.play().catch(() => {});
      } else if (beforeVid) {
        beforeVid.pause();
      }
      applySplit();
    }

    function ensurePromoSrc(vid, preloadMode) {
      if (!vid) return;
      if (preloadMode) vid.preload = preloadMode;
      if (vid.dataset.loaded !== "1" && vid.dataset.src) {
        vid.src = vid.dataset.src;
        vid.dataset.loaded = "1";
        vid.load();
      }
    }

    function showPromo(autoPlay) {
      currentKey = "promo";
      setComparing(false);
      mainStage.classList.add("is-promo-mode");
      mosaicTiles.forEach(t => t.classList.remove("is-active"));
      if (resetPromoBtn) resetPromoBtn.style.display = "none";
      if (beforeVid) beforeVid.pause();
      if (afterVid) afterVid.pause();
      if (autoPlay && promoMainVid && promoStage) {
        ensurePromoSrc(promoMainVid, "auto");
        promoMainVid.controls = true;
        promoStage.classList.add("is-started");
        promoMainVid.play().catch(() => {});
      }
    }

    function loadClip(key) {
      const clip = CLIPS[key];
      if (!clip) return;
      currentKey = key;
      if (promoMainVid) promoMainVid.pause();
      mainStage.classList.remove("is-promo-mode");
      setComparing(false);
      mosaicTiles.forEach(t => t.classList.toggle("is-active", t.dataset.cinemaKey === key));
      if (resetPromoBtn) resetPromoBtn.style.display = "inline";

      titleEl.textContent = clip.title;
      subEl.textContent = clip.sub;
      beforeLabel.textContent = clip.beforeLabel;
      afterLabel.textContent = clip.afterLabel;
      compareBtn.textContent = clip.btnLabel;

      // Lazy-load baseline only when Compare is toggled; stream featured clip right away
      beforeVid.poster = clip.beforePoster;
      beforeVid.pause();
      loadedBeforeKey = null;

      afterVid.poster = clip.afterPoster;
      afterVid.src = clip.after;
      afterVid.load();
      afterVid.play().catch(() => {});
      applySplit();
    }

    // Dual-column continuous infinite vertical marquee with lazy-streaming & viewport-gated playback
    const cinemaWall = document.querySelector(".cinema-wall");
    const feedShell = document.getElementById("cinemaFeedShell");
    const feedTracks = Array.from(document.querySelectorAll(".cinema-feed__track"));

    if (feedShell && feedTracks.length) {
      const GAP = 10;
      const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let wallInView = true;
      let hovered = false;
      let manualPause = prefersReduced;
      let lastTs = 0;
      let visCheckAcc = 999;

      // Clone each column's cards once for seamless modulo loop, keeping video lazy (preload=none, data-src)
      const colStates = feedTracks.map((track, colIdx) => {
        const origTiles = Array.from(track.querySelectorAll(".mosaic-tile[data-cinema-key]"));
        origTiles.forEach(tile => {
          const clone = tile.cloneNode(true);
          clone.setAttribute("aria-hidden", "true");
          clone.tabIndex = -1;
          track.appendChild(clone);
        });
        const allTiles = Array.from(track.querySelectorAll(".mosaic-tile[data-cinema-key]"));
        // Register cloned tiles into mosaicTiles so active ring highlights both copies
        allTiles.slice(origTiles.length).forEach(tile => mosaicTiles.push(tile));
        return {
          track,
          colEl: track.parentElement,
          origCount: origTiles.length,
          tiles: allTiles,
          // Column 0 drifts smoothly UP (+1), Column 1 drifts smoothly DOWN (-1)
          dir: colIdx % 2 === 0 ? 1 : -1,
          speed: colIdx % 2 === 0 ? 24 : 21, // px/sec gentle cinema glide
          velScale: 1,
          offset: 0,
          loopH: 0
        };
      });

      function measureCols() {
        colStates.forEach(st => {
          if (!st.tiles.length) return;
          const firstClone = st.tiles[st.origCount];
          const firstOrig = st.tiles[0];
          const span = firstClone ? (firstClone.offsetTop - firstOrig.offsetTop) : 0;
          if (span > 20) {
            st.loopH = span;
            // Snap sprocket pitch to an exact integer divisor of loopH for zero-seam wrap
            const nHoles = Math.max(8, Math.round(span / 20));
            st.track.style.setProperty("--sprocket-pitch", `${(span / nHoles).toFixed(4)}px`);
            if (st.offset === 0 && st.dir < 0) {
              // Start right column mid-cycle so counter-motion looks balanced immediately
              st.offset = span * 0.42;
            }
          }
        });
      }

      function attachVideoSrc(vid) {
        if (!vid || vid.dataset.loaded === "1" || !vid.dataset.src) return;
        vid.src = vid.dataset.src;
        vid.dataset.loaded = "1";
      }

      function syncVisibleVideos() {
        const shellH = feedShell.clientHeight || 420;
        colStates.forEach(st => {
          const yOff = st.offset;
          st.tiles.forEach(tile => {
            const vid = tile.querySelector("video");
            if (!vid) return;
            const top = tile.offsetTop - yOff;
            const bot = top + tile.offsetHeight;
            const nearView = bot > -40 && top < shellH + 40;
            const inView = bot > 16 && top < shellH - 16;
            if (wallInView && nearView) {
              attachVideoSrc(vid);
            }
            if (wallInView && inView) {
              if (vid.paused) vid.play().catch(() => {});
            } else if (!vid.paused) {
              vid.pause();
            }
          });
        });
      }

      function applyTransforms() {
        colStates.forEach(st => {
          if (!st.loopH) return;
          st.offset = ((st.offset % st.loopH) + st.loopH) % st.loopH;
          st.track.style.transform = `translate3d(0, ${(-st.offset).toFixed(2)}px, 0)`;
        });
      }

      // Smooth hover deceleration + wheel scrubbing through both columns
      feedShell.addEventListener("mouseenter", () => { hovered = true; });
      feedShell.addEventListener("mouseleave", () => { hovered = false; });
      feedShell.addEventListener("wheel", e => {
        if (!colStates[0].loopH) measureCols();
        const dy = e.deltaY;
        if (Math.abs(dy) < 0.5) return;
        e.preventDefault();
        colStates.forEach(st => {
          st.offset += dy * 0.72;
        });
        applyTransforms();
        syncVisibleVideos();
      }, { passive: false });

      if (cinemaWall) {
        const wallIO = new IntersectionObserver(entries => {
          wallInView = entries[0].isIntersecting;
          syncVisibleVideos();
        }, { threshold: 0.05 });
        wallIO.observe(cinemaWall);
      }

      const ro = new ResizeObserver(() => {
        measureCols();
        applyTransforms();
        syncVisibleVideos();
      });
      ro.observe(feedShell);

      function tick(ts) {
        if (!lastTs) lastTs = ts;
        const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
        lastTs = ts;

        if (wallInView && !document.hidden) {
          if (!colStates[0].loopH) measureCols();
          const targetScale = (hovered || manualPause) ? 0 : 1;
          colStates.forEach(st => {
            st.velScale += (targetScale - st.velScale) * Math.min(1, dt * 7);
            if (st.loopH && Math.abs(st.velScale) > 0.002) {
              st.offset += st.dir * st.speed * st.velScale * dt;
            }
          });
          applyTransforms();
          visCheckAcc += dt;
          if (visCheckAcc >= 0.22) {
            visCheckAcc = 0;
            syncVisibleVideos();
          }
        }
        requestAnimationFrame(tick);
      }

      measureCols();
      applyTransforms();
      syncVisibleVideos();
      requestAnimationFrame(tick);
    }

    if (promoCover && promoMainVid && promoStage) {
      const warmInlinePromo = () => ensurePromoSrc(promoMainVid, "metadata");
      const startInlinePromo = () => {
        ensurePromoSrc(promoMainVid, "auto");
        promoMainVid.controls = true;
        promoStage.classList.add("is-started");
        promoMainVid.play().catch(() => {});
      };
      promoStage.addEventListener("pointerenter", warmInlinePromo, { once: true });
      promoCover.addEventListener("focus", warmInlinePromo, { once: true });
      promoCover.addEventListener("click", startInlinePromo);
      promoCover.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          startInlinePromo();
        }
      });
      promoMainVid.addEventListener("play", () => {
        promoMainVid.controls = true;
        promoStage.classList.add("is-started");
      });
    }

    if (backPromoBtn) backPromoBtn.addEventListener("click", e => { e.stopPropagation(); showPromo(false); });
    if (resetPromoBtn) resetPromoBtn.addEventListener("click", () => showPromo(false));

    if (mainStage && beforeVid && afterVid && divider) {
      compareBtn.addEventListener("click", e => {
        e.stopPropagation();
        setComparing(!comparing);
      });

      function updateFromClientX(clientX) {
        const r = mainStage.getBoundingClientRect();
        if (!r.width) return;
        splitPct = ((clientX - r.left) / r.width) * 100;
        applySplit();
      }

      mainStage.addEventListener("pointerdown", e => {
        if (!comparing || currentKey === "promo" || e.target.closest("button")) return;
        dragging = true;
        mainStage.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      });
      mainStage.addEventListener("pointermove", e => { if (dragging && comparing) updateFromClientX(e.clientX); });
      mainStage.addEventListener("pointerup", () => { dragging = false; });
      mainStage.addEventListener("pointercancel", () => { dragging = false; });

      setInterval(() => {
        if (comparing && currentKey !== "promo" && !beforeVid.paused && !afterVid.paused && Math.abs(beforeVid.currentTime - afterVid.currentTime) > 0.12) {
          beforeVid.currentTime = afterVid.currentTime;
        }
      }, 500);

      document.querySelectorAll("[data-cinema-key]").forEach(btn => {
        btn.addEventListener("click", () => loadClip(btn.dataset.cinemaKey));
      });
    }

    // Sleek Cinema Lightbox Modal for Theater View of 3:33 Narrated Overview Film
    const modal = document.getElementById("filmModal");
    const closeBtn = document.getElementById("closeFilmModal");
    const promoVideo = document.getElementById("promoVideo");

    function openFilm() {
      if (!modal) return;
      if (promoVideo) ensurePromoSrc(promoVideo, "auto");
      if (promoMainVid && !promoMainVid.paused) {
        if (promoVideo && promoMainVid.currentTime > 0) promoVideo.currentTime = promoMainVid.currentTime;
        promoMainVid.pause();
      }
      modal.classList.add("is-open");
      document.body.style.overflow = "hidden";
      if (promoVideo) promoVideo.play().catch(() => {});
    }

    function closeFilm() {
      if (!modal) return;
      modal.classList.remove("is-open");
      document.body.style.overflow = "";
      if (promoVideo) promoVideo.pause();
    }

    document.querySelectorAll("[data-open-film]").forEach(btn => btn.addEventListener("click", openFilm));
    if (closeBtn) closeBtn.addEventListener("click", closeFilm);
    if (modal) {
      modal.addEventListener("click", e => { if (e.target === modal) closeFilm(); });
    }
    window.addEventListener("keydown", e => { if (e.key === "Escape") closeFilm(); });
  }

  /* ------------------------------------------------------------------------
     3. Accordions & Copy BibTeX
     ------------------------------------------------------------------------ */
  function initAccordions() {
    document.querySelectorAll(".accordion-trigger").forEach(btn => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".accordion-item");
        const isOpen = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(isOpen));
      });
    });
  }

  function initBibtex() {
    const btn = document.getElementById("copyBibtexBtn");
    const code = document.getElementById("bibtexText");
    if (!btn || !code) return;
    btn.addEventListener("click", async () => {
      const text = code.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      btn.textContent = "Copied";
      setTimeout(() => { btn.textContent = "Copy BibTeX"; }, 1800);
    });
  }

  /* ------------------------------------------------------------------------
     4. Real-Trained 2D Policy Dynamics Explorer (#pond2dCanvas & #pond2dChart)
     ------------------------------------------------------------------------ */
  function initPondLab() {
    const D2D = window.POND_2D_DATA;
    const canvas = document.getElementById("pond2dCanvas");
    const chartCanvas = document.getElementById("pond2dChart");
    if (!D2D || !canvas || !chartCanvas) return;

    const ctx = canvas.getContext("2d");
    const chartCtx = chartCanvas.getContext("2d");
    const labEl = document.getElementById("method-lab");
    const modeTabs = document.querySelectorAll("#labModeTabs .lab-mode");
    const dsTabs = document.querySelectorAll("#labDatasetTabs .lab-ds");
    const stepBadge = document.getElementById("labStepBadge");
    const stepBadgeText = document.getElementById("labStepBadgeText");
    const transportEl = document.getElementById("labTransport");
    const playBtn = document.getElementById("labPlayBtn");
    const playBtnLabel = document.getElementById("labPlayBtnLabel");
    const resetBtn = document.getElementById("labResetBtn");
    const scrubberEl = document.getElementById("labScrubber");
    const stepSlider = document.getElementById("labStepSlider");
    const tickBtns = document.querySelectorAll("#labTicks [data-jump-step]");
    const stepPhaseEl = document.getElementById("labStepPhase");
    const rhoMetaEl = document.getElementById("labRhoMeta");
    const rhoBtns = document.querySelectorAll("#labRhoButtons .lab-seg");
    const timelineBlock = document.getElementById("labTimelineBlock");
    const rhoBlock = document.getElementById("labRhoBlock");
    const anatomyBlock = document.getElementById("labAnatomyBlock");
    const attractBar = document.getElementById("labAttractBar");
    const contrastBar = document.getElementById("labContrastBar");
    const attractPct = document.getElementById("labAttractPct");
    const contrastPct = document.getElementById("labContrastPct");
    const anatomyMeta = document.getElementById("labAnatomyMeta");
    const chartTitle = document.getElementById("labChartTitle");
    const chartHint = document.getElementById("labChartHint");
    const readoutStrip = document.getElementById("labReadoutStrip");
    const legendEl = document.getElementById("labLegend");
    const hoverTip = document.getElementById("labHoverTip");

    // Unified palette matching DiffusionPOND paper & 2D scripts
    const COL = {
      on: "#0071E3",
      pos: "#157347",
      neg: "#C9302C",
      ema: "#4B5563",
      mix: "#7B3294",
      att: "#009E73",
      con: "#D95F02",
      tot: "#1D2A3A",
      ink: "#111214"
    };

    const RHO_STYLES = {
      "0.00": { color: "#8C7A5B", dash: null, lw: 1.9, short: "Pure attraction" },
      "0.50": { color: "#D1495B", dash: null, lw: 2.3, short: "Balanced" },
      "0.75": { color: "#3C5488", dash: [6, 3], lw: 2.0, short: "Strong contrast" },
      "1.00": { color: "#00A087", dash: [6, 3, 2, 3], lw: 1.9, short: "Unanchored" }
    };

    const BETA_STYLES = {
      "0.00": { color: "#8C7A5B", short: "On-policy" },
      "0.50": { color: "#3C5488", short: "Fast EMA" },
      "0.97": { color: "#D1495B", short: "Smooth EMA" },
      "1.00": { color: "#00A087", short: "Frozen init" }
    };

    const state = {
      mode: "coevo",        // coevo | anatomy | rho | beta
      ds: "eight_gaussians",
      rho: "0.50",
      modeDs: {
        coevo: "eight_gaussians",
        anatomy: "eight_gaussians",
        rho: "eight_gaussians",
        beta: "eight_gaussians"
      },
      coevoRhoByDs: {
        eight_gaussians: "0.50",
        two_moons: "0.50",
        concentric_rings: "0.50",
        swiss_roll: "0.50"
      },
      tabProgress: new Map(), // independent { stepFloat, holdEnd, playing } per tab
      inView: true,
      layers: { on: true, pos: true, neg: true, ema: true, mix: true },
      vecLayers: { att: true, con: true, tot: true, shade: true },
      hoverWorld: null,
      hoverCanvas: null,
      quadRects: []
    };

    function getTabKey(mode, ds, rho) {
      const m = mode || state.mode;
      const d = ds || state.ds;
      if (m === "coevo") return `coevo:${d}:${rho || state.rho}`;
      return `${m}:${d}`;
    }

    function getActiveProg(mode, ds, rho) {
      const key = getTabKey(mode, ds, rho);
      let p = state.tabProgress.get(key);
      if (!p) {
        p = { stepFloat: 0, holdEnd: 0, playing: true };
        state.tabProgress.set(key, p);
      }
      return p;
    }

    function getBetaRun(ds, bk) {
      const meta = D2D.datasets[ds];
      if (!meta || !meta.betaRuns || !meta.betaRuns[bk]) return null;
      const entry = meta.betaRuns[bk];
      return entry.aliasRun ? meta.runs[entry.aliasRun] : entry;
    }

    const { on: N_ON, ema: N_EMA, pos: N_POS, neg: N_NEG, scale: PT_SCALE } = D2D.counts;
    const STEPS = D2D.steps;
    const GRID_N = 52;

    // --- Analytical black-box reward matching run_2d_pond.py verbatim ---
    function evalReward(ds, px, py) {
      if (ds === "eight_gaussians") {
        const d2 = (px - 2.45) * (px - 2.45) + (py - 2.45) * (py - 2.45);
        return Math.exp(-0.5 * d2 / (1.55 * 1.55));
      }
      if (ds === "two_moons") {
        const d2 = (px + 1.55) * (px + 1.55) + (py - 2.25) * (py - 2.25);
        return Math.exp(-0.5 * d2 / (1.50 * 1.50));
      }
      if (ds === "concentric_rings") {
        const rn = Math.sqrt(px * px + py * py + 1e-8);
        const inner = Math.exp(-0.5 * Math.pow((rn - 0.85) / 0.42, 2));
        const broad = Math.exp(-0.5 * Math.pow((rn - 0.85) / 1.45, 2));
        return 0.75 * inner + 0.25 * broad;
      }
      const d2 = (px - 2.10) * (px - 2.10) + (py - 2.40) * (py - 2.40);
      return Math.exp(-0.5 * d2 / (1.50 * 1.50));
    }

    // --- 5-stop warm editorial reward colormap ---
    const CMAP_STOPS = [
      [250, 251, 253],
      [240, 245, 250],
      [228, 241, 232],
      [253, 242, 210],
      [248, 207, 156]
    ];

    function sampleCmap(v) {
      const t = Math.max(0, Math.min(1, v));
      // Soft topographic banding blended smoothly for editorial depth
      const banded = t * 0.65 + (Math.floor(t * 12) / 12) * 0.35;
      const u = banded * (CMAP_STOPS.length - 1);
      const i = Math.min(CMAP_STOPS.length - 2, Math.floor(u));
      const f = u - i;
      const a = CMAP_STOPS[i], b = CMAP_STOPS[i + 1];
      return [
        Math.round(a[0] + (b[0] - a[0]) * f),
        Math.round(a[1] + (b[1] - a[1]) * f),
        Math.round(a[2] + (b[2] - a[2]) * f)
      ];
    }

    // --- Base64 decoding & lazy caching ---
    const decodedCache = new Map();
    function decodeFrame(b64) {
      let cached = decodedCache.get(b64);
      if (cached) return cached;
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const i16 = new Int16Array(bytes.buffer);
      const inv = 1.0 / PT_SCALE;
      const slicePts = (offsetPts, countPts) => {
        const out = new Float32Array(countPts * 2);
        const start = offsetPts * 2;
        for (let i = 0; i < countPts * 2; i++) out[i] = i16[start + i] * inv;
        return out;
      };
      cached = {
        on: slicePts(0, N_ON),
        ema: slicePts(N_ON, N_EMA),
        pos: slicePts(N_ON + N_EMA, N_POS),
        neg: slicePts(N_ON + N_EMA + N_POS, N_NEG),
        kde: null
      };
      decodedCache.set(b64, cached);
      return cached;
    }

    // --- Fast exact-quality separable 2D Gaussian KDE on GRID_N x GRID_N ---
    const tmpRow = new Float32Array(GRID_N * GRID_N);
    const kernelCache = new Map();
    function getGaussianKernel(sigma) {
      const key = sigma.toFixed(3);
      let k = kernelCache.get(key);
      if (k) return k;
      const rad = Math.max(2, Math.ceil(sigma * 3.0));
      const arr = new Float32Array(rad * 2 + 1);
      let sum = 0;
      const inv2s2 = 0.5 / (sigma * sigma);
      for (let i = -rad; i <= rad; i++) {
        const w = Math.exp(-i * i * inv2s2);
        arr[i + rad] = w;
        sum += w;
      }
      for (let i = 0; i < arr.length; i++) arr[i] /= sum;
      k = { arr, rad };
      kernelCache.set(key, k);
      return k;
    }

    function computeKdeGrid(pts, lim, bw) {
      const lo = lim[0], span = lim[1] - lo;
      const grid = new Float32Array(GRID_N * GRID_N);
      const scale = (GRID_N - 1) / span;
      const nPts = pts.length >> 1;
      for (let i = 0; i < nPts; i++) {
        const gx = (pts[i * 2] - lo) * scale;
        const gy = (pts[i * 2 + 1] - lo) * scale;
        if (gx < 0 || gx >= GRID_N - 1 || gy < 0 || gy >= GRID_N - 1) continue;
        const ix = gx | 0, iy = gy | 0;
        const fx = gx - ix, fy = gy - iy;
        const row0 = iy * GRID_N + ix;
        const row1 = row0 + GRID_N;
        grid[row0] += (1 - fx) * (1 - fy);
        grid[row0 + 1] += fx * (1 - fy);
        grid[row1] += (1 - fx) * fy;
        grid[row1 + 1] += fx * fy;
      }
      const norm = 1.0 / Math.max(1, nPts);
      const sigma = bw * scale;
      const { arr: ker, rad } = getGaussianKernel(sigma);

      // Horizontal pass
      for (let y = 0; y < GRID_N; y++) {
        const off = y * GRID_N;
        for (let x = 0; x < GRID_N; x++) {
          let acc = 0;
          const kStart = Math.max(-rad, -x);
          const kEnd = Math.min(rad, GRID_N - 1 - x);
          for (let d = kStart; d <= kEnd; d++) {
            acc += grid[off + x + d] * ker[d + rad];
          }
          tmpRow[off + x] = acc;
        }
      }
      // Vertical pass
      const out = new Float32Array(GRID_N * GRID_N);
      for (let y = 0; y < GRID_N; y++) {
        const kStart = Math.max(-rad, -y);
        const kEnd = Math.min(rad, GRID_N - 1 - y);
        const off = y * GRID_N;
        for (let x = 0; x < GRID_N; x++) {
          let acc = 0;
          for (let d = kStart; d <= kEnd; d++) {
            acc += tmpRow[(y + d) * GRID_N + x] * ker[d + rad];
          }
          out[off + x] = acc * norm;
        }
      }
      return out;
    }

    function ensureKde(frame, lim) {
      if (frame.kde) return frame.kde;
      const bw = 0.27;
      frame.kde = {
        on: computeKdeGrid(frame.on, lim, bw),
        ema: computeKdeGrid(frame.ema, lim, bw),
        pos: computeKdeGrid(frame.pos, lim, bw),
        neg: computeKdeGrid(frame.neg, lim, bw)
      };
      return frame.kde;
    }

    // --- Marching Squares with exact edge-key polyline chaining ---
    const MS_TABLE = [
      [],
      [[3, 0]],
      [[0, 1]],
      [[3, 1]],
      [[1, 2]],
      [[3, 2], [0, 1]],
      [[0, 2]],
      [[3, 2]],
      [[3, 2]],
      [[0, 2]],
      [[3, 0], [1, 2]],
      [[1, 2]],
      [[3, 1]],
      [[0, 1]],
      [[3, 0]],
      []
    ];

    function extractContours(grid, n, level) {
      const adj = new Map();
      const coords = new Map();
      const stride = n + 1;

      function edgeInfo(ix, iy, e, v0, v1, v2, v3) {
        let key, x, y, t;
        if (e === 0) {
          key = (iy * stride + ix) * 2;
          t = (level - v0) / (v1 - v0 || 1e-12);
          x = ix + t; y = iy;
        } else if (e === 1) {
          key = (iy * stride + (ix + 1)) * 2 + 1;
          t = (level - v1) / (v2 - v1 || 1e-12);
          x = ix + 1; y = iy + t;
        } else if (e === 2) {
          key = ((iy + 1) * stride + ix) * 2;
          t = (level - v3) / (v2 - v3 || 1e-12);
          x = ix + t; y = iy + 1;
        } else {
          key = (iy * stride + ix) * 2 + 1;
          t = (level - v0) / (v3 - v0 || 1e-12);
          x = ix; y = iy + t;
        }
        if (!coords.has(key)) coords.set(key, [x, y]);
        return key;
      }

      for (let iy = 0; iy < n - 1; iy++) {
        const r0 = iy * n, r1 = r0 + n;
        for (let ix = 0; ix < n - 1; ix++) {
          const v0 = grid[r0 + ix];
          const v1 = grid[r0 + ix + 1];
          const v2 = grid[r1 + ix + 1];
          const v3 = grid[r1 + ix];
          const code = (v0 >= level ? 1 : 0) | (v1 >= level ? 2 : 0) | (v2 >= level ? 4 : 0) | (v3 >= level ? 8 : 0);
          const segs = MS_TABLE[code];
          if (!segs.length) continue;
          for (let s = 0; s < segs.length; s++) {
            const kA = edgeInfo(ix, iy, segs[s][0], v0, v1, v2, v3);
            const kB = edgeInfo(ix, iy, segs[s][1], v0, v1, v2, v3);
            if (kA === kB) continue;
            let aList = adj.get(kA);
            if (!aList) { aList = []; adj.set(kA, aList); }
            aList.push(kB);
            let bList = adj.get(kB);
            if (!bList) { bList = []; adj.set(kB, bList); }
            bList.push(kA);
          }
        }
      }

      const used = new Set();
      const polylines = [];
      const edgeKey = (a, b) => (a < b ? `${a}_${b}` : `${b}_${a}`);

      // First trace open paths starting at degree-1 vertices, then closed loops
      const starts = [];
      adj.forEach((nbrs, k) => { if (nbrs.length === 1) starts.push(k); });
      adj.forEach((nbrs, k) => { if (nbrs.length > 1) starts.push(k); });

      for (let si = 0; si < starts.length; si++) {
        const start = starts[si];
        const nbrs0 = adj.get(start);
        if (!nbrs0) continue;
        for (let ni = 0; ni < nbrs0.length; ni++) {
          const next0 = nbrs0[ni];
          const ek0 = edgeKey(start, next0);
          if (used.has(ek0)) continue;
          used.add(ek0);
          const line = [coords.get(start), coords.get(next0)];
          let curr = next0;
          let closed = false;
          while (true) {
            const nbrs = adj.get(curr);
            if (!nbrs) break;
            let advanced = false;
            for (let j = 0; j < nbrs.length; j++) {
              const cand = nbrs[j];
              const ek = edgeKey(curr, cand);
              if (used.has(ek)) continue;
              used.add(ek);
              line.push(coords.get(cand));
              curr = cand;
              advanced = true;
              if (curr === start) { closed = true; advanced = false; }
              break;
            }
            if (!advanced) break;
          }
          if (line.length >= 2) polylines.push({ pts: line, closed });
        }
      }
      return polylines;
    }

    // --- Scratch offscreen canvas for silky translucent density fills ---
    const fillScratch = document.createElement("canvas");
    fillScratch.width = GRID_N;
    fillScratch.height = GRID_N;
    const fillScratchCtx = fillScratch.getContext("2d");
    const fillImgData = fillScratchCtx.createImageData(GRID_N, GRID_N);

    function parseHexRgb(hex) {
      const v = parseInt(hex.slice(1), 16);
      return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
    }

    function drawDensityLayer(targetCtx, grid, rect, color, opts) {
      let peak = 0;
      for (let i = 0; i < grid.length; i++) if (grid[i] > peak) peak = grid[i];
      if (peak < 1e-8) return;

      const { vx, vy, vw, vh } = rect;
      const levels = opts.relLevels.map(r => r * peak);

      if (opts.fillAlpha > 0) {
        const [r, g, b] = parseHexRgb(color);
        const lv0 = levels[0];
        const band = lv0 * 0.18 + 1e-9;
        const data = fillImgData.data;
        for (let iy = 0; iy < GRID_N; iy++) {
          const srcRow = (GRID_N - 1 - iy) * GRID_N; // flip y for canvas
          const dstRow = iy * GRID_N;
          for (let ix = 0; ix < GRID_N; ix++) {
            const val = grid[srcRow + ix];
            const idx = (dstRow + ix) * 4;
            if (val > lv0 - band) {
              const t = Math.max(0, Math.min(1, (val - (lv0 - band)) / (2 * band)));
              const sm = t * t * (3 - 2 * t);
              data[idx] = r;
              data[idx + 1] = g;
              data[idx + 2] = b;
              data[idx + 3] = Math.round(sm * opts.fillAlpha * 255);
            } else {
              data[idx + 3] = 0;
            }
          }
        }
        fillScratchCtx.putImageData(fillImgData, 0, 0);
        targetCtx.save();
        targetCtx.imageSmoothingEnabled = true;
        targetCtx.drawImage(fillScratch, vx, vy, vw, vh);
        targetCtx.restore();
      }

      targetCtx.save();
      targetCtx.strokeStyle = color;
      targetCtx.lineWidth = opts.lw;
      targetCtx.lineCap = "round";
      targetCtx.lineJoin = "round";
      if (opts.dash) targetCtx.setLineDash(opts.dash);
      const sx = vw / (GRID_N - 1);
      const sy = vh / (GRID_N - 1);

      for (let li = 0; li < levels.length; li++) {
        const polys = extractContours(grid, GRID_N, levels[li]);
        targetCtx.beginPath();
        for (let p = 0; p < polys.length; p++) {
          const pts = polys[p].pts;
          targetCtx.moveTo(vx + pts[0][0] * sx, vy + vh - pts[0][1] * sy);
          for (let k = 1; k < pts.length; k++) {
            targetCtx.lineTo(vx + pts[k][0] * sx, vy + vh - pts[k][1] * sy);
          }
          if (polys[p].closed) targetCtx.closePath();
        }
        targetCtx.stroke();
      }
      targetCtx.restore();
    }

    // --- Cached high-DPI reward topography offscreen canvas per dataset ---
    const bgCache = new Map();
    function getRewardBgCanvas(ds) {
      let c = bgCache.get(ds);
      if (c) return c;
      const meta = D2D.datasets[ds];
      const [lo, hi] = meta.lim;
      const N = 120;
      const span = hi - lo;
      const rGrid = new Float32Array(N * N);

      const pix = document.createElement("canvas");
      pix.width = N;
      pix.height = N;
      const pctx = pix.getContext("2d");
      const img = pctx.createImageData(N, N);
      for (let iy = 0; iy < N; iy++) {
        const y = lo + (iy / (N - 1)) * span;
        const canvasRow = N - 1 - iy;
        for (let ix = 0; ix < N; ix++) {
          const x = lo + (ix / (N - 1)) * span;
          const rv = evalReward(ds, x, y);
          rGrid[iy * N + ix] = rv;
          const [r, g, b] = sampleCmap(rv);
          const idx = (canvasRow * N + ix) * 4;
          img.data[idx] = r;
          img.data[idx + 1] = g;
          img.data[idx + 2] = b;
          img.data[idx + 3] = 255;
        }
      }
      pctx.putImageData(img, 0, 0);

      // Render onto crisp 480x480 canvas with smooth upsampling + fine iso-reward lines + peak marker
      const SZ = 480;
      c = document.createElement("canvas");
      c.width = SZ;
      c.height = SZ;
      const bctx = c.getContext("2d");
      bctx.imageSmoothingEnabled = true;
      bctx.drawImage(pix, 0, 0, SZ, SZ);

      // Subtle hairline iso-reward contours at 0.35, 0.60, 0.82
      bctx.save();
      bctx.strokeStyle = "rgba(100, 116, 139, 0.34)";
      bctx.lineWidth = 0.85;
      const sx = SZ / (N - 1), sy = SZ / (N - 1);
      [0.35, 0.60, 0.82].forEach(lv => {
        const polys = extractContours(rGrid, N, lv);
        bctx.beginPath();
        polys.forEach(({ pts, closed }) => {
          bctx.moveTo(pts[0][0] * sx, SZ - pts[0][1] * sy);
          for (let k = 1; k < pts.length; k++) bctx.lineTo(pts[k][0] * sx, SZ - pts[k][1] * sy);
          if (closed) bctx.closePath();
        });
        bctx.stroke();
      });

      // Subtle reward optimum indicator (r* = 1.0)
      if (meta.peak.type === "point") {
        const px = ((meta.peak.xy[0] - lo) / span) * SZ;
        const py = SZ - ((meta.peak.xy[1] - lo) / span) * SZ;
        bctx.strokeStyle = "rgba(168, 92, 24, 0.55)";
        bctx.fillStyle = "rgba(168, 92, 24, 0.72)";
        bctx.lineWidth = 1.1;
        bctx.beginPath();
        bctx.arc(px, py, 6.5, 0, Math.PI * 2);
        bctx.stroke();
        bctx.beginPath();
        bctx.arc(px, py, 2.0, 0, Math.PI * 2);
        bctx.fill();
        bctx.font = '500 10.5px "Inter", sans-serif';
        bctx.fillText("r*", px + 9, py + 3.5);
      } else if (meta.peak.type === "ring") {
        const cx = ((0 - lo) / span) * SZ;
        const cy = SZ - ((0 - lo) / span) * SZ;
        const radPx = (meta.peak.r / span) * SZ;
        bctx.strokeStyle = "rgba(168, 92, 24, 0.45)";
        bctx.lineWidth = 1.1;
        bctx.setLineDash([4, 4]);
        bctx.beginPath();
        bctx.arc(cx, cy, radPx, 0, Math.PI * 2);
        bctx.stroke();
      }
      bctx.restore();

      bgCache.set(ds, c);
      return c;
    }

    // --- Cached omega_t shading canvas for Eq. (13) anatomy ---
    const omegaCache = new Map();
    function getOmegaCanvas(ds) {
      let cached = omegaCache.get(ds);
      if (cached) return cached;
      const a = D2D.datasets[ds].anatomy;
      const bin = atob(a.omega_u8);
      const u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const gn = a.omega_n;
      const oc = document.createElement("canvas");
      oc.width = gn;
      oc.height = gn;
      const octx = oc.getContext("2d");
      const img = octx.createImageData(gn, gn);
      for (let iy = 0; iy < gn; iy++) {
        const srcRow = (gn - 1 - iy) * gn;
        const dstRow = iy * gn;
        for (let ix = 0; ix < gn; ix++) {
          const w = u8[srcRow + ix] / 255.0;
          const idx = (dstRow + ix) * 4;
          // Warm amber-orange wash proportional to omega_t
          img.data[idx] = 224;
          img.data[idx + 1] = 104;
          img.data[idx + 2] = 20;
          img.data[idx + 3] = Math.round(w * 0.44 * 255);
        }
      }
      octx.putImageData(img, 0, 0);
      cached = { canvas: oc, u8, gn };
      omegaCache.set(ds, cached);
      return cached;
    }

    // --- Helper: find bracketing keyframes for continuous stepFloat [0..300] ---
    function getFrameBracket(stepFloat) {
      const s = Math.max(0, Math.min(300, stepFloat));
      let idx = 0;
      while (idx < STEPS.length - 2 && STEPS[idx + 1] < s) idx++;
      const s0 = STEPS[idx], s1 = STEPS[idx + 1];
      const frac = s1 > s0 ? (s - s0) / (s1 - s0) : 0;
      return { idx0: idx, idx1: Math.min(STEPS.length - 1, idx + 1), frac: Math.max(0, Math.min(1, frac)) };
    }

    // --- Helper: interpolate history series at continuous stepFloat ---
    function interpHistory(h, key, stepFloat) {
      const hs = h.step;
      const arr = h[key];
      if (stepFloat <= hs[0]) return arr[0];
      const last = hs.length - 1;
      if (stepFloat >= hs[last]) return arr[last];
      const pos = stepFloat / 5.0; // history is logged every 5 steps
      const i0 = Math.max(0, Math.min(last - 1, Math.floor(pos)));
      const i1 = i0 + 1;
      const t = (stepFloat - hs[i0]) / (hs[i1] - hs[i0] || 1);
      return arr[i0] + (arr[i1] - arr[i0]) * t;
    }

    // --- Draw particles + all 5 KDE iso-contours into any viewport rect ---
    const blendGridOn = new Float32Array(GRID_N * GRID_N);
    const blendGridEma = new Float32Array(GRID_N * GRID_N);
    const blendGridPos = new Float32Array(GRID_N * GRID_N);
    const blendGridNeg = new Float32Array(GRID_N * GRID_N);
    const mixGrid = new Float32Array(GRID_N * GRID_N);

    function drawPoints(targetCtx, pts, lim, rect, color, alpha, radius, showOob) {
      const [lo, hi] = lim;
      const span = hi - lo;
      const { vx, vy, vw, vh } = rect;
      const pad = 0.028 * span;
      const n = pts.length >> 1;

      targetCtx.save();
      targetCtx.fillStyle = color;
      targetCtx.globalAlpha = alpha;
      targetCtx.beginPath();
      const oob = [];
      for (let i = 0; i < n; i++) {
        const x = pts[i * 2], y = pts[i * 2 + 1];
        if (x >= lo && x <= hi && y >= lo && y <= hi) {
          const px = vx + ((x - lo) / span) * vw;
          const py = vy + (1 - (y - lo) / span) * vh;
          targetCtx.moveTo(px + radius, py);
          targetCtx.arc(px, py, radius, 0, Math.PI * 2);
        } else if (showOob && oob.length < 75) {
          oob.push([
            Math.max(lo + pad, Math.min(hi - pad, x)),
            Math.max(lo + pad, Math.min(hi - pad, y))
          ]);
        }
      }
      targetCtx.fill();

      // Out-of-bounds overshoot markers (x) when rho=1.00 diverges
      if (showOob && oob.length > 0) {
        targetCtx.globalAlpha = 0.82;
        targetCtx.strokeStyle = color;
        targetCtx.lineWidth = Math.max(1.0, radius * 0.55);
        const s = Math.max(2.6, radius * 1.45);
        targetCtx.beginPath();
        for (let i = 0; i < oob.length; i++) {
          const px = vx + ((oob[i][0] - lo) / span) * vw;
          const py = vy + (1 - (oob[i][1] - lo) / span) * vh;
          targetCtx.moveTo(px - s, py - s); targetCtx.lineTo(px + s, py + s);
          targetCtx.moveTo(px + s, py - s); targetCtx.lineTo(px - s, py + s);
        }
        targetCtx.stroke();
      }
      targetCtx.restore();
    }

    function drawLerpedPoints(targetCtx, ptsA, ptsB, frac, lim, rect, color, alpha, radius, showOob) {
      const n = Math.min(ptsA.length, ptsB.length);
      const tmp = new Float32Array(n);
      const invF = 1 - frac;
      for (let i = 0; i < n; i++) tmp[i] = ptsA[i] * invF + ptsB[i] * frac;
      drawPoints(targetCtx, tmp, lim, rect, color, alpha, radius, showOob);
    }

    function drawFiveDistViewport(targetCtx, ds, frameA, frameB, frac, rhoValNum, rect, compact) {
      const meta = D2D.datasets[ds];
      const lim = meta.lim;
      const { vx, vy, vw, vh } = rect;
      const L = state.layers;

      targetCtx.save();
      targetCtx.beginPath();
      targetCtx.rect(vx, vy, vw, vh);
      targetCtx.clip();

      // 1. Warm topographic reward background
      targetCtx.drawImage(getRewardBgCanvas(ds), vx, vy, vw, vh);

      // 2. Real trained particle clouds
      const rDot = compact ? 1.55 : 2.35;
      const kA = ensureKde(frameA, lim);
      const kB = frameB ? ensureKde(frameB, lim) : kA;
      const snapPosNeg = frac < 0.5 ? frameA : (frameB || frameA);

      if (L.neg) drawPoints(targetCtx, snapPosNeg.neg, lim, rect, COL.neg, 0.36, rDot, false);
      if (L.on) {
        if (frameB && frac > 0.001) {
          drawLerpedPoints(targetCtx, frameA.on, frameB.on, frac, lim, rect, COL.on, 0.40, rDot, true);
        } else {
          drawPoints(targetCtx, frameA.on, lim, rect, COL.on, 0.40, rDot, true);
        }
      }
      if (L.pos) drawPoints(targetCtx, snapPosNeg.pos, lim, rect, COL.pos, 0.48, rDot * 1.08, false);

      // 3. Smoothly blended KDE fields
      const invF = 1 - frac;
      const len = GRID_N * GRID_N;
      for (let i = 0; i < len; i++) {
        blendGridOn[i] = kA.on[i] * invF + kB.on[i] * frac;
        blendGridEma[i] = kA.ema[i] * invF + kB.ema[i] * frac;
        blendGridPos[i] = kA.pos[i] * invF + kB.pos[i] * frac;
        blendGridNeg[i] = kA.neg[i] * invF + kB.neg[i] * frac;
        mixGrid[i] = (1 - rhoValNum) * blendGridOn[i] + rhoValNum * blendGridNeg[i];
      }

      const lwScale = compact ? 0.78 : 1.0;
      if (L.ema) {
        drawDensityLayer(targetCtx, blendGridEma, rect, COL.ema, {
          relLevels: [0.24, 0.56], fillAlpha: 0, lw: 1.75 * lwScale, dash: [2.2, 3.6]
        });
      }
      if (L.neg) {
        drawDensityLayer(targetCtx, blendGridNeg, rect, COL.neg, {
          relLevels: [0.32], fillAlpha: 0.075, lw: 1.45 * lwScale, dash: null
        });
      }
      if (L.on) {
        drawDensityLayer(targetCtx, blendGridOn, rect, COL.on, {
          relLevels: [0.30], fillAlpha: 0.085, lw: 1.7 * lwScale, dash: null
        });
      }
      if (L.pos) {
        drawDensityLayer(targetCtx, blendGridPos, rect, COL.pos, {
          relLevels: [0.32], fillAlpha: 0.10, lw: 1.7 * lwScale, dash: null
        });
      }
      if (L.mix) {
        drawDensityLayer(targetCtx, mixGrid, rect, COL.mix, {
          relLevels: [0.24, 0.56], fillAlpha: 0, lw: 2.05 * lwScale, dash: [6.5, 4.2]
        });
      }

      targetCtx.restore();
    }

    function drawGlassTag(targetCtx, x, y, text, alignRight, accentColor) {
      targetCtx.save();
      targetCtx.font = '500 11px "Inter", sans-serif';
      const tw = targetCtx.measureText(text).width;
      const padX = 9, h = 22, w = tw + padX * 2;
      const bx = alignRight ? x - w : x;
      targetCtx.shadowColor = "rgba(17, 18, 20, 0.075)";
      targetCtx.shadowBlur = 8;
      targetCtx.shadowOffsetY = 2;
      targetCtx.fillStyle = "rgba(255, 255, 255, 0.92)";
      targetCtx.beginPath();
      targetCtx.roundRect(bx, y, w, h, 6);
      targetCtx.fill();
      targetCtx.shadowColor = "transparent";
      targetCtx.strokeStyle = "rgba(17, 18, 20, 0.10)";
      targetCtx.lineWidth = 0.75;
      targetCtx.stroke();
      targetCtx.fillStyle = accentColor || "#111214";
      targetCtx.fillText(text, bx + padX, y + 14.8);
      targetCtx.restore();
    }

    function drawRewardColorbar(targetCtx, rect) {
      const barW = 70, barH = 6.5;
      const boxW = barW + 52, boxH = barH + 22;
      const bx = rect.vx + rect.vw - boxW - 10;
      const by = rect.vy + rect.vh - boxH - 10;
      const x = bx + 28;
      const y = by + 15.5;
      targetCtx.save();
      targetCtx.shadowColor = "rgba(17, 18, 20, 0.075)";
      targetCtx.shadowBlur = 8;
      targetCtx.shadowOffsetY = 2;
      targetCtx.fillStyle = "rgba(255, 255, 255, 0.92)";
      targetCtx.beginPath();
      targetCtx.roundRect(bx, by, boxW, boxH, 6);
      targetCtx.fill();
      targetCtx.shadowColor = "transparent";
      targetCtx.strokeStyle = "rgba(17, 18, 20, 0.10)";
      targetCtx.lineWidth = 0.75;
      targetCtx.stroke();

      const grad = targetCtx.createLinearGradient(x, 0, x + barW, 0);
      grad.addColorStop(0.0, "#FAFBFD");
      grad.addColorStop(0.25, "#F0F5FA");
      grad.addColorStop(0.5, "#E4F1E8");
      grad.addColorStop(0.75, "#FDF2D2");
      grad.addColorStop(1.0, "#F8CF9C");
      targetCtx.fillStyle = grad;
      targetCtx.beginPath();
      targetCtx.roundRect(x, y, barW, barH, 3);
      targetCtx.fill();
      targetCtx.strokeStyle = "rgba(17,18,20,0.14)";
      targetCtx.lineWidth = 0.6;
      targetCtx.stroke();

      targetCtx.font = '500 9.5px "Inter", sans-serif';
      targetCtx.fillStyle = "rgba(17,18,20,0.62)";
      targetCtx.textAlign = "right";
      targetCtx.fillText("r=0", x - 5, y + 6.4);
      targetCtx.textAlign = "left";
      targetCtx.fillText("1", x + barW + 5, y + 6.4);
      targetCtx.textAlign = "center";
      targetCtx.fillText("Reward r(x)", bx + boxW * 0.5, by + 10.5);
      targetCtx.restore();
    }

    // --- Crisp Vector Arrow Helper for Eq. (13) Score Field ---
    function drawArrowVec(targetCtx, x0, y0, dx, dy, color, lw, headLen, alpha) {
      const mag = Math.hypot(dx, dy);
      if (mag < 2.2) return;
      const x1 = x0 + dx, y1 = y0 + dy;
      const ang = Math.atan2(dy, dx);
      targetCtx.save();
      targetCtx.globalAlpha = alpha;
      targetCtx.strokeStyle = color;
      targetCtx.fillStyle = color;
      targetCtx.lineWidth = lw;
      targetCtx.lineCap = "round";
      targetCtx.beginPath();
      targetCtx.moveTo(x0, y0);
      targetCtx.lineTo(x1 - Math.cos(ang) * (headLen * 0.65), y1 - Math.sin(ang) * (headLen * 0.65));
      targetCtx.stroke();

      targetCtx.beginPath();
      targetCtx.moveTo(x1, y1);
      targetCtx.lineTo(x1 - Math.cos(ang - 0.45) * headLen, y1 - Math.sin(ang - 0.45) * headLen);
      targetCtx.lineTo(x1 - Math.cos(ang + 0.45) * headLen, y1 - Math.sin(ang + 0.45) * headLen);
      targetCtx.closePath();
      targetCtx.fill();
      targetCtx.restore();
    }

    // --- Render Main 2D Canvas (dispatches across all 4 modes) ---
    function render2DCanvas() {
      const box = canvas.getBoundingClientRect();
      const cssW = Math.max(260, Math.round(box.width || 440));
      const cssH = cssW;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = "#FAF9F5";
      ctx.fillRect(0, 0, cssW, cssH);

      const ds = state.ds;
      const meta = D2D.datasets[ds];
      state.quadRects = [];

      if (state.mode === "coevo") {
        const prog = getActiveProg();
        const rect = { vx: 0, vy: 0, vw: cssW, vh: cssH };
        const run = meta.runs[state.rho];
        const { idx0, idx1, frac } = getFrameBracket(prog.stepFloat);
        const fA = decodeFrame(run.frames[idx0]);
        const fB = decodeFrame(run.frames[idx1]);
        drawFiveDistViewport(ctx, ds, fA, fB, frac, parseFloat(state.rho), rect, false);

        const rOn = interpHistory(run.history, "r_online", prog.stepFloat);
        const rEma = interpHistory(run.history, "r_ema", prog.stepFloat);
        drawGlassTag(ctx, 10, 10, `${meta.title} · ρ = ${state.rho}`, false);
        drawGlassTag(ctx, 10, cssH - 31, `Online ${rOn.toFixed(2)}  ·  EMA ${rEma.toFixed(2)}`, false);
        drawRewardColorbar(ctx, rect);
      } else if (state.mode === "anatomy") {
        const rect = { vx: 0, vy: 0, vw: cssW, vh: cssH };
        const a = meta.anatomy;
        const lim = meta.lim;
        const span = lim[1] - lim[0];
        const snap = decodeFrame(a.pts);
        const kde = ensureKde(snap, lim);

        // Reward topography + optional omega_t shading
        ctx.drawImage(getRewardBgCanvas(ds), 0, 0, cssW, cssH);
        if (state.vecLayers.shade) {
          const om = getOmegaCanvas(ds);
          ctx.save();
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(om.canvas, 0, 0, cssW, cssH);
          ctx.restore();
        }

        // Light distribution contours as spatial landmarks
        drawDensityLayer(ctx, kde.neg, rect, COL.neg, { relLevels: [0.35], fillAlpha: 0.05, lw: 1.25, dash: null });
        drawDensityLayer(ctx, kde.on, rect, COL.on, { relLevels: [0.35], fillAlpha: 0.06, lw: 1.35, dash: null });
        drawDensityLayer(ctx, kde.pos, rect, COL.pos, { relLevels: [0.35], fillAlpha: 0.07, lw: 1.45, dash: null });

        // Crisp Eq. (13) vectors
        const pxScale = cssW / span;
        const arrowLen = pxScale * 0.34;
        for (let i = 0; i < a.arrows.length; i++) {
          const [wx, wy, ax, ay, cx, cy, tx, ty] = a.arrows[i];
          const sx = ((wx - lim[0]) / span) * cssW;
          const sy = (1 - (wy - lim[0]) / span) * cssH;
          if (state.vecLayers.att) drawArrowVec(ctx, sx, sy, ax * arrowLen, -ay * arrowLen, COL.att, 1.5, 5.5, 0.85);
          if (state.vecLayers.con) drawArrowVec(ctx, sx, sy, cx * arrowLen, -cy * arrowLen, COL.con, 1.5, 5.5, 0.85);
          if (state.vecLayers.tot) drawArrowVec(ctx, sx, sy, tx * arrowLen * 1.12, -ty * arrowLen * 1.12, COL.tot, 1.9, 6.2, 0.94);
        }

        // Hover crosshair probe
        if (state.hoverCanvas) {
          const { x: hx, y: hy } = state.hoverCanvas;
          ctx.save();
          ctx.strokeStyle = "rgba(17, 18, 20, 0.45)";
          ctx.lineWidth = 1.0;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(hx, 0); ctx.lineTo(hx, cssH);
          ctx.moveTo(0, hy); ctx.lineTo(cssW, hy);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = "#111214";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(hx, hy, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        drawGlassTag(ctx, 10, 10, `${meta.title} · Score Field (Step 35)`, false);
        drawGlassTag(ctx, 10, cssH - 31, `Critic cos = ${a.cos_sim.toFixed(2)}  ·  Shade: ωt(x)`, false);
      } else if (state.mode === "rho") {
        const prog = getActiveProg();
        const gap = 8;
        const tile = (cssW - gap) * 0.5;
        const { idx0, idx1, frac } = getFrameBracket(prog.stepFloat);

        D2D.rhos.forEach((rk, i) => {
          const col = i % 2, row = Math.floor(i / 2);
          const vx = col * (tile + gap), vy = row * (tile + gap);
          const rect = { vx, vy, vw: tile, vh: tile };
          state.quadRects.push({ ...rect, rho: rk });

          const run = meta.runs[rk];
          const fA = decodeFrame(run.frames[idx0]);
          const fB = decodeFrame(run.frames[idx1]);
          drawFiveDistViewport(ctx, ds, fA, fB, frac, parseFloat(rk), rect, true);

          ctx.strokeStyle = rk === "0.50" ? "rgba(0, 113, 227, 0.55)" : "rgba(17, 18, 20, 0.14)";
          ctx.lineWidth = rk === "0.50" ? 1.5 : 0.8;
          ctx.strokeRect(vx + 0.5, vy + 0.5, tile - 1, tile - 1);

          const rOn = interpHistory(run.history, "r_online", prog.stepFloat);
          const rMix = interpHistory(run.history, "r_mix", prog.stepFloat);
          drawGlassTag(ctx, vx + 7, vy + 7, `ρ = ${rk} · ${RHO_STYLES[rk].short}`, false, RHO_STYLES[rk].color);
          drawGlassTag(ctx, vx + 7, vy + tile - 27, `On ${rOn.toFixed(2)} · Mix ${rMix.toFixed(2)}`, false);
        });
      } else if (state.mode === "beta") {
        const prog = getActiveProg();
        const gap = 8;
        const tile = (cssW - gap) * 0.5;
        const { idx0, idx1, frac } = getFrameBracket(prog.stepFloat);

        D2D.betas.forEach((bk, i) => {
          const brun = getBetaRun(ds, bk);
          if (!brun) return;
          const col = i % 2, row = Math.floor(i / 2);
          const vx = col * (tile + gap), vy = row * (tile + gap);
          const rect = { vx, vy, vw: tile, vh: tile };

          const fA = decodeFrame(brun.frames[idx0]);
          const fB = decodeFrame(brun.frames[idx1]);
          drawFiveDistViewport(ctx, ds, fA, fB, frac, 0.50, rect, true);

          ctx.strokeStyle = bk === "0.97" ? "rgba(209, 73, 91, 0.55)" : "rgba(17, 18, 20, 0.14)";
          ctx.lineWidth = bk === "0.97" ? 1.5 : 0.8;
          ctx.strokeRect(vx + 0.5, vy + 0.5, tile - 1, tile - 1);

          const rOn = interpHistory(brun.history, "r_online", prog.stepFloat);
          const rEma = interpHistory(brun.history, "r_ema", prog.stepFloat);
          const rawLag = rOn - rEma;
          const lag = Math.abs(rawLag) < 0.005 ? 0 : rawLag;
          const lagStr = `${lag >= 0 ? "+" : ""}${lag.toFixed(2)}`;
          drawGlassTag(ctx, vx + 7, vy + 7, `β = ${bk} · ${BETA_STYLES[bk].short}`, false, BETA_STYLES[bk].color);
          drawGlassTag(ctx, vx + 7, vy + tile - 27, `On ${rOn.toFixed(2)} · lag ${lagStr}`, false);
        });
      }

      ctx.restore();
    }

    // --- Render Synchronized Real Reward Chart (#pond2dChart) ---
    let chartPlotBounds = { padL: 34, padR: 12, plotW: 260 };

    function renderRewardChart() {
      const box = chartCanvas.getBoundingClientRect();
      const W = Math.max(240, Math.round(box.width || 340));
      const H = Math.round(box.height || 176);
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      if (chartCanvas.width !== Math.round(W * dpr) || chartCanvas.height !== Math.round(H * dpr)) {
        chartCanvas.width = Math.round(W * dpr);
        chartCanvas.height = Math.round(H * dpr);
      }

      chartCtx.save();
      chartCtx.scale(dpr, dpr);
      chartCtx.fillStyle = "#FAF9F5";
      chartCtx.fillRect(0, 0, W, H);

      const padL = 34, padR = 12, padT = 12, padB = 24;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      chartPlotBounds = { padL, padR, plotW };

      const yMin = 0.0;
      const yMax = 1.04;
      const xOf = step => padL + (step / 300) * plotW;
      const yOf = val => padT + (1 - (val - yMin) / (yMax - yMin)) * plotH;

      // Subtle horizontal gridlines
      const yTicks = [0.0, 0.25, 0.50, 0.75, 1.0];
      chartCtx.font = '400 10px "Inter", sans-serif';
      chartCtx.textAlign = "right";
      yTicks.forEach(yv => {
        const py = yOf(yv);
        chartCtx.strokeStyle = "rgba(17, 18, 20, 0.07)";
        chartCtx.lineWidth = 0.8;
        chartCtx.beginPath();
        chartCtx.moveTo(padL, py);
        chartCtx.lineTo(W - padR, py);
        chartCtx.stroke();
        chartCtx.fillStyle = "rgba(17, 18, 20, 0.48)";
        chartCtx.fillText(yv.toFixed(2), padL - 6, py + 3.5);
      });

      // X-axis ticks
      chartCtx.textAlign = "center";
      [0, 60, 140, 220, 300].forEach(xv => {
        const px = xOf(xv);
        chartCtx.fillStyle = "rgba(17, 18, 20, 0.48)";
        chartCtx.fillText(String(xv), px, H - 6);
      });

      const meta = D2D.datasets[state.ds];
      const cursorStep = state.mode === "anatomy" ? 35 : getActiveProg().stepFloat;

      function plotSeries(stepsArr, valsArr, color, lw, dash, alpha) {
        chartCtx.save();
        chartCtx.beginPath();
        chartCtx.rect(padL - 1, padT - 2, plotW + 2, plotH + 4);
        chartCtx.clip();
        chartCtx.strokeStyle = color;
        chartCtx.lineWidth = lw;
        chartCtx.globalAlpha = alpha === undefined ? 1 : alpha;
        chartCtx.lineJoin = "round";
        chartCtx.lineCap = "round";
        if (dash) chartCtx.setLineDash(dash);
        chartCtx.beginPath();
        for (let i = 0; i < stepsArr.length; i++) {
          const px = xOf(stepsArr[i]), py = yOf(valsArr[i]);
          if (i === 0) chartCtx.moveTo(px, py); else chartCtx.lineTo(px, py);
        }
        chartCtx.stroke();
        chartCtx.restore();
      }

      // Draw vertical scrubber line
      const cx = xOf(cursorStep);
      chartCtx.save();
      chartCtx.strokeStyle = "rgba(0, 113, 227, 0.36)";
      chartCtx.lineWidth = 1.2;
      chartCtx.setLineDash([3, 3]);
      chartCtx.beginPath();
      chartCtx.moveTo(cx, padT);
      chartCtx.lineTo(cx, padT + plotH);
      chartCtx.stroke();
      chartCtx.restore();

      const drawDot = (val, color, r) => {
        chartCtx.save();
        chartCtx.fillStyle = color;
        chartCtx.strokeStyle = "#ffffff";
        chartCtx.lineWidth = 1.5;
        chartCtx.beginPath();
        chartCtx.arc(cx, yOf(val), r || 3.6, 0, Math.PI * 2);
        chartCtx.fill();
        chartCtx.stroke();
        chartCtx.restore();
      };

      if (state.mode === "coevo" || state.mode === "anatomy") {
        const runKey = state.mode === "anatomy" ? "0.50" : state.rho;
        const h = meta.runs[runKey].history;
        const specs = [
          { key: "r_neg", layer: "neg", col: COL.neg, lw: 1.55, dash: null },
          { key: "r_mix", layer: "mix", col: COL.mix, lw: 1.75, dash: [5, 3] },
          { key: "r_ema", layer: "ema", col: COL.ema, lw: 1.75, dash: [2, 3] },
          { key: "r_online", layer: "on", col: COL.on, lw: 2.2, dash: null },
          { key: "r_pos", layer: "pos", col: COL.pos, lw: 1.9, dash: null }
        ];
        specs.forEach(sp => {
          const vis = state.mode === "anatomy" || state.layers[sp.layer];
          plotSeries(h.step, h[sp.key], sp.col, sp.lw, sp.dash, vis ? 1.0 : 0.14);
        });
        specs.forEach(sp => {
          const vis = state.mode === "anatomy" || state.layers[sp.layer];
          if (vis) drawDot(interpHistory(h, sp.key, cursorStep), sp.col, sp.key === "r_online" ? 4.2 : 3.3);
        });
      } else if (state.mode === "rho") {
        D2D.rhos.forEach(rk => {
          const h = meta.runs[rk].history;
          const st = RHO_STYLES[rk];
          plotSeries(h.step, h.r_online, st.color, st.lw, st.dash, 1.0);
        });
        D2D.rhos.forEach(rk => {
          const h = meta.runs[rk].history;
          drawDot(interpHistory(h, "r_online", cursorStep), RHO_STYLES[rk].color, 3.8);
        });
      } else if (state.mode === "beta") {
        D2D.betas.forEach(bk => {
          const brun = getBetaRun(state.ds, bk);
          if (!brun) return;
          const h = brun.history;
          const st = BETA_STYLES[bk];
          plotSeries(h.step, h.r_ema, st.color, 1.4, [2.2, 3.2], 0.82);
          plotSeries(h.step, h.r_online, st.color, bk === "0.97" ? 2.3 : 1.85, null, 1.0);
        });
        D2D.betas.forEach(bk => {
          const brun = getBetaRun(state.ds, bk);
          if (!brun) return;
          const h = brun.history;
          const col = BETA_STYLES[bk].color;
          // Hollow dot on dotted EMA curve
          chartCtx.save();
          chartCtx.fillStyle = "#FAF9F5";
          chartCtx.strokeStyle = col;
          chartCtx.lineWidth = 1.4;
          chartCtx.beginPath();
          chartCtx.arc(cx, yOf(interpHistory(h, "r_ema", cursorStep)), 2.8, 0, Math.PI * 2);
          chartCtx.fill();
          chartCtx.stroke();
          chartCtx.restore();
          // Solid dot on Online curve
          drawDot(interpHistory(h, "r_online", cursorStep), col, 3.8);
        });
      }

      chartCtx.restore();
    }

    // --- Interactive Legend Builder ---
    function renderLegend() {
      if (state.mode === "anatomy") {
        const items = [
          { key: "att", label: 'Attraction <span class="math">(1−<span class="gr">ω</span><sub><span class="it">t</span></sub>)</span>', cls: "lab-leg-swatch--line", bg: COL.att },
          { key: "con", label: 'Contrast <span class="math"><span class="gr">ω</span><sub><span class="it">t</span></sub></span>', cls: "lab-leg-swatch--line", bg: COL.con },
          { key: "tot", label: 'Total <span class="math"><span class="vec">s</span><sub>+</sub>−<span class="vec">s</span><sub><span class="op">mix</span></sub></span>', cls: "lab-leg-swatch--line", bg: COL.tot },
          { key: "shade", label: '<span class="math"><span class="gr">ω</span><sub><span class="it">t</span></sub></span> shade', cls: "lab-leg-swatch--shade", bg: "" }
        ];
        legendEl.innerHTML = items.map(it => {
          const active = Boolean(state.vecLayers[it.key]);
          const off = !active ? " is-off" : "";
          const styleAttr = it.bg ? ` style="background:${it.bg}"` : "";
          return `<button type="button" class="lab-leg-btn${off}" data-vec="${it.key}" aria-pressed="${active}"><i class="lab-leg-swatch ${it.cls}"${styleAttr}></i>${it.label}</button>`;
        }).join("");
        legendEl.querySelectorAll("[data-vec]").forEach(btn => {
          btn.addEventListener("click", () => {
            const k = btn.dataset.vec;
            state.vecLayers[k] = !state.vecLayers[k];
            renderLegend();
            render2DCanvas();
          });
        });
        return;
      }

      const distItems = [
        { key: "on", label: 'Online <span class="math"><span class="gr">π</span><sub><span class="gr">θ</span></sub></span>', cls: "lab-leg-swatch--dot", bg: COL.on },
        { key: "pos", label: 'Positive <span class="math"><span class="gr">π</span><sup>+</sup></span>', cls: "lab-leg-swatch--dot", bg: COL.pos },
        { key: "neg", label: 'Negative <span class="math"><span class="gr">π</span><sup>−</sup></span>', cls: "lab-leg-swatch--dot", bg: COL.neg },
        { key: "ema", label: 'EMA <span class="math"><span class="gr">π</span><sub><span class="ov"><span class="gr">θ</span></span></sub></span>', cls: "lab-leg-swatch--dotted", bg: "" },
        { key: "mix", label: 'Mixture <span class="math"><span class="gr">π</span><sub><span class="op">mix</span></sub></span>', cls: "lab-leg-swatch--dashed", bg: "" }
      ];
      legendEl.innerHTML = distItems.map(it => {
        const active = Boolean(state.layers[it.key]);
        const off = !active ? " is-off" : "";
        const styleAttr = it.bg ? ` style="background:${it.bg}"` : "";
        return `<button type="button" class="lab-leg-btn${off}" data-layer="${it.key}" aria-pressed="${active}" title="Click to toggle layer"><i class="lab-leg-swatch ${it.cls}"${styleAttr}></i>${it.label}</button>`;
      }).join("");
      legendEl.querySelectorAll("[data-layer]").forEach(btn => {
        btn.addEventListener("click", () => {
          const k = btn.dataset.layer;
          state.layers[k] = !state.layers[k];
          renderLegend();
          render2DCanvas();
          renderRewardChart();
        });
      });
    }

    // --- Update Numeric Readout Strip & Dynamic Insight Note ---
    const M_ON = '<span class="math"><span class="gr">π</span><sub><span class="gr">θ</span></sub></span>';
    const M_EMA = '<span class="math"><span class="gr">π</span><sub><span class="ov"><span class="gr">θ</span></span></sub></span>';
    const M_POS = '<span class="math"><span class="gr">π</span><sup>+</sup></span>';
    const M_NEG = '<span class="math"><span class="gr">π</span><sup>−</sup></span>';
    const M_MIX = '<span class="math"><span class="gr">π</span><sub><span class="op">mix</span></sub></span>';
    const M_OM = '<span class="math"><span class="gr">ω</span><sub><span class="it">t</span></sub></span>';

    function setPlayBtnState(isPlaying) {
      playBtn.classList.toggle("is-playing", isPlaying);
      if (playBtnLabel) playBtnLabel.textContent = isPlaying ? "Pause" : "Play";
      playBtn.setAttribute("aria-label", isPlaying ? "Pause animation" : "Play animation");
      stepBadge.classList.toggle("is-playing", isPlaying && state.mode !== "anatomy");
    }

    function syncScrubber(stepFloat) {
      const clamped = Math.max(0, Math.min(300, stepFloat));
      const ratio = clamped / 300;
      if (scrubberEl) scrubberEl.style.setProperty("--ratio", ratio.toFixed(5));
      stepSlider.value = String(Math.round(clamped));
      tickBtns.forEach(btn => {
        const ms = Number(btn.dataset.jumpStep);
        const passed = clamped >= ms - 0.5;
        const current = Math.abs(clamped - ms) <= 6;
        btn.classList.toggle("is-passed", passed);
        btn.classList.toggle("is-current", current);
      });
    }

    function setAnimatedBadge(stpInt) {
      stepBadge.classList.remove("is-static");
      if (stepBadgeText) {
        stepBadgeText.innerHTML = `<span class="step-cur">${String(stpInt).padStart(3, "0")}</span><span class="step-tot"> / 300</span>`;
      }
    }

    function getPhaseLabel(stp) {
      const pct = Math.round((stp / 300) * 100);
      if (stp < 8) return `Initial distribution · ${pct}%`;
      if (stp < 85) return `Rapid transport · ${pct}%`;
      if (stp < 200) return `Mode refinement · ${pct}%`;
      return `Converged · ${pct}%`;
    }

    function updateReadouts() {
      const meta = D2D.datasets[state.ds];
      const prog = getActiveProg();
      const stpInt = Math.round(prog.stepFloat);

      if (state.mode === "coevo") {
        setAnimatedBadge(stpInt);
        if (stepPhaseEl) stepPhaseEl.textContent = getPhaseLabel(stpInt);
        syncScrubber(prog.stepFloat);
        if (rhoMetaEl) rhoMetaEl.innerHTML = `${RHO_STYLES[state.rho].short} · <span class="math"><span class="gr">ρ</span> = ${state.rho}</span>`;

        const h = meta.runs[state.rho].history;
        const rPos = interpHistory(h, "r_pos", prog.stepFloat);
        const rOn = interpHistory(h, "r_online", prog.stepFloat);
        const rEma = interpHistory(h, "r_ema", prog.stepFloat);
        const rMix = interpHistory(h, "r_mix", prog.stepFloat);
        const rNeg = interpHistory(h, "r_neg", prog.stepFloat);

        readoutStrip.classList.remove("is-four");
        readoutStrip.innerHTML = [
          { k: M_POS, col: COL.pos, v: rPos },
          { k: M_ON, col: COL.on, v: rOn },
          { k: M_EMA, col: COL.ema, v: rEma },
          { k: M_MIX, col: COL.mix, v: rMix },
          { k: M_NEG, col: COL.neg, v: rNeg }
        ].map(m =>
          `<div class="lab-metric-pill" style="--pill-col:${m.col}"><span class="lab-metric-pill__k"><i class="lab-metric-pill__dot" style="background:${m.col}"></i>${m.k}</span><span class="lab-metric-pill__v">${m.v.toFixed(2)}</span></div>`
        ).join("");
      } else if (state.mode === "rho") {
        setAnimatedBadge(stpInt);
        if (stepPhaseEl) stepPhaseEl.textContent = getPhaseLabel(stpInt);
        syncScrubber(prog.stepFloat);

        readoutStrip.classList.add("is-four");
        readoutStrip.innerHTML = D2D.rhos.map(rk => {
          const h = meta.runs[rk].history;
          const rOn = interpHistory(h, "r_online", prog.stepFloat);
          const rMix = interpHistory(h, "r_mix", prog.stepFloat);
          return `<div class="lab-metric-pill" style="--pill-col:${RHO_STYLES[rk].color}"><span class="lab-metric-pill__k"><i class="lab-metric-pill__dot" style="background:${RHO_STYLES[rk].color}"></i><span class="math"><span class="gr">ρ</span></span> = ${rk}</span><span class="lab-metric-pill__v">${rOn.toFixed(2)}</span><span class="lab-metric-pill__sub">mix ${rMix.toFixed(2)}</span></div>`;
        }).join("");
      } else if (state.mode === "anatomy") {
        const a = meta.anatomy;
        stepBadge.classList.add("is-static");
        stepBadge.classList.remove("is-playing");
        if (stepBadgeText) stepBadgeText.textContent = `Step 35 · Cosine ${a.cos_sim.toFixed(2)}`;
        const w = state.hoverWorld ? state.hoverWorld.omega : a.mean_omega;
        const attPct = Math.round((1 - w) * 100);
        const conPct = 100 - attPct;
        attractBar.style.width = `${attPct}%`;
        contrastBar.style.width = `${conPct}%`;
        attractPct.textContent = `${attPct}%`;
        contrastPct.textContent = `${conPct}%`;

        const dp = a.r_pos - a.r_ema;
        const dm = a.r_ema - a.r_neg;
        anatomyMeta.innerHTML =
          `<span>Critic alignment: <strong>cos ${a.cos_sim.toFixed(2)}</strong></span>` +
          `<span>Selection gap: <strong>Δ₊ = +${dp.toFixed(2)}</strong>, <strong>Δ₋ = +${dm.toFixed(2)}</strong></span>` +
          (state.hoverWorld ? `<span>Local ${M_OM}(<span class="math"><span class="vec">x</span></span>)</span>` : "");

        readoutStrip.classList.remove("is-four");
        readoutStrip.innerHTML = [
          { k: M_POS, col: COL.pos, v: a.r_pos },
          { k: M_ON, col: COL.on, v: a.r_online },
          { k: M_EMA, col: COL.ema, v: a.r_ema },
          { k: M_MIX, col: COL.mix, v: a.r_mix },
          { k: M_NEG, col: COL.neg, v: a.r_neg }
        ].map(m =>
          `<div class="lab-metric-pill" style="--pill-col:${m.col}"><span class="lab-metric-pill__k"><i class="lab-metric-pill__dot" style="background:${m.col}"></i>${m.k}</span><span class="lab-metric-pill__v">${m.v.toFixed(2)}</span></div>`
        ).join("");
      } else if (state.mode === "beta") {
        setAnimatedBadge(stpInt);
        if (stepPhaseEl) stepPhaseEl.textContent = getPhaseLabel(stpInt);
        syncScrubber(prog.stepFloat);

        readoutStrip.classList.add("is-four");
        readoutStrip.innerHTML = D2D.betas.map(bk => {
          const brun = getBetaRun(state.ds, bk);
          if (!brun) return "";
          const h = brun.history;
          const rOn = interpHistory(h, "r_online", prog.stepFloat);
          const rEma = interpHistory(h, "r_ema", prog.stepFloat);
          const rawLag = rOn - rEma;
          const lag = Math.abs(rawLag) < 0.005 ? 0 : rawLag;
          return `<div class="lab-metric-pill" style="--pill-col:${BETA_STYLES[bk].color}"><span class="lab-metric-pill__k"><i class="lab-metric-pill__dot" style="background:${BETA_STYLES[bk].color}"></i><span class="math"><span class="gr">β</span></span> = ${bk}</span><span class="lab-metric-pill__v">${rOn.toFixed(2)}</span><span class="lab-metric-pill__sub">lag ${lag >= 0 ? "+" : ""}${lag.toFixed(2)}</span></div>`;
        }).join("");
      }
    }

    // --- Mode & Dataset Visibility Sync ---
    function syncUiStructure() {
      // Restore each folder tab's own dataset & rho selection
      state.ds = state.modeDs[state.mode] || "eight_gaussians";
      state.rho = state.coevoRhoByDs[state.ds] || "0.50";

      const prog = getActiveProg();

      modeTabs.forEach(b => {
        const active = b.dataset.mode === state.mode;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      dsTabs.forEach(b => {
        b.disabled = false;
        b.title = "";
        const active = b.dataset.ds === state.ds;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      rhoBtns.forEach(b => {
        const active = b.dataset.rho === state.rho;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      const isAnimated = state.mode === "coevo" || state.mode === "rho" || state.mode === "beta";
      timelineBlock.hidden = !isAnimated;
      rhoBlock.hidden = state.mode !== "coevo";
      anatomyBlock.hidden = state.mode !== "anatomy";
      if (transportEl) transportEl.style.display = isAnimated ? "" : "none";
      setPlayBtnState(isAnimated && prog.playing);
      hoverTip.hidden = true;
      state.hoverWorld = null;
      state.hoverCanvas = null;

      if (state.mode === "coevo") {
        chartTitle.innerHTML = `Distribution Mean Rewards (<span class="math"><span class="gr">ρ</span> = ${state.rho}</span>)`;
        chartHint.textContent = "Drag to scrub";
        canvas.style.cursor = "default";
      } else if (state.mode === "rho") {
        chartTitle.innerHTML = `Online Policy ${M_ON} Across <span class="math"><span class="gr">ρ</span></span>`;
        chartHint.textContent = "Click panel to focus";
        canvas.style.cursor = "pointer";
      } else if (state.mode === "anatomy") {
        chartTitle.textContent = "Reward Ordering (Step 35)";
        chartHint.textContent = "Hover field to inspect";
        canvas.style.cursor = "crosshair";
      } else {
        chartTitle.innerHTML = `Online ${M_ON} (solid) vs. EMA ${M_EMA} (dotted)`;
        chartHint.textContent = "Drag to scrub";
        canvas.style.cursor = "default";
      }

      renderLegend();
      updateReadouts();
      render2DCanvas();
      renderRewardChart();
    }

    // --- Event Bindings ---
    modeTabs.forEach(btn => {
      btn.addEventListener("click", () => {
        state.mode = btn.dataset.mode;
        syncUiStructure();
      });
    });

    dsTabs.forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        state.modeDs[state.mode] = btn.dataset.ds;
        state.ds = btn.dataset.ds;
        syncUiStructure();
      });
    });

    rhoBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        state.coevoRhoByDs[state.ds] = btn.dataset.rho;
        state.rho = btn.dataset.rho;
        syncUiStructure();
      });
    });

    stepSlider.addEventListener("input", () => {
      const prog = getActiveProg();
      prog.playing = false;
      prog.holdEnd = 0;
      setPlayBtnState(false);
      prog.stepFloat = parseFloat(stepSlider.value);
      updateReadouts();
      render2DCanvas();
      renderRewardChart();
    });

    tickBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const prog = getActiveProg();
        prog.playing = false;
        prog.holdEnd = 0;
        setPlayBtnState(false);
        prog.stepFloat = Number(btn.dataset.jumpStep);
        updateReadouts();
        render2DCanvas();
        renderRewardChart();
      });
    });

    playBtn.addEventListener("click", () => {
      const prog = getActiveProg();
      prog.playing = !prog.playing;
      setPlayBtnState(prog.playing);
      if (prog.playing && prog.stepFloat >= 299.5) {
        prog.stepFloat = 0;
        prog.holdEnd = 0;
      }
    });

    resetBtn.addEventListener("click", () => {
      const prog = getActiveProg();
      prog.stepFloat = 0;
      prog.holdEnd = 0;
      prog.playing = true;
      setPlayBtnState(true);
      updateReadouts();
      render2DCanvas();
      renderRewardChart();
    });

    // Click a quadrant in Compare ρ mode to zoom straight into Co-Evolution at that exact frame
    canvas.addEventListener("click", e => {
      if (state.mode !== "rho") return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      for (let i = 0; i < state.quadRects.length; i++) {
        const q = state.quadRects[i];
        if (x >= q.vx && x <= q.vx + q.vw && y >= q.vy && y <= q.vy + q.vh) {
          const srcProg = getActiveProg("rho", state.ds);
          state.modeDs.coevo = state.ds;
          state.coevoRhoByDs[state.ds] = q.rho;
          const dstProg = getActiveProg("coevo", state.ds, q.rho);
          dstProg.stepFloat = srcProg.stepFloat;
          dstProg.holdEnd = srcProg.holdEnd;
          dstProg.playing = srcProg.playing;
          state.mode = "coevo";
          syncUiStructure();
          break;
        }
      }
    });

    // Hover probe on Eq. (13) Score Field
    canvas.addEventListener("pointermove", e => {
      if (state.mode !== "anatomy") return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) return;

      const meta = D2D.datasets[state.ds];
      const [lo, hi] = meta.lim;
      const span = hi - lo;
      const wx = lo + (x / r.width) * span;
      const wy = lo + (1 - y / r.height) * span;
      const rv = evalReward(state.ds, wx, wy);

      const om = getOmegaCanvas(state.ds);
      const gx = Math.max(0, Math.min(om.gn - 1, Math.round((x / r.width) * (om.gn - 1))));
      const gy = Math.max(0, Math.min(om.gn - 1, Math.round((1 - y / r.height) * (om.gn - 1))));
      const wVal = om.u8[gy * om.gn + gx] / 255.0;

      state.hoverCanvas = { x, y };
      state.hoverWorld = { x: wx, y: wy, r: rv, omega: wVal };

      hoverTip.hidden = false;
      hoverTip.innerHTML =
        `<div><strong>r(x) = ${rv.toFixed(2)}</strong> &nbsp;·&nbsp; (${wx.toFixed(1)}, ${wy.toFixed(1)})</div>` +
        `<div>Attraction <strong>${Math.round((1 - wVal) * 100)}%</strong> &nbsp;·&nbsp; Contrast <strong>${Math.round(wVal * 100)}%</strong></div>`;
      const tipX = x > r.width * 0.56 ? Math.max(8, x - 196) : Math.min(r.width - 196, x + 12);
      const tipY = y > r.height * 0.72 ? Math.max(8, y - 48) : Math.min(r.height - 48, y + 12);
      hoverTip.style.left = `${tipX}px`;
      hoverTip.style.top = `${tipY}px`;

      updateReadouts();
      render2DCanvas();
    });

    canvas.addEventListener("pointerleave", () => {
      if (state.mode !== "anatomy") return;
      state.hoverCanvas = null;
      state.hoverWorld = null;
      hoverTip.hidden = true;
      updateReadouts();
      render2DCanvas();
    });

    // Drag directly on Reward Chart to scrub timeline (or snap milestone in beta mode)
    let scrubbingChart = false;
    function scrubFromChartClientX(clientX) {
      const r = chartCanvas.getBoundingClientRect();
      const rel = (clientX - r.left - chartPlotBounds.padL) / Math.max(1, chartPlotBounds.plotW);
      const step = Math.max(0, Math.min(300, rel * 300));
      if (state.mode === "anatomy") return;
      const prog = getActiveProg();
      prog.playing = false;
      prog.holdEnd = 0;
      setPlayBtnState(false);
      prog.stepFloat = step;
      updateReadouts();
      render2DCanvas();
      renderRewardChart();
    }

    chartCanvas.addEventListener("pointerdown", e => {
      if (state.mode === "anatomy") return;
      scrubbingChart = true;
      chartCanvas.setPointerCapture(e.pointerId);
      scrubFromChartClientX(e.clientX);
    });
    chartCanvas.addEventListener("pointermove", e => {
      if (scrubbingChart) scrubFromChartClientX(e.clientX);
    });
    chartCanvas.addEventListener("pointerup", () => { scrubbingChart = false; });
    chartCanvas.addEventListener("pointercancel", () => { scrubbingChart = false; });

    // Pause animation offscreen to save battery/CPU
    if ("IntersectionObserver" in window && labEl) {
      const io = new IntersectionObserver(entries => {
        state.inView = entries[0].isIntersecting;
      }, { threshold: 0.08 });
      io.observe(labEl);
    }

    window.addEventListener("resize", () => {
      render2DCanvas();
      renderRewardChart();
    });

    // Smooth 60 FPS loop: advances ONLY the active tab's independent progress
    let lastTs = 0;
    function tick(ts) {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const isAnimated = state.mode === "coevo" || state.mode === "rho" || state.mode === "beta";
      const prog = getActiveProg();
      if (prog.playing && state.inView && isAnimated) {
        if (prog.stepFloat >= 300) {
          prog.holdEnd += dt;
          if (prog.holdEnd >= 1.65) {
            prog.stepFloat = 0;
            prog.holdEnd = 0;
          }
        } else {
          // Slightly slower during rapid early transport (0..80), brisker through settling (80..300)
          const speed = prog.stepFloat < 75 ? 20 : 34;
          prog.stepFloat = Math.min(300, prog.stepFloat + dt * speed);
        }
        updateReadouts();
        render2DCanvas();
        renderRewardChart();
      }
      requestAnimationFrame(tick);
    }

    syncUiStructure();
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     5. Synchronized Video Galleries & 33B MiniMax-H3 Live Waveforms
     ------------------------------------------------------------------------ */
  function hydrateLazyVideo(v) {
    if (!v || v.dataset.loaded === "1" || !v.dataset.src) return;
    v.src = v.dataset.src;
    v.preload = "auto";
    v.dataset.loaded = "1";
    v.load();
  }

  function observeVideoGrid(gridEl, onVisChange) {
    if (!gridEl) return () => {};
    let inView = false;

    function sync(nowInView) {
      inView = nowInView;
      if (onVisChange) onVisChange(inView);
      const vids = gridEl.querySelectorAll("video");
      if (inView) {
        vids.forEach(v => {
          hydrateLazyVideo(v);
          if (gridEl.dataset.userPaused !== "1") v.play().catch(() => {});
        });
      } else {
        vids.forEach(v => { if (!v.paused) v.pause(); });
      }
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(entries => {
        sync(Boolean(entries[0] && entries[0].isIntersecting));
      }, { rootMargin: "320px 0px", threshold: 0.01 });
      io.observe(gridEl);
    } else {
      sync(true);
    }

    return () => { if (inView) sync(true); };
  }

  function buildVideoGallery({ cases, tabsId, promptId, gridId, frameClass }) {
    const tabsEl = document.getElementById(tabsId);
    const promptEl = document.getElementById(promptId);
    const gridEl = document.getElementById(gridId);
    if (!tabsEl || !promptEl || !gridEl) return;

    let refreshGrid = () => {};

    function renderScene(idx, forceLoad) {
      const item = cases[idx];
      Array.from(tabsEl.children).forEach((btn, i) => btn.classList.toggle("is-active", i === idx));
      promptEl.innerHTML = `<strong>Prompt:</strong> “${escapeHtml(item.prompt)}”`;

      gridEl.innerHTML = item.models.map(m => `
        <article class="media-well ${m.ours ? "media-well--ours" : ""}">
          <div class="media-well__frame ${frameClass}">
            <video loop muted playsinline preload="none" data-src="${m.video}" ${m.poster ? `poster="${m.poster}"` : ""}></video>
          </div>
          <div class="media-well__meta">
            <span class="media-well__name">${escapeHtml(m.label)}</span>
            <span class="media-well__nfe">${escapeHtml(m.nfe)}</span>
          </div>
        </article>
      `).join("");

      if (forceLoad) {
        gridEl.dataset.userPaused = "0";
        gridEl.querySelectorAll("video").forEach(v => {
          hydrateLazyVideo(v);
          v.play().catch(() => {});
        });
      } else {
        refreshGrid();
      }
    }

    tabsEl.innerHTML = cases.map((c, idx) =>
      `<button type="button" class="text-tab ${idx === 0 ? "is-active" : ""}" role="tab">${escapeHtml(c.title)}</button>`
    ).join("");

    Array.from(tabsEl.children).forEach((btn, idx) => btn.addEventListener("click", () => renderScene(idx, true)));
    refreshGrid = observeVideoGrid(gridEl);
    renderScene(0, false);
  }

  function initSyncButtons() {
    document.querySelectorAll("[data-sync-toggle]").forEach(btn => {
      btn.addEventListener("click", () => {
        const grid = document.getElementById(btn.dataset.syncToggle);
        if (!grid) return;
        const vids = Array.from(grid.querySelectorAll("video"));
        const anyPlaying = vids.some(v => !v.paused);
        grid.dataset.userPaused = anyPlaying ? "1" : "0";
        vids.forEach(v => {
          if (anyPlaying) {
            v.pause();
          } else {
            hydrateLazyVideo(v);
            v.play().catch(() => {});
          }
        });
        btn.textContent = anyPlaying ? "Play all" : "Pause all";
      });
    });

    document.querySelectorAll("[data-sync-restart]").forEach(btn => {
      btn.addEventListener("click", () => {
        const grid = document.getElementById(btn.dataset.syncRestart);
        if (!grid) return;
        grid.dataset.userPaused = "0";
        grid.querySelectorAll("video").forEach(v => {
          hydrateLazyVideo(v);
          v.currentTime = 0;
          v.play().catch(() => {});
        });
        const toggleBtn = document.querySelector(`[data-sync-toggle="${btn.dataset.syncRestart}"]`);
        if (toggleBtn) toggleBtn.textContent = "Pause all";
      });
    });
  }

  function initH3Showcase() {
    const promptEl = document.getElementById("h3Prompt");
    const gridEl = document.getElementById("h3Grid");
    if (!promptEl || !gridEl) return;

    promptEl.innerHTML = `<strong>Prompt (Seed 0):</strong> “${escapeHtml(DATA.h3.prompt)}”`;

    gridEl.innerHTML = DATA.h3.models.map((m, i) => `
      <article class="media-well ${m.ours ? "media-well--ours" : ""}">
        <div class="media-well__frame media-well__frame--h3">
          <video loop muted playsinline preload="none" data-src="${m.video}" ${m.poster ? `poster="${m.poster}"` : ""} data-h3-video="${i}"></video>
        </div>
        <div class="media-well__meta">
          <span class="media-well__name">${escapeHtml(m.label)}</span>
          <span class="media-well__nfe">${escapeHtml(m.nfe)}</span>
        </div>
        <div class="h3-wave-wrap">
          <div class="h3-wave-top">
            <button type="button" class="audio-btn" data-h3-audio="${i}" aria-pressed="false">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 2.5L4.5 5.5H2v5h2.5L8 13.5v-11zM10.5 5.2a3.8 3.8 0 010 5.6l-.9-.9a2.5 2.5 0 000-3.8l.9-.9z"/></svg>
              <span>Listen</span>
            </button>
            <div class="h3-scores">
              <span>Vid <strong>${m.metrics.video}</strong></span>
              <span>PAM <strong>${m.metrics.pam}</strong></span>
              <span>PQ <strong>${m.metrics.pq}</strong></span>
            </div>
          </div>
          <canvas class="h3-wave-canvas" data-h3-wave="${i}" width="520" height="42" title="Click to seek"></canvas>
        </div>
      </article>
    `).join("");

    const videos = Array.from(gridEl.querySelectorAll("[data-h3-video]"));
    const audioBtns = Array.from(gridEl.querySelectorAll("[data-h3-audio]"));
    const canvases = Array.from(gridEl.querySelectorAll("[data-h3-wave]"));
    let audibleIdx = -1;
    let h3InView = false;
    let waveRaf = 0;

    function setAudible(idx) {
      audibleIdx = audibleIdx === idx ? -1 : idx;
      videos.forEach((v, i) => {
        v.muted = i !== audibleIdx;
        if (i === audibleIdx) {
          hydrateLazyVideo(v);
          v.play().catch(() => {});
        }
      });
      audioBtns.forEach((b, i) => {
        const active = i === audibleIdx;
        b.classList.toggle("is-audible", active);
        b.setAttribute("aria-pressed", String(active));
        b.querySelector("span").textContent = active ? "Listening" : "Listen";
      });
    }

    audioBtns.forEach((btn, idx) => btn.addEventListener("click", () => setAudible(idx)));
    canvases.forEach((cv, idx) => {
      cv.addEventListener("click", e => {
        const rect = cv.getBoundingClientRect();
        const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        if (videos[idx] && videos[idx].duration) videos[idx].currentTime = frac * videos[idx].duration;
      });
    });

    function drawWaveformsOnce() {
      canvases.forEach((cv, idx) => {
        const ctx = cv.getContext("2d");
        const bars = DATA.h3.models[idx].waveform;
        const isOurs = DATA.h3.models[idx].ours;
        const vid = videos[idx];
        const prog = vid && vid.duration ? vid.currentTime / vid.duration : 0;
        const W = cv.width, H = cv.height;
        ctx.clearRect(0, 0, W, H);

        ctx.strokeStyle = "rgba(17,18,20,0.10)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();

        const n = bars.length, barW = W / n;
        for (let i = 0; i < n; i++) {
          const bh = Math.max(0.06, bars[i]) * (H - 8);
          const played = i / n <= prog;
          ctx.fillStyle = played
            ? (isOurs ? "#0071E3" : "#374151")
            : (isOurs ? "rgba(0,113,227,0.24)" : "rgba(17,18,20,0.16)");
          ctx.fillRect(i * barW + 0.6, (H - bh) / 2, Math.max(1.2, barW - 1.2), bh);
        }

        const px = prog * W;
        ctx.strokeStyle = idx === audibleIdx ? "#0071E3" : "rgba(17,18,20,0.45)";
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(px, 2); ctx.lineTo(px, H - 2); ctx.stroke();
      });
    }

    function tickWaveforms() {
      waveRaf = 0;
      if (!h3InView) return;
      drawWaveformsOnce();
      waveRaf = requestAnimationFrame(tickWaveforms);
    }

    drawWaveformsOnce();
    observeVideoGrid(gridEl, visible => {
      h3InView = visible;
      if (visible && !waveRaf) {
        waveRaf = requestAnimationFrame(tickWaveforms);
      } else if (!visible && waveRaf) {
        cancelAnimationFrame(waveRaf);
        waveRaf = 0;
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Interactive SVG Charts & Benchmarks / Ablations
     ------------------------------------------------------------------------ */
  const CHART_MAGNIFIERS = {
    ablation_rho_video: {
      yZoomMin: -1.72,
      yZoomMax: -0.45,
      inset: { x: 282, y: 92, w: 254, h: 144 },
      rayMode: "below",
      note: "ρ = 1.00 crashes to −7.36 (clipped)"
    },
    ablation_beta_video: {
      yZoomMin: -1.72,
      yZoomMax: -0.82,
      inset: { x: 68, y: 104, w: 286, h: 132 },
      rayMode: "below",
      note: "β = 0 / 0.50 drop below −3.3 (clipped)"
    },
    video_multi_mq: {
      yZoomMin: -0.52,
      yZoomMax: 0.85,
      inset: { x: 118, y: 41, w: 116, h: 64 },
      rayMode: "above",
      note: "DiffusionART → +3.97 (clipped)"
    },
    video_multi_vq: {
      yZoomMin: -1.02,
      yZoomMax: 0.48,
      inset: null,
      note: "DiffusionART → +1.78 (clipped)"
    }
  };

  function renderLineChart(containerId, legendId, chartKey, options = {}) {
    const wrap = document.getElementById(containerId);
    const legendEl = document.getElementById(legendId);
    const cfg = DATA.charts[chartKey];
    if (!wrap || !cfg) return;

    const mag = CHART_MAGNIFIERS[chartKey] || null;
    const isZoomed = Boolean(mag && options.zoomed);

    if (legendEl) {
      legendEl.innerHTML = cfg.series.map(s => `
        <span class="chart-legend-item">
          <span class="chart-legend-swatch" style="background:${s.color};${s.dash ? "border-top:2px dashed " + s.color + ";background:none;height:0" : ""}"></span>
          <span>${escapeHtml(s.name)}</span>
        </span>
      `).join("");
    }

    let xMin = Infinity, xMax = -Infinity, yMin = Infinity, yMax = -Infinity;
    for (const s of cfg.series) {
      for (const [x, y] of s.points) {
        if (x < xMin) xMin = x; if (x > xMax) xMax = x;
        if (y < yMin) yMin = y; if (y > yMax) yMax = y;
      }
    }
    if (typeof cfg.xMin === "number") xMin = cfg.xMin;
    if (typeof cfg.xMax === "number") xMax = cfg.xMax;
    if (isZoomed) {
      yMin = mag.yZoomMin;
      yMax = mag.yZoomMax;
    } else if (typeof cfg.yMin === "number" && typeof cfg.yMax === "number") {
      yMin = cfg.yMin;
      yMax = cfg.yMax;
    } else {
      const ySpan = yMax - yMin || 1;
      yMin -= ySpan * 0.08; yMax += ySpan * 0.08;
    }

    const isMini = Boolean(options.mini);
    const W = isMini ? 245 : (options.compact ? 470 : 560);
    const H = isMini ? 180 : (options.compact ? 256 : 285);
    const pad = isMini
      ? { top: 8, right: 8, bottom: 26, left: 34 }
      : (options.compact
        ? { top: 10, right: 14, bottom: 34, left: 48 }
        : { top: 12, right: 16, bottom: 38, left: 54 });
    const pw = W - pad.left - pad.right, ph = H - pad.top - pad.bottom;
    const sx = x => pad.left + ((x - xMin) / (xMax - xMin || 1)) * pw;
    const sy = y => pad.top + (1 - (y - yMin) / (yMax - yMin || 1)) * ph;

    const nTicks = isMini ? 2 : 4;
    const tickFs = isMini ? 9.6 : 10.5;
    let gridSvg = "";
    for (let i = 0; i <= nTicks; i++) {
      const v = yMin + (i / nTicks) * (yMax - yMin), py = sy(v);
      gridSvg += `<line x1="${pad.left}" y1="${py.toFixed(1)}" x2="${W - pad.right}" y2="${py.toFixed(1)}" stroke="rgba(17,18,20,0.08)" stroke-width="0.8"/>`;
      gridSvg += `<text x="${pad.left - (isMini ? 5 : 8)}" y="${(py + 3.2).toFixed(1)}" text-anchor="end" fill="rgba(17,18,20,0.54)" font-family="Inter,sans-serif" font-size="${tickFs}">${formatNum(v)}</text>`;
    }
    for (let i = 0; i <= nTicks; i++) {
      const v = xMin + (i / nTicks) * (xMax - xMin), px = sx(v);
      gridSvg += `<line x1="${px.toFixed(1)}" y1="${H - pad.bottom}" x2="${px.toFixed(1)}" y2="${H - pad.bottom + 3.5}" stroke="rgba(17,18,20,0.28)" stroke-width="0.8"/>`;
      gridSvg += `<text x="${px.toFixed(1)}" y="${H - pad.bottom + (isMini ? 13 : 18)}" text-anchor="middle" fill="rgba(17,18,20,0.54)" font-family="Inter,sans-serif" font-size="${tickFs}">${Math.round(v)}</text>`;
    }

    const mainClipId = `mainClip-${chartKey}`;
    let pathsSvg = "";
    cfg.series.forEach(s => {
      const d = s.points.map(([x, y], idx) => `${idx === 0 ? "M" : "L"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(" ");
      const last = s.points[s.points.length - 1];
      pathsSvg += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2}" stroke-linecap="round" stroke-linejoin="round" ${s.dash ? `stroke-dasharray="${s.dash}"` : ""}/>`;
      if (!isZoomed || (last[1] >= yMin && last[1] <= yMax)) {
        pathsSvg += `<circle cx="${sx(last[0]).toFixed(1)}" cy="${sy(last[1]).toFixed(1)}" r="3.2" fill="${s.color}"/>`;
      }
    });

    // Embedded magnifier inset for charts with collapsed outlier curves
    let defsExtra = `<clipPath id="${mainClipId}"><rect x="${pad.left - 2}" y="${pad.top - 4}" width="${pw + 8}" height="${ph + 8}"/></clipPath>`;
    let magSvg = "";
    let clippedBadgeSvg = "";

    if (mag && mag.inset && !isZoomed) {
      const ins = mag.inset;
      const zyTop = Math.max(pad.top, sy(mag.yZoomMax));
      const zyBot = Math.min(H - pad.bottom, sy(mag.yZoomMin));
      const insHeadH = isMini ? 14 : (options.compact ? 18 : 20);
      const insPad = isMini
        ? { top: insHeadH + 4, right: 6, bottom: 5, left: 24 }
        : (options.compact
          ? { top: insHeadH + 6, right: 8, bottom: 8, left: 32 }
          : { top: insHeadH + 8, right: 10, bottom: 10, left: 36 });
      const ipx = ins.x + insPad.left;
      const ipy = ins.y + insPad.top;
      const ipw = ins.w - insPad.left - insPad.right;
      const iph = ins.h - insPad.top - insPad.bottom;
      const isx = x => ipx + ((x - xMin) / (xMax - xMin || 1)) * ipw;
      const isy = y => ipy + (1 - (y - mag.yZoomMin) / (mag.yZoomMax - mag.yZoomMin || 1)) * iph;

      const magClipId = `magClip-${chartKey}`;
      const magShadowId = `magShadow-${chartKey}`;
      defsExtra += `
        <clipPath id="${magClipId}"><rect x="${ipx - 2}" y="${ipy - 3}" width="${ipw + 6}" height="${iph + 6}"/></clipPath>
        <filter id="${magShadowId}" x="-12%" y="-12%" width="124%" height="132%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="3" flood-color="#111214" flood-opacity="0.11"/>
        </filter>
      `;

      let insGrid = "";
      const insTicks = isMini ? 1 : 2;
      for (let i = 0; i <= insTicks; i++) {
        const v = mag.yZoomMin + (i / insTicks) * (mag.yZoomMax - mag.yZoomMin);
        const py = isy(v);
        insGrid += `<line x1="${ipx}" y1="${py.toFixed(1)}" x2="${ipx + ipw}" y2="${py.toFixed(1)}" stroke="rgba(17,18,20,0.08)" stroke-width="0.6"/>`;
        insGrid += `<text x="${ipx - 3.5}" y="${(py + 2.6).toFixed(1)}" text-anchor="end" fill="rgba(17,18,20,0.54)" font-family="Inter,sans-serif" font-size="${isMini ? 7.4 : 8.4}">${v.toFixed(1)}</text>`;
      }

      let insPaths = "";
      cfg.series.forEach(s => {
        const d = s.points.map(([x, y], idx) => `${idx === 0 ? "M" : "L"}${isx(x).toFixed(1)},${isy(y).toFixed(1)}`).join(" ");
        const last = s.points[s.points.length - 1];
        insPaths += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.dash ? (isMini ? 1.2 : 1.45) : (isMini ? 1.7 : 2)}" stroke-linecap="round" stroke-linejoin="round" ${s.dash ? `stroke-dasharray="${s.dash}" opacity="0.72"` : ""}/>`;
        if (last[1] >= mag.yZoomMin && last[1] <= mag.yZoomMax) {
          insPaths += `<circle cx="${isx(last[0]).toFixed(1)}" cy="${isy(last[1]).toFixed(1)}" r="${isMini ? 2.1 : 2.6}" fill="${s.color}"/>`;
        }
      });

      const rayFromY = mag.rayMode === "above" ? zyTop : zyBot;
      const rayToY = mag.rayMode === "above" ? (ins.y + ins.h) : ins.y;
      const magTitle = isMini ? "Zoom" : "Zoomed normal range";
      const magExpand = isMini ? "↗" : "Expand ↗";

      magSvg = `
        <rect x="${pad.left}" y="${zyTop.toFixed(1)}" width="${pw}" height="${Math.max(8, zyBot - zyTop).toFixed(1)}" rx="2" fill="rgba(0,113,227,0.05)" stroke="rgba(0,113,227,0.45)" stroke-width="0.9" stroke-dasharray="3,2.5"/>
        <line x1="${pad.left}" y1="${rayFromY.toFixed(1)}" x2="${ins.x}" y2="${rayToY.toFixed(1)}" stroke="rgba(0,113,227,0.34)" stroke-width="0.85" stroke-dasharray="2.5,2.5"/>
        <line x1="${pad.left + pw}" y1="${rayFromY.toFixed(1)}" x2="${ins.x + ins.w}" y2="${rayToY.toFixed(1)}" stroke="rgba(0,113,227,0.34)" stroke-width="0.85" stroke-dasharray="2.5,2.5"/>
        <g class="chart-mag-group" data-mag-toggle="${chartKey}">
          <rect class="chart-mag-frame" x="${ins.x}" y="${ins.y}" width="${ins.w}" height="${ins.h}" rx="${isMini ? 5.5 : 7}" fill="#ffffff" stroke="rgba(0,113,227,0.42)" stroke-width="0.95" filter="url(#${magShadowId})"/>
          <path d="M${ins.x + 5.5},${ins.y + 0.5} H${ins.x + ins.w - 5.5} Q${ins.x + ins.w - 0.5},${ins.y + 0.5} ${ins.x + ins.w - 0.5},${ins.y + 5.5} V${ins.y + insHeadH} H${ins.x + 0.5} V${ins.y + 5.5} Q${ins.x + 0.5},${ins.y + 0.5} ${ins.x + 5.5},${ins.y + 0.5} Z" fill="#f3f6fb"/>
          <line x1="${ins.x}" y1="${ins.y + insHeadH}" x2="${ins.x + ins.w}" y2="${ins.y + insHeadH}" stroke="rgba(0,113,227,0.16)" stroke-width="0.65"/>
          <g transform="translate(${ins.x + (isMini ? 5.5 : 8)}, ${ins.y + (insHeadH - (isMini ? 8 : 10)) / 2}) scale(${isMini ? 0.8 : 1})" stroke="#0071e3" stroke-width="1.35" fill="none" stroke-linecap="round">
            <circle cx="4.3" cy="4.3" r="3.2"/>
            <line x1="6.8" y1="6.8" x2="9.2" y2="9.2"/>
          </g>
          <text x="${ins.x + (isMini ? 16 : 21)}" y="${ins.y + insHeadH - (isMini ? 4 : 5.5)}" fill="#111214" font-family="Inter,sans-serif" font-size="${isMini ? 7.8 : 8.8}" font-weight="600">${magTitle}</text>
          <text x="${ins.x + ins.w - (isMini ? 6 : 8)}" y="${ins.y + insHeadH - (isMini ? 4 : 5.5)}" text-anchor="end" fill="#0071e3" font-family="Inter,sans-serif" font-size="${isMini ? 7.8 : 8.2}" font-weight="500">${magExpand}</text>
          ${insGrid}
          <line x1="${ipx}" y1="${ipy}" x2="${ipx}" y2="${ipy + iph}" stroke="rgba(17,18,20,0.22)" stroke-width="0.7"/>
          <line x1="${ipx}" y1="${ipy + iph}" x2="${ipx + ipw}" y2="${ipy + iph}" stroke="rgba(17,18,20,0.22)" stroke-width="0.7"/>
          <g clip-path="url(#${magClipId})">${insPaths}</g>
        </g>
      `;
    } else if (mag && isZoomed) {
      const badgeW = isMini ? 136 : 216;
      const badgeH = isMini ? 16 : 19;
      const badgeY = mag.rayMode === "above" || !mag.inset ? (pad.top + 4) : (H - pad.bottom - badgeH - 4);
      clippedBadgeSvg = `
        <g transform="translate(${W - pad.right - badgeW - 3}, ${badgeY})">
          <rect x="0" y="0" width="${badgeW}" height="${badgeH}" rx="4" fill="rgba(250,249,245,0.92)" stroke="rgba(123,50,148,0.30)" stroke-width="0.7"/>
          <text x="${badgeW / 2}" y="${isMini ? 10.5 : 12.5}" text-anchor="middle" fill="#6b2d82" font-family="Inter,sans-serif" font-size="${isMini ? 7.4 : 8.6}" font-weight="500">${escapeHtml(mag.note)}</text>
        </g>
      `;
    }

    const axisLabelSvg = isMini
      ? `<text x="${pad.left + pw / 2}" y="${H - 3}" text-anchor="middle" fill="rgba(17,18,20,0.50)" font-family="Inter,sans-serif" font-size="8.8">${escapeHtml(cfg.xLabel)}</text>`
      : `<text x="${pad.left + pw / 2}" y="${H - 4}" text-anchor="middle" fill="rgba(17,18,20,0.54)" font-family="Inter,sans-serif" font-size="11">${escapeHtml(cfg.xLabel)}</text>
        <text transform="rotate(-90)" x="${-(pad.top + ph / 2)}" y="13" text-anchor="middle" fill="rgba(17,18,20,0.54)" font-family="Inter,sans-serif" font-size="11">${escapeHtml(cfg.yLabel)}</text>`;

    wrap.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(cfg.yLabel)} vs ${escapeHtml(cfg.xLabel)}">
        <defs>${defsExtra}</defs>
        ${gridSvg}
        <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${H - pad.bottom}" stroke="rgba(17,18,20,0.26)" stroke-width="0.9"/>
        <line x1="${pad.left}" y1="${H - pad.bottom}" x2="${W - pad.right}" y2="${H - pad.bottom}" stroke="rgba(17,18,20,0.26)" stroke-width="0.9"/>
        <g clip-path="url(#${mainClipId})">${pathsSvg}</g>
        <line class="chart-crosshair" x1="0" y1="${pad.top}" x2="0" y2="${H - pad.bottom}" stroke="rgba(0,113,227,0.45)" stroke-width="1" stroke-dasharray="3,3" style="display:none"/>
        ${axisLabelSvg}
        <rect class="chart-hit" x="${pad.left}" y="${pad.top}" width="${pw}" height="${ph}" fill="transparent" style="cursor:crosshair"/>
        ${magSvg}
        ${clippedBadgeSvg}
      </svg>
      <div class="chart-tooltip"></div>
    `;

    const svg = wrap.querySelector("svg");
    const hit = wrap.querySelector(".chart-hit");
    const crosshair = wrap.querySelector(".chart-crosshair");
    const tooltip = wrap.querySelector(".chart-tooltip");
    const magGroup = wrap.querySelector(".chart-mag-group");

    if (magGroup && typeof options.onToggleZoom === "function") {
      magGroup.addEventListener("click", () => options.onToggleZoom());
    }

    hit.addEventListener("mousemove", e => {
      const rect = svg.getBoundingClientRect();
      const svgX = ((e.clientX - rect.left) / rect.width) * W;
      const xVal = xMin + Math.max(0, Math.min(1, (svgX - pad.left) / pw)) * (xMax - xMin);

      crosshair.style.display = "block";
      crosshair.setAttribute("x1", svgX.toFixed(1));
      crosshair.setAttribute("x2", svgX.toFixed(1));

      const rows = cfg.series.map(s => {
        let nearest = s.points[0], bestDist = Infinity;
        for (const pt of s.points) { const d = Math.abs(pt[0] - xVal); if (d < bestDist) { bestDist = d; nearest = pt; } }
        return `<div style="display:flex;align-items:center;gap:6px;"><span style="width:7px;height:7px;border-radius:50%;background:${s.color};display:inline-block"></span><span>${escapeHtml(s.name.split("(")[0].trim())}: <strong>${nearest[1].toFixed(3)}</strong></span></div>`;
      }).join("");

      const xPrefix = cfg.xPrefix || "Step ≈ ";
      tooltip.innerHTML = `<div style="opacity:0.65;margin-bottom:3px">${escapeHtml(xPrefix)}${Math.round(xVal)}</div>${rows}`;
      tooltip.classList.add("is-visible");

      const localX = e.clientX - rect.left, localY = e.clientY - rect.top;
      const tipW = tooltip.offsetWidth || 160;
      tooltip.style.left = `${localX + 14 + tipW > rect.width ? Math.max(4, localX - tipW - 14) : localX + 14}px`;
      tooltip.style.top = `${Math.max(4, localY - 20)}px`;
    });

    hit.addEventListener("mouseleave", () => {
      crosshair.style.display = "none";
      tooltip.classList.remove("is-visible");
    });
  }

  function initGeneratorGains() {
    const el = document.getElementById("genGainList");
    if (!el) return;
    const rows = [
      { name: "rCM", obj: "sCM + DMD", before: -1.588, after: -0.701, delta: "+0.887" },
      { name: "AnyFlow", obj: "MeanFlow + DMD", before: -0.518, after: -0.077, delta: "+0.441" },
      { name: "SMD", obj: "Trajectory regression", before: -1.836, after: -1.186, delta: "+0.650" }
    ];
    const minV = -2.0, maxV = 0.1;
    const pct = v => ((v - minV) / (maxV - minV)) * 100;

    el.innerHTML = rows.map(r => {
      const p1 = pct(r.before), p2 = pct(r.after);
      return `
        <div class="gain-row">
          <div class="gain-row__name">${r.name}<span class="gain-row__obj">${r.obj}</span></div>
          <div class="gain-track" title="Before RL: ${r.before} → After RL: ${r.after}">
            <div class="gain-span" style="left:${p1.toFixed(1)}%;width:${(p2 - p1).toFixed(1)}%"></div>
            <div class="gain-dot gain-dot--before" style="left:${p1.toFixed(1)}%"></div>
            <div class="gain-dot gain-dot--after" style="left:${p2.toFixed(1)}%"></div>
          </div>
          <div class="gain-delta">${r.delta}</div>
        </div>
      `;
    }).join("") + `
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;color:var(--ink-muted);margin-top:4px;padding-top:8px;">
        <span style="display:inline-flex;align-items:center;gap:6px;"><i style="width:8px;height:8px;border-radius:50%;background:#ffffff;border:1.5px solid var(--ink-muted);display:inline-block;"></i>Before RL (−2.0)</span>
        <span style="display:inline-flex;align-items:center;gap:6px;color:var(--ink);font-weight:500;"><i style="width:8px;height:8px;border-radius:50%;background:var(--cobalt);display:inline-block;"></i>After DiffusionPOND (0.0)</span>
      </div>
    `;
  }

  function initBenchmarks() {
    const tabs = document.querySelectorAll("#benchTabs [data-bench]");
    const panels = document.querySelectorAll(".bench-panel");
    tabs.forEach(tab => {
      tab.addEventListener("click", () => {
        const key = tab.dataset.bench;
        tabs.forEach(t => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        panels.forEach(p => p.classList.toggle("is-active", p.id === `bench-${key}`));
      });
    });

    const benchZoomState = { video_multi_mq: false, video_multi_vq: false };
    function bindZoomableBenchChart(key, legendId) {
      const btn = document.querySelector(`.ablation-zoom-btn[data-zoom-chart="${key}"]`);
      const render = () => {
        const zoomed = Boolean(benchZoomState[key]);
        if (btn) {
          btn.classList.toggle("is-zoomed", zoomed);
          const lbl = btn.querySelector("span");
          if (lbl) lbl.textContent = zoomed ? "Full" : "Zoom";
        }
        renderLineChart(`chart-${key}`, legendId, key, {
          mini: true,
          zoomed,
          onToggleZoom: () => {
            benchZoomState[key] = !benchZoomState[key];
            render();
          }
        });
      };
      if (btn) {
        btn.addEventListener("click", () => {
          benchZoomState[key] = !benchZoomState[key];
          render();
        });
      }
      render();
    }

    // Table 3 Video RL Training Curves (Multi-step & Few-step side by side, 2x2 each)
    renderLineChart("chart-video_multi_reward", "legend-video_multi_suite", "video_multi_reward", { mini: true });
    bindZoomableBenchChart("video_multi_mq", null);
    renderLineChart("chart-video_multi_ta", null, "video_multi_ta", { mini: true });
    bindZoomableBenchChart("video_multi_vq", null);

    renderLineChart("chart-video_few_reward", "legend-video_few_suite", "video_few_reward", { mini: true });
    renderLineChart("chart-video_few_mq", null, "video_few_mq", { mini: true });
    renderLineChart("chart-video_few_ta", null, "video_few_ta", { mini: true });
    renderLineChart("chart-video_few_vq", null, "video_few_vq", { mini: true });

    // Table 1 Image RL Training Curves (Multi-step & Few-step side by side, 2x2 each)
    renderLineChart("chart-image_few_geneval", "legend-image_few_suite", "image_few_geneval", { mini: true });
    renderLineChart("chart-image_few_ocr", null, "image_few_ocr", { mini: true });
    renderLineChart("chart-image_few_pickscore", null, "image_few_pickscore", { mini: true });
    renderLineChart("chart-image_few_multireward", null, "image_few_multireward", { mini: true });

    renderLineChart("chart-image_multi_geneval", "legend-image_multi_suite", "image_multi_geneval", { mini: true });
    renderLineChart("chart-image_multi_ocr", null, "image_multi_ocr", { mini: true });
    renderLineChart("chart-image_multi_pickscore", null, "image_multi_pickscore", { mini: true });
    renderLineChart("chart-image_multi_multireward", null, "image_multi_multireward", { mini: true });

    // Table 5 H3 & Stage 2 Causal-rCM Training Curves
    renderLineChart("chart-h3_train", "legend-h3_train", "h3_train");
    renderLineChart("chart-causal_train", "legend-causal_train", "causal_train");
    renderLineChart("chart-causal_components", "legend-causal_components", "causal_components");
    initGeneratorGains();
  }

  function initAblations() {
    const keys = [
      "teacher_anchor",
      "ablation_rho_video",
      "ablation_beta_video",
      "ablation_n_video",
      "ablation_replay",
      "ablation_rollout"
    ];
    const zoomState = {};
    keys.forEach(key => {
      const btn = document.querySelector(`.ablation-zoom-btn[data-zoom-chart="${key}"]`);
      const render = () => {
        const zoomed = Boolean(zoomState[key]);
        if (btn) {
          btn.classList.toggle("is-zoomed", zoomed);
          const lbl = btn.querySelector("span");
          if (lbl) lbl.textContent = zoomed ? "Full scale" : "Focus zoom";
        }
        renderLineChart(`chart-${key}`, `legend-${key}`, key, {
          zoomed,
          onToggleZoom: () => {
            zoomState[key] = !zoomState[key];
            render();
          }
        });
      };
      if (btn) {
        btn.addEventListener("click", () => {
          zoomState[key] = !zoomState[key];
          render();
        });
      }
      render();
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function formatNum(v) {
    if (Math.abs(v) >= 10) return v.toFixed(0);
    if (Math.abs(v) >= 1) return v.toFixed(1);
    return v.toFixed(2);
  }

  /* Boot */
  initNav();
  initCinemaHero();
  initAccordions();
  initBibtex();
  initPondLab();
  buildVideoGallery({ cases: DATA.wan14b, tabsId: "wan14bTabs", promptId: "wan14bPrompt", gridId: "wan14bGrid", frameClass: "" });
  buildVideoGallery({ cases: DATA.wan13b, tabsId: "wan13bTabs", promptId: "wan13bPrompt", gridId: "wan13bGrid", frameClass: "media-well__frame--13b" });
  initSyncButtons();
  initH3Showcase();
  initBenchmarks();
  initAblations();
})();
