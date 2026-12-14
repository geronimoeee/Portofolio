/* porto-lando.js — efek yang terinspirasi landonorris.com:
   1) tanda tangan yang menulis sendiri di atas foto
   2) teks raksasa berjalan di belakang foto, makin kencang saat digulir
   3) (project unggulan dipindah ke porto-unggulan.js)
   4) garis kontur bergerak pelan di latar
   5) galeri berlapis yang bergerak beda kecepatan
   6) dua pilihan besar: Web atau Mobile
   7) latar berubah terang di bagian galeri */
(function () {
  "use strict";
  var hero = document.getElementById("hero");
  var proyek = document.getElementById("projects");
  if (!hero || !proyek) return;
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var GAMBAR = "assets/img/projects/";

  function buat(tag, kelas, isi) {
    var e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (isi) e.innerHTML = isi;
    return e;
  }
  function jepit(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  /* teks dua bahasa: [elemen, inggris, indonesia] */
  var teks = [];
  function dua(elemen, en, id) {
    teks.push([elemen, en, id]);
    elemen.innerHTML = window.curLang === "id" ? id : en;
    return elemen;
  }

  /* ---------- 4. garis kontur seperti peta ---------- */
  function kontur() {
    var wadah = buat("div", "porto-kontur");
    wadah.setAttribute("aria-hidden", "true");
    document.body.insertBefore(wadah, document.body.firstChild);
    if (window.portoGaris) window.portoGaris(wadah);
  }

  /* ---------- 1. tanda tangan ---------- */
  function tandaTangan() {
    var bingkai = hero.querySelector(".portrait");
    if (!bingkai) return;
    var t = buat(
      "div",
      "porto-ttd",
      '<svg viewBox="0 0 420 220" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M84 34C72 72 52 128 34 172"/>' +
        '<path d="M146 38C120 62 88 88 58 104"/>' +
        '<path d="M68 99C90 112 96 150 118 156C134 160 150 130 172 118C158 106 134 126 136 146C140 166 164 148 176 118C170 136 164 158 178 157C196 154 212 112 232 72C242 52 252 42 248 62C240 96 222 130 212 164C220 134 244 112 256 118C268 126 242 140 228 138C246 142 244 162 262 158C278 154 292 124 316 116C300 106 278 126 280 146C284 166 308 148 320 118C314 136 308 158 322 157C340 155 358 140 390 112"/>' +
        '<path d="M372 176C290 190 170 196 46 188"/></svg>',
    );
    t.setAttribute("aria-hidden", "true");
    bingkai.appendChild(t);
    if (diam || !window.gsap) return;
    var garis = [].slice.call(t.querySelectorAll("path"));
    garis.forEach(function (g) {
      var p = g.getTotalLength();
      g.style.strokeDasharray = p + " " + (p + 10);
      g.style.strokeDashoffset = p;
      g.style.opacity = 0;
    });
    var sudah = false;
    function tulis() {
      if (sudah) return;
      sudah = true;
      var urut = gsap.timeline({ delay: 1.1 });
      [0.28, 0.2, 1.5, 0.4].forEach(function (lama, i) {
        urut.set(garis[i], { opacity: 1 }).to(
          garis[i],
          {
            strokeDashoffset: 0,
            duration: lama,
            ease: i === 2 ? "power1.inOut" : "power2.out",
          },
          ">",
        );
      });
    }
    if (window.portoIntroBuka) window.portoIntroBuka.then(tulis);
    else {
      window.addEventListener("porto:siap", tulis, { once: true });
      setTimeout(tulis, 3500);
    }
  }

  /* ---------- 2. teks raksasa di belakang foto ---------- */
  var rel = null,
    geser = 0,
    gulirLama = window.scrollY,
    laju = 0;
  function teksRaksasa() {
    var pita = buat("div", "porto-raksasa");
    pita.setAttribute("aria-hidden", "true");
    rel = buat("div", "porto-rel");
    var satu = "<span>WEB &amp; MOBILE DEVELOPER</span><i></i>";
    rel.innerHTML =
      "<div>" + satu + satu + "</div><div>" + satu + satu + "</div>";
    pita.appendChild(rel);
    hero.insertBefore(pita, hero.firstChild);
    function letak() {
      var bingkai = hero.querySelector(".portrait");
      if (!bingkai) return;
      var a = bingkai.getBoundingClientRect(),
        b = hero.getBoundingClientRect();
      pita.style.top =
        Math.round(a.top - b.top + a.height * 0.56 - pita.offsetHeight / 2) +
        "px";
    }
    letak();
    addEventListener("resize", letak);
    addEventListener("load", letak);
    setTimeout(letak, 2500);
  }

  /* ---------- 6. dua pilihan: Web atau Mobile ---------- */
  function pilihan() {
    var s = buat("section", "porto-duo");
    [
      {
        f: "web",
        kecil: ["on", "on"],
        besar: ["WEB", "WEB"],
        ket: [
          "Dashboards and systems that run in the browser.",
          "Dasbor dan sistem yang jalan di browser.",
        ],
        img: "rocketprintz/rocketprintz2.png",
      },
      {
        f: "mobile",
        kecil: ["on", "on"],
        besar: ["MOBILE", "MOBILE"],
        ket: [
          "Android and Expo apps that fit in your pocket.",
          "Aplikasi Android dan Expo yang muat di saku.",
        ],
        img: "warkop-konco/cover.webp",
      },
    ].forEach(function (d) {
      var b = buat("a", "porto-sisi");
      b.href = "on-" + d.f + ".html";
      var g = buat("img");
      g.src = GAMBAR + d.img;
      g.alt = "";
      g.loading = "lazy";
      b.appendChild(g);
      var isi = buat("span", "porto-sisi-isi");
      isi.appendChild(dua(buat("em"), d.kecil[0], d.kecil[1]));
      isi.appendChild(dua(buat("strong"), d.besar[0], d.besar[1]));
      isi.appendChild(dua(buat("span", "porto-sisi-ket"), d.ket[0], d.ket[1]));
      isi.appendChild(
        dua(buat("span", "porto-sisi-tombol"), "Open page", "Buka halaman"),
      );
      b.appendChild(isi);
      s.appendChild(b);
    });
    proyek.parentNode.insertBefore(s, proyek);
  }

  /* ---------- 5 + 7. galeri berlapis di latar terang ---------- */
  var galeri = null,
    relGaleri = null,
    keping = [],
    kolom = [],
    geserGaleri = 0,
    tegak = false;
  function buatGaleri() {
    galeri = buat("section", "porto-galeri");
    var lengket = buat("div", "porto-galeri-lengket");
    var latar = buat("div", "porto-galeri-latar");
    lengket.appendChild(latar);
    if (window.portoGaris)
      window.portoGaris(latar, { warna: "rgba(20,22,12,.13)" });
    relGaleri = buat("div", "porto-galeri-rel");

    /* gambar: ["g", berkas, lebar (vh), rasio, keterangan en, id]; kalimat: ["k", en, id]
       tiap kolom: [letak isi, kecepatan naik-turun, ...butir] — satu kolom tidak pernah menimpa kolom lain */
    var judul = buat("div", "porto-galeri-judul porto-butir");
    judul.appendChild(
      dua(buat("h2"), "Behind <em>the screens</em>", "Di balik <em>layar</em>"),
    );
    judul.appendChild(
      dua(
        buat("p"),
        "A closer look at what I have built.",
        "Lihat lebih dekat yang sudah saya buat.",
      ),
    );
    var pertama = buat("div", "porto-kolom tengah");
    pertama.appendChild(judul);
    relGaleri.appendChild(pertama);

    var urut = 0;
    [
      [
        "sebar",
        0.03,
        [
          "g",
          "rocketprintz/rocketprintz1.png",
          62,
          1918 / 895,
          "RocketPrintz, sign in",
          "RocketPrintz, halaman masuk",
        ],
        [
          "k",
          "RocketPrintz started during my internship at a print shop.",
          "RocketPrintz lahir saat saya kerja praktik di sebuah percetakan.",
        ],
      ],
      [
        "tengah",
        -0.04,
        [
          "g",
          "warkop-konco/warkop1.webp",
          29,
          780 / 1688,
          "Warkop Konco, home",
          "Warkop Konco, beranda",
        ],
      ],
      [
        "bawah",
        0.05,
        [
          "g",
          "kurasi/cover.webp",
          66,
          16 / 9,
          "Kurasi, collection cards",
          "Kurasi, kartu koleksi",
        ],
      ],
      [
        "atas",
        -0.03,
        [
          "g",
          "kurasi/kurasi1.webp",
          27,
          540 / 1200,
          "Kurasi, on Android",
          "Kurasi, di Android",
        ],
      ],
      [
        "sebar",
        0.04,
        [
          "k",
          "Kurasi turns a personal collection into cards with a rarity tier.",
          "Kurasi mengubah barang koleksi jadi kartu dengan tingkat kelangkaan.",
        ],
        [
          "g",
          "rocketprintz/rocketprintz3.png",
          76,
          1918 / 894,
          "RocketPrintz, orders",
          "RocketPrintz, daftar order",
        ],
      ],
      [
        "tengah",
        -0.05,
        [
          "g",
          "warkop-konco/warkop3.webp",
          29,
          780 / 1688,
          "Warkop Konco, drink detail",
          "Warkop Konco, detail minuman",
        ],
      ],
      [
        "sebar",
        0.03,
        [
          "k",
          "Warkop Konco is my latest: coffee orders without the queue.",
          "Warkop Konco yang terbaru: pesan kopi tanpa antre.",
        ],
        [
          "g",
          "warkop-konco/cover.webp",
          72,
          16 / 9,
          "Warkop Konco, the whole shop",
          "Warkop Konco, satu kedai",
        ],
      ],
      [
        "bawah",
        -0.04,
        [
          "g",
          "pilih-vga/cover.webp",
          66,
          16 / 9,
          "Pilih VGA, landing page",
          "Pilih VGA, halaman depan",
        ],
        [
          "k",
          "Pilih VGA recommends a graphics card and shows why.",
          "Pilih VGA merekomendasikan kartu grafis dan menunjukkan alasannya.",
        ],
      ],
    ].forEach(function (k) {
      var kol = buat("div", "porto-kolom " + k[0]);
      k.slice(2).forEach(function (d) {
        var f;
        if (d[0] === "g") {
          f = buat("figure", "porto-keping porto-butir");
          f.style.setProperty("--w", d[2] + "vh");
          f.appendChild(dua(buat("figcaption"), d[4], d[5]));
          var bungkus = buat("div", "porto-keping-foto");
          bungkus.style.aspectRatio = d[3];
          var g = buat("img");
          g.src = GAMBAR + d[1];
          g.alt = d[4];
          g.loading = "lazy";
          bungkus.appendChild(g);
          f.appendChild(bungkus);
        } else {
          f = buat("div", "porto-kutipan porto-butir");
          f.appendChild(dua(buat("p"), d[1], d[2]));
        }
        if (urut++ % 2) f.classList.add("kanan");
        keping.push({ e: f });
        kol.appendChild(f);
      });
      relGaleri.appendChild(kol);
      kolom.push({ e: kol, v: k[1] });
    });
    lengket.appendChild(relGaleri);
    galeri.appendChild(lengket);
    proyek.parentNode.insertBefore(galeri, proyek);
    ukurGaleri();
    addEventListener("resize", ukurGaleri);
    addEventListener("load", ukurGaleri);
  }
  /* tinggi bagian = jarak geser mendatar; di layar sempit dibuat tegak biasa */
  function ukurGaleri() {
    tegak = innerWidth < 800 || diam;
    galeri.classList.toggle("tegak", tegak);
    if (tegak) {
      galeri.style.height = "";
      relGaleri.style.transform = "";
      kolom.forEach(function (k) {
        k.e.style.transform = "";
      });
      return;
    }
    var jauh = Math.max(0, relGaleri.offsetWidth - innerWidth);
    galeri.style.height = Math.round(jauh * 0.85 + innerHeight) + "px";
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  kontur();
  tandaTangan();
  teksRaksasa();
  pilihan();
  buatGaleri();

  /* ---------- satu putaran per bingkai ---------- */
  var bahasa = window.curLang,
    hitungan = 0,
    setengahRel = 0;
  function putar() {
    if (document.hidden) return;
    hitungan++;
    var H = window.innerHeight,
      sempit = window.innerWidth < 800;
    if (window.curLang !== bahasa) {
      bahasa = window.curLang;
      teks.forEach(function (t) {
        t[0].innerHTML = bahasa === "id" ? t[2] : t[1];
      });
    }
    /* teks raksasa: jalan pelan, dipercepat oleh gerakan gulir */
    var y = window.scrollY;
    laju += (Math.abs(y - gulirLama) - laju) * 0.08;
    gulirLama = y;
    if (rel && !diam && y < H * 1.5) {
      /* lebar rel jarang berubah: dibaca sesekali saja, membacanya memaksa hitung ulang tata letak */
      if (!setengahRel || hitungan % 90 === 0)
        setengahRel = rel.scrollWidth / 2;
      if (setengahRel) {
        geser = (geser + 0.7 + laju * 0.45) % setengahRel;
        rel.style.transform = "translate3d(" + -geser + "px,0,0)";
      }
    }
    var g = galeri.getBoundingClientRect();
    if (g.top < H && g.bottom > 0) {
      /* latar putih muncul saat bagian ini masuk, memudar saat ditinggalkan */
      var terang = Math.min(
        jepit((H * 0.75 - g.top) / (H * 0.45)),
        jepit((g.bottom - H * 0.25) / (H * 0.45)),
      );
      galeri.style.setProperty("--terang", terang.toFixed(3));
      galeri.classList.toggle("terang", terang > 0.5);
      var L = window.innerWidth;
      if (tegak) {
        if (hitungan % 6 === 0)
          keping.forEach(function (k) {
            var r = k.e.getBoundingClientRect();
            if (r.top < H * 0.88) k.e.classList.add("muncul");
            k.e.classList.toggle(
              "warna",
              r.top < H * 0.62 && r.bottom > H * 0.28,
            );
          });
      } else {
        /* gulir ke bawah menggeser galeri ke samping; tiap kolom naik-turun sedikit berbeda */
        var jauh = relGaleri.offsetWidth - L;
        var tuju = -jepit(-g.top / (g.height - H)) * jauh;
        geserGaleri =
          Math.abs(tuju - geserGaleri) > L
            ? tuju
            : geserGaleri + (tuju - geserGaleri) * 0.12;
        relGaleri.style.transform =
          "translate3d(" + geserGaleri.toFixed(1) + "px,0,0)";
        kolom.forEach(function (k) {
          var tengah =
            k.e.offsetLeft + geserGaleri + k.e.offsetWidth / 2 - L / 2;
          var naik = Math.max(-1, Math.min(1, tengah / L)) * k.v * H;
          k.e.style.transform = "translate3d(0," + naik.toFixed(1) + "px,0)";
        });
        keping.forEach(function (k) {
          var r = k.e.getBoundingClientRect();
          if (r.left < L * 0.92 && g.top < H * 0.55)
            k.e.classList.add("muncul");
          k.e.classList.toggle(
            "warna",
            Math.abs(r.left + r.width / 2 - L / 2) < L * 0.27,
          );
        });
      }
    }
  }
  if (window.gsap) gsap.ticker.add(putar);
  else
    (function ulang() {
      putar();
      requestAnimationFrame(ulang);
    })();
})();
