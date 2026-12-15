(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Tabs (arrow keys, Home and End work too) ---------- */
  const tabs = [...document.querySelectorAll(".aes-tab")];
  const panels = [...document.querySelectorAll(".aes-panel")];

  function select(tab, opts = {}) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    const targetId = tab.getAttribute("aria-controls");
    panels.forEach(p => { p.hidden = p.id !== targetId; });
    // carousels measure 0 while hidden, so re-measure the one we just showed
    document.getElementById(targetId).querySelectorAll(".carousel").forEach(c => c._update && c._update());
    if (opts.focus) tab.focus();
    if (opts.updateHash) { try { history.replaceState(null, "", "#" + tab.dataset.key); } catch { /* file:// can block this */ } }
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab, { updateHash: true }));
    tab.addEventListener("keydown", e => {
      let next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); select(next, { focus: true, updateHash: true }); }
    });
  });

  /* ---------- Carousels (native swipe + buttons) ---------- */
  document.querySelectorAll(".carousel").forEach(carousel => {
    const track = carousel.querySelector(".slides");
    const slides = [...track.children];
    const prev = carousel.querySelector(".prev");
    const next = carousel.querySelector(".next");
    const count = carousel.querySelector(".car-count");

    const stepSize = () => (slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth);

    function update() {
      if (!track.clientWidth) return;                       // panel is hidden
      const max = track.scrollWidth - track.clientWidth;
      const atStart = track.scrollLeft <= 2;
      const atEnd = track.scrollLeft >= max - 2;
      prev.disabled = atStart;
      next.disabled = atEnd;
      const i = atEnd ? slides.length : Math.min(slides.length, Math.round(track.scrollLeft / stepSize()) + 1);
      count.textContent = i + " / " + slides.length;
    }

    const go = dir => track.scrollBy({ left: dir * stepSize(), behavior: reduceMotion ? "auto" : "smooth" });
    prev.addEventListener("click", () => go(-1));
    next.addEventListener("click", () => go(1));

    let ticking = false;
    track.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { update(); ticking = false; });
    }, { passive: true });
    window.addEventListener("resize", update);

    carousel._update = update;
    update();
  });

  /* Open the tab named in the URL, e.g. concept.html#boho */
  const wanted = tabs.find(t => t.dataset.key === location.hash.slice(1));
  if (wanted) select(wanted);

  /* ---------- Play / pause for the background video ---------- */
  const video = document.querySelector(".hero-bg-video");
  const vbtn = document.getElementById("video-toggle");
  if (video && vbtn) {
    const setLabel = () => {
      const playing = !video.paused;
      vbtn.textContent = playing ? "\u275A\u275A" : "\u25B6";
      vbtn.setAttribute("aria-label", playing ? "Pause background video" : "Play background video");
    };
    vbtn.addEventListener("click", () => { if (video.paused) { video.play(); } else { video.pause(); } });
    video.addEventListener("play", setLabel);
    video.addEventListener("pause", setLabel);
    setLabel();
  }
})();