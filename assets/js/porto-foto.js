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
  function pasang(img, bingkai, jenis) {
    bingkai.classList.add("pf-bingkai", "pf-" + jenis);
    img.classList.add("pf-gambar");
    daftar.push({ b: bingkai, g: img, jenis: jenis });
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
        d.g.style.translate = L < 800 ? "0 " + (-dy * 6).toFixed(2) + "%" : (-dx * 7).toFixed(2) + "% 0";
        d.b.style.rotate = miring.toFixed(2) + "deg";
      } else d.g.style.translate = "0 " + (-dy * (d.jenis === "hero" ? 6 : 9)).toFixed(2) + "%";
    }
  }
  if (!diam && daftar.length && window.gsap) gsap.ticker.add(putar);

  /* ---------- 5. HP: miring perangkat menggeser foto hero sedikit ---------- */
  (function () {
    var bingkai = document.querySelector("#hero .portrait");
    if (diam || !bingkai || !window.gsap || !matchMedia("(pointer: coarse)").matches || !("DeviceOrientationEvent" in window)) return;
    /* iPhone/iPad meminta izin sensor lewat jendela sistem; dilewati agar tidak muncul tiba-tiba */
    if (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return;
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
      return '<svg viewBox="0 0 32 32"' + (i ? "" : ' class="nyala"') + ">" + s + "</svg>";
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
})();
