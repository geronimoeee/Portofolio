/* porto-halaman.js — isi halaman on-web.html (gelap, ala /on-track), on-mobile.html
   (putih, ala /off-track), dan on-roblox.html (gelap, foto map memenuhi layar pembuka).
   Jenisnya dibaca dari <body data-jalur="web|mobile|roblox">.
   Semua angka dan keterangan diambil dari halaman project masing-masing. */
(function () {
  "use strict";
  var jalur = document.body.dataset.jalur;
  var main = document.getElementById("jalur");
  if (!jalur || !main) return;
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var G = "assets/img/projects/";
  var web = jalur === "web",
    roblox = jalur === "roblox";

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
  function gambar(berkas, alt, kelas) {
    var g = buat("img", kelas);
    g.src = G + berkas;
    g.alt = alt || "";
    g.loading = "lazy";
    return g;
  }
  function bagian(kelas) {
    var s = buat("section", kelas);
    main.appendChild(s);
    return s;
  }
  var TTD =
    '<svg viewBox="0 0 420 220" fill="none" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M84 34C72 72 52 128 34 172"/><path pathLength="1" d="M146 38C120 62 88 88 58 104"/><path pathLength="1" d="M68 99C90 112 96 150 118 156C134 160 150 130 172 118C158 106 134 126 136 146C140 166 164 148 176 118C170 136 164 158 178 157C196 154 212 112 232 72C242 52 252 42 248 62C240 96 222 130 212 164C220 134 244 112 256 118C268 126 242 140 228 138C246 142 244 162 262 158C278 154 292 124 316 116C300 106 278 126 280 146C284 166 308 148 320 118C314 136 308 158 322 157C340 155 358 140 390 112"/><path pathLength="1" d="M372 176C290 190 170 196 46 188"/></svg>';
  function tandaTangan(kelas) {
    var t = buat("div", "j-ttd j-muncul " + (kelas || ""), TTD);
    t.setAttribute("aria-hidden", "true");
    return t;
  }

  /* latar garis bergerak: putih di halaman gelap, abu di halaman putih */
  var kontur = buat("div", "porto-kontur");
  kontur.setAttribute("aria-hidden", "true");
  document.body.insertBefore(kontur, document.body.firstChild);
  if (window.portoGaris)
    window.portoGaris(kontur, {
      warna: web || roblox ? "rgb(54,59,37)" : "rgba(20,22,12,.12)",
    });

  /* gulir halus */
  if (window.Lenis && !diam) {
    var lenis = new Lenis({ lerp: 0.1 });
    window.portoLenis = lenis;
    if (window.gsap) {
      gsap.ticker.add(function (t) {
        lenis.raf(t * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }
  }

  var gerak = []; // fungsi yang dijalankan tiap bingkai

  /* ---------- hero ---------- */
  function hero(d) {
    var s = bagian("j-hero");
    var judul = buat(
      "h1",
      "j-judul",
      '<span class="j-kecil">On</span> <span class="j-besar">' +
        d.kata +
        "</span>",
    );
    s.appendChild(judul);
    var foto = buat("figure", "j-hero-foto");
    var img = gambar(d.foto, d.fotoAlt);
    img.loading = "eager";
    foto.appendChild(img);
    s.appendChild(foto);
    var info = buat("div", "j-hero-info");
    var data = buat("dl", "j-data");
    d.data.forEach(function (x) {
      var k = buat("div");
      k.appendChild(dua(buat("dt"), x[0], x[1]));
      k.appendChild(dua(buat("dd"), x[2], x[3]));
      data.appendChild(k);
    });
    info.appendChild(data);
    info.appendChild(dua(buat("p", "j-hero-teks"), d.en, d.id));
    var tombol = buat("div", "j-tombol");
    d.tautan.forEach(function (x, i) {
      var a = dua(buat("a", i ? "j-btn garis" : "j-btn"), x[1], x[2]);
      a.href = x[0];
      if (/^https/.test(x[0])) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      tombol.appendChild(a);
    });
    info.appendChild(tombol);
    s.appendChild(info);

    var mx = 0,
      my = 0,
      hx = 0,
      hy = 0;
    addEventListener(
      "pointermove",
      function (e) {
        mx = e.clientX / innerWidth - 0.5;
        my = e.clientY / innerHeight - 0.5;
      },
      { passive: true },
    );
    gerak.push(function (H) {
      /* di layar sempit foto diam supaya tidak menimpa teks */
      if (diam || innerWidth < 800 || window.scrollY > H * 1.2) return;
      hx += (mx - hx) * 0.07;
      hy += (my - hy) * 0.07;
      var y = window.scrollY;
      foto.style.transform =
        "translate3d(" +
        (hx * -26).toFixed(1) +
        "px," +
        (y * 0.22 + hy * -18).toFixed(1) +
        "px,0) rotate(" +
        (hx * 1.6).toFixed(2) +
        "deg)";
      judul.style.transform =
        "translate3d(" + (y * -0.18).toFixed(1) + "px,0,0)";
    });
  }

  /* ---------- pernyataan besar, muncul dengan sapuan blok ---------- */
  function pernyataan(en, id, tanpaTtd) {
    var s = bagian("j-pernyataan");
    if (!tanpaTtd) s.appendChild(tandaTangan());
    s.appendChild(dua(buat("p", "j-sapu"), en, id));
  }

  /* ---------- angka raksasa yang membesar saat digulir ---------- */
  function raksasa(angka, en, id) {
    var s = bagian("j-raksasa");
    var tempel = buat("div", "j-raksasa-tempel");
    var n = buat("b", "", angka);
    var k = dua(buat("span"), en, id);
    tempel.appendChild(n);
    tempel.appendChild(k);
    s.appendChild(tempel);
    gerak.push(function (H) {
      var r = s.getBoundingClientRect();
      if (r.top > H || r.bottom < 0) return;
      var p = diam ? 0.6 : jepit((H - r.top) / r.height);
      n.style.transform = "scale(" + (0.35 + p * 1.15).toFixed(3) + ")";
      k.style.transform =
        "translate3d(" +
        ((0.6 - p) * (innerWidth <= 800 ? 20 : 45)).toFixed(2) +
        "vw,0,0)";
    });
  }

  /* ---------- deretan angka ---------- */
  function angka(judulEn, judulId, foto, daftar) {
    var s = bagian("j-angka");
    var kiri = buat("div", "j-angka-kiri");
    kiri.appendChild(dua(buat("h2", "j-sub j-muncul"), judulEn, judulId));
    var bingkai = buat("div", "j-angka-foto j-muncul");
    bingkai.appendChild(gambar(foto));
    kiri.appendChild(bingkai);
    s.appendChild(kiri);
    var kisi = buat("div", "j-kisi");
    daftar.forEach(function (d, i) {
      var k = buat("div", "j-muncul");
      k.style.setProperty("--urut", i);
      k.appendChild(dua(buat("p"), d[1], d[2]));
      var b = buat("b", "", d[0]);
      k.appendChild(b);
      kisi.appendChild(k);
      /* angka menghitung naik saat terlihat */
      var akhir = +d[0];
      k.addEventListener("j-terlihat", function () {
        if (diam || !window.gsap) return;
        var o = { v: 0 };
        gsap.to(o, {
          v: akhir,
          duration: 1.4,
          delay: i * 0.1,
          ease: "power3.out",
          onUpdate: function () {
            b.textContent = Math.round(o.v);
          },
        });
      });
    });
    s.appendChild(kisi);
  }

  /* ---------- tabel dengan pratinjau yang mengikuti kursor ---------- */
  function tabel(judulEn, judulId, baris) {
    var s = bagian("j-tabel");
    s.appendChild(dua(buat("h2", "j-sub j-muncul"), judulEn, judulId));
    var lihat = buat("div", "j-lihat");
    var isiLihat = buat("img");
    isiLihat.alt = "";
    lihat.appendChild(isiLihat);
    lihat.setAttribute("aria-hidden", "true");
    document.body.appendChild(lihat);
    var wadah = buat("div", "j-baris-wadah");
    baris.forEach(function (d, i) {
      var a = buat("a", "j-baris j-muncul");
      a.href = d[5];
      a.style.setProperty("--urut", i);
      a.appendChild(buat("i", "", (i < 9 ? "0" : "") + (i + 1)));
      a.appendChild(dua(buat("b"), d[0], d[1]));
      a.appendChild(dua(buat("span"), d[2], d[3]));
      a.addEventListener("pointerenter", function (e) {
        if (e.pointerType === "touch") return;
        isiLihat.src = G + d[4];
        lihat.classList.add("tampil");
      });
      a.addEventListener("pointerleave", function () {
        lihat.classList.remove("tampil");
      });
      wadah.appendChild(a);
    });
    s.appendChild(wadah);
    var tx = 0,
      ty = 0,
      x = 0,
      y = 0;
    addEventListener(
      "pointermove",
      function (e) {
        tx = e.clientX;
        ty = e.clientY;
      },
      { passive: true },
    );
    gerak.push(function () {
      x += (tx - x) * 0.14;
      y += (ty - y) * 0.14;
      lihat.style.transform =
        "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
    });
  }

  /* ---------- galeri menyebar dengan kecepatan berbeda ---------- */
  function sebar(daftar) {
    var s = bagian("j-sebar");
    var lapis = daftar.map(function (d, i) {
      var f = buat("figure", "j-sebar-item j-muncul s" + i);
      f.appendChild(dua(buat("figcaption"), d[1], d[2]));
      var w = buat("div");
      w.appendChild(gambar(d[0], d[1]));
      f.appendChild(w);
      s.appendChild(f);
      return { e: f, v: d[3] };
    });
    gerak.push(function (H) {
      if (diam || innerWidth < 800) return;
      lapis.forEach(function (l) {
        var r = l.e.getBoundingClientRect();
        if (r.top > H * 1.3 || r.bottom < -H * 0.3) return;
        l.e.style.translate =
          "0 " + ((r.top + r.height / 2 - H / 2) * l.v).toFixed(1) + "px";
      });
    });
  }

  /* ---------- galeri geser ke samping (halaman mobile) ---------- */
  function geser(kelompok) {
    var s = bagian("j-geser");
    var tempel = buat("div", "j-geser-tempel");
    var rel = buat("div", "j-geser-rel");
    kelompok.forEach(function (k) {
      var kepala = buat("div", "j-geser-judul");
      kepala.appendChild(dua(buat("h2", "j-sub"), k.judulEn, k.judulId));
      kepala.appendChild(dua(buat("p"), k.en, k.id));
      var a = dua(buat("a", "j-btn"), "Open project", "Buka project");
      a.href = k.ke;
      kepala.appendChild(a);
      rel.appendChild(kepala);
      k.foto.forEach(function (d, i) {
        var f = buat(
          "figure",
          "j-ponsel " + ["tengah", "atas", "bawah"][i % 3],
        );
        f.appendChild(dua(buat("figcaption"), d[1], d[2]));
        f.appendChild(gambar(d[0], d[1]));
        rel.appendChild(f);
      });
    });
    tempel.appendChild(rel);
    s.appendChild(tempel);
    var tegak = false,
      x = 0;
    function ukur() {
      tegak = innerWidth < 800 || diam;
      s.classList.toggle("tegak", tegak);
      if (tegak) {
        s.style.height = "";
        rel.style.transform = "";
        return;
      }
      s.style.height =
        Math.round(
          Math.max(0, rel.offsetWidth - innerWidth) * 0.85 + innerHeight,
        ) + "px";
    }
    ukur();
    addEventListener("resize", ukur);
    addEventListener("load", ukur);
    gerak.push(function (H) {
      if (tegak) return;
      var r = s.getBoundingClientRect();
      if (r.top > H || r.bottom < 0) return;
      var tuju =
        -jepit(-r.top / (r.height - H)) * (rel.offsetWidth - innerWidth);
      x = Math.abs(tuju - x) > innerWidth ? tuju : x + (tuju - x) * 0.12;
      rel.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
    });
  }

  /* ---------- kartu kipas ---------- */
  function kipas(judulEn, judulId, daftar) {
    var s = bagian("porto-kipas");
    s.appendChild(dua(buat("h2"), judulEn, judulId));
    var tumpuk = buat("div", "porto-tumpuk j-muncul");
    var tengah = (daftar.length - 1) / 2;
    var lembar = daftar.map(function (d, i) {
      var a = buat("a", "porto-lembar");
      a.href = d[1];
      a.setAttribute("aria-label", d[2]);
      a.style.setProperty("--n", i - tengah);
      a.style.zIndex = 10 - Math.abs(i - tengah);
      a.appendChild(gambar(d[0]));
      tumpuk.appendChild(a);
      return a;
    });
    function sorot(h) {
      lembar.forEach(function (a, i) {
        var jarak = i - h,
          ini = h >= 0 && i === h;
        a.style.setProperty(
          "--dorong",
          (h < 0 || ini
            ? 0
            : (jarak > 0 ? 1 : -1) * (0.46 / Math.sqrt(Math.abs(jarak)))
          ).toFixed(3),
        );
        a.classList.toggle("disorot", ini);
        a.style.zIndex = ini ? 20 : 10 - Math.abs(i - tengah);
      });
    }
    lembar.forEach(function (a, i) {
      a.addEventListener("pointerenter", function (e) {
        if (e.pointerType !== "touch") sorot(i);
      });
      a.addEventListener("focus", function () {
        sorot(i);
      });
    });
    tumpuk.addEventListener("pointermove", function (e) {
      if (e.target === tumpuk) sorot(-1);
    });
    tumpuk.addEventListener("pointerleave", function () {
      sorot(-1);
    });
    s.appendChild(tumpuk);
  }

  /* ---------- pita logo ---------- */
  function pita(daftar) {
    var s = bagian("j-pita");
    s.setAttribute("aria-hidden", "true");
    for (var n = 0; n < 2; n++) {
      var d = buat("div");
      for (var u = 0; u < 3; u++)
        daftar.forEach(function (l) {
          var item = buat("span", "", "<i></i>" + l[1]);
          var alamat = 'url("assets/img/tech/' + l[0] + '.svg")';
          item.firstChild.style.webkitMaskImage = alamat;
          item.firstChild.style.maskImage = alamat;
          d.appendChild(item);
        });
      s.appendChild(d);
    }
  }

  /* ---------- bagian interaktif Our Memory (porto-roblox.js) ---------- */
  function blok(judulEn, judulId, en, id, pasang) {
    var s = bagian("r-blok");
    var kepala = buat("div", "r-blok-kepala j-muncul");
    kepala.appendChild(dua(buat("h2", "j-sub"), judulEn, judulId));
    kepala.appendChild(dua(buat("p"), en, id));
    s.appendChild(kepala);
    var isi = buat("div");
    s.appendChild(isi);
    pasang(isi);
  }

  /* ---------- ajakan ke halaman sebelah ---------- */
  function lanjut(ke, kata, en, id) {
    var s = bagian("j-lanjut");
    var a = buat("a", "j-muncul");
    a.href = ke;
    a.appendChild(dua(buat("small"), en, id));
    a.appendChild(buat("strong", "", "<em>On</em> " + kata));
    s.appendChild(a);
  }

  if (web) {
    hero({
      kata: "Web",
      foto: "rocketprintz/rocketprintz2.png",
      fotoAlt: "RocketPrintz dashboard",
      data: [
        ["Developer", "Developer", "Kaka", "Kaka"],
        ["Role", "Peran", "Full stack", "Full stack"],
        ["Based in", "Domisili", "South Tangerang", "Tangerang Selatan"],
      ],
      en: "Systems that run in the browser. Orders, planning, and stock in <em>one place</em>, built so a print shop can drop the paper notes.",
      id: "Sistem yang jalan di browser. Order, planning, dan stok di <em>satu tempat</em>, supaya percetakan bisa lepas dari catatan kertas.",
      tautan: [
        [
          "https://rocketprintz.my.id",
          "Visit the live site",
          "Buka situs aslinya",
        ],
        ["projects/rocketprintz.html", "Case study", "Studi kasus"],
        ["projects/pilih-vga.html", "Pilih VGA", "Pilih VGA"],
      ],
    });
    pernyataan(
      "From <em>paper notes</em> to one system the whole shop can <em>share</em>, in real time.",
      "Dari <em>catatan kertas</em> ke satu sistem yang bisa <em>dipakai bersama</em> seisi toko, real time.",
    );
    raksasa("3", "User roles", "Peran pengguna");
    angka(
      "RocketPrintz <em>in numbers</em>",
      "RocketPrintz <em>dalam angka</em>",
      "rocketprintz/rocketprintz4.png",
      [
        [
          "3",
          "Roles: admin, supervisor, operator",
          "Peran: admin, supervisor, operator",
        ],
        [
          "3",
          "Processes: orders, planning, inventory",
          "Proses: order, planning, persediaan",
        ],
        ["2", "Platforms from one codebase", "Platform dari satu kode"],
        [
          "1",
          "Developer, from design to deploy",
          "Developer, dari desain sampai deploy",
        ],
      ],
    );
    tabel("What is <em>inside</em>", "Apa <em>isinya</em>", [
      [
        "Dashboard",
        "Dasbor",
        "Summary of orders, plans, materials, and users",
        "Ringkasan order, planning, bahan, dan pengguna",
        "rocketprintz/rocketprintz2.png",
        "projects/rocketprintz.html",
      ],
      [
        "Orders",
        "Order",
        "Order management with search",
        "Manajemen order dengan pencarian",
        "rocketprintz/rocketprintz3.png",
        "projects/rocketprintz.html",
      ],
      [
        "Planning",
        "Planning",
        "Production schedule and printable work orders",
        "Jadwal produksi dan surat perintah kerja siap cetak",
        "rocketprintz/rocketprintz4.png",
        "projects/rocketprintz.html",
      ],
      [
        "Running",
        "Berjalan",
        "Live monitoring of running production",
        "Pantau produksi yang sedang jalan secara langsung",
        "rocketprintz/rocketprintz5.png",
        "projects/rocketprintz.html",
      ],
      [
        "Materials",
        "Bahan",
        "Stock levels and minimum stock",
        "Jumlah stok dan batas minimum",
        "rocketprintz/rocketprintz6.png",
        "projects/rocketprintz.html",
      ],
    ]);
    sebar([
      [
        "rocketprintz/rocketprintz1.png",
        "Sign in with email or username",
        "Masuk dengan email atau username",
        0.1,
      ],
      [
        "rocketprintz/rocketprintz3.png",
        "Every order in one list",
        "Semua order dalam satu daftar",
        -0.07,
      ],
      [
        "rocketprintz/rocketprintz4.png",
        "Machine and operator per job",
        "Mesin dan operator tiap pekerjaan",
        0.14,
      ],
      [
        "rocketprintz/rocketprintz6.png",
        "Low stock stands out",
        "Stok menipis langsung kelihatan",
        -0.04,
      ],
    ]);
    pernyataan(
      "And when picking a <em>graphics card</em> feels like guessing, a <em>decision tree</em> answers with its reasons.",
      "Dan saat memilih <em>kartu grafis</em> terasa seperti menebak, <em>pohon keputusan</em> menjawab beserta alasannya.",
    );
    sebar([
      ["pilih-vga/spkvga1.webp", "Pilih VGA landing page", "Halaman depan Pilih VGA", 0.1],
      ["pilih-vga/spkvga3.webp", "Recommendation with its decision path", "Rekomendasi beserta jalur keputusannya", -0.07],
      ["pilih-vga/spkvga5.webp", "The C4.5 tree, readable by the admin", "Pohon C4.5 yang bisa dibaca admin", 0.14],
      ["pilih-vga/spkvga6.webp", "Graphics card data", "Data kartu grafis", -0.04],
    ]);
    pita([
      ["expo", "Expo"],
      ["react", "React Native"],
      ["typescript", "TypeScript"],
      ["firebase", "Firebase"],
      ["php", "PHP"],
      ["mysql", "MySQL"],
    ]);
    lanjut("on-mobile.html", "Mobile", "Next", "Berikutnya");
  } else if (roblox) {
    var PR = window.PortoRoblox;
    hero({
      kata: "Roblox",
      foto: "our-memory/malam.webp",
      fotoAlt: "Our Memory, lanterns over the plaza at night",
      data: [
        ["Developer", "Developer", "Kaka", "Kaka"],
        ["Game", "Game", "Our Memory", "Our Memory"],
        ["Plays on", "Main di", "Phone and PC", "HP dan PC"],
      ],
      en: "A map to walk around with <em>friends</em>. Take photos, go fishing, and stay until the <em>lanterns</em> go up.",
      id: "Map untuk jalan-jalan bareng <em>teman</em>. Berfoto, mancing, dan tunggu sampai <em>lampionnya</em> naik.",
      tautan: [
        [
          "https://www.roblox.com/games/95034808417655/Our-Memory",
          "Play on Roblox",
          "Main di Roblox",
        ],
        ["projects/our-memory.html", "Case study", "Studi kasus"],
      ],
    });
    PR.pembuka(document.querySelector(".j-hero-foto"));
    pernyataan(
      "A quiet <em>village</em> on one side of the river, a Japanese <em>onsen town</em> on the other.",
      "<em>Desa</em> yang tenang di satu sisi sungai, <em>kota onsen</em> Jepang di sisi lainnya.",
    );
    raksasa("2", "Worlds", "Dunia");
    PR.suasana(bagian(""), gerak);
    angka(
      "Our Memory <em>in numbers</em>",
      "Our Memory <em>dalam angka</em>",
      "our-memory/memory3.webp",
      [
        ["97", "Photo spots across both worlds", "Spot foto di kedua dunia"],
        ["50", "Foods and drinks to buy", "Makanan dan minuman yang dijual"],
        ["17", "Villagers to talk to", "Warga yang bisa diajak ngobrol"],
        [
          "8",
          "Times of day, from dawn to starry night",
          "Suasana waktu, dari subuh sampai malam berbintang",
        ],
      ],
    );
    blok(
      "One fish, <em>four moves</em>",
      "Satu ikan, <em>empat gerakan</em>",
      "Fishing is the biggest system in the map. Pick a step to jump to it.",
      "Memancing adalah sistem terbesar di map ini. Pilih satu babak untuk melompat ke sana.",
      PR.mancing,
    );
    blok(
      "Ten rods, <em>ten entrances</em>",
      "Sepuluh joran, <em>sepuluh entrance</em>",
      "Each skin has its own aura, stance, and way of coming out. They change the look, never the odds.",
      "Tiap skin punya aura, cara pegang, dan cara keluar sendiri. Yang berubah tampilannya, bukan peluang ikannya.",
      PR.joran,
    );
    tabel("Places to <em>stop</em>", "Tempat buat <em>mampir</em>", [
      [
        "Plaza",
        "Plaza",
        "Fountain, food stalls, and the Ferris wheel behind them",
        "Air mancur, kios jajanan, dan bianglala di belakangnya",
        "our-memory/memory2.webp",
        "projects/our-memory.html",
      ],
      [
        "Red bridge",
        "Jembatan merah",
        "The way from the village to the Japanese side",
        "Jalan dari desa ke sisi Jepang",
        "our-memory/memory3.webp",
        "projects/our-memory.html",
      ],
      [
        "Train line",
        "Jalur kereta",
        "A train that passes through town, and you can ride it",
        "Kereta yang lewat di tengah desa dan bisa dinaiki",
        "our-memory/memory8.webp",
        "projects/our-memory.html",
      ],
      [
        "Lavender",
        "Lavender",
        "Flowers below the waterfall",
        "Ladang bunga di bawah air terjun",
        "our-memory/memory6.webp",
        "projects/our-memory.html",
      ],
      [
        "Sunset lake",
        "Danau senja",
        "A pier, a torii, and the sun going down",
        "Dermaga, torii, dan matahari terbenam",
        "our-memory/memory7.webp",
        "projects/our-memory.html",
      ],
    ]);
    pernyataan(
      "Call a friend from the <em>phone booth</em>. Their avatar shows up and <em>walks with you</em>.",
      "Telepon temanmu dari <em>bilik telepon</em>. Avatarnya datang dan <em>jalan bareng kamu</em>.",
      true,
    );
    PR.telepon(bagian(""));
    sebar([
      [
        "our-memory/memory1.webp",
        "The plaza by day",
        "Plaza di siang hari",
        0.1,
      ],
      [
        "our-memory/memory5.webp",
        "Fireworks after dark",
        "Kembang api malam hari",
        -0.07,
      ],
      [
        "our-memory/memory7.webp",
        "Sunset by the lake",
        "Senja di tepi danau",
        0.14,
      ],
      [
        "our-memory/memory8.webp",
        "The train through town",
        "Kereta di tengah desa",
        -0.04,
      ],
    ]);
    pita([
      ["roblox", "Roblox"],
      ["robloxstudio", "Roblox Studio"],
      ["luau", "Luau"],
      ["nodedotjs", "Node.js"],
    ]);
    lanjut("on-web.html", "Web", "Next", "Berikutnya");
  } else {
    hero({
      kata: "Mobile",
      foto: "menx/menx1.webp",
      fotoAlt: "MenX home screen",
      data: [
        ["Developer", "Developer", "Kaka", "Kaka"],
        ["Apps", "Aplikasi", "MenX, Warkop Konco, Kurasi", "MenX, Warkop Konco, Kurasi"],
        ["Year", "Tahun", "2026 – 2027", "2026 – 2027"],
      ],
      en: "Apps that live in your pocket. See every <em>class</em> at a glance, skip the <em>coffee queue</em>, or keep a <em>collection</em> in order.",
      id: "Aplikasi yang ada di sakumu. Pantau semua <em>kuliahmu</em>, lewati <em>antrean kopi</em>, atau rapikan <em>koleksimu</em>.",
      tautan: [
        ["projects/menx.html", "MenX", "MenX"],
        ["projects/warkop-konco.html", "Warkop Konco", "Warkop Konco"],
        ["projects/kurasi.html", "Kurasi", "Kurasi"],
      ],
    });
    pita([
      ["expo", "Expo"],
      ["react", "React Native"],
      ["typescript", "TypeScript"],
      ["firebase", "Firebase"],
      ["openjdk", "Java"],
      ["sqlite", "SQLite"],
      ["flutter", "Flutter"],
    ]);
    pernyataan(
      "Small screens, <em>real</em> problems: knowing what is <em>due</em>, ordering coffee without waiting, and knowing exactly what you <em>own</em>.",
      "Layar kecil, masalah <em>nyata</em>: tahu tugas yang <em>menunggu</em>, pesan kopi tanpa antre, dan tahu persis apa saja yang kamu <em>punya</em>.",
    );
    geser([
      {
        judulEn: "Classes <em>in MenX</em>",
        judulId: "Kuliah <em>di MenX</em>",
        en: "My university's e-learning in one app, made with Flutter. Unofficial.",
        id: "E-learning kampus saya dalam satu aplikasi, dibuat dengan Flutter. Tidak resmi.",
        ke: "projects/menx.html",
        foto: [
          ["menx/menx1.webp", "Home", "Beranda"],
          ["menx/menx2.webp", "Classes", "Kelas"],
          ["menx/menx5.webp", "Fordis radar", "Radar Fordis"],
          ["menx/menx3.webp", "Meetings", "Pertemuan"],
          ["menx/menx7.webp", "Dark mode", "Mode gelap"],
        ],
      },
      {
        judulEn: "Warkop <em>Konco</em>",
        judulId: "Warkop <em>Konco</em>",
        en: "A coffee ordering app for customers and staff.",
        id: "Aplikasi pesan kopi untuk pembeli dan staf.",
        ke: "projects/warkop-konco.html",
        foto: [
          ["warkop-konco/warkop1.webp", "Home", "Beranda"],
          ["warkop-konco/warkop2.webp", "Menu", "Menu"],
          ["warkop-konco/warkop3.webp", "Drink detail", "Detail minuman"],
          ["warkop-konco/warkop4.webp", "More screens", "Layar lainnya"],
          ["warkop-konco/warkop5.webp", "More screens", "Layar lainnya"],
        ],
      },
      {
        judulEn: "Kurasi <em>cards</em>",
        judulId: "Kartu <em>Kurasi</em>",
        en: "Every item in a collection becomes a card with a rarity tier.",
        id: "Tiap barang koleksi jadi kartu dengan tingkat kelangkaan.",
        ke: "projects/kurasi.html",
        foto: [
          ["kurasi/kurasi1.webp", "Binder", "Binder"],
          ["kurasi/kurasi2.webp", "Collectible card", "Kartu koleksi"],
          ["kurasi/kurasi3.webp", "QR label", "Label QR"],
          ["kurasi/kurasi4.webp", "More screens", "Layar lainnya"],
          ["kurasi/kurasi5.webp", "More screens", "Layar lainnya"],
        ],
      },
    ]);
    angka(
      "Built <em>into them</em>",
      "Yang ada <em>di dalamnya</em>",
      "kurasi/kurasi2.webp",
      [
        [
          "65",
          "Ingredients in the drink builder",
          "Bahan di fitur racik minuman",
        ],
        ["9", "Collection templates in Kurasi", "Templat koleksi di Kurasi"],
        ["238", "Automated tests in MenX", "Uji otomatis di MenX"],
        [
          "4",
          "Rarity tiers, common to legendary",
          "Tingkat kelangkaan, common sampai legendary",
        ],
      ],
    );
    kipas("What is on <em>my screen</em>", "Apa yang ada <em>di layarku</em>", [
      ["menx/menx5.webp", "projects/menx.html", "MenX"],
      [
        "warkop-konco/warkop2.webp",
        "projects/warkop-konco.html",
        "Warkop Konco",
      ],
      ["kurasi/kurasi6.webp", "projects/kurasi.html", "Kurasi"],
      ["menx/menx1.webp", "projects/menx.html", "MenX"],
      ["kurasi/kurasi1.webp", "projects/kurasi.html", "Kurasi"],
      [
        "warkop-konco/warkop3.webp",
        "projects/warkop-konco.html",
        "Warkop Konco",
      ],
      ["menx/menx8.webp", "projects/menx.html", "MenX"],
    ]);
    lanjut("on-roblox.html", "Roblox", "Next", "Berikutnya");
  }

  /* ---------- muncul saat terlihat ---------- */
  var semua = [].slice.call(document.querySelectorAll(".j-muncul"));
  function tampilkan(e) {
    e.classList.add("muncul");
    e.dispatchEvent(new Event("j-terlihat"));
  }
  function mulaiAmati() {
    if (!("IntersectionObserver" in window)) return semua.forEach(tampilkan);
    var o = new IntersectionObserver(
      function (d) {
        d.forEach(function (x) {
          if (!x.isIntersecting) return;
          o.unobserve(x.target);
          tampilkan(x.target);
        });
      },
      { threshold: 0.18 },
    );
    semua.forEach(function (e) {
      o.observe(e);
    });
  }
  /* animasi baru jalan setelah layar pembuka terbuka */
  (window.portoIntroBuka || Promise.resolve()).then(function () {
    document.documentElement.classList.add("j-siap");
    mulaiAmati();
  });

  var bahasa = bhs();
  setInterval(function () {
    if (bhs() === bahasa) return;
    bahasa = bhs();
    teks.forEach(function (t) {
      t[0].innerHTML = bahasa === "id" ? t[2] : t[1];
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
    window.dispatchEvent(new Event("porto:siap"));
  });
})();
