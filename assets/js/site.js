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

  /* ---------- Contact form ----------
     Sent through FormSubmit to settings.email. The inbox owner must click the
     activation link FormSubmit emails after the first ever submission.
     If sending fails, the visitor gets an email link with their answers filled in. */
  var inq = document.querySelector("[data-inquiry]");
  if (inq) inq.addEventListener("submit", function (e) {
    e.preventDefault();
    var btn = inq.querySelector("button"), st = inq.querySelector(".f-status");
    if (btn.disabled) return;
    var d = {}; new FormData(inq).forEach(function (v, k) { d[k] = String(v).trim(); });
    if (d._honey) return;
    btn.disabled = true; st.textContent = "Sending...";
    var body = { Name: d.name, email: d.email, "Company / Brand": d.business, Budget: d.budget, "What are we creating?": d.message,
      _subject: cfg.emailSubject + " - " + d.name, _template: "table" };
    fetch("https://formsubmit.co/ajax/" + cfg.email, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (String(r.success) !== "true") throw new Error(r.message || "not sent");
        inq.reset(); st.textContent = "Thanks, your message was sent.";
      })
      .catch(function () {
        var text = "Name: " + d.name + "\nEmail: " + d.email + "\nCompany / Brand: " + d.business + "\nBudget: " + d.budget + "\n\n" + d.message;
        st.textContent = "That didn't send. Please ";
        var a = document.createElement("a"); a.href = mailto + "&body=" + encodeURIComponent(text); a.textContent = "email us instead";
        st.appendChild(a); st.appendChild(document.createTextNode("."));
      })
      .then(function () { btn.disabled = false; });
  });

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
    /* Dust swirl: the horse is sampled into a few thousand specks that start
       scattered in a wide vortex, spiral in and settle into the mark; then the
       crisp logo fades in over them. Loose dust keeps swirling and drifts off. */
    var horse = document.createElement("img"); horse.className = "piece"; horse.src = "assets/brand/horse.svg"; horse.alt = "";
    mark.appendChild(horse);
    var cv = document.createElement("canvas"); cv.className = "intro-dust"; intro.insertBefore(cv, intro.firstChild);
    var ctx = cv.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var src = new Image(), parts = [], t0 = 0, raf, started = false, finished = false;
    var DUST_END = 2050;
    /* Wait for the logo AND the site font before measuring: the font changes the
       width of the name, which moves the mark. Measuring early made the dust land
       a few px off the crisp logo on first visits (the "glitch"). Capped at 1.6 s. */
    var srcReady = new Promise(function (res) { src.onload = res; src.onerror = res; });
    var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    var cap = new Promise(function (res) { setTimeout(res, 1600); });
    Promise.race([Promise.all([srcReady, fontsReady]), cap]).then(function () { requestAnimationFrame(start); });
    function start() {
      if (started || finished) return; started = true;
      var cr0 = cv.getBoundingClientRect(), W = cr0.width, H = cr0.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var mr = mark.getBoundingClientRect(), mw = mr.width, mh = mr.height;
      var cx = mr.left + mw / 2, cy = mr.top + mh / 2;
      var oc = document.createElement("canvas"), S = 2;
      oc.width = Math.round(mw * S); oc.height = Math.round(mh * S);
      var o = oc.getContext("2d"); o.drawImage(src, 0, 0, oc.width, oc.height);
      var px = o.getImageData(0, 0, oc.width, oc.height).data;
      var step = Math.max(2, Math.round(mw * S / 95)), far = Math.hypot(W, H) * .62;
      function polar(x, y) { return [Math.hypot(x - cx, y - cy), Math.atan2(y - cy, x - cx)]; }
      function add(tx, ty, loose) {
        var tp = polar(tx, ty), r0 = far * (.35 + Math.random() * .75);
        var a0 = (Math.floor(Math.random() * 3) * 2.094) + r0 / far * 3.2 + (Math.random() - .5) * .9;
        var turns = (.9 + Math.random() * .5) * Math.PI * 2;
        parts.push({ tx: tx, ty: ty, r0: r0, a0: a0, rt: tp[0], at: tp[1] - turns, loose: loose,
          d: Math.random() * 300, dur: 1000 + Math.random() * 250,
          s: (loose ? .6 + Math.random() * 1.1 : .7 + Math.random() * 1.2) * dpr, al: loose ? .15 + Math.random() * .35 : .45 + Math.random() * .5,
          j: Math.random() * 6.283 });
      }
      for (var y = 0; y < oc.height; y += step) for (var x = 0; x < oc.width; x += step) {
        var jx = x + Math.random() * step, jy = y + Math.random() * step;
        var i = (Math.min(oc.height - 1, jy | 0) * oc.width + Math.min(oc.width - 1, jx | 0)) * 4;
        if (px[i + 3] > 120) add(mr.left + jx / S, mr.top + jy / S, false);
      }
      for (var n = 0; n < 700; n++) { var ang = Math.random() * 6.283, rr = mh * (.55 + Math.random() * .9); add(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, true); }
      function ease(p) { return 1 - Math.pow(1 - p, 3); }
      function frame(now) {
        if (!t0) t0 = now; var t = now - t0;
        /* Follow the mark if anything shifts mid-animation (late font, phone URL bar). */
        var cr = cv.getBoundingClientRect(), mn = mark.getBoundingClientRect();
        if (Math.round(cr.width * dpr) !== cv.width || Math.round(cr.height * dpr) !== cv.height) { cv.width = Math.round(cr.width * dpr); cv.height = Math.round(cr.height * dpr); }
        var ox = mn.left - mr.left - cr.left, oy = mn.top - mr.top - cr.top;
        ctx.clearRect(0, 0, cv.width, cv.height); ctx.fillStyle = "#0a0a0a";
        for (var k = 0; k < parts.length; k++) {
          var p = parts[k], q = Math.min(1, Math.max(0, (t - p.d) / p.dur)), e = ease(q);
          var r = p.r0 + (p.rt - p.r0) * e, a = p.a0 + (p.at - p.a0) * e;
          var wob = (1 - e) * 14; r += Math.sin(t / 180 + p.j) * wob;
          var x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, al = p.al * Math.min(1, q * 4);
          if (!p.loose) { var m = Math.min(1, Math.max(0, (q - .45) / .4)); m = m * m * (3 - 2 * m);
            x += (p.tx - x) * m; y += (p.ty - y) * m; }
          if (p.loose) { var after = Math.max(0, t - p.d - p.dur); a += after / 900; r += after * .12; x = cx + Math.cos(a) * r; y = cy + Math.sin(a) * r; al *= Math.max(0, 1 - after / 700); }
          if (al <= 0) continue;
          ctx.globalAlpha = al; ctx.fillRect((x + ox) * dpr, (y + oy) * dpr, p.s, p.s);
        }
        if (t < DUST_END + 900) raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);
      horse.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: DUST_END - 350, easing: "ease-out", fill: "forwards" });
      cv.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: DUST_END, easing: "ease-in", fill: "forwards" });
      /* Name + timeout run off the same clock as the dust, so a slow phone can't
         show the name before the horse or cut the swirl short. */
      spans.forEach(function (s, i) { setTimeout(function () { s.classList.add("on"); }, 2000 + i * 55); });
      setTimeout(function () { sub.style.transition = "opacity .4s"; sub.style.opacity = 1; }, 2000 + spans.length * 55);
      setTimeout(finish, 3700);
    }
    src.src = "assets/brand/horse.svg";
    var name = intro.querySelector(".intro-name .type");
    var chars = name.textContent.split(""); name.textContent = "";
    var spans = chars.map(function (c) { var s = document.createElement("span"); s.className = "ch"; s.textContent = c === " " ? " " : c; name.appendChild(s); return s; });
    var sub = intro.querySelector(".intro-name small"); sub.style.opacity = 0;
    setTimeout(finish, 7000); /* safety net if anything above never fires */
    function finish() {
      if (finished) return; finished = true;
      intro.classList.add("done"); document.body.classList.remove("intro-lock");
      window.SD_INTRO_PLAYING = false; document.dispatchEvent(new Event("sd:intro-done"));
      cancelAnimationFrame(raf); setTimeout(function () { intro.remove(); }, 600);
    }
    intro.addEventListener("click", finish);
    document.addEventListener("keydown", finish, { once: true });
  } else if (intro) intro.remove();
})();
