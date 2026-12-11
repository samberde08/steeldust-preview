/* Steeldust Creative — camera layer (runs after site.js).
   1. Viewfinder overlay on the showreel (REC, live timecode, frame corners, audio meters).
   2. Project player: the clicked tile grows into a full-screen player, then you
      swipe / scroll / arrow to the next project like Reels. Esc or Close shrinks it back.
   3. Scroll timecode: the page reads like a timeline (bottom-left, desktop). */
(function () {
  var S = window.SITE || {};
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FPS = 24;
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tc(sec) {
    sec = Math.max(0, sec || 0);
    var f = Math.floor((sec % 1) * FPS), s = Math.floor(sec);
    return pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60) + ":" + pad(f);
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- Viewfinder ---------- */
  function viewfinder(opts) {
    var el = document.createElement("div");
    el.className = "vf" + (opts && opts.cls ? " " + opts.cls : "");
    el.setAttribute("aria-hidden", "true");
    el.innerHTML =
      '<i class="vf-c tl"></i><i class="vf-c tr"></i><i class="vf-c bl"></i><i class="vf-c br"></i>' +
      '<span class="vf-rec"><b></b>REC</span>' +
      '<span class="vf-tc">00:00:00:00</span>' +
      '<span class="vf-cross"></span>' +
      '<span class="vf-info">' + esc((opts && opts.label) || "A-CAM") + '<em>' + FPS + 'P</em></span>' +
      '<span class="vf-meter"><i></i><i></i></span>';
    return el;
  }
  function bindTC(vf, getVideo) {
    var out = vf.querySelector(".vf-tc"), bars = vf.querySelectorAll(".vf-meter i"), t0 = performance.now();
    (function loop(now) {
      var v = getVideo();
      out.textContent = tc(v ? v.currentTime : 0);
      var live = v && !v.paused && !v.muted;
      for (var i = 0; i < bars.length; i++) {
        var lvl = live ? .35 + .55 * Math.abs(Math.sin(now / (140 + i * 37)) * Math.sin(now / (410 + i * 90))) : .12;
        bars[i].style.transform = "scaleX(" + lvl.toFixed(3) + ")";
      }
      requestAnimationFrame(loop);
    })(t0);
  }
  /* (viewfinder on the showreel removed at McConnell's request, Dec 2) */
  [].forEach.call([], function (box) {
    var v = box.querySelector("video"); if (!v) return;
    var vf = viewfinder({ label: "STEELDUST · SHOWREEL" });
    box.appendChild(vf); bindTC(vf, function () { return v; });
  });

  /* ---------- Project player ---------- */
  var byVideo = {};
  (S.projects || []).forEach(function (p) { byVideo[p.video] = p; });

  var pl = document.createElement("div");
  pl.className = "player"; pl.setAttribute("role", "dialog"); pl.setAttribute("aria-modal", "true"); pl.setAttribute("aria-label", "Project player");
  pl.innerHTML =
    '<div class="pl-track"></div>' +
    '<div class="pl-ui">' +
      '<div class="pl-top"><div class="pl-slate"><span class="pl-client"></span><span class="pl-title"></span></div>' +
      '<div class="pl-right"><span class="pl-count"></span><button class="pl-close" aria-label="Close">CLOSE ✕</button></div></div>' +
      '<div class="pl-nav"><button class="pl-prev" aria-label="Previous project">↑</button><button class="pl-next" aria-label="Next project">↓</button></div>' +
      '<div class="pl-bottom"><button class="pl-sound">SOUND ON</button><div class="pl-bar"><i></i></div><span class="pl-hint">SCROLL · SWIPE · ↑↓</span></div>' +
    '</div>';
  document.body.appendChild(pl);
  var track = pl.querySelector(".pl-track"), ui = pl.querySelector(".pl-ui");
  var pvf = viewfinder({ cls: "vf-player", label: "A-CAM" }); ui.insertBefore(pvf, ui.firstChild);

  var list = [], idx = 0, srcTile = null, busy = false, muted = false;
  function cur() { var s = track.children[idx]; return s ? s.querySelector("video") : null; }
  bindTC(pvf, cur);

  function slideHTML(p) {
    return '<div class="pl-slide"><img class="pl-bg" src="' + esc(p.thumb) + '" alt="">' +
      '<video playsinline preload="none" poster="' + esc(p.thumb) + '" data-src="' + esc(p.video) + '"></video></div>';
  }
  function load(i, prio) {
    var s = track.children[i]; if (!s) return;
    var v = s.querySelector("video"); if (!v.src) { v.preload = prio ? "auto" : "metadata"; v.src = v.getAttribute("data-src"); }
  }
  function show(i, instant) {
    i = Math.max(0, Math.min(list.length - 1, i));
    var prev = cur(); if (prev && i !== idx) { prev.pause(); }
    idx = i;
    track.style.transition = instant || reduce ? "none" : "";
    track.style.transform = "translate3d(0," + (-100 * idx) + "%,0)";
    load(idx, true); load(idx + 1); load(idx - 1);
    var v = cur(), p = list[idx];
    if (v) {
      v.currentTime = 0; v.muted = muted;
      var pr = v.play();
      if (pr && pr.catch) pr.catch(function () { muted = true; v.muted = true; v.play().catch(function () {}); syncSound(); });
      v.onended = function () { if (idx < list.length - 1) step(1); else { v.currentTime = 0; v.play(); } };
    }
    pl.querySelector(".pl-client").textContent = p.client;
    pl.querySelector(".pl-title").textContent = (p.title !== p.client ? p.title + " · " : "") + p.category;
    pl.querySelector(".pl-count").textContent = pad(idx + 1) + " / " + pad(list.length);
    pl.querySelector(".pl-prev").disabled = idx === 0;
    pl.querySelector(".pl-next").disabled = idx === list.length - 1;
    syncSound();
  }
  function syncSound() { pl.querySelector(".pl-sound").textContent = muted ? "SOUND ON" : "SOUND OFF"; }
  function step(d) {
    if (busy || !pl.classList.contains("open")) return;
    var n = idx + d; if (n < 0 || n >= list.length) return;
    busy = true; show(n); setTimeout(function () { busy = false; }, 650);
  }
  (function bar() {
    var v = cur(), b = pl.querySelector(".pl-bar i");
    if (v && v.duration) b.style.transform = "scaleX(" + (v.currentTime / v.duration).toFixed(4) + ")";
    requestAnimationFrame(bar);
  })();

  /* grow from the tile */
  function ghostFrom(tile, toFull, done) {
    var r = tile.getBoundingClientRect(), img = tile.querySelector("img");
    var g = document.createElement("div"); g.className = "pl-ghost";
    g.innerHTML = '<img src="' + (img ? img.currentSrc || img.src : "") + '" alt="">';
    var full = { top: 0, left: 0, width: innerWidth, height: innerHeight };
    var a = toFull ? r : full, b = toFull ? full : r;
    function set(x) { g.style.top = x.top + "px"; g.style.left = x.left + "px"; g.style.width = x.width + "px"; g.style.height = x.height + "px"; }
    set(a); document.body.appendChild(g);
    g.getBoundingClientRect();
    g.classList.add("go"); set(b);
    setTimeout(function () { done && done(); g.classList.add("fade"); setTimeout(function () { g.remove(); }, 300); }, reduce ? 0 : 560);
  }
  function open(tile) {
    var scope = tile.closest("[data-featured], [data-work]") || document;
    var tiles = Array.prototype.filter.call(scope.querySelectorAll(".tile[data-video]"), function (t) { return !t.classList.contains("is-hidden"); });
    list = tiles.map(function (t) { return byVideo[t.getAttribute("data-video")] || { video: t.getAttribute("data-video"), thumb: "", client: "", title: "", category: "" }; });
    list._tiles = tiles;
    idx = Math.max(0, tiles.indexOf(tile)); srcTile = tile; muted = false;
    track.innerHTML = list.map(slideHTML).join("");
    document.documentElement.classList.add("pl-lock");
    var lp = tile.querySelector("video.loop"); if (lp) lp.pause();
    ghostFrom(tile, true, function () { pl.classList.add("open"); show(idx, true); });
  }
  function close() {
    if (!pl.classList.contains("open")) return;
    var v = cur(); if (v) v.pause();
    var t = list._tiles && list._tiles[idx];
    pl.classList.remove("open");
    var finish = function () { track.innerHTML = ""; document.documentElement.classList.remove("pl-lock"); };
    if (t && !reduce) {
      var r = t.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) { t.scrollIntoView({ block: "center" }); }
      ghostFrom(t, false, finish);
    } else finish();
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest(".tile[data-video]");
    if (t && !pl.contains(t)) { e.preventDefault(); e.stopImmediatePropagation(); open(t); }
  }, true);
  pl.querySelector(".pl-close").addEventListener("click", close);
  pl.querySelector(".pl-prev").addEventListener("click", function () { step(-1); });
  pl.querySelector(".pl-next").addEventListener("click", function () { step(1); });
  pl.querySelector(".pl-sound").addEventListener("click", function () {
    muted = !muted; var v = cur(); if (v) { v.muted = muted; if (!muted) v.play(); } syncSound();
  });
  track.addEventListener("click", function () { var v = cur(); if (!v) return; v.paused ? v.play() : v.pause(); });
  document.addEventListener("keydown", function (e) {
    if (!pl.classList.contains("open")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "j") { e.preventDefault(); step(1); }
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft" || e.key === "k") { e.preventDefault(); step(-1); }
    else if (e.key === " ") { e.preventDefault(); var v = cur(); if (v) v.paused ? v.play() : v.pause(); }
  });
  var wheelAcc = 0, wheelT = 0;
  pl.addEventListener("wheel", function (e) {
    e.preventDefault();
    var now = Date.now(); if (now - wheelT > 250) wheelAcc = 0; wheelT = now;
    wheelAcc += e.deltaY;
    if (Math.abs(wheelAcc) > 60) { step(wheelAcc > 0 ? 1 : -1); wheelAcc = 0; }
  }, { passive: false });
  var ty = null, tx = null;
  pl.addEventListener("touchstart", function (e) { ty = e.touches[0].clientY; tx = e.touches[0].clientX; }, { passive: true });
  pl.addEventListener("touchmove", function (e) { if (ty !== null) e.preventDefault(); }, { passive: false });
  pl.addEventListener("touchend", function (e) {
    if (ty === null) return;
    var dy = e.changedTouches[0].clientY - ty, dx = e.changedTouches[0].clientX - tx; ty = null;
    if (Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx)) step(dy < 0 ? 1 : -1);
  });

  /* ---------- Scroll timecode (the page as a timeline) ---------- */
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var stc = document.createElement("div"); stc.className = "scroll-tc"; stc.setAttribute("aria-hidden", "true");
    stc.innerHTML = '<b></b><span>00:00:00:00</span>';
    document.body.appendChild(stc);
    var span = stc.querySelector("span"), LEN = 90; /* the page plays like a 90 s cut */
    var upd = function () {
      var max = document.documentElement.scrollHeight - innerHeight;
      span.textContent = tc(max > 0 ? scrollY / max * LEN : 0);
      stc.classList.toggle("off", !!document.querySelector("[data-horse-reveal]") && scrollY < innerHeight * .7);
    };
    var idleT;
    stc.classList.add("idle");
    addEventListener("scroll", function () {
      upd(); stc.classList.remove("idle");
      clearTimeout(idleT); idleT = setTimeout(function () { stc.classList.add("idle"); }, 1100);
    }, { passive: true }); upd();
  }
})();
