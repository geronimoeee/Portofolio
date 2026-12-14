/* lando/04-interaksi.js: transisi halaman, tombol magnet, penanda menu. */
(function () {
  "use strict";
  var L = (window.LandoBagian = window.LandoBagian || {});
  var root = L.root;
  var $$ = L.$$;
  var reduce = L.reduce;
  var EASE_IO = L.EASE_IO;

  /* ---------- 11. Oval page transition between pages ---------- */
  if (!window.PortoTransisi) {
    var OVAL_FROM = "ellipse(20% 0% at 50% 100%)",
      OVAL_FULL_BOTTOM = "ellipse(100% 120% at 50% 100%)";
    var OVAL_FULL_TOP = "ellipse(100% 120% at 50% 0%)",
      OVAL_TO_TOP = "ellipse(20% 0% at 50% 0%)";
    function clearPT() {
      try {
        sessionStorage.removeItem("fx-pt");
      } catch (e) {}
      root.classList.remove("fx-pt-in");
      $$(".fx-pt").forEach(function (n) {
        n.remove();
      });
    }
    var arrived = false;
    try {
      arrived = sessionStorage.getItem("fx-pt") === "1";
    } catch (e) {}
    if (arrived && !reduce) {
      // the incoming page starts covered (html.fx-pt-in, set in <head>); open the overlay upward
      var cover = document.createElement("div");
      cover.className = "fx-pt";
      document.body.appendChild(cover);
      root.classList.remove("fx-pt-in");
      try {
        sessionStorage.removeItem("fx-pt");
      } catch (e) {}
      cover.animate([{ clipPath: OVAL_FULL_TOP }, { clipPath: OVAL_TO_TOP }], {
        duration: 800,
        delay: 120,
        easing: EASE_IO,
        fill: "forwards",
      }).onfinish = function () {
        cover.remove();
      };
    } else {
      clearPT();
    }
    addEventListener("pageshow", function (e) {
      if (e.persisted) clearPT();
    }); // back/forward cache

    function goWithTransition(href) {
      if (reduce) {
        location.href = href;
        return;
      }
      try {
        sessionStorage.setItem("fx-pt", "1");
      } catch (e) {}
      var c = document.createElement("div");
      c.className = "fx-pt";
      document.body.appendChild(c);
      var go = function () {
        location.href = href;
      };
      var a = c.animate(
        [{ clipPath: OVAL_FROM }, { clipPath: OVAL_FULL_BOTTOM }],
        { duration: 700, easing: EASE_IO, fill: "forwards" },
      );
      a.onfinish = go;
      setTimeout(go, 1500); // failsafe
    }
    document.addEventListener(
      "click",
      function (e) {
        if (
          e.defaultPrevented ||
          e.button !== 0 ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey
        )
          return;
        // project cards: where the browser can morph the cover into the detail page, let it
        // do that instead of the oval wipe (see features.css and the inline <style> in <head>)
        var tile = e.target.closest && e.target.closest(".bc");
        if (tile && !reduce && "PageRevealEvent" in window) {
          $$(".bc img").forEach(function (im) {
            im.style.viewTransitionName = "";
          });
          var cover = tile.querySelector("img");
          if (cover) cover.style.viewTransitionName = "project-hero";
          return; // the link, or app.js for the rest of the card, navigates
        }
        var a = e.target.closest && e.target.closest("a[href]");
        var href = null;
        if (a) {
          if (a.target === "_blank" || a.hasAttribute("download")) return;
          var u;
          try {
            u = new URL(a.href, location.href);
          } catch (_) {
            return;
          }
          if (u.origin !== location.origin) return;
          if (u.pathname === location.pathname && u.search === location.search)
            return; // same page / hash only
          if (!/\.html?$|\/$/.test(u.pathname)) return;
          href = u.href;
        } else {
          var card = e.target.closest && e.target.closest(".bc");
          var more = card && card.querySelector(".go");
          if (more) {
            e.stopPropagation();
            href = more.href;
          } // app.js would navigate instantly otherwise
        }
        if (!href) return;
        e.preventDefault();
        goWithTransition(href);
      },
      true,
    );
  }

  /* ---------- 12. Magnetic buttons + cursor ring (mouse only) ---------- */
  if (
    !reduce &&
    window.matchMedia &&
    matchMedia("(hover:hover) and (pointer:fine)").matches
  ) {
    var ring = null,
      rx = 0,
      ry = 0,
      rtx = 0,
      rty = 0,
      rraf = 0,
      magnet = null;
    var RING_HOVER = "a[href], button, .btn, .cta, .bc, .hc, .cr, .tab";
    // created on the first mouse move, not at load, so the swarm intro never snapshots it
    function ensureRing() {
      if (ring) return;
      ring = document.createElement("div");
      ring.className = "fx-ring";
      ring.setAttribute("aria-hidden", "true");
      document.body.appendChild(ring);
    }
    function ringLoop() {
      rraf = 0;
      rx += (rtx - rx) * 0.2;
      ry += (rty - ry) * 0.2;
      ring.style.transform =
        "translate3d(" +
        rx.toFixed(1) +
        "px," +
        ry.toFixed(1) +
        "px,0) translate(-50%,-50%)";
      if (Math.abs(rtx - rx) > 0.1 || Math.abs(rty - ry) > 0.1)
        rraf = requestAnimationFrame(ringLoop);
    }
    function releaseMagnet() {
      if (magnet) {
        magnet.style.translate = "";
        magnet = null;
      }
    }
    document.addEventListener(
      "pointermove",
      function (e) {
        if (e.pointerType && e.pointerType !== "mouse") return;
        ensureRing();
        rtx = e.clientX;
        rty = e.clientY;
        if (!ring.classList.contains("on")) {
          rx = rtx;
          ry = rty;
          ring.classList.add("on");
        }
        var t = e.target.closest ? e.target : null;
        ring.classList.toggle("big", !!(t && t.closest(RING_HOVER)));
        if (!rraf) rraf = requestAnimationFrame(ringLoop);
        var m = t && t.closest(".btn, .cta");
        if (m !== magnet) {
          releaseMagnet();
          magnet = m;
        }
        if (m) {
          var r = m.getBoundingClientRect();
          var dx = e.clientX - (r.left + r.width / 2),
            dy = e.clientY - (r.top + r.height / 2);
          m.style.translate =
            (dx * 0.22).toFixed(1) + "px " + (dy * 0.3).toFixed(1) + "px";
        }
      },
      { passive: true },
    );
    document.addEventListener("pointerdown", function () {
      if (ring) ring.classList.add("down");
    });
    document.addEventListener("pointerup", function () {
      if (ring) ring.classList.remove("down");
    });
    root.addEventListener("mouseleave", function () {
      releaseMagnet();
      if (ring) ring.classList.remove("on", "big", "down");
    });
  }

  /* ---------- 13. Scrollspy: the nav marks the section you are in ---------- */
  var spy = [];
  $$('.nl a[href^="#"]').forEach(function (a) {
    var sec = document.getElementById(a.getAttribute("href").slice(1));
    if (sec) spy.push({ a: a, sec: sec });
  });
  if (spy.length) {
    var spyTick = false;
    var paintSpy = function () {
      spyTick = false;
      var line = window.innerHeight * 0.35,
        cur = null;
      spy.forEach(function (p) {
        if (p.sec.getBoundingClientRect().top <= line) cur = p.a;
      });
      var ct = document.getElementById("contact");
      if (ct && ct.getBoundingClientRect().top <= line) cur = null; // Contact has its own button
      spy.forEach(function (p) {
        if (p.a === cur) p.a.setAttribute("aria-current", "true");
        else p.a.removeAttribute("aria-current");
      });
    };
    addEventListener(
      "scroll",
      function () {
        if (!spyTick) {
          spyTick = true;
          requestAnimationFrame(paintSpy);
        }
      },
      { passive: true },
    );
    addEventListener("resize", paintSpy);
    paintSpy();
  }
})();
