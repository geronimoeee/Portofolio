/* lando/03-gulir.js: efek saat halaman digulir. */
(function () {
  "use strict";
  var L = (window.LandoBagian = window.LandoBagian || {});
  var $ = L.$;
  var reduce = L.reduce;
  var $$ = L.$$;
  var EASE_IO = L.EASE_IO;
  var root = L.root;

  /* ---------- 3. Scroll-reactive marquee ---------- */
  var anchor = $(".div");
  if (anchor && !reduce) {
    var words = [
      "Expo",
      "React Native",
      "TypeScript",
      "Firebase",
      "Firestore",
      "Vercel",
      "Laravel",
      "Flutter",
    ];
    var band = document.createElement("div");
    band.className = "fx-marquee";
    band.setAttribute("aria-hidden", "true");
    var track = document.createElement("div");
    track.className = "fx-marquee-track";
    function makeSet() {
      var s = document.createElement("div");
      s.className = "fx-marquee-set";
      words.forEach(function (w) {
        var sp = document.createElement("span");
        sp.textContent = w;
        s.appendChild(sp);
        s.appendChild(document.createElement("i"));
      });
      return s;
    }
    track.appendChild(makeSet());
    track.appendChild(makeSet());
    band.appendChild(track);
    anchor.parentNode.insertBefore(band, anchor);

    var x = 0,
      dir = -1,
      base = 0.6,
      vel = 0,
      lastY = window.scrollY,
      visible = false,
      raf = 0;
    new IntersectionObserver(
      function (es) {
        visible = es[0].isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(tick);
      },
      { rootMargin: "100px" },
    ).observe(band);
    window.addEventListener(
      "scroll",
      function () {
        var y = window.scrollY,
          d = y - lastY;
        lastY = y;
        if (d) {
          dir = d > 0 ? -1 : 1;
          vel += Math.min(Math.abs(d), 80) * 0.06;
        } // flips with scroll direction
      },
      { passive: true },
    );
    function tick() {
      raf = 0;
      if (!visible) return;
      vel *= 0.92;
      x += dir * (base + vel);
      var half = track.scrollWidth / 2;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      track.style.transform = "translate3d(" + x + "px,0,0)";
      raf = requestAnimationFrame(tick);
    }
  }

  /* ---------- 4. Highlight bar wipe ---------- */
  $$(".hero .d strong").forEach(function (el) {
    if (reduce) return;
    var t = el.textContent;
    el.textContent = "";
    el.classList.add("fx-hl");
    var s = document.createElement("span");
    s.textContent = t;
    el.appendChild(s);
    // bar sweeps in from left, then exits right (scaleX wipe, like the site's text highlights)
    var bar = document.createElement("i");
    bar.style.cssText =
      "position:absolute;inset:0 -.15em;background:var(--red);z-index:0;pointer-events:none;transform:scaleX(0)";
    el.insertBefore(bar, el.firstChild);
    bar.animate(
      [
        { transform: "scaleX(0)", transformOrigin: "left center" },
        { transform: "scaleX(1)", transformOrigin: "left center", offset: 0.5 },
        {
          transform: "scaleX(1)",
          transformOrigin: "right center",
          offset: 0.5,
        },
        { transform: "scaleX(0)", transformOrigin: "right center" },
      ],
      { duration: 1200, delay: 900, easing: EASE_IO, fill: "forwards" },
    ).onfinish = function () {
      bar.remove();
    };
  });

  /* ---------- 5. Counter: numbers count up when visible ---------- */
  var EASE_OUT_EXPO = function (t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  };
  function countUp(b) {
    var m = /^(\d+)(.*)$/.exec(b.textContent.trim());
    if (!m) return;
    var n = +m[1],
      suffix = m[2];
    if (reduce) return;
    var t0 = performance.now(),
      dur = 1600,
      last = b.textContent;
    (function step(now) {
      // stop if someone else rewrote the number meanwhile (EN/ID switch)
      if (b.textContent !== last) return;
      var p = Math.min((now - t0) / dur, 1);
      b.textContent = last = Math.round(n * EASE_OUT_EXPO(p)) + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  var statB = $$(".hr .stats b");
  if (statB.length && !reduce && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            cio.unobserve(e.target);
            countUp(e.target);
          }
        });
      },
      { threshold: 0.6 },
    );
    statB.forEach(function (b) {
      cio.observe(b);
    });
  }

  /* ---------- 6. Image wipe on project cards ---------- */
  function wipe(bi) {
    if (bi._fxWiped || reduce) return;
    bi._fxWiped = true;
    var cover = document.createElement("i");
    cover.className = "fx-wipe";
    bi.appendChild(cover);
    var o = { duration: 1100, easing: EASE_IO, fill: "forwards" };
    cover.animate(
      [
        { transform: "scaleY(0)", transformOrigin: "50% 100%" },
        { transform: "scaleY(1)", transformOrigin: "50% 100%", offset: 0.5 },
        { transform: "scaleY(1)", transformOrigin: "50% 0%", offset: 0.5 },
        { transform: "scaleY(0)", transformOrigin: "50% 0%" },
      ],
      o,
    ).onfinish = function () {
      cover.remove();
    };
    var img = $("img", bi);
    if (img)
      img.animate(
        [
          { transform: "scale(1.2)" },
          { transform: "scale(1.2)", offset: 0.5 },
          { transform: "scale(1)" },
        ],
        { duration: 1100, easing: EASE_IO },
      );
  }
  var grid = $("#grid");
  if (grid && !reduce && "IntersectionObserver" in window) {
    var wio = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            wio.unobserve(e.target);
            wipe(e.target);
          }
        });
      },
      { threshold: 0.25 },
    );
    var scan = function () {
      $$(".bi", grid).forEach(function (bi) {
        if (!bi._fxSeen) {
          bi._fxSeen = true;
          wio.observe(bi);
        }
      });
    };
    scan();
    // app.js re-renders #grid via innerHTML (filters, language) -> new nodes are not wiped again
    new MutationObserver(function () {
      $$(".bi", grid).forEach(function (bi) {
        bi._fxWiped = true;
        bi._fxSeen = true;
      });
    }).observe(grid, { childList: true });
  }

  /* ---------- 7. Cursor glow trail (canvas 2D, desktop only) ---------- */
  if (
    !reduce &&
    window.matchMedia &&
    matchMedia("(hover:hover) and (pointer:fine)").matches
  ) {
    var cv = document.createElement("canvas");
    cv.className = "fx-trail";
    cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    var ctx = cv.getContext("2d"),
      dpr = Math.min(window.devicePixelRatio || 1, 2),
      W = 0,
      H = 0;
    var resize = function () {
      W = innerWidth;
      H = innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.width = W + "px";
      cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener("resize", resize);
    var pts = [],
      mx = 0,
      my = 0,
      sx = 0,
      sy = 0,
      run = false;
    addEventListener(
      "pointermove",
      function (e) {
        mx = e.clientX;
        my = e.clientY;
        if (!pts.length) {
          sx = mx;
          sy = my;
        }
        if (!run) {
          run = true;
          requestAnimationFrame(loop);
        }
      },
      { passive: true },
    );
    function loop() {
      sx += (mx - sx) * 0.22;
      sy += (my - sy) * 0.22; // lerp-follow
      pts.push({ x: sx, y: sy, life: 1 });
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (var i = pts.length - 1; i >= 0; i--) {
        var p = pts[i];
        p.life -= 0.035;
        if (p.life <= 0) {
          pts.splice(i, 1);
          continue;
        }
        var r = 6 + 34 * p.life;
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, "rgba(" + L.acCache + "," + 0.16 * p.life + ")");
        g.addColorStop(1, "rgba(" + L.acCache + ",0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, 6.2832);
        ctx.fill();
      }
      if (pts.length && (Math.abs(mx - sx) > 0.3 || pts.length > 1))
        requestAnimationFrame(loop);
      else {
        run = false;
        ctx.clearRect(0, 0, W, H);
      }
    }
  }

  /* ---------- 8. Profile photo wipe (once, on load) ---------- */
  var portrait = $(".portrait");
  if (portrait && !reduce) {
    var pc = document.createElement("i");
    pc.className = "fx-wipe fx-wipe-p";
    portrait.appendChild(pc);
    var po = { duration: 1200, delay: 700, easing: EASE_IO, fill: "forwards" };
    pc.animate(
      [
        { transform: "scaleY(0)", transformOrigin: "50% 100%" },
        { transform: "scaleY(1)", transformOrigin: "50% 100%", offset: 0.5 },
        { transform: "scaleY(1)", transformOrigin: "50% 0%", offset: 0.5 },
        { transform: "scaleY(0)", transformOrigin: "50% 0%" },
      ],
      po,
    ).onfinish = function () {
      pc.remove();
    };
    var pimg = $("img", portrait);
    if (pimg)
      pimg.animate(
        [
          { transform: "scale(1.15)" },
          { transform: "scale(1.15)", offset: 0.5 },
          { transform: "scale(1)" },
        ],
        { duration: 1200, delay: 700, easing: EASE_IO },
      );
  }

  /* ---------- 9. 3D tilt on cards (desktop, delegated so re-rendered cards keep working) ---------- */
  if (
    !reduce &&
    window.matchMedia &&
    matchMedia("(hover:hover) and (pointer:fine)").matches
  ) {
    var tilted = null;
    var untilt = function () {
      if (tilted) {
        tilted.style.removeProperty("--rx");
        tilted.style.removeProperty("--ry");
        tilted.classList.remove("fx-tilt");
        tilted = null;
      }
    };
    document.addEventListener(
      "pointermove",
      function (e) {
        var card = e.target.closest && e.target.closest(".bc, .hc");
        if (card !== tilted) {
          untilt();
          if (card) {
            tilted = card;
            card.classList.add("fx-tilt");
          }
        }
        if (!card) return;
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5,
          py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--rx", (-py * 7).toFixed(2) + "deg");
        card.style.setProperty("--ry", (px * 7).toFixed(2) + "deg");
      },
      { passive: true },
    );
    root.addEventListener("mouseleave", untilt);
  }

  /* ---------- 10. Scroll progress bar ---------- */
  var bar = document.createElement("div");
  bar.className = "fx-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  var pTick = false;
  function paintProgress() {
    pTick = false;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform =
      "scaleX(" + (h > 0 ? Math.min(window.scrollY / h, 1) : 0) + ")";
  }
  addEventListener(
    "scroll",
    function () {
      if (!pTick) {
        pTick = true;
        requestAnimationFrame(paintProgress);
      }
    },
    { passive: true },
  );
  addEventListener("resize", paintProgress);
  paintProgress();
})();
