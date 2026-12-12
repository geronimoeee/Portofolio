/* porto-tambahan.js — tujuh efek lanjutan ala landonorris.com:
   1) pesan: dua baris teks raksasa berlawanan arah, foto di tengah, tanda tangan tergambar saat digulir
   2) coretan tulisan tangan di atas angka (halaman on-web dan on-mobile)
   3) jalur menyala: perjalanan satu order di RocketPrintz (halaman on-web)
   4) kartu "project terbaru" di hero
   5) hitung mundur raksasa
   6) tombol bereaksi saat disorot: warna menyapu, huruf bergulir
   7) logo teknologi melayang dengan kecepatan berbeda (di sekitar hitung mundur) */
(function () {
  "use strict";
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var akar = new URL("../../", document.currentScript.src).href;
  var hero = document.getElementById("hero");
  var jalur = document.body.dataset.jalur;

  /* hitung mundur menuju waktu ini (WIB). Ganti tanggalnya bila targetnya berubah. */
  var TUJUAN = Date.parse("2027-12-12T00:00:00+07:00");

  var MONO =
    "M22 8H42L24 92H4ZM66 8H92L48 52H30L32 44ZM34 48L52 42L70 92H46ZM76 92L112 8H132L142 92H120L119 74H102L95 92ZM109 56H118L116 32Z";
  var TTD =
    '<svg viewBox="0 0 420 220" fill="none" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M84 34C72 72 52 128 34 172"/><path pathLength="1" d="M146 38C120 62 88 88 58 104"/><path pathLength="1" d="M68 99C90 112 96 150 118 156C134 160 150 130 172 118C158 106 134 126 136 146C140 166 164 148 176 118C170 136 164 158 178 157C196 154 212 112 232 72C242 52 252 42 248 62C240 96 222 130 212 164C220 134 244 112 256 118C268 126 242 140 228 138C246 142 244 162 262 158C278 154 292 124 316 116C300 106 278 126 280 146C284 166 308 148 320 118C314 136 308 158 322 157C340 155 358 140 390 112"/><path pathLength="1" d="M372 176C290 190 170 196 46 188"/></svg>';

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
  var gerak = [];
  /* yang diamati induknya: elemen yang terpotong penuh (clip-path) tidak pernah dianggap terlihat */
  function saatTerlihat(e, induk, batas) {
    if (!("IntersectionObserver" in window)) return e.classList.add("muncul");
    var o = new IntersectionObserver(
      function (d) {
        if (!d[0].isIntersecting) return;
        e.classList.add("muncul");
        o.disconnect();
      },
      { threshold: batas || 0.35 },
    );
    o.observe(induk);
  }

  /* ---------- 1. pesan ---------- */
  function pesan() {
    var sebelum = document.querySelector(".porto-kalimat");
    if (!sebelum) return;
    var s = buat("section", "porto-pesan");
    var tempel = buat("div", "porto-pesan-tempel");
    var kepala = buat(
      "div",
      "porto-pesan-kepala",
      '<svg viewBox="0 0 146 100" aria-hidden="true"><path d="' +
        MONO +
        '"/></svg>',
    );
    kepala.appendChild(
      dua(buat("span"), "A message from Kaka", "Pesan dari Kaka"),
    );
    tempel.appendChild(kepala);
    function baris(kelas, en, id) {
      var b = buat("div", "porto-pesan-baris " + kelas);
      var rel = buat("div");
      for (var i = 0; i < 4; i++) {
        var t = dua(buat("span"), en, id);
        if (i) t.setAttribute("aria-hidden", "true");
        rel.appendChild(t);
      }
      b.appendChild(rel);
      tempel.appendChild(b);
      return rel;
    }
    var satu = baris(
      "satu",
      "I turn real problems into apps",
      "Saya ubah masalah nyata jadi aplikasi",
    );
    var kedua = baris(
      "kedua",
      "from the first sketch to the final deploy",
      "dari coretan pertama sampai tayang",
    );
    /* kartu foto: mulai selayar penuh berlatar putih, lalu menyusut menjadi kotak di tengah */
    var kartu = buat("figure", "porto-pesan-foto");
    var nama = buat("figcaption", "porto-pesan-nama", "<em>Kaka</em> Anditya");
    nama.setAttribute("aria-hidden", "true");
    kartu.appendChild(nama);
    var g = buat("img");
    g.src = akar + "assets/img/foto-profil.webp";
    g.alt = "";
    g.loading = "lazy";
    kartu.appendChild(g);
    tempel.appendChild(kartu);
    if (window.portoGaris && window.innerWidth > 800)
      window.portoGaris(kartu, { warna: "rgba(30,34,20,.13)" });
    var tanda = buat("div", "porto-pesan-ttd", TTD);
    tanda.setAttribute("aria-hidden", "true");
    tempel.appendChild(tanda);
    s.appendChild(tempel);
    sebelum.parentNode.insertBefore(s, sebelum);
    var garis = [].slice.call(tanda.querySelectorAll("path"));
    var bagi = [0.1, 0.08, 0.66, 0.16];
    var terakhir = -1;
    function antara(a, b, t) {
      return a + (b - a) * t;
    }
    gerak.push(function (H) {
      var r = s.getBoundingClientRect();
      if (r.top > H || r.bottom < 0) return;
      var L = tempel.clientWidth,
        T = tempel.clientHeight;
      var p = diam ? 0.75 : jepit(-r.top / (r.height - T));
      var masuk = diam ? 1 : jepit((T - r.top) / r.height);
      satu.style.transform =
        "translate3d(" + (-L * 0.05 - masuk * L * 0.75).toFixed(1) + "px,0,0)";
      kedua.style.transform =
        "translate3d(" + (-L * 0.95 + masuk * L * 0.75).toFixed(1) + "px,0,0)";
      /* tahap susut */
      var e = jepit(p / 0.42);
      e = e * e * (3 - 2 * e);
      var akhir = 1 - 0.12 * jepit((p - 0.75) / 0.25);
      var kunci = e.toFixed(3) + "/" + akhir.toFixed(3) + "/" + L + "x" + T;
      if (kunci !== terakhir) {
        terakhir = kunci;
        var lebarKotak = Math.min(380, L * 0.62, T * 0.66) * akhir,
          tinggiKotak = lebarKotak * 0.75;
        var x = antara(14, (L - lebarKotak) / 2, e),
          y = antara(14, (T - tinggiKotak) / 2, e);
        kartu.style.clipPath =
          "inset(" +
          y.toFixed(1) +
          "px " +
          x.toFixed(1) +
          "px round " +
          antara(22, 2, e).toFixed(1) +
          "px)";
        /* latar putih menjadi hijau zaitun */
        kartu.style.backgroundColor =
          "rgb(" +
          Math.round(antara(255, 65, e)) +
          "," +
          Math.round(antara(255, 70, e)) +
          "," +
          Math.round(antara(255, 58, e)) +
          ")";
        var tinggiAwal = Math.min(T * 1.06, L * 1.5),
          lebarAwal = tinggiAwal * 0.8;
        var atasAkhir =
          (T - tinggiKotak) / 2 - (lebarKotak * 1.25 - tinggiKotak) * 0.46;
        g.style.width = lebarAwal.toFixed(0) + "px";
        g.style.height = tinggiAwal.toFixed(0) + "px";
        g.style.transform =
          "translate(-50%, " +
          antara(T - tinggiAwal, atasAkhir, e).toFixed(1) +
          "px) scale(" +
          antara(1, lebarKotak / lebarAwal, e).toFixed(4) +
          ")";
        g.style.filter =
          "grayscale(" +
          e.toFixed(2) +
          ") sepia(" +
          (0.35 * e).toFixed(2) +
          ") hue-rotate(" +
          Math.round(35 * e) +
          "deg)";
        nama.style.opacity = (1 - jepit(e * 2.2)).toFixed(2);
        nama.style.transform =
          "translate3d(0," + (-60 * e).toFixed(1) + "px,0)";
      }
      s.style.setProperty("--teks", jepit((e - 0.45) / 0.45).toFixed(3));
      var q = diam ? 1 : jepit((p - 0.4) / 0.38),
        lewat = 0;
      garis.forEach(function (x2, i) {
        var k = jepit((q - lewat) / bagi[i]);
        lewat += bagi[i];
        x2.style.strokeDashoffset = (1 - k).toFixed(3);
        x2.style.opacity = k > 0.002 ? 1 : 0;
      });
    });
  }

  /* ---------- 2. coretan tangan di atas angka ---------- */
  function coretan(en, id, kelas) {
    var c = buat("span", "porto-coret-angka " + (kelas || ""));
    c.appendChild(dua(buat("i"), en, id));
    c.insertAdjacentHTML(
      "beforeend",
      '<svg viewBox="0 0 200 30" aria-hidden="true"><path pathLength="1" d="M4 18C52 6 122 4 196 11C150 14 92 18 46 27"/></svg>',
    );
    return c;
  }
  function coretAngka() {
    if (!jalur) return;
    var kisi = document.querySelectorAll("#jalur .j-kisi > div");
    var daftar =
      jalur === "web"
        ? [
            [0, "teamwork!", "satu tim!"],
            [3, "all me", "sendiri"],
          ]
        : [
            [0, "mix it!", "racik!"],
            [3, "legendary!", "langka!"],
          ];
    daftar.forEach(function (d) {
      if (kisi[d[0]]) kisi[d[0]].appendChild(coretan(d[1], d[2]));
    });
    var raksasa = document.querySelector("#jalur .j-raksasa-tempel");
    if (raksasa) {
      var besar = coretan("right here", "di sini", "besar");
      raksasa.appendChild(besar);
      saatTerlihat(besar, raksasa, 0.6);
    }
  }

  /* ---------- 3. jalur menyala ---------- */
  function jalurMenyala() {
    if (jalur !== "web") return;
    var sebelum = document.querySelector("#jalur .j-sebar");
    if (!sebelum) return;
    var D =
      "M60 350C40 200 150 110 265 135C390 162 345 330 470 350C600 370 560 140 690 110C820 80 960 130 940 245C925 335 830 330 790 395";
    var s = buat("section", "porto-jalur");
    var tempel = buat("div", "porto-jalur-tempel");
    tempel.appendChild(
      dua(
        buat("h2", "j-sub"),
        "How one order <em>moves</em>",
        "Perjalanan <em>satu order</em>",
      ),
    );
    var kotak = buat(
      "div",
      "porto-jalur-peta",
      '<svg viewBox="-70 20 1140 440"><path class="dasar" d="' +
        D +
        '"/><path class="nyala" pathLength="1" d="' +
        D +
        '"/><circle class="kepala" r="11"/></svg>',
    );
    tempel.appendChild(kotak);
    s.appendChild(tempel);
    sebelum.parentNode.insertBefore(s, sebelum);

    var svg = kotak.firstChild,
      lintas = svg.querySelector(".nyala"),
      kepala = svg.querySelector(".kepala");
    var NS = "http://www.w3.org/2000/svg";
    var panjang = lintas.getTotalLength();
    function unsur(tag, atribut, induk) {
      var e = document.createElementNS(NS, tag);
      for (var k in atribut) e.setAttribute(k, atribut[k]);
      induk.appendChild(e);
      return e;
    }
    var simpul = [
      [0.01, 62, "Order", "Order", "Admin writes it down", "Admin mencatat"],
      [
        0.33,
        -48,
        "Planning",
        "Planning",
        "Machine and operator set",
        "Mesin dan operator diatur",
      ],
      [
        0.64,
        -48,
        "Production",
        "Produksi",
        "Operator starts and finishes",
        "Operator mulai dan selesaikan",
      ],
      [
        0.99,
        62,
        "Stock",
        "Stok",
        "Materials stay in check",
        "Bahan tetap terpantau",
      ],
    ].map(function (d) {
      var t = lintas.getPointAtLength(panjang * d[0]);
      var k = unsur("g", { class: "simpul" }, svg);
      unsur("circle", { cx: t.x, cy: t.y, r: 16 }, k);
      var nama = unsur(
        "text",
        { class: "nama", x: t.x, y: t.y + d[1], "text-anchor": "middle" },
        k,
      );
      var ket = unsur(
        "text",
        {
          class: "ket",
          x: t.x,
          y: t.y + d[1] + (d[1] > 0 ? 24 : -32),
          "text-anchor": "middle",
        },
        k,
      );
      dua(nama, d[2], d[3]);
      dua(ket, d[4], d[5]);
      return { e: k, di: d[0] };
    });
    gerak.push(function (H) {
      var r = s.getBoundingClientRect();
      if (r.top > H || r.bottom < 0) return;
      var p = diam ? 1 : jepit((-r.top + H * 0.25) / (r.height - H));
      lintas.style.strokeDashoffset = (1 - p).toFixed(4);
      var t = lintas.getPointAtLength(panjang * p);
      kepala.setAttribute("cx", t.x);
      kepala.setAttribute("cy", t.y);
      simpul.forEach(function (x) {
        x.e.classList.toggle("hidup", p >= x.di - 0.015);
      });
    });
  }

  /* ---------- 4. kartu project terbaru di hero ---------- */
  function terbaru() {
    if (!hero) return;
    var LINTAS =
      "M14 40C6 33 9 22 19 20C29 18 27 8 40 10C52 12 55 25 46 30C38 34 47 45 37 50C28 54 22 47 14 40Z";
    var a = buat(
      "a",
      "porto-terbaru",
      '<svg viewBox="0 0 60 60" aria-hidden="true"><g><path d="' +
        LINTAS +
        '"/><circle r="4"><animateMotion dur="3.2s" repeatCount="indefinite" path="' +
        LINTAS +
        '"/></circle></g></svg>',
    );
    a.href = akar + "projects/warkop-konco.html";
    var isi = buat("span");
    isi.appendChild(dua(buat("small"), "Latest project", "Project terbaru"));
    isi.appendChild(buat("b", "", "Warkop Konco"));
    a.appendChild(isi);
    hero.appendChild(a);
  }

  /* ---------- 5 dan 7. hitung mundur dengan logo melayang ---------- */
  function hitungMundur() {
    var sebelum = document.getElementById("contact");
    if (!sebelum || !hero) return;
    var s = buat("section", "porto-hitung");
    /* [logo, kiri %, atas %, ukuran px, kecepatan] */
    [
      ["react", 9, 20, 54, 0.22],
      ["typescript", 84, 15, 44, -0.16],
      ["firebase", 17, 73, 40, -0.28],
      ["expo", 76, 76, 58, 0.18],
      ["flutter", 92, 48, 36, 0.34],
      ["openjdk", 4, 50, 34, -0.12],
      ["php", 31, 11, 46, 0.12],
      ["sqlite", 63, 88, 36, -0.22],
    ].forEach(function (d, i) {
      var w = buat("span", "porto-apung");
      w.setAttribute("aria-hidden", "true");
      w.style.left = d[1] + "%";
      w.style.top = d[2] + "%";
      w.style.width = w.style.height = d[3] + "px";
      var l = buat("i");
      var alamat = 'url("' + akar + "assets/img/tech/" + d[0] + '.svg")';
      l.style.webkitMaskImage = alamat;
      l.style.maskImage = alamat;
      l.style.animationDelay = -i * 0.7 + "s";
      w.appendChild(l);
      s.appendChild(w);
      gerak.push(function (H) {
        if (diam) return;
        var r = s.getBoundingClientRect();
        if (r.top > H || r.bottom < 0) return;
        w.style.translate =
          "0 " + ((r.top + r.height / 2 - H / 2) * d[4]).toFixed(1) + "px";
      });
    });
    var awal = dua(
      buat("p", "porto-hitung-awal"),
      "My next chapter starts in",
      "Babak berikutnya dimulai dalam",
    );
    s.appendChild(awal);
    var tiba = false;
    var jam = buat("div", "porto-hitung-jam");
    jam.setAttribute("role", "timer");
    var angka = [
      ["days", "hari"],
      ["hours", "jam"],
      ["minutes", "menit"],
      ["seconds", "detik"],
    ].map(function (n) {
      var k = buat("div");
      var b = buat("b", "", "0");
      k.appendChild(b);
      k.appendChild(dua(buat("span"), n[0], n[1]));
      jam.appendChild(k);
      return b;
    });
    var coret = coretan("let's go!", "gas!", "hitung");
    jam.appendChild(coret);
    s.appendChild(jam);
    sebelum.parentNode.insertBefore(s, sebelum);
    saatTerlihat(coret, jam, 0.8);
    function perbarui() {
      /* dihitung dari tanggal tujuan yang tetap dikurangi jam sekarang, jadi tidak pernah mengulang */
      var sisa = Math.max(0, Math.floor((TUJUAN - Date.now()) / 1000));
      if (!sisa && !tiba) {
        tiba = true;
        teks.forEach(function (x) {
          if (x[0] === awal) {
            x[1] = "The new chapter has started";
            x[2] = "Babak baru sudah dimulai";
          }
        });
        awal.textContent =
          bhs() === "id"
            ? "Babak baru sudah dimulai"
            : "The new chapter has started";
      }
      var nilai = [
        Math.floor(sisa / 86400),
        Math.floor(sisa / 3600) % 24,
        Math.floor(sisa / 60) % 60,
        sisa % 60,
      ];
      angka.forEach(function (b, i) {
        b.textContent = (i && nilai[i] < 10 ? "0" : "") + nilai[i];
      });
    }
    perbarui();
    setInterval(perbarui, 1000);
  }

  /* ---------- 6. tombol bereaksi ---------- */
  function tombol() {
    var PILIH = ".btn, .j-btn, .porto-kaki-atas";
    function pecah(t) {
      /* .btn sudah punya huruf bergulir dari lando-fx.js; di sini cukup sapuan warnanya */
      if (
        t.classList.contains("btn") ||
        t.querySelector(".porto-huruf") ||
        t.children.length
      )
        return;
      var isi = t.textContent.trim();
      if (!isi) return;
      t.setAttribute("aria-label", isi);
      t.setAttribute("data-huruf", "");
      t.textContent = "";
      var w = buat("span", "porto-huruf");
      w.setAttribute("aria-hidden", "true");
      for (var i = 0; i < isi.length; i++) {
        var h = buat("span");
        h.textContent = isi[i] === " " ? " " : isi[i];
        h.setAttribute("data-h", h.textContent);
        h.style.setProperty("--i", i);
        w.appendChild(h);
      }
      t.appendChild(w);
    }
    document.addEventListener("pointerover", function (e) {
      var t = e.target.closest && e.target.closest(PILIH);
      if (!t || (e.relatedTarget && t.contains(e.relatedTarget))) return;
      pecah(t);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          if (t.matches(":hover")) t.classList.add("porto-sorot");
        });
      });
    });
    document.addEventListener("pointerout", function (e) {
      var t = e.target.closest && e.target.closest(PILIH);
      if (t && !(e.relatedTarget && t.contains(e.relatedTarget)))
        t.classList.remove("porto-sorot");
    });
  }

  pesan();
  coretAngka();
  jalurMenyala();
  terbaru();
  hitungMundur();
  tombol();

  var bahasa = bhs();
  setInterval(function () {
    if (bhs() === bahasa) return;
    bahasa = bhs();
    teks.forEach(function (t) {
      t[0].innerHTML = bahasa === "id" ? t[2] : t[1];
    });
    /* tombol yang teksnya diganti kehilangan label lamanya */
    [].forEach.call(document.querySelectorAll("[data-huruf]"), function (t) {
      if (t.querySelector(".porto-huruf")) return;
      t.removeAttribute("aria-label");
      t.removeAttribute("data-huruf");
    });
  }, 250);

  function putar() {
    var H = window.innerHeight;
    for (var i = 0; i < gerak.length; i++) gerak[i](H);
  }
  if (window.gsap) gsap.ticker.add(putar);
  else
    (function ulang() {
      putar();
      requestAnimationFrame(ulang);
    })();
  addEventListener("load", function () {
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  });
})();
