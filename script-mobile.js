/**
 * Mother's Day site — vanilla JS (Mobile-Optimized)
 * Comments mark where to tweak timing, counts, and behavior.
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ========== DESKTOP BLOCKER ========== */
  function initDesktopBlocker() {
    const blocker = document.getElementById("desktop-blocker");
    if (!blocker) return;

    function checkViewport() {
      const isDesktop = window.innerWidth > 768;
      if (isDesktop) {
        blocker.classList.add("show");
        document.body.style.overflow = "hidden";
      } else {
        blocker.classList.remove("show");
        document.body.style.overflow = "";
      }
    }

    checkViewport();
    window.addEventListener("resize", checkViewport, { passive: true });
  }

  /* ========== MOBILE HAMBURGER MENU ========== */
  function initMobileMenu() {
    const hamburger = document.getElementById("hamburger");
    const navDrawer = document.getElementById("nav-drawer");
    const navBackdrop = document.getElementById("nav-backdrop");
    const navClose = document.getElementById("nav-close");
    const navLinks = document.querySelectorAll(".nav-drawer__link");

    if (!hamburger || !navDrawer) return;

    function openMenu() {
      hamburger.classList.add("is-open");
      navDrawer.classList.add("is-open");
      navBackdrop.classList.add("is-open");
      document.body.style.overflow = "hidden";
      hamburger.setAttribute("aria-expanded", "true");
    }

    function closeMenu() {
      hamburger.classList.remove("is-open");
      navDrawer.classList.remove("is-open");
      navBackdrop.classList.remove("is-open");
      document.body.style.overflow = "";
      hamburger.setAttribute("aria-expanded", "false");
    }

    hamburger.addEventListener("click", openMenu);
    navClose?.addEventListener("click", closeMenu);
    navBackdrop?.addEventListener("click", closeMenu);

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navDrawer.classList.contains("is-open")) {
        closeMenu();
      }
    });
  }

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

  /** Keep in sync with CSS scroll-margin-top on sections */
  const NAV_SCROLL_GAP = 0;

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

    /* Offset for mobile menu — no fixed nav, so no offset needed */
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
    /** @type {HTMLElement | null} */
    let lastFocus = null;

    function openModal(id) {
      const modal = document.getElementById(id);
      if (!modal) {
        console.error("Modal not found:", id);
        return;
      }
      console.log("Opening modal:", id);
      lastFocus = document.activeElement;
      
      // Scroll to button position first
      const btn = lastFocus.closest(".timeline__btn");
      if (btn) {
        btn.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      
      // Force remove hidden attribute
      if (modal.hasAttribute("hidden")) {
        modal.removeAttribute("hidden");
      }
      
      // Set all display styles immediately
      modal.style.display = "flex";
      modal.style.opacity = "1";
      modal.style.visibility = "visible";
      modal.style.pointerEvents = "auto";
      
      // Add is-open class
      modal.classList.add("is-open");
      console.log("Modal is-open class added, visibility:", window.getComputedStyle(modal).visibility);
      
      document.body.style.overflow = "hidden";
      
      const closeBtn = modal.querySelector(".memory-modal__close");
      if (closeBtn) {
        closeBtn.focus({ preventScroll: true });
      }
    }

    function closeModal(modal) {
      modal.classList.remove("is-open");
      modal.style.opacity = "0";
      modal.style.visibility = "hidden";
      modal.style.pointerEvents = "none";
      document.body.style.overflow = "";
      window.setTimeout(() => {
        modal.setAttribute("hidden", "hidden");
        modal.style.display = "none";
      }, 350);
      if (lastFocus && typeof lastFocus.focus === "function") {
        lastFocus.focus();
      }
    }

    document.querySelectorAll(".timeline__item").forEach((item) => {
      const mid = item.getAttribute("data-memory");
      if (!mid) return;

      const open = () => openModal(mid);

      const btn = item.querySelector(".timeline__btn");
      if (btn) {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          open();
        });
      }

      item.addEventListener("click", (e) => {
        if (e.target.closest(".timeline__btn")) return;
        open();
      });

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
      modal.querySelectorAll("[data-close]").forEach((el) => {
        el.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          closeModal(modal);
        });
      });

      modal.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          closeModal(modal);
        }
      });

      modal.addEventListener("click", (e) => {
        if (e.target === modal || e.target.classList.contains("memory-modal__backdrop")) {
          closeModal(modal);
        }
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

  /* ========== BOOT ========== */
  initDesktopBlocker();
  initMobileMenu();
  initLoader();
  spawnFloatingHearts(document.getElementById("floating-hearts"), 32);
  spawnSparkles(document.getElementById("sparkles"), 40);
  initHeroParticles();
  initSmoothScrollAnchors();
  initReveal();
  initLetterAnimation();
  initLightbox();
  initMemoryModals();
  initFinaleStars();
})();
