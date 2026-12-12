/* porto-logo.js — logo teknologi melayang di bagian yang punya ruang kosong di sisinya,
   memakai gaya .porto-apung yang sama dengan bagian hitung mundur.
   Menambah logo: tambahkan satu baris di LETAK. Format tiap logo:
   [nama berkas svg di assets/img/tech, kiri %, atas %, ukuran px, kecepatan gulir, kiri % di ponsel, atas % di ponsel]
   Tanpa dua angka terakhir, logo itu disembunyikan di ponsel. */
(function () {
  "use strict";
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var akar = new URL("../../", document.currentScript.src).href;

  var LETAK = [
    [
      ".porto-kalimat",
      [
        ["javascript", 2.5, 17, 44, 0.1, 9, 7],
        ["mysql", 94.5, 24, 40, -0.08, 85, 8],
        ["laravel", 3, 72, 38, -0.12, 8, 91],
        ["docker", 93.5, 76, 46, 0.09, 82, 92],
      ],
    ],
    [
      ".porto-hall",
      [
        ["git", 47, 9, 38, 0.08],
        ["nodedotjs", 28, 91, 36, -0.1],
        ["postman", 72, 92, 34, 0.1],
      ],
    ],
    [
      "#certs",
      [
        ["figma", 12, 30, 46, 0.09, 6, 24],
        ["github", 86, 26, 44, -0.1, 84, 20],
        ["streamlit", 17, 70, 38, -0.08, 8, 72],
        ["tailwindcss", 81, 66, 46, 0.1, 82, 68],
      ],
    ],
    [
      "#contact",
      [
        ["git", 6, 20, 44, 0.07],
        ["github", 92, 27, 42, -0.08],
        ["tailwindcss", 8, 58, 38, -0.06],
        ["nodedotjs", 90, 62, 44, 0.07],
      ],
    ],
  ];

  var ponsel = matchMedia("(max-width: 760px)");
  var kelompok = [];
  var n = 0;
  LETAK.forEach(function (bagian) {
    var s = document.querySelector(bagian[0]);
    if (!s) return;
    if (getComputedStyle(s).position === "static")
      s.style.position = "relative";
    var daftar = bagian[1].map(function (d) {
      var w = document.createElement("span");
      w.className =
        "porto-apung pa-halus" + (d[5] === undefined ? " pa-desktop" : "");
      w.setAttribute("aria-hidden", "true");
      w.style.setProperty("--x", d[1] + "%");
      w.style.setProperty("--y", d[2] + "%");
      if (d[5] !== undefined) {
        w.style.setProperty("--mx", d[5] + "%");
        w.style.setProperty("--my", d[6] + "%");
      }
      w.style.width = w.style.height = d[3] + "px";
      var l = document.createElement("i");
      var alamat = 'url("' + akar + "assets/img/tech/" + d[0] + '.svg")';
      l.style.webkitMaskImage = alamat;
      l.style.maskImage = alamat;
      l.style.animationDelay = -n++ * 0.9 + "s";
      w.appendChild(l);
      s.insertBefore(w, s.firstChild);
      return { e: w, k: d[4] };
    });
    kelompok.push({ s: s, d: daftar, aktif: false });
  });
  if (!kelompok.length) return;

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (x) {
          for (var i = 0; i < kelompok.length; i++)
            if (kelompok[i].s === x.target)
              kelompok[i].aktif = x.isIntersecting;
        });
      },
      { rootMargin: "100px 0px" },
    );
    kelompok.forEach(function (g) {
      io.observe(g.s);
    });
  } else {
    kelompok.forEach(function (g) {
      g.aktif = true;
    });
  }

  /* tiap logo bergeser dengan kecepatan sendiri saat digulir */
  if (diam) return;
  function putar() {
    requestAnimationFrame(putar);
    var H = window.innerHeight;
    var hp = ponsel.matches;
    kelompok.forEach(function (g) {
      if (!g.aktif) return;
      var r = g.s.getBoundingClientRect();
      var jauh = r.top + r.height / 2 - H / 2;
      g.d.forEach(function (o) {
        o.e.style.translate =
          "0 " + (jauh * o.k * (hp ? 0.5 : 1)).toFixed(1) + "px";
      });
    });
  }
  requestAnimationFrame(putar);
})();
