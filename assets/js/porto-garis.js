/* porto-garis.js — garis kontur yang terus berubah bentuk, seperti latar landonorris.com.
   window.portoGaris(wadah, opsi) memasang kanvas di dalam wadah.
   opsi: warna (rgba garis), skala (besar lekukan, px), cepat (laju berubah) */
(function () {
  "use strict";
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ponsel = matchMedia("(pointer: coarse)").matches;

  /* kisi angka acak 3 dimensi; sumbu ketiga dipakai sebagai waktu */
  var N = 32,
    acak = new Float32Array(N * N * N),
    bibit = 7;
  for (var n = 0; n < acak.length; n++) {
    bibit = (bibit * 16807) % 2147483647;
    acak[n] = bibit / 2147483647;
  }
  function ambil(i, j, k) {
    return acak[((k & 31) * N + (j & 31)) * N + (i & 31)];
  }
  function licin(t) {
    return t * t * (3 - 2 * t);
  }
  function derau(u, v, w) {
    var i = Math.floor(u),
      j = Math.floor(v),
      k = Math.floor(w),
      a = licin(u - i),
      b = licin(v - j),
      c = licin(w - k);
    var p = ambil(i, j, k),
      q = ambil(i + 1, j, k),
      r = ambil(i, j + 1, k),
      s = ambil(i + 1, j + 1, k);
    var depan = p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b;
    p = ambil(i, j, k + 1);
    q = ambil(i + 1, j, k + 1);
    r = ambil(i, j + 1, k + 1);
    s = ambil(i + 1, j + 1, k + 1);
    var belakang = p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b;
    return depan + (belakang - depan) * c;
  }

  /* posisi kursor mendorong garis sedikit, dipakai bersama */
  var tx = 0,
    ty = 0;
  addEventListener(
    "pointermove",
    function (e) {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
    },
    { passive: true },
  );

  var guliran = 0;
  addEventListener(
    "scroll",
    function () {
      guliran = performance.now();
    },
    { passive: true },
  );

  window.portoGaris = function (wadah, opsi) {
    opsi = opsi || {};
    var warna = opsi.warna || "rgb(54,59,37)",
      skala = opsi.skala || 330,
      cepat = opsi.cepat || 0.05;
    var c = document.createElement("canvas");
    c.className = "porto-garis-kanvas";
    c.setAttribute("aria-hidden", "true");
    wadah.insertBefore(c, wadah.firstChild);
    var x = c.getContext("2d"),
      S = ponsel ? 17 : 11,
      L = 0,
      T = 0,
      kol = 0,
      bar = 0,
      nilai = null,
      gx = 0,
      gy = 0;

    function ukur() {
      L = c.clientWidth;
      T = c.clientHeight;
      if (!L || !T) {
        nilai = null;
        return;
      }
      var r = Math.min(window.devicePixelRatio || 1, ponsel ? 1 : 1.25);
      c.width = L * r;
      c.height = T * r;
      x.setTransform(r, 0, 0, r, 0, 0);
      kol = Math.ceil(L / S) + 1;
      bar = Math.ceil(T / S) + 1;
      nilai = new Float32Array(kol * bar);
    }
    function gambar(detik) {
      if (!nilai || c.clientWidth !== L || c.clientHeight !== T) ukur();
      if (!nilai) return;
      gx += (tx - gx) * 0.06;
      gy += (ty - gy) * 0.06;
      var i, j;
      for (j = 0; j < bar; j++)
        for (i = 0; i < kol; i++)
          nilai[j * kol + i] = derau(
            (i * S) / skala + 4.3 + gx * 0.55 + detik * 0.018,
            (j * S) / skala + 1.7 + gy * 0.55,
            detik * cepat,
          );
      x.clearRect(0, 0, L, T);
      x.strokeStyle = warna;
      x.lineWidth = 1.4;
      x.lineCap = "round";
      x.beginPath();
      for (var tinggi = 0.2; tinggi < 0.84; tinggi += 0.125)
        for (j = 0; j < bar - 1; j++)
          for (i = 0; i < kol - 1; i++) {
            var a = nilai[j * kol + i],
              b = nilai[j * kol + i + 1],
              d = nilai[(j + 1) * kol + i + 1],
              e = nilai[(j + 1) * kol + i];
            /* kotak yang tidak dilewati garis dilompati */
            var dalam = a < tinggi;
            if (
              dalam === b < tinggi &&
              dalam === d < tinggi &&
              dalam === e < tinggi
            )
              continue;
            var t = [];
            if (a < tinggi !== b < tinggi)
              t.push(i + (tinggi - a) / (b - a), j);
            if (b < tinggi !== d < tinggi)
              t.push(i + 1, j + (tinggi - b) / (d - b));
            if (e < tinggi !== d < tinggi)
              t.push(i + (tinggi - e) / (d - e), j + 1);
            if (a < tinggi !== e < tinggi)
              t.push(i, j + (tinggi - a) / (e - a));
            for (var p = 0; p + 3 < t.length; p += 4) {
              x.moveTo(t[p] * S, t[p + 1] * S);
              x.lineTo(t[p + 2] * S, t[p + 3] * S);
            }
          }
      x.stroke();
    }

    /* latar halaman berhenti digambar ulang selama ruangan 3D memenuhi layar, supaya adegannya tetap mulus */
    var latarHalaman = wadah.classList.contains("porto-kontur");
    function tertutup() {
      if (latarHalaman && window.portoHeroPenuh) return true;
      var s = latarHalaman && document.getElementById("cerita");
      if (!s) return false;
      var r = s.getBoundingClientRect();
      return r.top <= 0 && r.bottom >= innerHeight;
    }

    var terlihat = false,
      lama = 0;
    function putar(kini) {
      if (!terlihat) return;
      requestAnimationFrame(putar);
      if (kini - lama < (ponsel ? 140 : 50)) return; // 20 gambar per detik, di ponsel 7
      if (lama && tertutup()) return;
      /* di ponsel: berhenti selama digulir, dan kanvas yang sangat tinggi cukup digambar sekali */
      if (
        ponsel &&
        lama &&
        (kini - guliran < 160 ||
          (T > innerHeight * 1.5 &&
            c.clientHeight === T &&
            c.clientWidth === L))
      )
        return;
      lama = kini;
      gambar(kini / 1000);
    }
    function nyala(ya) {
      if (ya && !terlihat) {
        terlihat = true;
        if (diam) {
          gambar(3);
          terlihat = false;
        } else requestAnimationFrame(putar);
      } else if (!ya) terlihat = false;
    }
    if ("IntersectionObserver" in window)
      new IntersectionObserver(function (d) {
        nyala(d[d.length - 1].isIntersecting);
      }).observe(wadah);
    else nyala(true);
    addEventListener("resize", function () {
      ukur();
      lama = 0;
      if (diam) gambar(3);
    });
    return c;
  };
})();
