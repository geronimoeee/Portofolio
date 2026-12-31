/* porto-roblox.js — bagian interaktif Our Memory dari rekaman asli di dalam game.
   Dipakai on-roblox.html (dipanggil porto-halaman.js) dan projects/our-memory.html
   (dipasang sendiri ke elemen [data-roblox="mancing|joran"]).
   suasana: satu tempat di delapan waktu, digeser ke samping; gulir ke bawah langsung lewat.
   mancing: satu tangkapan dalam empat babak. joran: sepuluh skin. telepon: memanggil avatar. */
(function () {
  "use strict";
  var AKAR = /\/projects\//.test(location.pathname) ? "../assets/" : "assets/";
  var GBR = AKAR + "img/projects/our-memory/";
  var VID = AKAR + "video/our-memory/";
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hemat = !!(navigator.connection && navigator.connection.saveData);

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

  /* teks dua bahasa, ikut berubah saat bahasa diganti */
  var teks = [];
  function dua(e, en, id) {
    var t = teks.filter(function (x) {
      return x[0] === e;
    })[0];
    if (t) {
      t[1] = en;
      t[2] = id;
    } else teks.push([e, en, id]);
    e.innerHTML = bhs() === "id" ? id : en;
    return e;
  }
  var bahasa = bhs();
  setInterval(function () {
    if (bhs() === bahasa) return;
    bahasa = bhs();
    teks.forEach(function (t) {
      t[0].innerHTML = bahasa === "id" ? t[2] : t[1];
    });
  }, 250);

  /* ---------- video: jalan hanya saat terlihat, dengan tombol jeda ---------- */
  function layar(alt, poster) {
    var w = buat("div", "r-layar");
    var v = buat("video");
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.preload = "none";
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("aria-label", alt);
    if (poster) v.poster = poster;
    w.appendChild(v);
    var b = buat("button", "r-jeda", "<i></i>");
    b.type = "button";
    w.appendChild(b);
    var o = { e: w, v: v, dijeda: diam || hemat, tampak: false };
    function gambarTombol() {
      b.classList.toggle("main", v.paused);
      b.setAttribute("aria-label", v.paused ? "Play video" : "Pause video");
    }
    o.jalan = function () {
      if (!o.tampak || o.dijeda || !v.src) return;
      var p = v.play();
      if (p) p.catch(function () {});
    };
    b.addEventListener("click", function () {
      o.dijeda = !v.paused;
      if (o.dijeda) v.pause();
      else o.jalan();
    });
    v.addEventListener("play", gambarTombol);
    v.addEventListener("pause", gambarTombol);
    gambarTombol();
    if ("IntersectionObserver" in window)
      new IntersectionObserver(
        function (d) {
          o.tampak = d[d.length - 1].isIntersecting;
          if (o.tampak) {
            if (o.siap) {
              o.siap();
              o.siap = null;
            }
            o.jalan();
          } else v.pause();
        },
        { rootMargin: "80px 0px", threshold: 0.15 },
      ).observe(w);
    else {
      o.tampak = true;
      setTimeout(function () {
        if (o.siap) o.siap();
        o.jalan();
      });
    }
    return o;
  }

  /* ---------- pembuka: rekaman lampion di atas foto ---------- */
  function pembuka(foto) {
    if (!foto || diam || hemat) return;
    var v = buat("video", "r-pembuka");
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("aria-hidden", "true");
    v.src = VID + (innerWidth / innerHeight < 0.9 ? "pembuka-hp" : "pembuka") + ".mp4";
    v.addEventListener("playing", function () {
      v.classList.add("tampil");
    });
    foto.appendChild(v);
    if ("IntersectionObserver" in window)
      new IntersectionObserver(function (d) {
        if (d[d.length - 1].isIntersecting) {
          var p = v.play();
          if (p) p.catch(function () {});
        } else v.pause();
      }).observe(foto);
    else v.play();
  }

  /* ---------- delapan suasana dari satu tempat ---------- */
  /* jam = ClockTime yang dipakai game; Dongeng dihitung sebagai hari berikutnya */
  var WAKTU = [
    ["1-subuh", "Dawn", "Subuh", 6.6],
    ["2-pagi", "Morning", "Pagi", 7.4],
    ["3-siang", "Midday", "Siang", 13.6],
    ["4-sore", "Afternoon", "Sore", 16.5],
    ["5-senja", "Sunset", "Senja", 17.42],
    ["6-malam", "Night", "Malam", 23.2],
    ["7-bintang", "Starry night", "Bintang", 23.8],
    ["8-dongeng", "Fairy tale", "Dongeng", 39.6],
  ];
  function jam(t) {
    var m = Math.round((t % 24) * 60) % 1440;
    var j = Math.floor(m / 60);
    m = m % 60;
    return (j < 10 ? "0" : "") + j + ":" + (m < 10 ? "0" : "") + m;
  }
  function suasana(s, gerak) {
    s.className = "r-suasana";
    /* yang bergulir hanya jalurnya; foto dan teks menempel di layar */
    var geser = buat("div", "r-suasana-geser");
    var jalur = buat("div", "r-suasana-jalur");
    jalur.style.setProperty("--n", WAKTU.length - 1);
    WAKTU.forEach(function (w, i) {
      var h = buat("i", "r-suasana-henti");
      h.style.setProperty("--i", i);
      jalur.appendChild(h);
    });
    var tempel = buat("div", "r-suasana-tempel");
    var tumpuk = buat("div", "r-suasana-foto");
    var lapis = WAKTU.map(function (w, i) {
      var g = buat("img");
      g.src = GBR + "waktu/" + w[0] + ".webp";
      g.alt = i ? "" : "The red bridge and the Japanese town, seen from the village side";
      g.loading = "lazy";
      g.decoding = "async";
      g.style.opacity = i ? 0 : 1;
      tumpuk.appendChild(g);
      return g;
    });
    tempel.appendChild(tumpuk);
    var isi = buat("div", "r-suasana-isi");
    isi.appendChild(
      dua(
        buat("h2", "r-judul"),
        "One spot, <em>eight skies</em>",
        "Satu tempat, <em>delapan langit</em>",
      ),
    );
    var bawah = buat("div", "r-suasana-bawah");
    var nama = buat("strong", "r-suasana-nama");
    var pukul = buat("span", "r-suasana-jam", jam(WAKTU[0][3]));
    bawah.appendChild(nama);
    bawah.appendChild(pukul);
    isi.appendChild(bawah);
    var pilih = buat("div", "r-suasana-pilih");
    var tombol = WAKTU.map(function (w, i) {
      var b = buat("button");
      b.type = "button";
      b.appendChild(buat("i"));
      b.appendChild(dua(buat("span"), w[1], w[2]));
      b.addEventListener("click", function () {
        geser.scrollTo({
          left: (i / (WAKTU.length - 1)) * panjang(),
          behavior: diam ? "auto" : "smooth",
        });
      });
      pilih.appendChild(b);
      return b;
    });
    isi.appendChild(pilih);
    tempel.appendChild(isi);
    jalur.appendChild(tempel);
    geser.appendChild(jalur);
    s.appendChild(geser);

    function panjang() {
      return geser.scrollWidth - geser.clientWidth;
    }
    /* kait bawaan browser hanya untuk layar sentuh dan papan tombol; pada tetikus dan
       touchpad usapan pendek malah ditarik balik, jadi dikaitkan sendiri di bawah */
    function tetikus(e) {
      if (e.pointerType === "mouse") geser.classList.add("tetikus");
    }
    function bawaan() {
      geser.classList.remove("tetikus");
    }
    geser.addEventListener("pointerover", tetikus);
    geser.addEventListener("pointermove", tetikus);
    geser.addEventListener("touchstart", bawaan, { passive: true });
    geser.addEventListener("keydown", bawaan);
    addEventListener("resize", function () {
      if (kini >= 0) geser.scrollLeft = (kini / (WAKTU.length - 1)) * panjang();
    });
    /* usapan mendatar di touchpad jangan ikut diambil Lenis */
    var awalRoda = null,
      jedaRoda;
    geser.addEventListener(
      "wheel",
      function (e) {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        e.stopPropagation();
        if (awalRoda === null) awalRoda = geser.scrollLeft;
        geser.classList.add("tetikus");
        clearTimeout(jedaRoda);
        jedaRoda = setTimeout(function () {
          var kiri = geser.scrollLeft,
            langkah = panjang() / (WAKTU.length - 1),
            ke = kiri / langkah;
          if (kiri > awalRoda) ke = Math.ceil(ke - 0.15);
          else if (kiri < awalRoda) ke = Math.floor(ke + 0.15);
          awalRoda = null;
          geser.scrollLeft = Math.round(ke) * langkah;
        }, 180);
      },
      { passive: true },
    );
    /* tetikus: tahan lalu tarik; layar sentuh sudah memakai gulir bawaan */
    var tarik = null;
    geser.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button) return;
      tarik = { x: e.clientX, kiri: geser.scrollLeft, aktif: false, laju: 0, px: e.clientX, pt: e.timeStamp };
    });
    geser.addEventListener("pointermove", function (e) {
      if (!tarik) return;
      if (!tarik.aktif) {
        if (Math.abs(e.clientX - tarik.x) < 6) return;
        tarik.aktif = true;
        geser.setPointerCapture(e.pointerId);
        geser.classList.add("ditarik");
      }
      var dt = e.timeStamp - tarik.pt;
      if (dt > 0) tarik.laju = tarik.laju * 0.6 + ((tarik.px - e.clientX) / dt) * 0.4;
      tarik.px = e.clientX;
      tarik.pt = e.timeStamp;
      geser.scrollLeft = tarik.kiri + tarik.x - e.clientX;
    });
    function lepas(e) {
      var t = tarik;
      tarik = null;
      if (!t || !t.aktif) return;
      var langkah = panjang() / (WAKTU.length - 1);
      var laju = e.timeStamp - t.pt > 80 ? 0 : t.laju;
      var ke = Math.round((geser.scrollLeft + laju * 220) / langkah) * langkah;
      geser.classList.remove("ditarik");
      geser.scrollLeft = ke;
    }
    geser.addEventListener("pointerup", lepas);
    geser.addEventListener("pointercancel", lepas);

    var kini = -1,
      posisi = 0;
    gerak.push(function (H) {
      var r = s.getBoundingClientRect();
      if (r.top > H || r.bottom < 0) return;
      var tuju = jepit(geser.scrollLeft / (panjang() || 1)) * (WAKTU.length - 1);
      posisi = diam ? Math.round(tuju) : posisi + (tuju - posisi) * 0.16;
      if (Math.abs(tuju - posisi) < 0.002) posisi = tuju;
      var a = Math.min(Math.floor(posisi), WAKTU.length - 1),
        b = Math.min(a + 1, WAKTU.length - 1);
      /* tiap suasana ditahan sebentar, lalu larut ke berikutnya */
      var f = jepit((posisi - a - 0.22) / 0.56);
      f = f * f * (3 - 2 * f);
      lapis.forEach(function (g, i) {
        g.style.opacity = i === a ? 1 : i === b ? f.toFixed(3) : 0;
      });
      pukul.textContent = jam(WAKTU[a][3] + (WAKTU[b][3] - WAKTU[a][3]) * f);
      var n = f > 0.5 ? b : a;
      if (n !== kini) {
        kini = n;
        dua(nama, WAKTU[n][1], WAKTU[n][2]);
        tombol.forEach(function (t, i) {
          t.classList.toggle("ini", i === n);
          if (i === n) t.setAttribute("aria-current", "true");
          else t.removeAttribute("aria-current");
        });
      }
    });
    dua(nama, WAKTU[0][1], WAKTU[0][2]);
  }

  /* ---------- satu tangkapan dalam empat babak ---------- */
  /* [mulai, selesai, judul en, id, isi en, id] dalam detik video */
  var BABAK = [
    [
      0,
      4,
      "Cast",
      "Lempar",
      "Hold to fill the bar, let go on the gold mark. A perfect cast brings the fish sooner.",
      "Tahan sampai garisnya penuh, lepas di garis emas. Lemparan sempurna bikin ikan lebih cepat datang.",
    ],
    [
      4,
      6.2,
      "Bite",
      "Gigit",
      "The float goes under and a mark pops up. Tap before the fish gives up.",
      "Pelampungnya tenggelam dan tanda seru muncul. Ketuk sebelum ikannya pergi.",
    ],
    [
      6.2,
      10,
      "Fight",
      "Tarik",
      "Reel in while the line is green, ease off when the fish runs. Pull too hard and the line snaps.",
      "Gulung selagi benangnya hijau, kendurkan saat ikannya lari. Terlalu keras, benangnya putus.",
    ],
    [
      10,
      13.8,
      "Catch",
      "Dapat",
      "The server rolls the species and size from 13 kinds of fish, then sets the price. The bucket holds 50.",
      "Server mengundi jenis dan ukurannya dari 13 macam ikan, lalu menentukan harganya. Embernya muat 50.",
    ],
  ];
  function mancing(s) {
    s.classList.add("r-mancing");
    var L = layar(
      "One full catch at the sunset lake, from the cast to the fish card",
      GBR + "mancing.webp",
    );
    L.siap = function () {
      L.v.src = VID + "mancing.mp4";
    };
    L.e.appendChild(
      dua(
        buat("p", "r-ket"),
        "Real gameplay, played by AUTO mode",
        "Rekaman asli, dimainkan mode AUTO",
      ),
    );
    s.appendChild(L.e);
    var baris = buat("ol", "r-babak");
    var isian = BABAK.map(function (d) {
      var li = buat("li");
      var b = buat("button");
      b.type = "button";
      var garis = buat("i", "", "<u></u>");
      b.appendChild(garis);
      b.appendChild(dua(buat("strong"), d[2], d[3]));
      b.appendChild(dua(buat("span"), d[4], d[5]));
      b.addEventListener("click", function () {
        if (L.siap) {
          L.siap();
          L.siap = null;
        }
        L.dijeda = false;
        function ke() {
          L.v.currentTime = d[0] + 0.02;
          L.jalan();
        }
        if (L.v.readyState > 0) ke();
        else {
          L.v.addEventListener("loadedmetadata", ke, { once: true });
          L.v.load();
        }
      });
      li.appendChild(b);
      baris.appendChild(li);
      return { li: li, u: garis.firstChild, d: d };
    });
    s.appendChild(baris);
    (function ikut() {
      requestAnimationFrame(ikut);
      if (!L.tampak) return;
      var t = L.v.currentTime;
      isian.forEach(function (x) {
        var p = jepit((t - x.d[0]) / (x.d[1] - x.d[0]));
        x.u.style.transform = "scaleX(" + p.toFixed(3) + ")";
        x.li.classList.toggle("ini", t >= x.d[0] && t < x.d[1]);
      });
    })();
  }

  /* ---------- sepuluh skin joran ---------- */
  /* [berkas, nama di game, arti, harga, tingkat en, id, warna, kalimat en, id] */
  var JORAN = [
    ["bambu", "Bambu Muda", "Young bamboo", 75000, "Common", "Biasa", "#a4e63c", "A green ring, then a burst of leaves.", "Lingkaran hijau, lalu daun berhamburan."],
    ["karang", "Karang Senja", "Dusk coral", 150000, "Common", "Biasa", "#3fc9ff", "Water spirals up and turns into bubbles.", "Air memutar naik, lalu jadi gelembung."],
    ["momiji", "Momiji Gugur", "Falling maple", 250000, "Unique", "Unik", "#ff7f33", "Drawn from the back like a katana.", "Dicabut dari punggung seperti katana."],
    ["sakura", "Sakura Mekar", "Sakura in bloom", 400000, "Unique", "Unik", "#ff9fcd", "Three rings of petals that fly apart.", "Tiga lingkar kelopak yang buyar bersamaan."],
    ["lentera", "Lentera Malam", "Night lantern", 600000, "Rare", "Langka", "#ffd673", "Small lanterns light up the whole pier.", "Lentera kecil menerangi seluruh dermaga."],
    ["beku", "Embun Beku", "Frost", 900000, "Rare", "Langka", "#a6e0ff", "Ice crystals break through the floor.", "Kristal es menembus lantai."],
    ["bara", "Bara Gunung", "Mountain ember", 1300000, "Epic", "Epik", "#ff5426", "The thickest fire of the ten.", "Kobaran paling tebal dari sepuluh joran."],
    ["petir", "Sayap Petir", "Thunder wing", 1800000, "Epic", "Epik", "#6aa9ff", "Lightning finds the rod first.", "Petir menyambar jorannya lebih dulu."],
    ["purnama", "Purnama", "Full moon", 2750000, "Legendary", "Legenda", "#b08aff", "A moon seal opens behind the player.", "Segel bulan terbuka di belakang pemain."],
    ["naga", "Naga Emas", "Golden dragon", 4000000, "Mythic", "Mitos", "#ffc933", "Gold and green coils climb to the sky.", "Lilitan emas dan hijau naik ke langit."],
  ];
  var RATA = 4000; // rata-rata hasil jual satu tangkapan di game, dalam rupiah
  function ribuan(n, pemisah) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, pemisah);
  }
  function joran(s) {
    s.classList.add("r-joran");
    var L = layar("Rod entrance", GBR + "joran/purnama.webp");
    L.v.loop = false;
    var panggung = buat("div", "r-joran-panggung");
    var kabut = buat("div", "r-joran-cahaya");
    kabut.setAttribute("aria-hidden", "true");
    panggung.appendChild(kabut);
    panggung.appendChild(L.e);
    var info = buat("div", "r-joran-info");
    var tingkat = buat("p", "r-joran-tingkat");
    var nama = buat("h3", "r-joran-nama");
    var arti = buat("p", "r-joran-arti");
    var harga = buat("p", "r-joran-harga");
    [tingkat, nama, arti, harga].forEach(function (e) {
      info.appendChild(e);
    });
    var rak = buat("div", "r-joran-rak");
    rak.setAttribute("role", "group");
    rak.setAttribute("aria-label", "Rod skins");
    var kini = -1,
      dipilih = false;
    var kartu = JORAN.map(function (d, i) {
      var b = buat("button");
      b.type = "button";
      b.setAttribute("aria-label", d[1]);
      b.style.setProperty("--w", d[6]);
      var g = buat("img");
      g.src = GBR + "joran/" + d[0] + ".webp";
      g.alt = "";
      g.loading = "lazy";
      b.appendChild(g);
      b.addEventListener("click", function () {
        dipilih = true;
        L.dijeda = false;
        pasang(i);
      });
      rak.appendChild(b);
      return b;
    });
    function pasang(i) {
      var d = JORAN[i];
      kini = i;
      s.style.setProperty("--w", d[6]);
      L.v.poster = GBR + "joran/" + d[0] + ".webp";
      L.v.setAttribute("aria-label", d[1] + " entrance");
      L.v.src = VID + "joran-" + d[0] + ".mp4";
      L.jalan();
      dua(tingkat, d[4], d[5]);
      nama.textContent = d[1];
      dua(arti, d[2] + ". " + d[7], d[8]);
      var ikan = Math.round(d[3] / RATA);
      dua(
        harga,
        "<b>Rp" + ribuan(d[3], ",") + "</b> about " + ribuan(ikan, ",") + " catches",
        "<b>Rp" + ribuan(d[3], ".") + "</b> sekitar " + ribuan(ikan, ".") + " tangkapan",
      );
      info.classList.remove("ganti");
      void info.offsetWidth;
      info.classList.add("ganti");
      kartu.forEach(function (k, n) {
        k.classList.toggle("ini", n === i);
        k.setAttribute("aria-pressed", n === i ? "true" : "false");
      });
      /* di HP rak digeser supaya kartu yang aktif terlihat */
      var k = kartu[i];
      if (rak.scrollWidth > rak.clientWidth)
        rak.scrollTo({
          left: k.offsetLeft - (rak.clientWidth - k.offsetWidth) / 2,
          behavior: diam ? "auto" : "smooth",
        });
    }
    /* berputar sendiri sampai pengunjung memilih satu */
    L.v.addEventListener("ended", function () {
      if (dipilih) {
        L.v.currentTime = 0;
        L.jalan();
      } else pasang((kini + 1) % JORAN.length);
    });
    L.siap = function () {
      pasang(8);
    };
    s.appendChild(panggung);
    s.appendChild(info);
    s.appendChild(rak);
    /* isi awal supaya tinggi bagian tidak melompat */
    dua(tingkat, JORAN[8][4], JORAN[8][5]);
    nama.textContent = JORAN[8][1];
    s.style.setProperty("--w", JORAN[8][6]);
  }

  /* ---------- bilik telepon ---------- */
  function telepon(s) {
    s.classList.add("r-telepon");
    var L = layar(
      "A light leaves the phone booth and an avatar appears next to the player",
      GBR + "telepon.webp",
    );
    L.siap = function () {
      L.v.src = VID + "telepon.mp4";
    };
    L.e.appendChild(
      dua(
        buat("p", "r-ket"),
        "Here I call the official Roblox account",
        "Di sini aku menelepon akun resmi Roblox",
      ),
    );
    s.appendChild(L.e);
  }

  window.PortoRoblox = {
    pembuka: pembuka,
    suasana: suasana,
    mancing: mancing,
    joran: joran,
    telepon: telepon,
    dua: dua,
  };

  /* halaman project: pasang ke tempat yang sudah disediakan di HTML */
  [].forEach.call(document.querySelectorAll("[data-roblox]"), function (e) {
    var f = { mancing: mancing, joran: joran, telepon: telepon }[e.dataset.roblox];
    if (f) f(e);
  });
})();
