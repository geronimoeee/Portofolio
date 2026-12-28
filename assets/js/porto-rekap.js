/* porto-rekap.js — tiga bagian beranda ala halaman On Track di landonorris.com:
   1) foto project turun di atas kalimat besar sambil berganti
   2) jumlah project setinggi layar
   3) tabel project dan tabel sertifikat; gambarnya muncul di dekat kursor saat baris disorot
   Isinya diambil dari PROJ dan CERT di data.js, jadi ikut berubah saat datanya ditambah. */
(function () {
  "use strict";
  var P = window.PROJ,
    C = window.CERT || [];
  if (!P || !P.length || !document.getElementById("projects")) return;
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gerak = [];

  function buat(tag, kelas, isi) {
    var e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (isi) e.innerHTML = isi;
    return e;
  }
  function jepit(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function bhs() {
    return window.curLang === "id" ? "id" : "en";
  }
  var teks = [];
  function dua(e, en, id) {
    teks.push([e, en, id]);
    e.innerHTML = bhs() === "id" ? id : en;
    return e;
  }

  /* ---------- 1. foto turun di atas kalimat besar ---------- */
  function fotoTurun() {
    var s = document.querySelector(".porto-kalimat");
    if (!s || diam) return;
    var kartu = buat("div", "porto-turun");
    kartu.setAttribute("aria-hidden", "true");
    var foto = P.map(function (p) {
      var g = buat("img");
      g.src = p.img;
      g.alt = "";
      g.loading = "lazy";
      kartu.appendChild(g);
      return g;
    });
    s.classList.add("ada-foto");
    s.appendChild(kartu);
    var lama = -1;
    gerak.push(function (H) {
      var r = s.getBoundingClientRect();
      if (r.top > H || r.bottom < 0) return;
      /* 0 saat puncak bagian ada di 70% layar, 1 saat dasarnya naik ke 60% layar */
      var p = jepit((H * 0.7 - r.top) / (r.height + H * 0.1));
      kartu.style.transform =
        "translate3d(-50%," +
        (p * (r.height - kartu.offsetHeight)).toFixed(1) +
        "px,0) scale(" +
        (1 - 0.35 * p).toFixed(3) +
        ")";
      var n = Math.min(foto.length - 1, Math.floor(p * foto.length));
      if (n === lama) return;
      lama = n;
      foto.forEach(function (g, i) {
        g.classList.toggle("tampil", i === n);
      });
    });
  }

  /* ---------- 2. angka setinggi layar ---------- */
  var angka = null;
  function angkaRaksasa() {
    var proyek = document.getElementById("projects");
    if (!proyek) return;
    /* diletakkan sebelum garis pembatas bagian project */
    var awal = proyek.previousElementSibling;
    while (awal && !awal.classList.contains("div"))
      awal = awal.previousElementSibling;
    awal = awal || proyek;
    var s = (angka = buat("section", "porto-angka"));
    var b = buat("b", "", (P.length < 10 ? "0" : "") + P.length);
    var label = dua(buat("span"), "Projects shipped", "Project selesai");
    s.appendChild(b);
    s.appendChild(label);
    awal.parentNode.insertBefore(s, awal);
    if (diam) return;
    gerak.push(function (H) {
      var r = s.getBoundingClientRect();
      if (r.top > H || r.bottom < 0) return;
      var masuk = jepit((H - r.top) / H);
      b.style.transform =
        "scale(" + (0.55 + 0.45 * masuk * (2 - masuk)).toFixed(4) + ")";
      label.style.transform =
        "translate3d(" + ((1 - masuk) * 24).toFixed(2) + "vw,0,0)";
    });
  }

  /* ---------- 3. tabel project dan tabel sertifikat, masing-masing di bagiannya ---------- */
  var intip = document.getElementById("pv");
  var bisaSorot = matchMedia("(hover: hover) and (pointer: fine)").matches;
  function letakIntip(e) {
    var w = intip.offsetWidth || 380,
      h = intip.offsetHeight || 270;
    intip.style.transform =
      "translate(" +
      Math.max(12, Math.min(innerWidth - w - 12, e.clientX + 26)) +
      "px," +
      Math.max(12, Math.min(innerHeight - h - 12, e.clientY - h / 2)) +
      "px)";
  }
  /* gambar project atau sertifikat mengikuti kursor selama barisnya disorot */
  function pasangIntip(baris, d) {
    if (!intip || !bisaSorot || !d.img) return;
    baris.addEventListener("pointerenter", function (e) {
      intip.querySelector("img").src = d.img;
      intip.querySelector("span").textContent = d.nama;
      letakIntip(e);
      intip.classList.add("on");
    });
    baris.addEventListener("pointermove", letakIntip);
    baris.addEventListener("pointerleave", function () {
      intip.classList.remove("on");
    });
  }
  function tabel(induk, isi) {
    if (!induk || !isi.length) return;
    var s = buat("div", "porto-tabel");
    var daftar = buat("ul");
    isi.forEach(function (d, i) {
      var li = buat("li");
      var a = buat(d.ke ? "a" : "button", "porto-baris-karya");
      if (d.ke) a.href = d.ke;
      else {
        a.type = "button";
        a.addEventListener("click", function () {
          if (intip) intip.classList.remove("on");
          var asli = document.querySelector(
            '#certGrid [data-i="' + d.sertifikat + '"]',
          );
          if (asli) asli.click();
        });
      }
      a.appendChild(buat("i", "nomor", (i < 9 ? "0" : "") + (i + 1)));
      a.appendChild(buat("b")).textContent = d.nama;
      a.appendChild(dua(buat("span", "jenis"), d.jenis[0], d.jenis[1]));
      a.appendChild(buat("span", "ket")).textContent = d.ket;
      a.appendChild(buat("span", "tahun")).textContent = d.tahun;
      li.style.setProperty("--urut", i % 6);
      pasangIntip(a, d);
      li.appendChild(a);
      daftar.appendChild(li);
    });
    s.appendChild(daftar);
    induk.appendChild(s);

    if (diam || !("IntersectionObserver" in window)) return;
    s.classList.add("tertutup");
    var o = new IntersectionObserver(
      function (e) {
        if (!e[0].isIntersecting) return;
        s.classList.add("muncul");
        o.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    o.observe(daftar);
  }
  var JENIS = {
    web: ["Web app", "Aplikasi web"],
    mobile: ["Mobile app", "Aplikasi mobile"],
    game: ["Game", "Game"],
    data: ["Data &amp; AI", "Data &amp; AI"],
  };
  /* ---------- 4. kontak cukup satu tempat: footer. Bagian lamanya tinggal berisi printer struk ---------- */
  function satukanKontak() {
    var lama = document.getElementById("contact");
    var ajak = document.querySelector(".porto-kaki-ajak");
    if (!lama || !ajak) return;
    lama.id = "struk";
    lama.querySelector(".ct").hidden = true;
    /* semua tautan #contact mendarat di dasar footer, tempat tombol ajakan dan email terlihat */
    ajak.id = "contact";
  }
  function semuaTabel() {
    tabel(
      document.getElementById("projects"),
      P.map(function (p) {
        return {
          nama: p.n,
          jenis: JENIS[p.c] || ["Project", "Project"],
          ket: p.t.slice(0, 3).join(", "),
          tahun: p.y,
          img: p.img,
          ke:
            "projects/" +
            p.n.toLowerCase().replace(/[^a-z0-9]+/g, "-") +
            ".html",
        };
      }),
    );
    tabel(
      document.getElementById("certs"),
      C.map(function (c, i) {
        return {
          nama: c.n,
          jenis: ["Certificate", "Sertifikat"],
          ket: c.o.split(/ · |, /)[0],
          tahun: c.y,
          img: c.img,
          sertifikat: i,
        };
      }),
    );
  }

  /* angka dan tabel project dipindah ke tepat setelah ruangan 3D, supaya karya terlihat lebih dulu
     daripada profil dan keahlian */
  function naikkanProyek() {
    var proyek = document.getElementById("projects");
    var acuan =
      document.getElementById("cerita") ||
      document.querySelector(".porto-hero-bawah") ||
      document.getElementById("hero");
    if (!proyek || !acuan) return;
    acuan.parentNode.insertBefore(proyek, acuan.nextSibling);
    if (angka) proyek.parentNode.insertBefore(angka, proyek);
  }

  if (window.portoPakai("turun")) fotoTurun();
  angkaRaksasa();
  semuaTabel();
  naikkanProyek();
  if (!window.portoPakai("ajakan")) satukanKontak();

  var bahasa = bhs();
  setInterval(function () {
    if (bhs() === bahasa) return;
    bahasa = bhs();
    teks.forEach(function (t) {
      t[0].innerHTML = bahasa === "id" ? t[2] : t[1];
    });
  }, 250);

  if (window.gsap && gerak.length)
    gsap.ticker.add(function () {
      var H = window.innerHeight;
      for (var i = 0; i < gerak.length; i++) gerak[i](H);
    });
})();
