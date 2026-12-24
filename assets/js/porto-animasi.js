/* animasi CSS di bagian yang tidak terlihat dihentikan sementara, supaya ponsel tidak ikut menghitungnya */
(function () {
  "use strict";
  if (!("IntersectionObserver" in window)) return;
  var o = new IntersectionObserver(
    function (daftar) {
      daftar.forEach(function (d) {
        d.target.classList.toggle("porto-tidur", !d.isIntersecting);
      });
    },
    { rootMargin: "200px" },
  );
  [].forEach.call(
    document.querySelectorAll("main > *, .porto-kaki"),
    function (e) {
      o.observe(e);
    },
  );
})();

/* porto-animasi.js — animasi muncul untuk semua halaman. Dimuat paling akhir.
   SAPU : hanya beberapa kalimat terbesar supaya tetap terasa istimewa, tiap baris dibuka di bawah blok aksen. Waktunya mengikuti
          landonorris.com: 0,6 detik, jeda antar baris 0,15 detik, mulai saat masuk 90% layar.
   NAIK : kartu, tombol, dan teks kecil naik sambil muncul, bergantian.
   Untuk menambah animasi ke elemen lain, cukup tambahkan pemilihnya ke salah satu daftar. */
(function () {
  "use strict";
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (diam || !("IntersectionObserver" in window) || !document.body.animate)
    return;

  var SAPU = [
    ".porto-kalimat p",
    "#jalur .j-sapu",
    "#jalur .j-sub",
    "#jalur .j-hero-teks",
    ".porto-kipas > h2",
    ".porto-hall-judul h2",
    ".porto-galeri-judul h2",
    ".porto-kaki h2",
    ".porto-jalur h2",
    ".porto-juara h2",
    "#jalur .j-ponsel figcaption",
    "#jalur .j-sebar-item figcaption",
  ];
  var NAIK = [
    "#hero .hr .d",
    "#hero .hr .btns > *",
    "#hero .stats > div",
    "#hero .hl .pill",
    ".porto-terbaru",
    ".porto-hitung-awal",
    ".porto-kolab h2",
    "#contact .ct h2",
    ".porto-kolab-teks > *",
    ".porto-juara-teks > p",
    ".porto-juara-teks > a",
    ".porto-hitung-jam > div",
    ".porto-hud-bawah .hc",
    ".porto-duo .porto-sisi",
    ".porto-galeri-judul p",
    ".porto-hall-judul p",
    "#about .gc h3",
    "#about .gc p",
    "#tabs .tab",
    "#filters .tab",
    "#projects .bc",
    "#contact .ct .chip",
    "#contact .ct p",
    "#contact .ct .em",
    ".porto-kaki-kolom > *",
    ".porto-kaki-ajak",
    "#jalur .j-data > div",
    "#jalur .j-tombol > a",
    "#jalur .j-geser-judul > p",
    "#jalur .j-geser-judul > a",
    "#jalur .j-ponsel",
    "#jalur .j-sebar-item figcaption",
    "#jalur .j-lanjut small",
    "#jalur .j-lanjut strong",
  ];

  var bisaSapu = !!(window.gsap && window.SplitText);
  if (bisaSapu) gsap.registerPlugin(SplitText);

  function ambil(daftar) {
    var hasil = [];
    daftar.forEach(function (p) {
      [].forEach.call(document.querySelectorAll(p), function (e) {
        /* butir linimasa dan keterangan tentang sudah punya animasi sendiri */
        if (hasil.indexOf(e) < 0 && !e.closest(".tl-item, .ab-meta, .sh"))
          hasil.push(e);
      });
    });
    return hasil;
  }
  var judul = bisaSapu ? ambil(SAPU) : [];
  var kecil = ambil(NAIK);
  judul.forEach(function (e) {
    e.style.visibility = "hidden";
  });
  kecil.forEach(function (e) {
    e.style.opacity = "0";
  });

  function sapu(el) {
    var pecah;
    try {
      pecah = SplitText.create(el, {
        type: "lines",
        linesClass: "porto-baris",
      });
    } catch (e) {
      el.style.visibility = "";
      return;
    }
    var urut = gsap.timeline({
      onComplete: function () {
        /* kembali ke teks biasa; dilewati bila teksnya sudah diganti (ganti bahasa) */
        if (pecah.lines[0] && el.contains(pecah.lines[0])) pecah.revert();
      },
    });
    pecah.lines.forEach(function (baris, i) {
      var isi = document.createElement("span");
      isi.className = "porto-isi porto-sapuan";
      while (baris.firstChild) isi.appendChild(baris.firstChild);
      baris.appendChild(isi);
      var tutup = document.createElement("i");
      tutup.className = "porto-tutup";
      tutup.setAttribute("aria-hidden", "true");
      isi.appendChild(tutup);
      urut
        .fromTo(
          isi,
          { clipPath: "inset(-12% 100% -12% -2%)" },
          {
            clipPath: "inset(-12% -2% -12% -2%)",
            duration: 0.6,
            ease: "power2.out",
          },
          i * 0.15,
        )
        .fromTo(
          tutup,
          { scaleX: 1 },
          { scaleX: 0, duration: 0.6, ease: "power2.inOut" },
          i * 0.15 + 0.3,
        );
    });
    el.style.visibility = "";
  }
  function naik(el, ke) {
    el.style.opacity = "";
    el.animate(
      [
        { opacity: 0, translate: "0 46px" },
        { opacity: 1, translate: "0 0" },
      ],
      {
        duration: 850,
        delay: Math.min(ke, 8) * 85,
        easing: "cubic-bezier(.2,.8,.2,1)",
        fill: "backwards",
      },
    );
  }

  function pengamat(batas, jalankan) {
    var o = new IntersectionObserver(
      function (daftar) {
        var ke = 0;
        daftar.forEach(function (d) {
          if (!d.isIntersecting) return;
          o.unobserve(d.target);
          jalankan(d.target, ke++);
        });
      },
      { rootMargin: "0px 0px " + batas + " 0px" },
    );
    return o;
  }
  function lepas() {
    judul.forEach(function (e) {
      e.style.visibility = "";
    });
    kecil.forEach(function (e) {
      e.style.opacity = "";
    });
  }

  /* tunggu layar pembuka terbuka dan huruf termuat */
  Promise.all([
    window.portoIntroBuka || Promise.resolve(),
    document.fonts ? document.fonts.ready : Promise.resolve(),
  ]).then(function () {
    /* kunjungan pertama dengan intro swarm: halaman dipotret utuh, jadi tidak ada yang disembunyikan */
    if (document.documentElement.dataset.swarm === "1") return lepas();
    var a = pengamat("-10%", sapu);
    judul.forEach(function (e) {
      a.observe(e);
    });
    var b = pengamat("-2%", naik);
    kecil.forEach(function (e) {
      b.observe(e);
    });
  });
})();
