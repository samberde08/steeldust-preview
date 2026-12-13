/* Steeldust Creative — shared behaviour. Content lives in content.js. */
(function () {
  var S = window.SITE, cfg = S.settings;
  var page = document.body.getAttribute("data-page");
  var q = new URLSearchParams(location.search);

  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  /* Headline font preview: ?font=a (Archivo Expanded), b (Syne), c (Big Shoulders), off = current Unbounded */
  var FONTS = { a: "Archivo:wdth,wght@125,700..900", b: "Syne:wght@700;800", c: "Big+Shoulders+Display:wght@800;900" };
  var fq = q.get("font"); if (fq) store("sd-font", fq);
  var fk = store("sd-font");
  if (fk && FONTS[fk]) {
    document.documentElement.setAttribute("data-font", fk);
    var fl0 = document.createElement("link"); fl0.rel = "stylesheet";
    fl0.href = "https://fonts.googleapis.com/css2?family=" + FONTS[fk] + "&display=swap"; document.head.appendChild(fl0);
  }
  if (fk) {
    var fp = document.createElement("div"); fp.className = "font-pick";
    fp.innerHTML = [["off", "Now"], ["a", "A"], ["b", "B"], ["c", "C"]].map(function (o) {
      return '<a href="?font=' + o[0] + '"' + ((fk || "off") === o[0] ? ' class="on"' : "") + ">" + o[1] + "</a>"; }).join("");
    document.addEventListener("DOMContentLoaded", function () { document.body.appendChild(fp); });
    if (document.body) document.body.appendChild(fp);
  }
  var mailto = "mailto:" + cfg.email + "?subject=" + encodeURIComponent(cfg.emailSubject);

  /* Logo: horse mark (assets/brand/horse.svg), optionally with the name beside it */
  function logoHTML(withName) {
    return '<span class="logo" aria-label="Steeldust Creative"><img class="brand-mark" src="assets/brand/horse.svg" alt="Steeldust Creative">' +
      (withName ? '<span class="name">Steeldust<small>Creative</small></span>' : "") + '</span>';
  }

  /* ---------- Header ---------- */
  var tagline = q.has("tagline") ? q.get("tagline") !== "off" : cfg.showTagline;
  if (!tagline) document.body.classList.add("no-tagline");
  var cur = function (p) { return page === p ? ' aria-current="page"' : ""; };
  var right = '<a href="about.html"' + cur("about") + '>About</a>' +
    (cfg.showServices ? '<a href="services.html"' + cur("services") + '>Services</a>' : "") +
    '<a href="contact.html"' + cur("contact") + '>Contact</a>';
  var header = document.querySelector("[data-header]");
  if (header) header.outerHTML =
    '<header class="site-header">' +
    '<nav aria-label="Primary"><a href="index.html"' + cur("home") + '>Home</a><a href="work.html"' + cur("work") + '>Work</a></nav>' +
    '<a class="brand" href="index.html">' + logoHTML(true) + '<span class="tagline">SHOOT · EDIT · POST · GROW</span></a>' +
    '<nav class="right" aria-label="Secondary">' + right + '</nav><span class="progress"></span></header>';
  /* nav labels roll on hover: duplicate the text for the slot-machine effect */
  document.querySelectorAll(".site-header nav a").forEach(function (a) {
    var t = a.textContent; a.innerHTML = '<span class="roll" data-t="' + t + '"><span>' + t + '</span></span>';
  });

  /* ---------- Footer ---------- */
  var social = '<a href="' + cfg.instagram + '" target="_blank" rel="noopener">Instagram</a>' +
    (cfg.vimeo ? '<a href="' + cfg.vimeo + '" target="_blank" rel="noopener">Vimeo</a>' : "") +
    (cfg.youtube ? '<a href="' + cfg.youtube + '" target="_blank" rel="noopener">YouTube</a>' : "");
  var footer = document.querySelector("[data-footer]");
  if (footer) footer.outerHTML =
    '<footer class="site-footer">' +
    '<div class="footer-top"><a class="btn big" href="' + mailto + '">Contact <span class="arrow">→</span></a>' +
    '<div class="footer-links">' + social + '</div></div>' +
    '<div class="footer-mid"><a href="index.html">' + logoHTML(true) + '</a><a href="mailto:' + cfg.email + '">' + cfg.email + '</a></div>' +
    '<p class="legal">© ' + new Date().getFullYear() + ' Steeldust Creative. All rights reserved. Steeldust Creative is a DBA of Gorman &amp; Gorman Industries LLC.</p>' +
    '</footer>';


  document.querySelectorAll("[data-mailto]").forEach(function (a) { a.href = mailto; });
  document.querySelectorAll("[data-email]").forEach(function (a) { a.href = "mailto:" + cfg.email; a.textContent = cfg.email; });
  /* Email links: many browsers have no mail app set up, so a mailto click can do nothing.
     Copy the address too and say so, so the click always does something. */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a) return;
    try { navigator.clipboard && navigator.clipboard.writeText(cfg.email); } catch (err) {}
    var t = document.querySelector(".mail-toast");
    if (!t) { t = document.createElement("div"); t.className = "mail-toast"; document.body.appendChild(t); }
    t.innerHTML = 'Email copied: <a href="mailto:' + cfg.email + '">' + cfg.email + '</a>';
    t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("on"); }, 5000);
  });
  document.querySelectorAll("[data-instagram]").forEach(function (a) { a.href = cfg.instagram; a.textContent = cfg.instagramHandle; });

  /* ---------- Reel ---------- */
  document.querySelectorAll("[data-reel]").forEach(function (box) {
    var r = S.reel, mobile = matchMedia("(max-width: 760px)").matches;
    var src = (mobile && r.srcMobile) || r.src;
    if (!src) { box.innerHTML = '<div class="ph"><span>SHOWREEL · TO COME</span></div>'; return; }
    var v = document.createElement("video");
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.setAttribute("playsinline", "");
    v.preload = "auto"; if (r.poster) v.poster = r.poster; v.src = src;
    box.appendChild(v);
    var b = document.createElement("button"); b.className = "sound"; b.textContent = "SOUND ON";
    b.onclick = function () { v.muted = !v.muted; b.textContent = v.muted ? "SOUND ON" : "SOUND OFF"; if (!v.muted) v.play(); };
    box.appendChild(b);
    var tryPlay = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    tryPlay(); document.addEventListener("touchstart", tryPlay, { once: true });
  });

  /* ---------- Trusted by ---------- */
  document.querySelectorAll("[data-marquee]").forEach(function (m) {
    var list = S.clients.filter(function (c) { return !c.hidden; });
    var one = list.map(function (c) {
      return '<div class="marquee-item">' + (c.logo ? '<img src="' + c.logo + '" alt="' + esc(c.name) + '" loading="lazy">' : '<span class="txt">' + esc(c.name) + '</span>') + '</div>';
    }).join("");
    var reps = Math.max(2, Math.ceil(12 / Math.max(list.length, 1))) * 2;
    var html = ""; for (var i = 0; i < reps / 2; i++) html += one;
    m.innerHTML = '<div class="marquee-track" style="--dur:' + (list.length * 4 * (reps / 2)) + 's">' + html + html + '</div>';
  });

  /* ---------- Video lightbox ---------- */
  var lb = document.createElement("div");
  lb.className = "lightbox"; lb.innerHTML = '<button class="close">CLOSE ✕</button><div class="frame"></div>';
  document.body.appendChild(lb);
  function embed(url) {
    var m;
    if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/))) return '<iframe src="https://player.vimeo.com/video/' + m[1] + '?autoplay=1' + (m[2] ? "&h=" + m[2] : "") + '" allow="autoplay; fullscreen" allowfullscreen></iframe>';
    if ((m = url.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/))) return '<iframe src="https://www.youtube.com/embed/' + m[1] + '?autoplay=1&rel=0" allow="autoplay; fullscreen" allowfullscreen></iframe>';
    return '<video src="' + url + '" controls autoplay playsinline></video>';
  }
  function openVideo(url) {
    var fr = lb.querySelector(".frame"); fr.innerHTML = embed(url);
    fr.classList.toggle("native", !!fr.querySelector("video")); lb.classList.add("open");
  }
  function closeVideo() { lb.classList.remove("open"); lb.querySelector(".frame").innerHTML = ""; }
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("close")) closeVideo(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeVideo(); });

  function tile(p, withHover) {
    return '<button class="tile" data-video="' + esc(p.video) + '" data-cat="' + esc(p.category) + '" aria-label="Play ' + esc(p.title) + '">' +
      '<img src="' + esc(p.thumb) + '" alt="" loading="lazy">' +
      (p.loop ? '<video class="loop" muted loop playsinline preload="none" data-src="' + esc(p.loop) + '"></video>' : "") + (withHover ? '<span class="hover"><span>' + esc(p.client) + '</span></span>' : "") + '</button>';
  }
  function placeholders(n, featured) {
    var out = ""; for (var i = 0; i < n; i++) out += featured
      ? '<div class="tile-wrap"><div class="tile ph"><span>PROJECT · TO COME</span></div><div class="meta"><span>Client</span><span class="cat">Category</span></div></div>'
      : '<div class="tile ph"><span>PROJECT · TO COME</span></div>';
    return out;
  }

  /* Home: featured grid */
  var fg = document.querySelector("[data-featured]");
  if (fg) {
    var f = S.projects.filter(function (p) { return p.featured; }).slice(0, 9);
    fg.innerHTML = f.length ? f.map(function (p) {
      return '<div class="tile-wrap">' + tile(p, false) + '<div class="meta"><span>' + esc(p.client) + '</span></div></div>';
    }).join("") : placeholders(6, true);
  }

  /* Work: filters + grid */
  var wg = document.querySelector("[data-work]"), fl = document.querySelector("[data-filters]");
  if (wg) wg.innerHTML = S.projects.length ? S.projects.map(function (p) { return tile(p, true); }).join("") : placeholders(9, false);
  if (fl && !cfg.showFilters) { fl.remove(); fl = null; } /* settings.showFilters brings them back */
  if (fl) {
    fl.innerHTML = ["All"].concat(S.categories).map(function (c, i) { return '<button aria-pressed="' + (i === 0) + '" data-f="' + esc(c) + '">' + esc(c) + '</button>'; }).join("");
    fl.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      fl.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      var f = b.getAttribute("data-f");
      wg.querySelectorAll(".tile[data-cat]").forEach(function (t) { t.classList.toggle("is-hidden", f !== "All" && t.getAttribute("data-cat") !== f); });
    });
  }
  /* tiles open in the project player (player.js) */

  /* Tile loops: play on hover (desktop) or while on screen (touch) */
  function playLoop(t, on) {
    var v = t.querySelector("video.loop"); if (!v) return;
    if (on) {
      if (!v.src) v.src = v.getAttribute("data-src");
      var pr = v.play(); if (pr && pr.then) pr.then(function () { t.classList.add("playing"); }).catch(function () {});
    } else { v.pause(); t.classList.remove("playing"); }
  }
  var hoverable = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still) {
    if (hoverable) {
      document.addEventListener("mouseover", function (e) { var t = e.target.closest(".tile[data-video]"); if (t && !t.contains(e.relatedTarget)) playLoop(t, true); });
      document.addEventListener("mouseout", function (e) { var t = e.target.closest(".tile[data-video]"); if (t && !t.contains(e.relatedTarget)) playLoop(t, false); });
    } else if ("IntersectionObserver" in window) {
      var lio = new IntersectionObserver(function (es) { es.forEach(function (en) { playLoop(en.target, en.isIntersecting); }); }, { threshold: .6 });
      document.querySelectorAll(".tile[data-video]").forEach(function (t) { lio.observe(t); });
    }
  }

  /* ---------- Scroll reveal ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: .12 }) : null;
  document.querySelectorAll(".rv").forEach(function (el) { io ? io.observe(el) : el.classList.add("in"); });

  /* ---------- Logo intro (home, once per visit, click to skip) ---------- */
  var intro = document.querySelector("[data-intro]");
  var force = q.has("intro");
  if (intro && cfg.playIntro && (force || !store("sd-intro"))) {
    store("sd-intro", "1");
    window.SD_INTRO_PLAYING = true;
    document.body.classList.add("intro-lock");
    intro.hidden = false;
    var mark = intro.querySelector(".intro-mark");
    /* The horse is cut into a 3x3 grid of pieces; each starts big and offset,
       then scales down and snaps into place. */
    var N = 3, k = 0;
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
      var d = document.createElement("img"); d.className = "piece"; d.src = "assets/brand/horse.svg"; d.alt = "";
      var t = r * 100 / N, l = c * 100 / N, b = 100 - (r + 1) * 100 / N, rt = 100 - (c + 1) * 100 / N;
      d.style.clipPath = "inset(" + t + "% " + rt + "% " + b + "% " + l + "%)";
      mark.appendChild(d);
      var dx = (c - 1) * 140 + (Math.random() - .5) * 60, dy = (r - 1) * 140 + (Math.random() - .5) * 60;
      d.animate([
        { transform: "translate(" + dx + "%," + dy + "%) scale(3.2) rotate(" + (k % 2 ? 14 : -14) + "deg)", opacity: 0 },
        { opacity: 1, offset: .3 },
        { transform: "none", opacity: 1 }
      ], { duration: 850, delay: 100 + k * 55, easing: "cubic-bezier(.2,.9,.25,1.12)", fill: "forwards" });
      k++;
    }
    mark.animate([{ transform: "scale(1)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }],
      { duration: 260, delay: 1380, easing: "ease-out" });
    var name = intro.querySelector(".intro-name .type");
    var chars = name.textContent.split(""); name.textContent = "";
    var spans = chars.map(function (c) { var s = document.createElement("span"); s.className = "ch"; s.textContent = c === " " ? " " : c; name.appendChild(s); return s; });
    var sub = intro.querySelector(".intro-name small"); sub.style.opacity = 0;
    spans.forEach(function (s, i) { setTimeout(function () { s.classList.add("on"); }, 1450 + i * 55); });
    setTimeout(function () { sub.style.transition = "opacity .4s"; sub.style.opacity = 1; }, 1450 + spans.length * 55);
    var finished = false;
    function finish() {
      if (finished) return; finished = true;
      intro.classList.add("done"); document.body.classList.remove("intro-lock");
      window.SD_INTRO_PLAYING = false; document.dispatchEvent(new Event("sd:intro-done"));
      setTimeout(function () { intro.remove(); }, 600);
    }
    setTimeout(finish, 2900);
    intro.addEventListener("click", finish);
    document.addEventListener("keydown", finish, { once: true });
  } else if (intro) intro.remove();
})();
