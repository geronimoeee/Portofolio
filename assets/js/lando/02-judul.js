/* lando/02-judul.js: gambar pengganti, judul muncul, huruf bergulir. */
(function () {
  "use strict";
  var L = (window.LandoBagian = window.LandoBagian || {});
  var reduce = L.reduce;
  var EASE_IO = L.EASE_IO;
  var $$ = L.$$;
  var EASE_OUT3 = L.EASE_OUT3;
  var $ = L.$;

  /* ---------- Image fallback: missing screenshots get a labelled placeholder, never a broken icon ---------- */
  function imgFallback(im) {
    if (!im || im.tagName !== "IMG" || im.dataset.ph) return;
    im.dataset.ph = "1";
    var t = (im.dataset.label || im.alt || "Screenshot").replace(
      /[&<>"]/g,
      function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
      },
    );
    var ac = "rgb(" + L.acCache + ")";
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#0a0a0a"/>' +
      '<circle cx="1000" cy="170" r="110" fill="none" stroke="' +
      ac +
      '" stroke-opacity=".45"/>' +
      '<circle cx="1000" cy="170" r="180" fill="none" stroke="' +
      ac +
      '" stroke-opacity=".22"/>' +
      '<text x="70" y="560" font-family="monospace" font-size="34" font-weight="700" fill="' +
      ac +
      '">' +
      t +
      "</text>" +
      '<text x="70" y="598" font-family="monospace" font-size="22" fill="#8a8a8a">screenshot coming soon</text></svg>';
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    document.dispatchEvent(new CustomEvent("fx-img-placeholder"));
  }
  document.addEventListener(
    "error",
    function (e) {
      imgFallback(e.target);
    },
    true,
  );
  // images that already failed before this script ran
  Array.prototype.forEach.call(document.images, function (im) {
    if (im.complete && im.naturalWidth === 0 && im.getAttribute("src"))
      imgFallback(im);
  });

  /* ---------- 1. Oval clip-path reveal (headings) ---------- */
  function wrapClip(el, inline) {
    var w = document.createElement("div");
    w.className = "fx-clip" + (inline ? " fx-inline" : "");
    el.parentNode.insertBefore(w, el);
    w.appendChild(el);
    return w;
  }
  function reveal(w, delay) {
    w._fxStarted = performance.now();
    if (reduce) {
      w.classList.add("fx-done");
      return;
    }
    var inner = w.firstElementChild;
    var o = {
      duration: 1500,
      easing: EASE_IO,
      delay: delay || 0,
      fill: "both",
    };
    w.animate(
      [
        { clipPath: "ellipse(20% 0% at 50% 100%)" },
        { clipPath: "ellipse(100% 120% at 50% 100%)" },
      ],
      o,
    );
    var a = inner.animate(
      [{ transform: "translateY(40%)" }, { transform: "translateY(0%)" }],
      o,
    );
    a.onfinish = function () {
      w.classList.add("fx-done");
      w.getAnimations().forEach(function (x) {
        x.cancel();
      });
      inner.getAnimations().forEach(function (x) {
        x.cancel();
      });
    };
  }
  /* teks muncul ala landonorris.com: blok warna menyapu masuk menutupi tiap baris, lalu keluar
     dan teksnya terbuka. Baris dipecah dengan GSAP SplitText. Tanpa library itu atau bila pengunjung
     mematikan animasi, dipakai reveal oval. */
  var perHuruf = !reduce && !!(window.gsap && window.SplitText);
  if (perHuruf) gsap.registerPlugin(SplitText);
  function pasangBlok(induk, sasaran) {
    var b = document.createElement("i");
    b.className = "porto-blok";
    b.setAttribute("aria-hidden", "true");
    induk.appendChild(b);
    b.style.left = sasaran.offsetLeft - 2 + "px";
    b.style.top = sasaran.offsetTop + "px";
    b.style.width = sasaran.offsetWidth + 4 + "px";
    b.style.height = sasaran.offsetHeight + "px";
    return b;
  }
  function hurufMuncul(el, jeda) {
    /* baris dipecah setelah hurufnya termuat, supaya pemotongannya tidak salah; ditunggu paling lama 1,2 detik */
    if (
      !el._tungguHuruf &&
      document.fonts &&
      document.fonts.status === "loading" &&
      !el.matches(".name, .script, .chip")
    ) {
      el._tungguHuruf = true;
      Promise.race([
        document.fonts.ready,
        new Promise(function (siap) {
          setTimeout(siap, 1200);
        }),
      ]).then(function () {
        hurufMuncul(el, jeda);
      });
      return;
    }
    var tampil = function () {
      el.style.visibility = "";
    };
    /* simpan teks Inggris asli sebelum dipecah; detail.js memakainya untuk ganti bahasa */
    if (el.hasAttribute("data-id") && !el.hasAttribute("data-en"))
      el.setAttribute("data-en", el.innerHTML);
    try {
      var pecah = null,
        bagian = [];
      if (el.matches(".name, .script, .chip")) {
        /* elemen pendek: satu blok menutupi seluruhnya */
        var induk = el.parentNode;
        induk.classList.add("porto-induk");
        bagian.push({ isi: el, blok: pasangBlok(induk, el) });
      } else {
        pecah = SplitText.create(el, {
          type: "lines",
          linesClass: "porto-baris",
        });
        pecah.lines.forEach(function (baris) {
          var isi = document.createElement("span");
          isi.className = "porto-isi";
          while (baris.firstChild) isi.appendChild(baris.firstChild);
          baris.appendChild(isi);
          bagian.push({ isi: isi, blok: pasangBlok(baris, isi) });
        });
      }
      bagian.forEach(function (x) {
        gsap.set(x.isi, { opacity: 0 });
        gsap.set(x.blok, { scaleX: 0, transformOrigin: "0% 50%" });
      });
      tampil();
      var urut = gsap.timeline({
        delay: jeda,
        onComplete: function () {
          /* kembalikan ke teks biasa; dilewati bila teksnya sudah diganti (ganti bahasa) */
          if (pecah) {
            if (pecah.lines[0] && el.contains(pecah.lines[0])) pecah.revert();
          } else {
            gsap.set(el, { clearProps: "opacity" });
            bagian[0].blok.remove();
          }
        },
      });
      bagian.forEach(function (x, i) {
        var t = i * 0.12;
        urut
          .to(x.blok, { scaleX: 1, duration: 0.45, ease: "power3.inOut" }, t)
          .set(x.isi, { opacity: 1 }, t + 0.45)
          .set(x.blok, { transformOrigin: "100% 50%" }, t + 0.45)
          .to(
            x.blok,
            { scaleX: 0, duration: 0.55, ease: "power3.inOut" },
            t + 0.47,
          );
      });
    } catch (e) {
      tampil();
    }
  }

  /* pembungkus tetap dipasang karena ikut mengatur tata letak; langsung ditandai selesai supaya tanpa oval */
  function bungkusDiam(el, inline) {
    wrapClip(el, inline).classList.add("fx-done");
    el.style.visibility = "hidden";
    return el;
  }

  var targets = [];
  $$(".sh .chip, .sh h1, .sh h2, .sh p").forEach(function (el, i) {
    var d = (i % 3) * 150;
    if (perHuruf) targets.push({ w: bungkusDiam(el), d: d, huruf: true });
    else targets.push({ w: wrapClip(el), d: d });
  });
  var heroEls = $$(".hero .script, .hero .name").map(function (el) {
    return perHuruf ? bungkusDiam(el, true) : wrapClip(el, true);
  });

  // Position check instead of IntersectionObserver: the wrapper is clipped to zero area before it
  // reveals, and a fully clipped target may never be reported as intersecting (it would stay hidden).
  var pending = targets.slice();
  function checkReveal() {
    var limit = window.innerHeight * 0.95;
    pending = pending.filter(function (t) {
      if (t.w.getBoundingClientRect().top >= limit) return true;
      if (t.huruf) hurufMuncul(t.w, t.d / 1000);
      else reveal(t.w, t.d);
      return false;
    });
    if (!pending.length) {
      removeEventListener("scroll", checkReveal);
      removeEventListener("resize", checkReveal);
    }
  }
  addEventListener("scroll", checkReveal, { passive: true });
  addEventListener("resize", checkReveal);
  checkReveal();
  // failsafe: a heading whose reveal started must never stay hidden if animations are blocked or throttled
  setInterval(function () {
    $$(".fx-clip:not(.fx-done)").forEach(function (w) {
      if (w._fxStarted && performance.now() - w._fxStarted > 4500)
        w.classList.add("fx-done");
    });
  }, 1000);
  if (!perHuruf)
    heroEls.forEach(function (w, i) {
      reveal(w, 200 + i * 150);
    });
  else {
    /* nama menunggu layar pembuka terangkat, dengan batas waktu bila layar pembuka tidak ada */
    var sudahHero = false;
    var mulaiHero = function () {
      if (sudahHero) return;
      sudahHero = true;
      heroEls.forEach(function (el, i) {
        hurufMuncul(el, i * 0.22);
      });
    };
    /* ada animasi masuk: nama baru muncul saat layar pembuka terbuka */
    if (window.portoIntroBuka) window.portoIntroBuka.then(mulaiHero);
    else {
      window.addEventListener(
        "porto:siap",
        function () {
          setTimeout(mulaiHero, 450);
        },
        { once: true },
      );
      setTimeout(mulaiHero, 3000);
    }
  }

  /* ---------- 2. Char roll hover ---------- */
  function buildRoll(el) {
    if (el._fxBusy) return;
    el._fxBusy = true;
    var txt = el.getAttribute("data-fx-text");
    if (!txt) txt = el.textContent;
    el.setAttribute("data-fx-text", txt);
    el.setAttribute("aria-label", txt.trim());
    el.textContent = "";
    var holder = document.createElement("span");
    holder.className = "fx-roll";
    holder.setAttribute("aria-hidden", "true");
    for (var i = 0; i < txt.length; i++) {
      var c = document.createElement("span");
      c.className = "fx-ch";
      c.textContent = txt[i];
      c.setAttribute("data-c", txt[i]);
      holder.appendChild(c);
    }
    el.appendChild(holder);
    el._fxBusy = false;
  }
  function roll(el, to) {
    $$(".fx-ch", el).forEach(function (c, i) {
      c.animate(
        [
          { transform: c.style.transform || "translateY(0)" },
          { transform: "translateY(" + (to ? "-100%" : "0") + ")" },
        ],
        { duration: 600, delay: i * 20, easing: EASE_OUT3, fill: "forwards" },
      );
    });
  }
  var rollEls = reduce ? [] : $$(".nl a, .cta, .btn");
  // The per-letter copies are built on first hover/focus, not at load. The swarm intro snapshots the
  // page at load and repaints every ::after it finds, so pre-built copies showed up twice.
  rollEls.forEach(function (el) {
    if (el.children.length) return; // only plain-text leaves
    function ready() {
      if (!$(".fx-roll", el)) {
        el.removeAttribute("data-fx-text");
        buildRoll(el);
      } // text may have changed (EN/ID)
    }
    el.addEventListener("mouseenter", function () {
      ready();
      roll(el, true);
    });
    el.addEventListener("focus", function () {
      ready();
      roll(el, true);
    });
    el.addEventListener("mouseleave", function () {
      if ($(".fx-roll", el)) roll(el, false);
    });
    el.addEventListener("blur", function () {
      if ($(".fx-roll", el)) roll(el, false);
    });
  });
})();
