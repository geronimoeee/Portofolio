/* porto-lando.js — efek yang terinspirasi landonorris.com:
   1) tanda tangan yang menulis sendiri di atas foto
   3) (project unggulan dipindah ke porto-unggulan.js)
   4) garis kontur bergerak pelan di latar
   5) galeri berlapis yang bergerak beda kecepatan
   6) dua pilihan besar: Web atau Mobile
   7) latar halaman sendiri memudar jadi terang di bagian galeri, garis konturnya tetap menyambung */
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
  var latarHalaman = null,
    terangLama = 0;
  function kontur() {
    var wadah = (latarHalaman = buat("div", "porto-kontur"));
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
    judulGaleri = null,
    benang = null,
    tegak = false;
  function buatGaleri() {
    galeri = buat("section", "porto-galeri");
    var lengket = buat("div", "porto-galeri-lengket");
    relGaleri = buat("div", "porto-galeri-rel");
    /* garis aksen yang tergambar mengikuti guliran: dua kotak bergeser berlawanan arah, jadi
       browser cukup menggeser gambar yang sudah jadi, tidak menggambar ulang garisnya */
    benang = buat("div", "porto-benang", "<div></div>");
    benang.setAttribute("aria-hidden", "true");
    relGaleri.appendChild(benang);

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
    judulGaleri = judul;
    relGaleri.appendChild(pertama);

    var urut = 0;
    [
      [
        "sebar",
        0.03,
        [
          "g",
          "rocketprintz/rocketprintz4.png",
          62,
          1918 / 895,
          "RocketPrintz, planning",
          "RocketPrintz, rencana produksi",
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
          "Warkop Konco takes coffee orders without the queue.",
          "Warkop Konco: pesan kopi tanpa antre.",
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
      [
        "sebar",
        0.04,
        [
          "k",
          "Our Memory is a Roblox map with two worlds and one river.",
          "Our Memory: map Roblox dengan dua dunia dan satu sungai.",
        ],
        [
          "g",
          "our-memory/memory1.webp",
          70,
          16 / 9,
          "Our Memory, the plaza",
          "Our Memory, plaza desa",
        ],
      ],
      [
        "tengah",
        -0.04,
        [
          "g",
          "our-memory/memory4.webp",
          84,
          16 / 9,
          "Our Memory, lantern night",
          "Our Memory, malam lampion",
        ],
      ],
      [
        "sebar",
        0.04,
        [
          "k",
          "MenX is my latest: my campus e-learning as an Android app.",
          "MenX yang terbaru: e-learning kampus saya jadi aplikasi Android.",
        ],
        [
          "g",
          "menx/cover.webp",
          70,
          16 / 9,
          "MenX, classes, home, and radar",
          "MenX, kelas, beranda, dan radar",
        ],
      ],
      [
        "tengah",
        -0.04,
        ["g", "menx/menx7.webp", 29, 780 / 1750, "MenX, dark mode", "MenX, mode gelap"],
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
          g.decoding = "async";
          bungkus.appendChild(g);
          f.appendChild(bungkus);
        } else {
          f = buat("div", "porto-kutipan porto-butir");
          f.appendChild(dua(buat("p"), d[1], d[2]));
        }
        if (urut++ % 2) f.classList.add("kanan");
        keping.push({ e: f, g: f.querySelector("img") });
        kol.appendChild(f);
      });
      relGaleri.appendChild(kol);
      kolom.push({ e: kol, v: k[1] });
    });
    lengket.appendChild(relGaleri);
    galeri.appendChild(lengket);
    proyek.parentNode.insertBefore(galeri, proyek);
    ukurGaleri();
    /* foto dibuka satu per satu sebelum galeri terlihat, supaya geserannya tidak tersendat */
    if ("IntersectionObserver" in window) {
      var siap = new IntersectionObserver(
        function (d) {
          if (!d[0].isIntersecting) return;
          siap.disconnect();
          keping.reduce(function (antre, k) {
            if (!k.g) return antre;
            k.g.loading = "eager";
            return antre
              .then(function () {
                return k.g.decode();
              })
              .catch(function () {});
          }, Promise.resolve());
        },
        { rootMargin: "2000px 0px" },
      );
      siap.observe(galeri);
    }
    addEventListener("resize", ukurGaleri);
    addEventListener("load", ukurGaleri);
  }
  /* garis berjalan di atas atau di bawah isi kolom dan hanya menyeberang di sela antar kolom,
     jadi tidak pernah lewat di belakang tulisan */
  function gambarBenang(W, T) {
    var sela = innerWidth * 0.07,
      y = T * 0.965,
      d = "M0 " + y.toFixed(0);
    kolom.forEach(function (k, i) {
      var awal = k.e.offsetLeft - sela * 1.15,
        akhir = k.e.offsetLeft + sela * 0.15,
        tengah = (awal + akhir) / 2,
        ky = T * (i % 2 ? 0.965 : 0.115);
      d +=
        "L" +
        [awal, y].map(Math.round).join(" ") +
        "C" +
        [tengah + sela * 0.25, y, tengah - sela * 0.25, ky, akhir, ky]
          .map(Math.round)
          .join(" ");
      y = ky;
    });
    d += "L" + W + " " + Math.round(y);
    benang.firstChild.innerHTML =
      '<svg width="' + W + '" height="' + T + '"><path d="' + d + '"/></svg>';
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
    gambarBenang(relGaleri.offsetWidth, relGaleri.offsetHeight);
    galeri.style.height = Math.round(jauh * 0.85 + innerHeight) + "px";
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  kontur();
  tandaTangan();
  if (window.portoPakai("duo")) pilihan();
  buatGaleri();

  /* ---------- satu putaran per bingkai ---------- */
  var kolab; // bagian kolaborasi, dibuat belakangan oleh porto-perjalanan.js
  var bahasa = window.curLang,
    hitungan = 0;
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
    var g = galeri.getBoundingClientRect();
    /* latar halaman memudar ke terang saat galeri hampir memenuhi layar, kembali gelap sebelum ditinggalkan:
       bagian sebelum dan sesudahnya berteks terang, jadi tidak boleh ikut berlatar terang */
    var terang = Math.min(
      jepit((H * 0.15 - g.top) / (H * 0.45)),
      jepit((g.bottom - H * 0.85) / (H * 0.45)),
    );
    /* bagian kolaborasi memakai latar terang yang sama; baru meredup setelah teksnya lewat ke atas layar,
       juga di HP yang bagiannya lebih pendek dari layar */
    if (!kolab) kolab = document.querySelector(".porto-kolab");
    if (kolab) {
      var kr = kolab.getBoundingClientRect();
      if (kr.top < H && kr.bottom > 0)
        terang = Math.max(
          terang,
          Math.min(
            jepit((H * 0.36 - kr.top) / (H * 0.24)),
            jepit((kr.bottom - H * 0.18) / (H * 0.3)),
          ),
        );
    }
    terang = terang * terang * (3 - 2 * terang);
    /* menyusul pelan-pelan, jadi perubahan warnanya tetap halus walau roda mouse melompat */
    if (Math.abs(terang - terangLama) > 0.002)
      terang = terangLama + (terang - terangLama) * 0.14;
    if (terang !== terangLama) {
      terangLama = terang;
      latarHalaman.style.setProperty("--terang", terang.toFixed(3));
      galeri.classList.toggle("terang", terang > 0.5);
      if (kolab) kolab.classList.toggle("terang", terang > 0.5);
    }
    if (g.top < H && g.bottom > 0) {
      var L = window.innerWidth;
      if (tegak) {
        if (!diam)
          keping.forEach(function (k) {
            if (!k.g) return;
            var r = k.e.getBoundingClientRect();
            if (r.top > H || r.bottom < 0) return;
            k.g.style.translate =
              "0 " +
              (((r.top + r.height / 2 - H / 2) / H) * -1.8).toFixed(2) +
              "%";
          });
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
        if (-geserGaleri < L)
          judulGaleri.style.setProperty(
            "--belah",
            Math.min(L * 0.22, -geserGaleri * 0.3).toFixed(1) + "px",
          );
        /* ujung garis berada di 78% lebar layar */
        var sisa = Math.min(0, L * 0.78 - geserGaleri - relGaleri.offsetWidth);
        benang.style.transform = "translate3d(" + sisa.toFixed(1) + "px,0,0)";
        benang.firstChild.style.transform =
          "translate3d(" + (-sisa).toFixed(1) + "px,0,0)";
        kolom.forEach(function (k) {
          var tengah =
            k.e.offsetLeft + geserGaleri + k.e.offsetWidth / 2 - L / 2;
          var naik = Math.max(-1, Math.min(1, tengah / L)) * k.v * H;
          k.e.style.transform =
            "translate3d(" +
            (naik * 0.6).toFixed(1) +
            "px," +
            naik.toFixed(1) +
            "px,0)";
        });
        keping.forEach(function (k) {
          var r = k.e.getBoundingClientRect();
          if (r.left < L * 0.92 && g.top < H * 0.55)
            k.e.classList.add("muncul");
          if (k.g && r.left < L && r.right > 0)
            k.g.style.translate =
              (((r.left + r.width / 2 - L / 2) / L) * -2.6).toFixed(2) + "% 0";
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
