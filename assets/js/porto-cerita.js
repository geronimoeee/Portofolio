/* porto-cerita.js — cerita bergulir di dalam studio 3D setelah hero:
   ruangan → laptop → HP → server → mesin sablon → pojok kopi (model dari Blender, porto-studio.js). */
(function () {
  "use strict";
  var T = window.THREE;
  if (!T) return;

  var BAB = {
    en: [
      {
        k: "01 / CODE",
        j: "I write the code",
        p: "Clean interfaces and solid logic, from the screen down to the database.",
        t: ["TypeScript", "Java", "PHP", "JavaScript"],
      },
      {
        k: "02 / MOBILE",
        j: "Apps in your pocket",
        p: "Kurasi is an Android app that turns personal collections into collectible cards.",
        t: ["Java", "Android", "SQLite"],
        a: ["projects/kurasi.html", "SEE KURASI →"],
      },
      {
        k: "03 / DATA",
        j: "Data that stays in sync",
        p: "Authentication, role-based access, and real-time data in the cloud.",
        t: ["Firebase", "Cloud Firestore", "MySQL"],
      },
      {
        k: "04 / SHIP",
        j: "Then it goes to print",
        p: "RocketPrintz runs production and raw material inventory for a printing business.",
        t: ["Expo", "TypeScript", "Firebase"],
        a: ["projects/rocketprintz.html", "SEE ROCKETPRINTZ →"],
      },
      {
        k: "05 / ORDER",
        j: "Order coffee, no queue",
        p: "Warkop Konco is a coffee ordering app. Customers build their own drink, and the staff run the shop from the same place.",
        t: ["Expo", "TypeScript", "Firebase", "Midtrans"],
        a: ["projects/warkop-konco.html", "SEE WARKOP KONCO →"],
      },
    ],
    id: [
      {
        k: "01 / KODE",
        j: "Saya yang tulis kodenya",
        p: "Tampilan yang rapi dan logika yang kuat, dari layar sampai ke database.",
        t: ["TypeScript", "Java", "PHP", "JavaScript"],
      },
      {
        k: "02 / MOBILE",
        j: "Aplikasi di saku",
        p: "Kurasi adalah aplikasi Android yang mengubah koleksi pribadi menjadi kartu koleksi.",
        t: ["Java", "Android", "SQLite"],
        a: ["projects/kurasi.html", "LIHAT KURASI →"],
      },
      {
        k: "03 / DATA",
        j: "Data yang selalu sinkron",
        p: "Autentikasi, hak akses per peran, dan data real-time di cloud.",
        t: ["Firebase", "Cloud Firestore", "MySQL"],
      },
      {
        k: "04 / RILIS",
        j: "Lalu naik cetak",
        p: "RocketPrintz mengelola produksi dan persediaan bahan baku usaha percetakan.",
        t: ["Expo", "TypeScript", "Firebase"],
        a: ["projects/rocketprintz.html", "LIHAT ROCKETPRINTZ →"],
      },
      {
        k: "05 / PESAN",
        j: "Pesan kopi tanpa antre",
        p: "Warkop Konco adalah aplikasi pesan kopi. Pembeli meracik minumannya sendiri, staf mengurus kedai dari aplikasi yang sama.",
        t: ["Expo", "TypeScript", "Firebase", "Midtrans"],
        a: ["projects/warkop-konco.html", "LIHAT WARKOP KONCO →"],
      },
    ],
  };

  function jepit(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  function halus(t) {
    return t * t * (3 - 2 * t);
  }
  function campur(a, b, t) {
    return a + (b - a) * t;
  }

  /* ---------- section cerita ---------- */
  function buatSection() {
    var hero = document.getElementById("hero");
    var s = document.createElement("section");
    s.id = "cerita";
    s.className = "porto-cerita";
    s.innerHTML =
      '<div class="porto-lengket"><div class="porto-studio"></div><div class="porto-panel"></div>' +
      '<ol class="porto-langkah" aria-hidden="true"><li><i></i></li><li><i></i></li><li><i></i></li><li><i></i></li><li><i></i></li></ol></div>';
    var bawah = document.querySelector(".porto-hero-bawah") || hero;
    bawah.parentNode.insertBefore(s, bawah.nextSibling);
    return s;
  }
  function isiPanel(panel, bahasa) {
    panel.innerHTML = BAB[bahasa]
      .map(function (b) {
        return (
          '<article class="porto-bab"><span class="chip mono">' +
          b.k +
          "</span><h2>" +
          b.j
            .split(" ")
            .map(function (w) {
              return '<span class="porto-kata"><span>' + w + "</span></span>";
            })
            .join(" ") +
          "</h2><p>" +
          b.p +
          '</p><div class="tags">' +
          b.t
            .map(function (t) {
              return '<span class="tag">' + t + "</span>";
            })
            .join("") +
          "</div>" +
          (b.a
            ? '<a class="btn r" href="' + b.a[0] + '">' + b.a[1] + "</a>"
            : "") +
          "</article>"
        );
      })
      .join("");
  }

  /* ---------- adegan ---------- */
  function mulai() {
    if (!document.getElementById("hero")) return;
    var sec = buatSection();
    var panel = sec.querySelector(".porto-panel");
    var langkah = sec.querySelectorAll(".porto-langkah i");
    var studio =
      window.PortoStudio &&
      window.PortoStudio.studio(sec.querySelector(".porto-studio"), "");

    var W, H;
    function ukur() {
      W = document.documentElement.clientWidth;
      H = window.innerHeight;
    }
    ukur();
    window.addEventListener("resize", ukur);

    var tx = 0,
      ty = 0,
      kx = 0,
      ky = 0;
    window.addEventListener(
      "pointermove",
      function (e) {
        tx = (e.clientX - W / 2) / H;
        ty = (H / 2 - e.clientY) / H;
      },
      { passive: true },
    );

    /* posisi gulir menentukan perhentian kamera: 0 = seluruh ruangan, 1–5 = bab */
    function hitung() {
      var b = sec.getBoundingClientRect();
      var p = jepit(-b.top / (b.height - H), 0, 1);
      var seg = jepit(p * 6, 0, 5.999);
      var ke = seg | 0,
        f = seg - ke;
      var pindah = ke < 5 ? halus(jepit((f - 0.5) / 0.5, 0, 1)) : 0;
      return { s: ke + pindah, seg: seg, atas: b.top, bawah: b.bottom };
    }

    var bahasa = "",
      babAktif = -1,
      perhentian = 0,
      waktuLama = 0;

    function tampilBab(n) {
      var bab = panel.children;
      for (var i = 0; i < bab.length; i++)
        bab[i].classList.toggle("on", i === n);
      panel.parentNode.classList.toggle("berteks", n >= 0);
      if (n < 0) return;
      gsap.fromTo(
        bab[n].querySelectorAll(".porto-kata > span"),
        { yPercent: 115, rotate: 6 },
        {
          yPercent: 0,
          rotate: 0,
          duration: 0.8,
          stagger: 0.07,
          ease: "power4.out",
          overwrite: true,
        },
      );
      gsap.fromTo(
        bab[n].querySelectorAll(".chip, p, .tag, .btn"),
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.05,
          delay: 0.15,
          ease: "power3.out",
          overwrite: true,
          clearProps: "transform,opacity",
        },
      );
    }

    gsap.ticker.add(function (waktu) {
      if (document.hidden) return;
      var dt = Math.min(waktu - waktuLama, 0.1);
      waktuLama = waktu;

      var kini = window.curLang === "id" ? "id" : "en";
      if (kini !== bahasa) {
        bahasa = kini;
        isiPanel(panel, bahasa);
        babAktif = -1;
      }

      var h = hitung();
      perhentian += (h.s - perhentian) * (1 - Math.exp(-dt * 7));
      kx += (tx - kx) * 0.09;
      ky += (ty - ky) * 0.09;
      var tampak = h.atas < H && h.bawah > 0;
      if (studio && tampak) studio.gambar(perhentian, waktu, (kx * H) / W, ky);

      /* teks cerita */
      var bulat = Math.round(h.s);
      var aktif =
        h.atas < H * 0.4 &&
        h.bawah > H * 0.6 &&
        bulat >= 1 &&
        Math.abs(h.s - bulat) < 0.35
          ? bulat - 1
          : -1;
      if (aktif !== babAktif) tampilBab((babAktif = aktif));
      for (var k = 0; k < langkah.length; k++)
        langkah[k].style.transform =
          "scaleX(" + jepit((h.seg - 1 - k) * 2, 0, 1) + ")";
    });
  }

  window.PortoCerita = { mulai: mulai };
})();
