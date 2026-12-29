/* Koch Visuals — интерактив лендинга */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Шапка при прокрутке ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 10);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Мобильное меню ---------- */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  function closeMenu() {
    if (!burger || !nav) return;
    nav.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Открыть меню");
  }
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(isOpen));
      burger.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ---------- Появление блоков при прокрутке ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Год в подвале ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Лёгкий 3D-наклон картинки в hero ---------- */
  var shot = document.getElementById("shot");
  if (shot && !reduceMotion && window.matchMedia("(hover: hover)").matches) {
    var visual = shot.parentElement;
    visual.addEventListener("mousemove", function (e) {
      var r = shot.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      shot.style.transform = "rotateX(" + (-y * 5).toFixed(2) + "deg) rotateY(" + (x * 6).toFixed(2) + "deg)";
    });
    visual.addEventListener("mouseleave", function () {
      shot.style.transform = "";
    });
  }

  /* ---------- Фоновые пиксели в hero ---------- */
  var canvas = document.getElementById("pixels");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var particles = [];
    var W = 0, H = 0;

    function seed() {
      var count = Math.max(18, Math.min(46, Math.round((W * H) / 42000)));
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          s: 3 + Math.random() * 9,
          vy: 0.12 + Math.random() * 0.4,
          drift: 0.2 + Math.random() * 0.6,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.05 + Math.random() * 0.16
        });
      }
    }

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.y -= p.vy;
        p.phase += 0.008;
        var x = p.x + Math.sin(p.phase) * 14 * p.drift;
        if (p.y < -p.s) { p.y = H + p.s; p.x = Math.random() * W; }
        ctx.fillStyle = "rgba(62, 240, 138, " + p.alpha + ")";
        ctx.fillRect(Math.round(x), Math.round(p.y), p.s, p.s);
      }
    }

    var running = false;
    function loop() {
      draw();
      if (running) requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener("resize", function () { resize(); if (!running) draw(); });

    if (!reduceMotion) {
      running = true;
      requestAnimationFrame(loop);

      var heroEl = canvas.parentElement;
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && !running) { running = true; requestAnimationFrame(loop); }
            else if (!entry.isIntersecting) { running = false; }
          });
        }, { threshold: 0 }).observe(heroEl);
      }
    } else {
      draw();
    }
  }
})();
