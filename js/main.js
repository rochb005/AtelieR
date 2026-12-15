(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Mobile menu ---- */
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  if (toggle && nav) {
    toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
    nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  }

  /* ---- Header shadow once you scroll ---- */
  const header = document.querySelector(".site-header");
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 10); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---- Scroll reveal ---- */
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(el => io.observe(el));
  } else {
    items.forEach(el => el.classList.add("is-visible"));
  }

  /* ---- Cart badge on pages that don't load app.js (home, about, contact) ---- */
  if (!document.getElementById("product-grid")) {
    const badge = document.getElementById("cart-count");
    if (badge) {
      try {
        const cart = JSON.parse(localStorage.getItem("atelier-rose-cart-v1")) || [];
        badge.textContent = cart.reduce((n, i) => n + (i.qty || 0), 0);
      } catch { badge.textContent = "0"; }
    }
  }

  /* ---- Newsletter form (demo: nothing is stored or sent) ---- */
  const form = document.getElementById("newsletter");
  if (form) {
    const msg = document.getElementById("nl-msg");
    form.addEventListener("submit", e => {
      e.preventDefault();
      const email = document.getElementById("nl-email").value.trim();
      const ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
      msg.classList.toggle("error", !ok);
      msg.textContent = ok ? "You're on the list! ✦ (demo: no email was saved)" : "Please enter a valid email address.";
      if (ok) form.reset();
    });
  }

  /* ---- Pause the hero video for people who prefer reduced motion ---- */
  const video = document.querySelector(".hero-bg-video");
  if (video && reduceMotion) { video.removeAttribute("autoplay"); video.pause(); }
})();