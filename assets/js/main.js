/* Homepage interactions — vanilla JS, no dependencies.
   1. Hero dashboard-card shuffle
   2. "Your Trading Edge" endless draggable card rail
   3. FAQ accordion
   4. Pause animations for sections that are off-screen or when the tab is hidden */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var visible = new WeakMap(); // section element -> on screen?

  function isOn(el) { return !el || visible.get(el) !== false; }

  /* ---------- 4. Off-screen pausing ---------- */
  var watched = document.querySelectorAll("section, footer");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        visible.set(e.target, e.isIntersecting);
        e.target.classList.toggle("is-offscreen", !e.isIntersecting);
        // pause/resume native SVG (SMIL) animations inside the section
        e.target.querySelectorAll("svg").forEach(function (svg) {
          if (typeof svg.pauseAnimations !== "function") return;
          if (e.isIntersecting) svg.unpauseAnimations(); else svg.pauseAnimations();
        });
      });
    }, { rootMargin: "200px 0px" });
    watched.forEach(function (s) { io.observe(s); });
  }

  /* ---------- 1. Hero card shuffle ---------- */
  var cards = document.querySelectorAll(".hcard");
  var heroSection = document.querySelector(".frame");
  if (cards.length === 3) {
    var SLOTS = [
      { t: "translate(299px, 498px) rotate(0deg)", z: 3 },
      { t: "translate(34px, 658px) rotate(-17deg)", z: 1 },
      { t: "translate(550px, 522px) rotate(30deg)", z: 2 }
    ];
    var tick = 0;
    setInterval(function () {
      if (document.hidden || !isOn(heroSection)) return;
      tick++;
      cards.forEach(function (card, i) {
        var s = SLOTS[(i + tick) % 3];
        card.style.transform = s.t;
        card.style.zIndex = s.z;
      });
    }, 3600);
  }

  /* ---------- 2. Endless draggable rail ---------- */
  var view = document.getElementById("edgeView");
  var track = document.getElementById("edgeTrack");
  if (view && track) {
    var edgeSection = view.closest("section");
    var GAP = 26, SPEED = reduceMotion ? 0 : 0.045; // px per ms
    var x = -40, v = 0, dragging = false, hover = false, lastX = 0, lastT = 0, lastFrame = 0;
    var setW = 0;
    function measure() { setW = (track.scrollWidth + GAP) / 3; } // track holds 3 identical sets
    measure();
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("load", measure);

    function wrap() { if (setW > 0) x = ((x % setW) + setW) % setW - setW; }
    function apply(vel) {
      track.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
      var tilt = Math.max(-9, Math.min(9, -vel * 6));
      track.style.setProperty("--tilt", tilt.toFixed(2) + "deg");
    }
    function frame(t) {
      var dt = lastFrame ? Math.min(48, t - lastFrame) : 16;
      lastFrame = t;
      if (!document.hidden && isOn(edgeSection)) {
        var tiltV = 0;
        if (dragging) tiltV = v;
        else if (Math.abs(v) > 0.02) { x += v * dt; v *= Math.pow(0.95, dt / 16); tiltV = v; }
        else { v = 0; if (!hover) x -= SPEED * dt; }
        wrap(); apply(tiltV);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    view.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hover = true; });
    view.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") hover = false; });
    view.addEventListener("pointerdown", function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true; lastX = e.clientX; lastT = performance.now(); v = 0;
      view.classList.add("dragging");
      try { view.setPointerCapture(e.pointerId); } catch (err) {}
    });
    view.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var now = performance.now(), dx = e.clientX - lastX, dtm = Math.max(1, now - lastT);
      x += dx; v = v * 0.6 + (dx / dtm) * 0.4;
      lastX = e.clientX; lastT = now;
    });
    function up(e) {
      if (!dragging) return;
      dragging = false;
      view.classList.remove("dragging");
      try { view.releasePointerCapture(e.pointerId); } catch (err) {}
      if (performance.now() - lastT > 90) v = 0; // paused before release: no fling
      if (e.pointerType !== "mouse") hover = false;
    }
    view.addEventListener("pointerup", up);
    view.addEventListener("pointercancel", up);
  }

  /* ---------- 3. FAQ accordion ---------- */
  var faqs = Array.prototype.slice.call(document.querySelectorAll(".faq"));
  faqs.forEach(function (item) {
    var btn = item.querySelector(".faqQ");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var willOpen = !item.classList.contains("open");
      faqs.forEach(function (other) {
        other.classList.remove("open");
        var b = other.querySelector(".faqQ");
        if (b) b.setAttribute("aria-expanded", "false");
      });
      if (willOpen) { item.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
    });
  });

  /* "#" placeholder links: don't jump to the top of the page */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  });
})();
