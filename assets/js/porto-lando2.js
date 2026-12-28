/* porto-lando2.js — tahap kedua efek ala landonorris.com:
   1) menu selayar penuh  2) footer panel melengkung  3) hall of fame  4) kata tulisan tangan raksasa
   5) kartu menumpuk seperti kipas  6) kalimat besar di tengah

   Untuk membatalkan semuanya: hapus baris porto-lando2.js dan folder assets/css/lando2 di index.html. */
(function () {
  "use strict";
  var tentang = document.getElementById("about");
  var sertif = document.getElementById("certs");
  var kontak = document.getElementById("contact");
  var keahlian = document.getElementById("skills");
  if (!window.PROJ) return;
  /* bagian khusus beranda hanya dibuat di beranda; menu dan footer ada di semua halaman */
  var rumah = !!(tentang && sertif && kontak);
  var akar = new URL("../../", document.currentScript.src).href;
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var GAMBAR = akar + "assets/img/projects/";

  function buat(tag, kelas, isi) {
    var e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (isi) e.innerHTML = isi;
    return e;
  }
  function slug(n) {
    return n.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  }
  function bhs() {
    return window.curLang === "id" ? "id" : "en";
  }
  /* teks dua bahasa; isi boleh memuat <em> untuk kata beraksen */
  var teks = [];
  function dua(elemen, en, id) {
    teks.push([elemen, en, id]);
    elemen.innerHTML = bhs() === "id" ? id : en;
    return elemen;
  }
  /* beri kelas "muncul" saat elemen masuk layar */
  var pengamat =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          function (daftar) {
            daftar.forEach(function (d) {
              if (!d.isIntersecting) return;
              d.target.classList.add("muncul");
              pengamat.unobserve(d.target);
            });
          },
          { threshold: 0.25 },
        )
      : null;
  function amati(e) {
    if (pengamat) pengamat.observe(e);
    else e.classList.add("muncul");
  }
  var TTD =
    '<svg viewBox="0 0 420 220" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
    '<path pathLength="1" d="M84 34C72 72 52 128 34 172"/>' +
    '<path pathLength="1" d="M146 38C120 62 88 88 58 104"/>' +
    '<path pathLength="1" d="M68 99C90 112 96 150 118 156C134 160 150 130 172 118C158 106 134 126 136 146C140 166 164 148 176 118C170 136 164 158 178 157C196 154 212 112 232 72C242 52 252 42 248 62C240 96 222 130 212 164C220 134 244 112 256 118C268 126 242 140 228 138C246 142 244 162 262 158C278 154 292 124 316 116C300 106 278 126 280 146C284 166 308 148 320 118C314 136 308 158 322 157C340 155 358 140 390 112"/>' +
    '<path pathLength="1" d="M372 176C290 190 170 196 46 188"/></svg>';

  /* lencana kecil di atas kalimat: monogram diapit dua ranting daun yang tumbuh satu per satu */
  function buatLencana() {
    var DAUN = "M0 0C2.6-3.6 8.4-3.8 12 0C8.4 3.8 2.6 3.6 0 0Z";
    var daun = "";
    function titik(sudut) {
      var r = (sudut * Math.PI) / 180;
      return [60 + 34 * Math.cos(r), 29 + 26 * Math.sin(r)];
    }
    /* satu daun di sisi kiri beserta cerminannya di sisi kanan */
    function pasang(p, putar, i) {
      [
        [p[0], putar],
        [120 - p[0], 180 - putar],
      ].forEach(function (d) {
        daun +=
          '<g transform="translate(' +
          d[0].toFixed(1) +
          " " +
          p[1].toFixed(1) +
          ") rotate(" +
          d[1].toFixed(0) +
          ')"><path class="daun" style="--i:' +
          i +
          '" d="' +
          DAUN +
          '"/></g>';
      });
    }
    var ranting = "";
    for (var t = 102; t <= 236; t += 6) {
      var q = titik(t);
      ranting +=
        (ranting ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1);
    }
    for (var i = 0; i < 5; i++) {
      var sudut = 116 + i * 25;
      pasang(titik(sudut), sudut + 90 - 42, i);
      pasang(titik(sudut), sudut + 90 + 42, i);
    }
    pasang(titik(236), 236 + 90, 5);
    var cermin = ranting.replace(/([ML])([\d.]+) /g, function (m, huruf, x) {
      return huruf + (120 - x).toFixed(1) + " ";
    });
    var e = buat(
      "div",
      "porto-lencana",
      '<svg viewBox="0 -6 120 68" aria-hidden="true"><path class="ranting" d="' +
        ranting +
        cermin +
        '"/>' +
        daun +
        '<path transform="translate(40.5 15) scale(.268)" d="M22 8H42L24 92H4ZM66 8H92L48 52H30L32 44ZM34 48L52 42L70 92H46ZM76 92L112 8H132L142 92H120L119 74H102L95 92ZM109 56H118L116 32Z"/></svg>',
    );
    e.appendChild(
      dua(
        buat("span"),
        "Web &amp; mobile developer",
        "Developer web &amp; mobile",
      ),
    );
    return e;
  }

  if (rumah) {
    /* ---------- 6. kalimat besar di tengah ---------- */
    var kalimat = buat("section", "porto-kalimat");
    var kal = dua(
      buat("p"),
      "I build apps that turn <em>real</em> work into <em>simple</em> tools, from a print shop to a <em>coffee</em> counter.",
      "Saya membuat aplikasi yang mengubah pekerjaan <em>nyata</em> jadi alat yang <em>sederhana</em>, dari percetakan sampai kedai <em>kopi</em>.",
    );
    var lencana = buatLencana();
    kalimat.appendChild(lencana);
    kalimat.appendChild(kal);
    tentang.parentNode.insertBefore(kalimat, tentang);
    amati(lencana);

    /* ---------- 4. kata tulisan tangan raksasa di atas judul keahlian ---------- */
    var kepala = keahlian && keahlian.querySelector(".sh");
    if (kepala) {
      var coret = buat("span", "porto-coret", "Stack");
      coret.setAttribute("aria-hidden", "true");
      kepala.appendChild(coret);
      amati(kepala);
    }

    /* ---------- 3. hall of fame ---------- */
    var hall = buat("section", "porto-hall");
    var judulHall = buat("div", "porto-hall-judul");
    judulHall.appendChild(
      dua(
        buat("h2"),
        "Work <em>hall of fame</em>",
        "Karya <em>hall of fame</em>",
      ),
    );
    judulHall.appendChild(
      dua(
        buat("p"),
        "Every project and certificate so far, in one wall.",
        "Semua project dan sertifikat sejauh ini, dalam satu dinding.",
      ),
    );
    hall.appendChild(judulHall);
    var dinding = buat("div", "porto-dinding");
    var isiHall = window.PROJ.map(function (p) {
      return {
        nama: p.n,
        tahun: p.y,
        img: p.img,
        ke: "projects/" + slug(p.n) + ".html",
        luar: false,
      };
    }).concat(
      (window.CERT || []).map(function (c) {
        return {
          nama: c.n,
          tahun: c.y,
          img: c.img,
          ke: c.url || "#certs",
          luar: !!c.url,
        };
      }),
    );
    isiHall.forEach(function (d, i) {
      var a = buat("a", "porto-plakat");
      a.href = d.ke;
      if (d.luar) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      a.style.setProperty("--urut", i);
      var g = buat("img");
      g.src = d.img;
      g.alt = "";
      g.loading = "lazy";
      a.appendChild(g);
      var ket = buat("span", "porto-plakat-ket");
      ket.appendChild(buat("b")).textContent = d.nama;
      ket.appendChild(buat("i")).textContent = d.tahun;
      a.appendChild(ket);
      dinding.appendChild(a);
    });
    hall.appendChild(dinding);
    if (window.portoPakai("hall"))
      sertif.parentNode.insertBefore(hall, sertif);
    amati(dinding);

    /* ---------- 5. kartu menumpuk seperti kipas ---------- */
    var kipas = buat("section", "porto-kipas");
    kipas.appendChild(
      dua(
        buat("h2"),
        "Take a <em>closer look</em>",
        "Lihat <em>lebih dekat</em>",
      ),
    );
    var tumpuk = buat("div", "porto-tumpuk");
    var lembar = [
      ["rocketprintz/rocketprintz2.png", "rocketprintz", "RocketPrintz"],
      ["kurasi/kurasi3.webp", "kurasi", "Kurasi"],
      ["warkop-konco/warkop2.webp", "warkop-konco", "Warkop Konco"],
      ["pilih-vga/spkvga3.webp", "pilih-vga", "Pilih VGA"],
      ["kurasi/kurasi1.webp", "kurasi", "Kurasi"],
      ["warkop-konco/warkop3.webp", "warkop-konco", "Warkop Konco"],
      ["kurasi/kurasi2.webp", "kurasi", "Kurasi"],
    ].map(function (d, i) {
      var a = buat("a", "porto-lembar");
      a.href = "projects/" + d[1] + ".html";
      a.setAttribute("aria-label", d[2]);
      a.style.setProperty("--n", i - 3);
      a.style.zIndex = 10 - Math.abs(i - 3);
      var g = buat("img");
      g.src = GAMBAR + d[0];
      g.alt = "";
      g.loading = "lazy";
      a.appendChild(g);
      tumpuk.appendChild(a);
      return a;
    });
    function sorot(h) {
      lembar.forEach(function (a, i) {
        var jarak = i - h,
          ini = h >= 0 && i === h;
        /* tetangga terdekat menyingkir paling jauh */
        var dorong =
          h < 0 || ini
            ? 0
            : (jarak > 0 ? 1 : -1) * (0.46 / Math.sqrt(Math.abs(jarak)));
        a.style.setProperty("--dorong", dorong.toFixed(3));
        a.classList.toggle("disorot", ini);
        a.style.zIndex = ini ? 20 : 10 - Math.abs(i - 3);
      });
    }
    lembar.forEach(function (a, i) {
      a.addEventListener("pointerenter", function (e) {
        if (e.pointerType !== "touch") sorot(i);
      });
      a.addEventListener("focus", function () {
        sorot(i);
      });
      a.addEventListener("blur", function () {
        sorot(-1);
      });
    });
    tumpuk.addEventListener("pointerleave", function () {
      sorot(-1);
    });
    /* kursor digeser ke ruang kosong di sekitar kartu: kipas kembali seperti semula */
    tumpuk.addEventListener("pointermove", function (e) {
      if (e.target === tumpuk) sorot(-1);
    });
    kipas.appendChild(tumpuk);
    if (window.portoPakai("kipas"))
      kontak.parentNode.insertBefore(kipas, kontak);
    amati(tumpuk);
  }

  /* ---------- 2. footer panel melengkung ---------- */
  var kaki = buat("footer", "porto-kaki");
  var panel = buat("div", "porto-kaki-panel");
  var tanda = buat("div", "porto-kaki-ttd", TTD);
  tanda.setAttribute("aria-hidden", "true");
  panel.appendChild(tanda);
  panel.appendChild(
    dua(
      buat("h2"),
      "Always <em>building</em><br />the next one.",
      "Selalu <em>membangun</em><br />yang berikutnya.",
    ),
  );

  /* nama diawali "@" berarti halaman sendiri, selain itu bagian di beranda */
  var BAGIAN = [
    ["hero", "Home", "Beranda"],
    ["about", "About", "Tentang"],
    ["@on-web.html", "On Web", "On Web"],
    ["@on-mobile.html", "On Mobile", "On Mobile"],
    ["@on-roblox.html", "On Roblox", "On Roblox"],
    ["skills", "Skills", "Keahlian"],
    ["contact", "Contact", "Kontak"],
  ];
  function keBagian(id) {
    if (id.charAt(0) === "@") return pindah(akar + id.slice(1));
    var s = document.getElementById(id);
    if (!s)
      return pindah(akar + "index.html" + (id === "hero" ? "" : "#" + id));
    if (window.portoLenis)
      window.portoLenis.scrollTo(id === "hero" ? 0 : s, {
        offset: id === "hero" ? 0 : -60,
      });
    else if (id === "hero")
      window.scrollTo({ top: 0, behavior: diam ? "auto" : "smooth" });
    else s.scrollIntoView({ behavior: diam ? "auto" : "smooth" });
  }
  function pindah(href) {
    if (window.portoPindah) window.portoPindah(href);
    else location.href = href;
  }

  var kiri = buat("nav", "porto-kaki-kolom kiri");
  kiri.setAttribute("aria-label", "Footer");
  kiri.appendChild(dua(buat("p"), "Pages", "Halaman"));
  BAGIAN.slice(0, 6).forEach(function (b) {
    var t = dua(buat("button"), b[1], b[2]);
    t.type = "button";
    t.addEventListener("click", function () {
      keBagian(b[0]);
    });
    kiri.appendChild(t);
  });
  var surel = dua(
    buat("button", "porto-kaki-surel"),
    "Copy email",
    "Salin email",
  );
  surel.type = "button";
  surel.title = window.EMAIL;
  surel.addEventListener("click", function () {
    function surat() {
      location.href = "mailto:" + window.EMAIL;
    }
    if (!navigator.clipboard) return surat();
    navigator.clipboard.writeText(window.EMAIL).then(function () {
      var id = window.curLang === "id";
      surel.textContent = id ? "Tersalin!" : "Copied!";
      gulung();
      setTimeout(function () {
        surel.textContent =
          window.curLang === "id" ? "Salin email" : "Copy email";
        gulung();
      }, 1800);
    }, surat);
  });
  kiri.appendChild(surel);
  var kanan = buat("div", "porto-kaki-kolom kanan");
  kanan.appendChild(dua(buat("p"), "Projects", "Proyek"));
  window.PROJ.forEach(function (p) {
    var a = buat("a");
    a.href = akar + "projects/" + slug(p.n) + ".html";
    a.textContent = p.n;
    kanan.appendChild(a);
  });
  var sosmed = buat("div", "porto-sosmed");
  [
    ["github", "GitHub", "https://github.com/geronimoeee"],
    ["instagram", "Instagram", "https://www.instagram.com/pmbyungs"],
    ["tiktok", "TikTok", "https://www.tiktok.com/@pmbyungs"],
    ["facebook", "Facebook", "https://www.facebook.com/pmbyngzx"],
  ].forEach(function (d) {
    var a = buat("a");
    a.href = d[2];
    a.target = "_blank";
    a.rel = "noopener noreferrer me";
    a.title = d[1];
    a.setAttribute("aria-label", d[1]);
    var ikon = buat("span");
    var alamat = 'url("' + akar + "assets/img/tech/" + d[0] + '.svg")';
    ikon.style.webkitMaskImage = alamat;
    ikon.style.maskImage = alamat;
    a.appendChild(ikon);
    sosmed.appendChild(a);
  });
  kanan.appendChild(sosmed);
  panel.appendChild(kiri);
  panel.appendChild(kanan);

  var foto = buat("img", "porto-kaki-foto");
  foto.src = akar + "assets/img/foto-profil.webp";
  foto.alt = "";
  foto.loading = "lazy";
  panel.appendChild(foto);

  /* pita berjalan berisi logo teknologi (assets/img/tech, dari Simple Icons) */
  var LOGO = [
    ["react", "React Native"],
    ["expo", "Expo"],
    ["typescript", "TypeScript"],
    ["firebase", "Firebase"],
    ["openjdk", "Java"],
    ["sqlite", "SQLite"],
    ["laravel", "Laravel"],
    ["flutter", "Flutter"],
    ["php", "PHP"],
    ["javascript", "JavaScript"],
    ["nextdotjs", "Next.js"],
    ["tailwindcss", "Tailwind CSS"],
    ["nodedotjs", "Node.js"],
    ["mysql", "MySQL"],
    ["postgresql", "PostgreSQL"],
    ["python", "Python"],
    ["streamlit", "Streamlit"],
    ["git", "Git"],
    ["github", "GitHub"],
    ["docker", "Docker"],
    ["postman", "Postman"],
    ["figma", "Figma"],
    ["robloxstudio", "Roblox Studio"],
    ["luau", "Luau"],
  ];
  var pita = buat("div", "porto-kaki-pita");
  pita.setAttribute("aria-hidden", "true");
  for (var salinan = 0; salinan < 2; salinan++) {
    var deret = buat("div");
    LOGO.forEach(function (l) {
      var s = buat("span");
      var alamat = 'url("' + akar + "assets/img/tech/" + l[0] + '.svg")';
      s.style.webkitMaskImage = alamat;
      s.style.maskImage = alamat;
      s.title = l[1];
      deret.appendChild(s);
    });
    pita.appendChild(deret);
  }
  panel.appendChild(pita);
  var ajak = buat("a", "porto-kaki-ajak");
  ajak.href = "mailto:" + window.EMAIL;
  ajak.appendChild(
    dua(buat("span"), "Let's work together", "Ayo kerja bareng"),
  );
  ajak.insertAdjacentHTML(
    "beforeend",
    '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  );
  panel.appendChild(ajak);
  kaki.appendChild(panel);
  /* dua tab melengkung di pojok bawah */
  var hak = buat("p", "porto-kaki-hak", "© 2026 <b>Kaka Anditya Pambayung</b>");
  kaki.appendChild(hak);
  var atas = dua(buat("button", "porto-kaki-atas"), "Back to top", "Ke atas");
  atas.type = "button";
  atas.addEventListener("click", function () {
    keBagian("hero");
  });
  kaki.appendChild(atas);
  (rumah ? kontak.parentNode : document.body).appendChild(kaki);
  garisKontur(panel);

  /* garis kontur di dalam panel (porto-garis.js) */
  function garisKontur(induk) {
    var c = window.portoGaris && window.portoGaris(induk);
    if (c) c.classList.add("porto-kaki-garis");
  }
  amati(panel);
  if ("IntersectionObserver" in window)
    new IntersectionObserver(
      function (d) {
        document.body.classList.toggle(
          "porto-di-kaki",
          d[0].intersectionRatio > 0.7,
        );
      },
      { threshold: [0, 0.7, 0.9] },
    ).observe(kaki);

  /* tulisan di footer dan menu bergulir huruf demi huruf saat disorot */
  function gulung() {
    var sasaran =
      ".porto-kaki-kolom > a, .porto-kaki-kolom > button, .porto-menu-link, .porto-menu-bawah button, .porto-menu-sosmed button, .porto-menu-sosmed a";
    [].forEach.call(document.querySelectorAll(sasaran), function (el) {
      if (el.querySelector(".porto-gulung")) return;
      var isi = el.textContent;
      el.setAttribute("aria-label", isi);
      el.textContent = "";
      var baris = buat("span", "porto-gulung");
      baris.setAttribute("aria-hidden", "true");
      for (var i = 0; i < isi.length; i++) {
        var h = buat("span");
        h.textContent = isi[i] === " " ? "\u00a0" : isi[i];
        h.setAttribute("data-h", h.textContent);
        h.style.setProperty("--i", i);
        baris.appendChild(h);
      }
      el.appendChild(baris);
    });
  }
  gulung();

  /* ---------- 1. menu selayar penuh ---------- */
  var tombol = document.querySelector(".fo-tombol");
  var menu = null,
    terbuka = false;
  if (tombol) {
    menu = buat("div", "porto-menu");
    menu.setAttribute("role", "dialog");
    menu.setAttribute("aria-modal", "true");
    menu.setAttribute("aria-label", "Menu");
    menu.hidden = true;
    var petak = buat("div", "porto-menu-foto");
    [
      "rocketprintz/rocketprintz2.png",
      "kurasi/cover.webp",
      "warkop-konco/cover.webp",
    ]
      .map(function (g) {
        return GAMBAR + g;
      })
      .concat(akar + "assets/img/foto-profil.webp")
      .forEach(function (src) {
        var k = buat("div");
        var g = buat("img");
        g.dataset.src = src; // dimuat saat menu pertama kali dibuka
        g.alt = "";
        k.appendChild(g);
        petak.appendChild(k);
      });
    var daftar = buat("nav", "porto-menu-daftar");
    BAGIAN.forEach(function (b, i) {
      var t = dua(buat("button", "porto-menu-link"), b[1], b[2]);
      t.type = "button";
      t.dataset.id = b[0];
      t.style.setProperty("--urut", i);
      var sorot = function () {
        [].forEach.call(petak.children, function (k, n) {
          k.classList.toggle("sorot", n === i % 4);
        });
      };
      t.addEventListener("pointerenter", sorot);
      t.addEventListener("focus", sorot);
      t.addEventListener("click", function () {
        var s = b[0].charAt(0) === "@" ? null : document.getElementById(b[0]);
        /* halaman lain: tirai pindah halaman sudah menutupi menu */
        if (!s) {
          tutup();
          keBagian(b[0]);
          return;
        }
        if (!window.portoTirai) {
          tutup();
          keBagian(b[0]);
          return;
        }
        window.portoTirai(t.textContent.toUpperCase(), function () {
          tutup();
          if (window.portoLenis)
            window.portoLenis.scrollTo(b[0] === "hero" ? 0 : s, {
              offset: b[0] === "hero" ? 0 : -60,
              immediate: true,
              force: true,
            });
          else if (b[0] === "hero") window.scrollTo(0, 0);
          else s.scrollIntoView();
          dispatchEvent(new Event("scroll"));
        });
      });
      daftar.appendChild(t);
    });
    var bawah = buat("div", "porto-menu-bawah");
    window.PROJ.forEach(function (p) {
      var t = buat("button");
      t.type = "button";
      t.textContent = p.n;
      t.addEventListener("click", function () {
        tutup();
        pindah(akar + "projects/" + slug(p.n) + ".html");
      });
      bawah.appendChild(t);
    });
    var salin = dua(buat("button"), "Copy email", "Salin email");
    salin.type = "button";
    salin.addEventListener("click", function () {
      var selesai = function (pesan) {
        if (window.toast) window.toast(pesan);
      };
      try {
        navigator.clipboard.writeText(window.EMAIL).then(
          function () {
            selesai(
              (bhs() === "id" ? "Email disalin: " : "Email copied: ") +
                window.EMAIL,
            );
          },
          function () {
            selesai(window.EMAIL);
          },
        );
      } catch (e) {
        selesai(window.EMAIL);
      }
    });
    var ganti = dua(buat("button"), "Bahasa Indonesia", "English");
    ganti.type = "button";
    ganti.addEventListener("click", function () {
      var t = document.querySelector(
        '.lang-btn[data-lang="' + (bhs() === "id" ? "en" : "id") + '"]',
      );
      if (t) t.click();
    });
    bawah.appendChild(ganti);
    var sisiKanan = buat("div", "porto-menu-kanan");
    sisiKanan.appendChild(daftar);
    sisiKanan.appendChild(bawah);
    var kontakMenu = buat("div", "porto-menu-sosmed");
    salin.className = "porto-menu-bisnis";
    kontakMenu.appendChild(salin);
    var baris = buat("div");
    [
      ["GitHub", "https://github.com/geronimoeee"],
      ["TikTok", "https://www.tiktok.com/@pmbyungs"],
      ["Instagram", "https://www.instagram.com/pmbyungs"],
      ["Facebook", "https://www.facebook.com/pmbyngzx"],
    ].forEach(function (d) {
      var a = buat("a");
      a.textContent = d[0];
      a.href = d[1];
      a.target = "_blank";
      a.rel = "noopener noreferrer me";
      baris.appendChild(a);
    });
    kontakMenu.appendChild(baris);
    sisiKanan.appendChild(kontakMenu);
    menu.appendChild(petak);
    menu.appendChild(sisiKanan);
    document.body.appendChild(menu);
    garisKontur(menu);
    gulung();

    /* dua kolom foto bergerak berlawanan mengikuti tinggi kursor (juga roda tetikus) */
    if (!diam && matchMedia("(hover: hover) and (min-width: 901px)").matches) {
      var tuju = 0,
        naik = 0;
      var batas = function (v) {
        return Math.max(-64, Math.min(64, v));
      };
      menu.addEventListener("pointermove", function (e) {
        tuju = batas((0.5 - e.clientY / innerHeight) * 160);
      });
      menu.addEventListener(
        "wheel",
        function (e) {
          tuju = batas(tuju - e.deltaY * 0.12);
        },
        { passive: true },
      );
      (function gerak() {
        requestAnimationFrame(gerak);
        if (menu.hidden || Math.abs(tuju - naik) < 0.1) return;
        naik += (tuju - naik) * 0.07;
        petak.style.setProperty("--naik", naik.toFixed(1) + "px");
      })();
    }
  }

  var wadahTombol = tombol && tombol.closest(".fo");
  var nomor = 0;
  function buka() {
    if (terbuka || !menu) return;
    terbuka = true;
    nomor++;
    [].forEach.call(menu.querySelectorAll("img[data-src]"), function (g) {
      g.src = g.dataset.src;
      g.removeAttribute("data-src");
    });
    /* bagian yang sedang dibaca dicoret */
    var aktif = document.getElementById("hero") ? "hero" : "";
    BAGIAN.forEach(function (b) {
      if (b[0].charAt(0) === "@") {
        if (location.pathname.indexOf(b[0].slice(1, -5)) >= 0) aktif = b[0];
        return;
      }
      var s = document.getElementById(b[0]);
      if (s && s.getBoundingClientRect().top < innerHeight * 0.4) aktif = b[0];
    });
    [].forEach.call(menu.querySelectorAll(".porto-menu-link"), function (t) {
      var ya = t.dataset.id === aktif;
      t.classList.toggle("aktif", ya);
      if (ya) t.setAttribute("aria-current", "true");
      else t.removeAttribute("aria-current");
    });
    pasangCoretan();
    menu.hidden = false;
    void menu.offsetWidth;
    menu.classList.add("buka");
    document.body.classList.add("porto-menu-terbuka");
    wadahTombol.classList.add("buka");
    tombol.setAttribute("aria-expanded", "true");
    tombol.setAttribute(
      "aria-label",
      bhs() === "id" ? "Tutup menu" : "Close menu",
    );
    if (window.portoLenis) window.portoLenis.stop();
    var pertama = menu.querySelector(".porto-menu-link");
    if (pertama) pertama.focus({ preventScroll: true });
  }
  function tutup(fokus) {
    if (!terbuka) return;
    terbuka = false;
    var ke = ++nomor;
    menu.classList.remove("buka");
    document.body.classList.remove("porto-menu-terbuka");
    wadahTombol.classList.remove("buka");
    tombol.setAttribute("aria-expanded", "false");
    tombol.setAttribute(
      "aria-label",
      bhs() === "id" ? "Buka menu" : "Open menu",
    );
    if (window.portoLenis) window.portoLenis.start();
    setTimeout(
      function () {
        if (ke === nomor) menu.hidden = true;
      },
      diam ? 0 : 550,
    );
    if (fokus) tombol.focus();
  }
  if (menu) {
    /* tombol bulat dan Ctrl+K diambil alih sebelum sampai ke menu lama (palette.js) */
    window.addEventListener(
      "click",
      function (e) {
        if (!(e.target.closest && e.target.closest(".fo-tombol"))) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (terbuka) tutup();
        else buka();
      },
      true,
    );
    window.addEventListener(
      "keydown",
      function (e) {
        if (
          (e.ctrlKey || e.metaKey) &&
          !e.altKey &&
          !e.shiftKey &&
          e.key.toLowerCase() === "k"
        ) {
          if (document.querySelector("dialog[open], .md.on")) return;
          e.preventDefault();
          e.stopImmediatePropagation();
          if (terbuka) tutup(true);
          else buka();
        } else if (terbuka && e.key === "Escape") {
          e.stopImmediatePropagation();
          tutup(true);
        } else if (terbuka && e.key === "Tab") {
          /* fokus berputar di dalam menu dan tombol tutup */
          var bisa = [].slice
            .call(menu.querySelectorAll("button"))
            .concat(tombol);
          var i = bisa.indexOf(document.activeElement);
          e.preventDefault();
          bisa[(i + (e.shiftKey ? -1 : 1) + bisa.length) % bisa.length].focus();
        }
      },
      true,
    );
  }

  /* garis bergelombang yang terus mengalir, mencoret nama bagian yang sedang dibaca */
  function pasangCoretan() {
    if (!menu) return;
    [].forEach.call(menu.querySelectorAll(".porto-coretan"), function (c) {
      c.remove();
    });
    var aktif = menu.querySelector(".porto-menu-link.aktif");
    if (!aktif) return;
    var d = "M-120 6";
    for (var i = 0; i < 5; i++)
      d += "h26c10 0 10 12 20 12h28c10 0 10-12 20-12h16";
    aktif.insertAdjacentHTML(
      "beforeend",
      '<svg class="porto-coretan" aria-hidden="true" viewBox="0 0 240 24" preserveAspectRatio="none"><g><path d="' +
        d +
        '"/></g></svg>',
    );
  }

  /* ---------- teks mengikuti bahasa ---------- */
  var bahasa = bhs();
  setInterval(function () {
    if (bhs() === bahasa) return;
    bahasa = bhs();
    teks.forEach(function (t) {
      t[0].innerHTML = bahasa === "id" ? t[2] : t[1];
    });
    gulung();
    pasangCoretan();
  }, 250);
})();
