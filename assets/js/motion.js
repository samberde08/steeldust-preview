/* Steeldust Creative — motion layer (runs after site.js).
   Horse-mask reel reveal, page transitions, cursor, word reveals,
   kinetic catchphrase band, horse parallax, magnetic buttons, tile tilt. */
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var HORSE = "assets/brand/horse.svg";
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- Page transitions: navy panel with the white horse ---------- */
  var pt = document.createElement("div");
  pt.className = "pt"; pt.innerHTML = '<img src="' + HORSE + '" alt="">';
  document.body.appendChild(pt);
  if (!reduce && store("sd-pt") === "1" && !document.querySelector(".intro:not([hidden])")) {
    pt.classList.add("cover");
    requestAnimationFrame(function () { requestAnimationFrame(function () { pt.classList.add("leave"); }); });
    setTimeout(function () { pt.classList.remove("cover", "leave"); }, 900);
  }
  store("sd-pt", "0");
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a || reduce || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    var href = a.getAttribute("href");
    if (!/^[\w-]+\.html(\?.*)?$/.test(href)) return;
    if (a.getAttribute("aria-current") === "page") { e.preventDefault(); return; }
    e.preventDefault(); store("sd-pt", "1");
    pt.classList.add("enter");
    setTimeout(function () { location.href = href; }, 520);
  });
  addEventListener("pageshow", function (e) { if (e.persisted) pt.classList.remove("enter", "cover", "leave"); });

  /* ---------- Word-by-word headline reveal ---------- */
  function split(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          var w = document.createElement("span"); w.className = "w";
          var i = document.createElement("span"); i.className = "wi"; i.textContent = part;
          w.appendChild(i); frag.appendChild(w);
        });
        n.parentNode.replaceChild(frag, n);
      } else if (n.nodeType === 1 && !n.classList.contains("accent-bar")) split(n);
    });
  }
  var heads = document.querySelectorAll(".h-xl, .h-lg, .catch, .giant");
  heads.forEach(function (h) {
    split(h); h.classList.add("split");
    h.querySelectorAll(".wi").forEach(function (wi, i) { wi.style.transitionDelay = (i * 70) + "ms"; });
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("shown"); io.unobserve(en.target); } });
  }, { threshold: .2 });
  heads.forEach(function (h) { reduce ? h.classList.add("shown") : io.observe(h); });

  /* ---------- Scroll-driven effects ---------- */
  var reveal = document.querySelector("[data-horse-reveal]");
  var kin = document.querySelector("[data-kinetic]");
  var rows = kin ? kin.querySelectorAll(".k-row") : [];
  var para = document.querySelectorAll("[data-parallax]");
  var lastY = scrollY, vel = 0, ticking = false;
  var header = document.querySelector(".site-header");
  var marquees = [];
  document.querySelectorAll(".marquee-track").forEach(function (t) { if (t.getAnimations) marquees = marquees.concat(t.getAnimations()); });

  /* tiles stagger in */
  var tio = new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); tio.unobserve(en.target); } });
  }, { threshold: .15 });
  document.querySelectorAll(".grid").forEach(function (g) {
    g.classList.remove("rv"); g.classList.add("in");
    Array.prototype.forEach.call(g.children, function (t, i) {
      t.classList.add("pop"); t.style.transitionDelay = ((i % 3) * 90) + "ms";
      reduce ? t.classList.add("in") : tio.observe(t);
    });
  });

  function frame() {
    ticking = false;
    var y = scrollY, vh = innerHeight;
    vel = vel * .85 + (y - lastY) * .15; lastY = y;

    if (reveal) {
      var r = reveal.getBoundingClientRect();
      var p = reduce ? 1 : clamp(-r.top / (r.height - vh), 0, 1);
      var e = p * p * (3 - 2 * p);
      /* zoom into a solid point of the horse (46%, 56%) so it fills the screen */
      var vw = reveal.clientWidth, base = Math.min(vh * .62, vw * .8 * 1000 / 789.3);
      var mh = base * (1 + e * 38), mw = mh * 789.3 / 1000;
      var fx = .5 + (.462 - .5) * e, fy = .5 + (.557 - .5) * e;
      reveal.style.setProperty("--mh", mh.toFixed(1) + "px");
      reveal.style.setProperty("--mx", (vw / 2 - fx * mw).toFixed(1) + "px");
      reveal.style.setProperty("--my", (vh / 2 - fy * mh).toFixed(1) + "px");
      reveal.style.setProperty("--a", clamp((p - .35) / .45, 0, 1).toFixed(3));
      reveal.style.setProperty("--p", p.toFixed(3));
    }
    if (kin && !reduce) {
      var kr = kin.getBoundingClientRect();
      var off = (vh - kr.top) * .35, skew = clamp(vel * -.12, -12, 12);
      rows.forEach(function (row, i) {
        row.style.transform = "translateX(" + (i % 2 ? off - 600 : -off) + "px) skewX(" + skew + "deg)";
      });
    }
    if (!reduce) para.forEach(function (el) {
      var b = el.parentElement.getBoundingClientRect();
      var f = parseFloat(el.getAttribute("data-parallax")) || .2;
      var c = (b.top + b.height / 2 - vh / 2);
      el.style.transform = "translate3d(0," + (c * -f).toFixed(1) + "px,0) rotate(" + (c * f * -.02).toFixed(2) + "deg)";
    });
    /* header: scroll progress + hide on the way down, show on the way up */
    if (header) {
      var max = document.documentElement.scrollHeight - vh;
      header.style.setProperty("--prog", max > 0 ? (y / max).toFixed(4) : 0);
      if (y > 160 && vel > 1.5) header.classList.add("hide");
      else if (vel < -1.5 || y < 160) header.classList.remove("hide");
    }
    /* logo slider speeds up with scroll */
    marquees.forEach(function (a) { a.playbackRate = 1 + Math.min(Math.abs(vel) * .08, 5); });
    if (Math.abs(vel) > .3) req();
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", req);
  frame();

  /* ---------- Cursor (desktop only) ---------- */
  if (fine && !reduce) {
    var cur = document.createElement("div"); cur.className = "cursor"; cur.innerHTML = "<span>Play</span>";
    document.body.appendChild(cur); document.body.classList.add("has-cursor");
    var cx = -100, cy = -100, tx = -100, ty = -100;
    addEventListener("mousemove", function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loop() {
      cx += (tx - cx) * .22; cy += (ty - cy) * .22;
      cur.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
      requestAnimationFrame(loop);
    })();
    document.addEventListener("mouseover", function (e) {
      var t = e.target;
      cur.classList.toggle("play", !!t.closest(".tile[data-video], [data-reel]"));
      cur.classList.toggle("link", !t.closest(".tile[data-video], [data-reel]") && !!t.closest("a, button"));
    });
    document.addEventListener("mouseleave", function () { tx = ty = -100; });

    /* magnetic buttons */
    document.querySelectorAll(".btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .18) + "px," + ((e.clientY - r.top - r.height / 2) * .3) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });

    /* tile tilt */
    document.addEventListener("mousemove", function (e) {
      var t = e.target.closest && e.target.closest(".tile");
      document.querySelectorAll(".tile.tilting").forEach(function (o) { if (o !== t) { o.classList.remove("tilting"); o.style.transform = ""; } });
      if (!t) return;
      var r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      t.classList.add("tilting");
      t.style.transform = "perspective(900px) rotateY(" + (x * 7) + "deg) rotateX(" + (-y * 7) + "deg) scale(1.02)";
    }, { passive: true });
  }
})();
