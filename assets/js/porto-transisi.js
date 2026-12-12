/* porto-transisi.js — transisi ala landonorris.com dengan GSAP.
   Pergi : layar warna aksen menyapu naik, monogram "KA" muncul dan berputar.
   Tiba  : monogram membesar menjadi lubang, halaman baru terlihat dari dalam bentuknya.
   window.portoPindah(alamat) untuk pindah halaman, window.portoTirai(nama, fungsi) untuk lompat di halaman yang sama. */
(function () {
  "use strict";
  window.PortoTransisi = true; // lando-fx.js melewati transisi lamanya
  var root = document.documentElement;
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sedang = false;

  /* masuk lewat halaman project berarti sudah di dalam web: intro swarm tidak perlu */
  function lewatiIntro() {
    try {
      sessionStorage.setItem("swarm:done", "1");
    } catch (e) {}
  }
  if (!document.getElementById("hero")) lewatiIntro();

  var BAGIAN = {
    hero: ["HOME", "BERANDA"],
    about: ["ABOUT", "TENTANG"],
    skills: ["SKILLS", "KEAHLIAN"],
    projects: ["PROJECTS", "PROYEK"],
    certs: ["CERTIFICATIONS", "SERTIFIKASI"],
    contact: ["CONTACT", "KONTAK"],
  };
  function namaDari(u) {
    var m = u.pathname.match(/projects\/([\w-]+)\.html/);
    if (m) return m[1].replace(/-/g, " ").toUpperCase();
    var h = u.pathname.match(/on-(web|mobile)\.html/);
    if (h) return "ON " + h[1].toUpperCase();
    var n = BAGIAN[u.hash.slice(1)] || BAGIAN.hero;
    return n[root.lang === "id" ? 1 : 0];
  }

  /* monogram KA miring, digambar pada bidang 146 x 100 */
  var LOGO =
    "M22 8H42L24 92H4ZM66 8H92L48 52H30L32 44ZM34 48L52 42L70 92H46ZM76 92L112 8H132L142 92H120L119 74H102L95 92ZM109 56H118L116 32Z";
  var TITIK = [23, 50], // titik di dalam batang K; pembesaran berpusat di sini supaya lubangnya menutupi layar
    TENGAH = [73, 50];

  function buat(teks) {
    var t = document.createElement("div");
    t.className = "porto-pt";
    t.setAttribute("aria-hidden", "true");
    t.innerHTML =
      '<svg width="100%" height="100%"><defs><mask id="porto-lubang" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">' +
      '<rect width="100%" height="100%" fill="#fff"/><path class="lubang" fill="#000"/></mask></defs>' +
      '<rect class="layar" width="100%" height="100%" mask="url(#porto-lubang)"/>' +
      '<path class="logo"/></svg><div class="porto-pt-teks"></div>';
    var o = {
      el: t,
      logo: t.querySelector(".logo"),
      lubang: t.querySelector(".lubang"),
      teks: t.querySelector(".porto-pt-teks"),
      /* besar: 0 = monogram utuh, 1 = lubang memenuhi layar. putar dalam radian */
      besar: 0,
      putar: 0,
      muncul: 1,
    };
    o.teks.textContent = teks;
    o.logo.setAttribute("d", LOGO);
    o.lubang.setAttribute("d", LOGO);
    document.body.appendChild(t);
    gambar(o);
    return o;
  }
  function gambar(o) {
    var W = innerWidth,
      H = innerHeight,
      unit = Math.min(130, W * 0.24) / 146;
    var penuh = (Math.hypot(W, H) * 1.25) / 9; // skala saat batang K selebar diagonal layar
    var k = o.besar;
    var skala = unit * Math.pow(penuh / unit, k) * o.muncul;
    /* pusat pembesaran bergeser dari posisi diam menuju tengah layar */
    var x = W / 2 + (TITIK[0] - TENGAH[0]) * unit * (1 - Math.min(1, k * 1.6));
    var y = H / 2;
    var balik = Math.cos(o.putar);
    var diam =
      "translate(" +
      W / 2 +
      " " +
      y +
      ") scale(" +
      skala * balik +
      " " +
      skala +
      ") translate(" +
      -TENGAH[0] +
      " " +
      -TENGAH[1] +
      ")";
    var tumbuh =
      "translate(" +
      x +
      " " +
      y +
      ") scale(" +
      skala +
      ") translate(" +
      -TITIK[0] +
      " " +
      -TITIK[1] +
      ")";
    o.logo.setAttribute("transform", k > 0 ? tumbuh : diam);
    o.lubang.setAttribute("transform", k > 0 ? tumbuh : diam);
  }

  /* layar menyapu naik, monogram muncul sambil berputar */
  function masuk(o, selesai) {
    o.muncul = 0.01;
    gambar(o);
    gsap
      .timeline({ onComplete: selesai })
      .fromTo(
        o.el,
        { yPercent: 105 },
        { yPercent: 0, duration: 0.55, ease: "power4.inOut" },
      )
      .to(
        o,
        {
          muncul: 1,
          duration: 0.45,
          ease: "back.out(2)",
          onUpdate: function () {
            gambar(o);
          },
        },
        0.28,
      )
      .fromTo(
        o,
        { putar: -Math.PI },
        {
          putar: 0,
          duration: 0.55,
          ease: "power2.out",
          onUpdate: function () {
            gambar(o);
          },
        },
        0.28,
      )
      .fromTo(
        o.teks,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.3 },
        0.4,
      );
  }
  /* monogram berputar sekali, lalu membesar menjadi lubang */
  function buka(o, selesai) {
    var ulang = function () {
      gambar(o);
    };
    gsap
      .timeline({
        onComplete: function () {
          o.el.remove();
          if (selesai) selesai();
        },
      })
      .to(
        o,
        {
          putar: Math.PI * 2,
          duration: 0.6,
          ease: "power2.inOut",
          onUpdate: ulang,
        },
        0.05,
      )
      .set(o, { putar: 0 })
      .to(o.teks, { opacity: 0, duration: 0.2 }, 0.5)
      .to(o.logo, { opacity: 0, duration: 0.22 }, 0.68)
      .to(
        o,
        { besar: 1, duration: 0.85, ease: "power2.in", onUpdate: ulang },
        0.68,
      )
      .to(o.el, { opacity: 0, duration: 0.18 }, 1.38);
  }

  function pindah(href) {
    var u = new URL(href, location.href);
    if (diam || !window.gsap) {
      location.href = u.href;
      return;
    }
    if (sedang) return;
    sedang = true;
    lewatiIntro();
    var teks = namaDari(u);
    try {
      sessionStorage.setItem("fx-pt", "1");
      sessionStorage.setItem("porto-pt", teks);
    } catch (e) {}
    var o = buat(teks);
    var sudah = false;
    function pergi() {
      if (sudah) return;
      sudah = true;
      location.href = u.href;
    }
    masuk(o, pergi);
    setTimeout(pergi, 1800); // cadangan bila animasi tersendat
  }
  window.portoPindah = pindah;

  /* lompat ke bagian lain di halaman yang sama dengan tirai yang sama */
  window.portoTirai = function (nama, lakukan) {
    if (diam || !window.gsap) return lakukan();
    if (sedang) return;
    sedang = true;
    var o = buat(nama);
    var sudah = false;
    function lanjut() {
      if (sudah) return;
      sudah = true;
      lakukan();
      sedang = false;
      setTimeout(function () {
        buka(o);
      }, 120);
    }
    masuk(o, lanjut);
    setTimeout(lanjut, 1600);
  };

  function tiba(teks) {
    var o = buat(teks);
    root.classList.remove("fx-pt-in");
    var jalan = false;
    function singkap() {
      if (jalan) return;
      jalan = true;
      // dua frame jeda agar kerja berat saat memuat tidak memakan animasinya
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          buka(o);
        });
      });
    }
    window.addEventListener("porto:siap", singkap, { once: true });
    setTimeout(singkap, 2600);
  }

  var datang = false,
    label = "";
  try {
    datang = sessionStorage.getItem("fx-pt") === "1";
    label = sessionStorage.getItem("porto-pt") || "";
    sessionStorage.removeItem("fx-pt");
    sessionStorage.removeItem("porto-pt");
  } catch (e) {}
  /* animasi masuk: setiap membuka atau memuat ulang halaman. window.portoIntroBuka selesai saat layar
     mulai terbuka; window.portoIntro selesai setelah layar hilang (intro swarm menunggu ini). */
  function intro() {
    var terbuka, tuntas;
    window.portoIntroBuka = new Promise(function (r) {
      terbuka = r;
    });
    window.portoIntro = new Promise(function (r) {
      tuntas = r;
    });
    var o = buat("Kaka Anditya Pambayung");
    o.el.classList.add("porto-intro");
    root.classList.remove("fx-pt-in");
    var ulang = function () {
      gambar(o);
    };
    o.muncul = 0.01;
    gambar(o);
    gsap.to(o, {
      muncul: 1,
      duration: 0.55,
      ease: "back.out(2)",
      delay: 0.1,
      onUpdate: ulang,
    });
    var putar = gsap.fromTo(
      o,
      { putar: 0 },
      {
        putar: Math.PI * 2,
        duration: 0.85,
        ease: "power2.inOut",
        repeat: -1,
        repeatDelay: 0.2,
        delay: 0.45,
        onUpdate: ulang,
      },
    );
    gsap.fromTo(
      o.teks,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.45, delay: 0.3 },
    );
    var muat = new Promise(function (r) {
      if (document.readyState === "complete") r();
      else addEventListener("load", r, { once: true });
      setTimeout(r, 4000);
    });
    var minimal = new Promise(function (r) {
      setTimeout(r, 1700);
    });
    Promise.all([muat, minimal]).then(function () {
      putar.kill();
      o.putar = 0;
      gambar(o);
      buka(o, tuntas);
      setTimeout(terbuka, 800);
    });
    /* cadangan bila animasi tersendat */
    setTimeout(function () {
      terbuka();
      tuntas();
      o.el.remove();
    }, 9000);
  }

  var riwayat = false;
  try {
    riwayat =
      performance.getEntriesByType("navigation")[0].type === "back_forward";
  } catch (e) {}
  if (datang && !diam && window.gsap) tiba(label);
  else if (
    !diam &&
    !riwayat &&
    window.gsap &&
    !/[?&]intro=off/.test(location.search)
  )
    intro();
  else root.classList.remove("fx-pt-in");

  /* tombol kembali browser memulihkan halaman beserta tirainya: buang */
  addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    sedang = false;
    root.classList.remove("fx-pt-in");
    [].forEach.call(document.querySelectorAll(".porto-pt"), function (n) {
      n.remove();
    });
  });

  document.addEventListener(
    "click",
    function (e) {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      if (!e.target.closest) return;
      var a = e.target.closest("a[href]");
      if (!a) {
        var kartu = e.target.closest(".bc");
        a = kartu && kartu.querySelector(".go");
      }
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin) return;
      if (u.pathname === location.pathname && u.search === location.search)
        return;
      if (!/\.html?$|\/$/.test(u.pathname)) return;
      e.preventDefault();
      e.stopPropagation();
      pindah(u.href);
    },
    true,
  );
})();
