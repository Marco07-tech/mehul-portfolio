/**
 * Mother’s Day site — vanilla JS
 * Comments mark where to tweak timing, counts, and behavior.
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ========== LOADER — adjust min display time (ms) ========== */
  const LOADER_MIN_MS = 2000;

  function initLoader() {
    const loader = document.getElementById("loader");
    if (!loader) return;

    const start = performance.now();

    function hideLoader() {
      const elapsed = performance.now() - start;
      const wait = Math.max(0, LOADER_MIN_MS - elapsed);
      window.setTimeout(() => {
        loader.classList.add("is-hidden");
        loader.setAttribute("aria-busy", "false");
      }, wait);
    }

    window.addEventListener("load", hideLoader, { once: true });
    // Fallback if load never fires (cached/offline quirks)
    window.setTimeout(hideLoader, 4500);
  }

  /* ========== FLOATING HEARTS — count & emoji list ========== */
  function spawnFloatingHearts(container, count = 28) {
    if (!container || prefersReducedMotion) return;

    const symbols = ["❤️", "💕", "✨"];
    container.innerHTML = "";

    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.textContent = symbols[i % symbols.length];
      el.style.left = `${Math.random() * 100}%`;
      el.style.animationDuration = `${14 + Math.random() * 18}s`;
      el.style.animationDelay = `${Math.random() * 14}s`;
      el.style.fontSize = `${14 + Math.random() * 12}px`;
      container.appendChild(el);
    }
  }

  /* ========== CURSOR GLOW ========== */
  function initCursorGlow() {
    const glow = document.getElementById("cursor-glow");
    if (!glow || prefersReducedMotion || window.matchMedia("(max-width: 900px)").matches) return;

    let ticking = false;
    document.addEventListener(
      "pointermove",
      (e) => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          glow.style.left = `${e.clientX}px`;
          glow.style.top = `${e.clientY}px`;
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* ========== SPARKLES (background) ========== */
  function spawnSparkles(container, count = 36) {
    if (!container || prefersReducedMotion) return;
    container.innerHTML = "";

    for (let i = 0; i < count; i++) {
      const el = document.createElement("i");
      el.style.left = `${Math.random() * 100}%`;
      el.style.top = `${Math.random() * 100}%`;
      el.style.animationDelay = `${Math.random() * 4}s`;
      el.style.animationDuration = `${2.5 + Math.random() * 2}s`;
      container.appendChild(el);
    }
  }

  /* ========== HERO PARTICLES (hearts + dots) ========== */
  function initHeroParticles() {
    const wrap = document.getElementById("hero-particles");
    if (!wrap || prefersReducedMotion) return;

    const total = 45;
    for (let i = 0; i < total; i++) {
      const el = document.createElement("span");
      const heart = Math.random() > 0.62;
      el.textContent = heart ? "❤" : "·";
      el.style.left = `${Math.random() * 100}%`;
      el.style.top = `${Math.random() * 100}%`;
      el.style.opacity = heart ? String(0.35 + Math.random() * 0.35) : String(0.2 + Math.random() * 0.25);
      el.style.animationDuration = `${20 + Math.random() * 40}s`;
      el.style.animationDelay = `-${Math.random() * 30}s`;
      el.style.fontSize = heart ? `${10 + Math.random() * 8}px` : `${4 + Math.random() * 4}px`;
      wrap.appendChild(el);
    }
  }

  /** Keep in sync with CSS scroll-margin-top on sections (~96px) */
  const NAV_SCROLL_GAP = 96;

  /* ========== SMOOTH SCROLL (hero button & hash nav offset) ========== */
  function initSmoothScrollAnchors() {
    const btn = document.getElementById("scroll-down");
    const gallery = document.getElementById("gallery");

    if (btn && gallery) {
      btn.addEventListener("click", () => {
        const y =
          gallery.getBoundingClientRect().top +
          window.scrollY -
          NAV_SCROLL_GAP;
        window.scrollTo({
          top: y,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      });
    }

    /* Offset fixed pill nav — matches CSS scroll-margin */
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href").slice(1);
        const target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        const y =
          target.getBoundingClientRect().top +
          window.scrollY -
          NAV_SCROLL_GAP;
        window.scrollTo({
          top: y,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      });
    });
  }

  /* ========== SCROLL REVEAL ========== */
  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!els.length) return;

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    els.forEach((el) => observer.observe(el));

    /* Timeline row icon animation triggers with parent */
    document.querySelectorAll(".timeline__item").forEach((item) => {
      const io = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          });
        },
        { threshold: 0.35 }
      );
      io.observe(item);
    });
  }

  /**
   * LETTER — staggered fade-in (edit delay in stagger ms)
   * Optional: uncomment typeWriter() below if you prefer typing one block.
   */
  function initLetterAnimation() {
    const section = document.querySelector(".letter-section");
    const lines = document.querySelectorAll(".letter-line");
    if (!section || !lines.length) return;

    const STAGGER_MS = 520;

    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          obs.disconnect();

          if (prefersReducedMotion) {
            lines.forEach((l) => l.classList.add("visible"));
            return;
          }

          lines.forEach((line, i) => {
            window.setTimeout(() => line.classList.add("visible"), i * STAGGER_MS);
          });
        });
      },
      { threshold: 0.35 }
    );
    io.observe(section);
  }

  /* ========== GALLERY LIGHTBOX ========== */
  function initLightbox() {
    const lb = document.getElementById("lightbox");
    const img = document.getElementById("lightbox-img");
    const cap = document.getElementById("lightbox-cap");
    if (!lb || !img || !cap) return;

    const items = Array.from(document.querySelectorAll(".gallery__item"));
    /** @type {{ src: string, alt: string, caption: string }[]} */
    const data = items.map((fig) => {
      const thumb = fig.querySelector("img");
      const captionEl = fig.querySelector(".gallery__cap");
      return {
        src: thumb?.src || "",
        alt: thumb?.alt || "",
        caption: captionEl?.textContent?.trim() || "",
      };
    });

    let index = 0;

    function show(i) {
      index = (i + data.length) % data.length;
      const d = data[index];
      img.src = d.src;
      img.alt = d.alt;
      cap.textContent = d.caption;
      lb.hidden = false;
      requestAnimationFrame(() => lb.classList.add("is-open"));
      document.body.style.overflow = "hidden";
    }

    function close() {
      lb.classList.remove("is-open");
      document.body.style.overflow = "";
      window.setTimeout(() => {
        lb.hidden = true;
        img.src = "";
      }, 320);
    }

    items.forEach((fig, i) => {
      fig.addEventListener("click", () => show(i));
      fig.setAttribute("role", "button");
      fig.setAttribute("tabindex", "0");
      fig.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          show(i);
        }
      });
    });

    lb.querySelectorAll("[data-lb-close]").forEach((node) =>
      node.addEventListener("click", close)
    );

    lb.querySelectorAll("[data-lb-dir]").forEach((node) =>
      node.addEventListener("click", (e) => {
        e.stopPropagation();
        const dir = parseInt(node.getAttribute("data-lb-dir") || "1", 10);
        show(index + dir);
      })
    );

    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });

    lb.addEventListener("click", (e) => {
      if (e.target === lb) close();
    });
  }

  /* ========== TIMELINE MEMORY MODALS ========== */
  function initMemoryModals() {
    const modals = document.querySelectorAll(".memory-modal");
    const nav = document.querySelector(".nav");
    /** @type {HTMLElement | null} */
    let lastFocus = null;

    function openModal(id) {
      const modal = document.getElementById(id);
      if (!modal) return;
      lastFocus = document.activeElement;
      modal.removeAttribute("hidden");
      requestAnimationFrame(() => modal.classList.add("is-open"));
      document.body.style.overflow = "hidden";
      if (nav) nav.classList.add("modal-open");
      const closeBtn = modal.querySelector(".memory-modal__close");
      window.setTimeout(() => closeBtn?.focus({ preventScroll: true }), 50);
    }

    function closeModal(modal) {
      modal.classList.remove("is-open");
      /* Must restore hidden immediately or base `.memory-modal { display:flex }` shows briefly */
      modal.setAttribute("hidden", "hidden");
      document.body.style.overflow = "";
      if (nav) nav.classList.remove("modal-open");
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    }

    document.querySelectorAll(".timeline__item").forEach((item) => {
      const mid = item.getAttribute("data-memory");
      const open = () => mid && openModal(mid);

      item.querySelector(".timeline__btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        open();
      });
      item.addEventListener("click", open);

      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
      item.setAttribute("tabindex", "0");
      item.setAttribute("role", "button");
    });

    modals.forEach((modal) => {
      modal.querySelectorAll("[data-close]").forEach((el) =>
        el.addEventListener("click", () => closeModal(modal))
      );
      modal.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeModal(modal);
      });
    });
  }

  /* ========== FINALE — subtle stars canvas + localized hearts ========== */
  function initFinaleStars() {
    const canvas = document.getElementById("finale-stars");
    const heartsHost = document.getElementById("finale-hearts");
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    /** @type {{ x:number,y:number,r:number,o:number,v:number,tw:number }[]} */
    let stars = [];

    function resize() {
      const p = canvas.parentElement;
      w = p?.clientWidth || window.innerWidth;
      h = p?.clientHeight || 400;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars = Array.from({ length: Math.round((w * h) / 14000) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.6 + 0.3,
        o: Math.random() * 0.5 + 0.2,
        v: Math.random() * 0.4 + 0.08,
        tw: Math.random() * Math.PI * 2,
      }));
    }

    let raf = 0;
    let running = true;

    function loop() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      stars.forEach((s) => {
        s.tw += 0.02;
        const flick = 0.55 + Math.sin(s.tw) * 0.45;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${s.o * flick})`;
        ctx.fill();
        s.y -= s.v;
        if (s.y < -5) {
          s.y = h + 5;
          s.x = Math.random() * w;
        }
      });
      raf = requestAnimationFrame(loop);
    }

    resize();
    loop();
    window.addEventListener("resize", resize, { passive: true });

    /** Small floating hearts only in finale strip */
    if (heartsHost && !prefersReducedMotion) {
      for (let i = 0; i < 16; i++) {
        const s = document.createElement("span");
        s.textContent = ["❤️", "💗", "✨"][i % 3];
        s.style.position = "absolute";
        s.style.left = `${10 + Math.random() * 80}%`;
        s.style.bottom = `${-5 + Math.random() * 20}%`;
        s.style.opacity = String(0.35 + Math.random() * 0.35);
        s.style.animation = `floatUp ${12 + Math.random() * 10}s linear infinite`;
        s.style.animationDelay = `${Math.random() * 8}s`;
        s.style.fontSize = `${12 + Math.random() * 14}px`;
        heartsHost.appendChild(s);
      }
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else {
        running = true;
        loop();
      }
    });
  }

  /* ========== NAV shadow on scroll (polish) ========== */
  function initNavScroll() {
    const nav = document.querySelector(".nav");
    if (!nav) return;
    const onScroll = () => {
      if (window.scrollY > 40) {
        nav.style.boxShadow = "0 12px 40px rgba(199, 91, 126, 0.12)";
      } else {
        nav.style.boxShadow = "";
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ========== BOOT ========== */
  initLoader();
  spawnFloatingHearts(document.getElementById("floating-hearts"), 32);
  initCursorGlow();
  spawnSparkles(document.getElementById("sparkles"), 40);
  initHeroParticles();
  initSmoothScrollAnchors();
  initReveal();
  initLetterAnimation();
  initLightbox();
  initMemoryModals();
  initFinaleStars();
  initNavScroll();
})();
