/* porto-foto.js — supaya foto tidak diam, mengikuti cara landonorris.com:
   1) balok lime menyapu sebelum foto tampil
   2) gambar bergeser di dalam bingkainya saat digulir
   3) ponsel melayang pelan dan condong mengikuti kecepatan gulir
   4) ikon kecil yang berganti-ganti di atas judul */
(function () {
  "use strict";
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function semua(pilih) {
    return [].slice.call(document.querySelectorAll(pilih));
  }

  /* ---------- bingkai foto ---------- */
  var daftar = [];
  var nPonsel = 0;
  /* tiap ponsel bergeser dengan kedalaman sendiri: ada yang maju, ada yang mundur */
  var KEDALAMAN = [0.1, -0.16, 0.22, -0.08, 0.18, -0.12];
  function pasang(img, bingkai, jenis) {
    bingkai.classList.add("pf-bingkai", "pf-" + jenis);
    img.classList.add("pf-gambar");
    daftar.push({
      b: bingkai,
      g: img,
      jenis: jenis,
      k: jenis === "ponsel" ? nPonsel++ : 0,
    });
  }
  semua(".j-ponsel > img").forEach(function (img) {
    var w = document.createElement("div");
    img.parentNode.insertBefore(w, img);
    w.appendChild(img);
    pasang(img, w, "ponsel");
  });
  [
    [".j-hero-foto > img", "hero"],
    [".j-angka-foto > img", "angka"],
    [".j-sebar-item > div > img", "sebar"],
    [".porto-juara-foto > img", "sebar"],
  ].forEach(function (x) {
    semua(x[0]).forEach(function (img) {
      pasang(img, img.parentNode, x[1]);
    });
  });

  /* ---------- 1. sapuan lime saat foto pertama terlihat ---------- */
  function amati() {
    if (diam || !("IntersectionObserver" in window))
      return daftar.forEach(function (d) {
        d.b.classList.add("pf-buka");
      });
    var o = new IntersectionObserver(
      function (masuk) {
        masuk.forEach(function (m) {
          if (!m.isIntersecting) return;
          o.unobserve(m.target);
          m.target.classList.add("pf-buka");
        });
      },
      { threshold: 0.12 },
    );
    daftar.forEach(function (d) {
      /* bingkai hero terpotong sampai animasi masuknya selesai, jadi tidak bisa diamati */
      if (d.jenis === "hero") d.b.classList.add("pf-buka");
      else o.observe(d.b);
    });
  }
  (window.portoIntroBuka || Promise.resolve()).then(amati);

  /* ---------- 2 & 3. geser di dalam bingkai, condong mengikuti gulir ---------- */
  var lama = window.scrollY,
    laju = 0;
  function putar() {
    var y = window.scrollY;
    laju += (y - lama - laju) * 0.1;
    lama = y;
    var L = window.innerWidth,
      H = window.innerHeight,
      miring = Math.max(-6, Math.min(6, laju * 0.16));
    for (var i = 0; i < daftar.length; i++) {
      var d = daftar[i],
        r = d.b.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H || r.right < 0 || r.left > L) continue;
      var dx = (r.left + r.width / 2 - L / 2) / L,
        dy = (r.top + r.height / 2 - H / 2) / H;
      if (d.jenis === "ponsel") {
        /* galeri ponsel berjalan ke samping di layar lebar, ke bawah di layar sempit */
        d.g.style.translate =
          L < 800
            ? "0 " + (-dy * 6).toFixed(2) + "%"
            : (-dx * 7).toFixed(2) + "% 0";
        d.b.style.rotate = miring.toFixed(2) + "deg";
        var f = KEDALAMAN[d.k % KEDALAMAN.length];
        d.b.style.translate =
          L < 800
            ? (dy * f * 46).toFixed(1) + "px 0"
            : "0 " + (dx * f * H * 0.55).toFixed(1) + "px";
      } else
        d.g.style.translate =
          "0 " + (-dy * (d.jenis === "hero" ? 6 : 9)).toFixed(2) + "%";
    }
  }
  if (!diam && daftar.length && window.gsap) gsap.ticker.add(putar);

  /* ---------- 5. HP: miring perangkat menggeser foto hero sedikit ---------- */
  (function () {
    var bingkai = document.querySelector("#hero .portrait");
    if (
      diam ||
      !bingkai ||
      !window.gsap ||
      !matchMedia("(pointer: coarse)").matches ||
      !("DeviceOrientationEvent" in window)
    )
      return;
    /* iPhone/iPad meminta izin sensor lewat jendela sistem; dilewati agar tidak muncul tiba-tiba */
    if (
      /iP(hone|ad|od)/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    )
      return;
    var tx = 0,
      ty = 0,
      x = 0,
      y = 0,
      g0 = null,
      b0 = null,
      terlihat = true;
    function batas(n) {
      return Math.max(-1, Math.min(1, n));
    }
    addEventListener(
      "deviceorientation",
      function (e) {
        if (e.gamma == null || e.beta == null) return;
        if (g0 === null) {
          g0 = e.gamma;
          b0 = e.beta;
        }
        /* titik nol ikut bergeser pelan, jadi hanya gerakan miring yang terasa */
        g0 += (e.gamma - g0) * 0.012;
        b0 += (e.beta - b0) * 0.012;
        tx = batas((e.gamma - g0) / 18) * 12;
        ty = batas((e.beta - b0) / 18) * 9;
      },
      { passive: true },
    );
    if ("IntersectionObserver" in window)
      new IntersectionObserver(function (d) {
        terlihat = d[d.length - 1].isIntersecting;
      }).observe(bingkai);
    gsap.ticker.add(function () {
      if (!terlihat) return;
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      bingkai.style.translate = x.toFixed(2) + "px " + y.toFixed(2) + "px";
    });
  })();

  /* ---------- 4. ikon kecil berganti-ganti di atas judul ---------- */
  var IKON = [
    /* cangkir kopi */
    '<path d="M6 12h16v7a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7z"/><path d="M22 14h2a3.5 3.5 0 0 1 0 7h-2.5M11 4c-2 2 2 3 0 5M17 4c-2 2 2 3 0 5"/>',
    /* ponsel */
    '<rect x="9" y="3" width="14" height="26" rx="3.5"/><path d="M14 7h4M14.5 25h3"/>',
    /* kartu koleksi */
    '<rect x="11" y="6" width="15" height="21" rx="2.5" transform="rotate(9 18 16)"/><path d="M8 8.5 5.6 9a2 2 0 0 0-1.5 2.4l3 13.4M18.5 12l1.3 3 3.2.4-2.4 2.2.7 3.2-2.8-1.7-2.8 1.7.6-3.2-2.4-2.2 3.3-.4z"/>',
    /* printer */
    '<path d="M9 12V4h14v8M9 22H5V12h22v10h-4"/><path d="M9 18h14v10H9zM12.5 22h7M12.5 25h5"/>',
  ];
  var ikon = [];
  function taruh(induk, sebelum) {
    var e = document.createElement("span");
    e.className = "pf-ikon";
    e.setAttribute("aria-hidden", "true");
    e.innerHTML = IKON.map(function (s, i) {
      return (
        '<svg viewBox="0 0 32 32"' +
        (i ? "" : ' class="nyala"') +
        ">" +
        s +
        "</svg>"
      );
    }).join("");
    induk.insertBefore(e, sebelum);
    ikon.push(e);
  }
  semua(".porto-kipas > h2").forEach(function (h) {
    taruh(h.parentNode, h);
  });
  semua(".j-lanjut > a").forEach(function (a) {
    taruh(a, a.firstChild);
  });
  var urut = 0;
  if (!diam && ikon.length)
    setInterval(function () {
      if (document.hidden) return;
      urut = (urut + 1) % IKON.length;
      ikon.forEach(function (e) {
        if (e.closest(".porto-tidur")) return;
        [].forEach.call(e.children, function (s, i) {
          s.classList.toggle("nyala", i === urut);
        });
      });
    }, 900);

  /* ---------- 6 dan 7. satu pelacak gulir untuk marquee dua arah dan warna latar ---------- */
  (function () {
    if (!window.gsap) return;
    var gulir = { y: window.scrollY, v: 0, arah: 1 };
    function lacak() {
      var y = window.scrollY,
        d = y - gulir.y;
      gulir.y = y;
      gulir.v += (d - gulir.v) * 0.12;
      if (Math.abs(d) > 1.2) gulir.arah = d > 0 ? 1 : -1;
    }
    /* 6. marquee berbalik arah saat menggulir ke atas dan ngebut sesuai kecepatan gulir */
    var pita = [],
      lajuPita = 1;
    (window.portoIntroBuka || Promise.resolve()).then(function () {
      document.getAnimations().forEach(function (a) {
        if (
          a.animationName !== "porto-pita" &&
          a.animationName !== "porto-kolab-jalan"
        )
          return;
        var dur = a.effect.getComputedTiming().duration;
        if (!(dur > 0)) return;
        /* diberi landasan waktu panjang: diputar mundur pun tidak pernah menyentuh waktu nol */
        a.currentTime = dur * 600 + ((a.currentTime || 0) % dur);
        pita.push(a);
      });
    });

    /* 7. warna dasar latar sutra bergeser halus mengikuti bagian yang sedang dilihat */
    var WARNA = [
      ["#hero", [0.067, 0.067, 0.067]],
      ["#cerita", [0.067, 0.067, 0.067]],
      [".porto-kalimat", [0.082, 0.1, 0.052]],
      ["#about", [0.11, 0.125, 0.065]],
      ["#skills", [0.055, 0.1, 0.082]],
      [".porto-duo", [0.095, 0.11, 0.055]],
      [".porto-galeri", [0.12, 0.13, 0.075]],
      ["#projects", [0.067, 0.067, 0.067]],
      [".porto-hall", [0.09, 0.1, 0.06]],
      ["#certs", [0.06, 0.09, 0.09]],
      [".porto-hitung", [0.1, 0.125, 0.045]],
      ["#contact", [0.085, 0.105, 0.05]],
    ]
      .map(function (w) {
        return { e: document.querySelector(w[0]), c: w[1] };
      })
      .filter(function (w) {
        return w.e;
      });
    var dasar = [0.067, 0.067, 0.067],
      hitung = 0;
    if (WARNA.length) window.__latarDasar = dasar;

    gsap.ticker.add(function () {
      lacak();
      hitung++;
      var H = window.innerHeight;
      if (pita.length && !diam) {
        var tuju = gulir.arah * (1 + Math.min(Math.abs(gulir.v) * 0.18, 5));
        lajuPita += (tuju - lajuPita) * 0.1;
        for (var i = 0; i < pita.length; i++)
          if (Math.abs(pita[i].playbackRate - lajuPita) > 0.003)
            pita[i].playbackRate = lajuPita;
      }
      if (WARNA.length && hitung % 6 === 0) {
        var pilih = null;
        for (var j = 0; j < WARNA.length; j++) {
          var r = WARNA[j].e.getBoundingClientRect();
          if (r.top <= H * 0.5 && r.bottom > H * 0.5) {
            pilih = WARNA[j].c;
            break;
          }
        }
        if (pilih)
          for (var k = 0; k < 3; k++)
            dasar[k] += (pilih[k] - dasar[k]) * 0.06 * 6;
      }
    });
  })();
})();
