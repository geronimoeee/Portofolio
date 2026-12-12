/* porto-perjalanan.js — dua bagian di beranda:
   1) kolaborasi: latar putih, kata "Collab" disapu kuas raksasa mengikuti gulir, logo berjalan
   2) sorotan project terbaru, ala bagian "World Champion": judul besar dan tumpukan layar
      yang bergerak dengan kecepatan berbeda */
(function () {
  "use strict";
  var hitung =
    document.querySelector(".porto-hitung") ||
    document.getElementById("contact");
  if (!hitung) return;
  var kipas = document.querySelector(".porto-kipas") || hitung;
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  /* ---------- 1. kolaborasi: kata raksasa disapu kuas di belakang teks ---------- */
  var kolab = buat("section", "porto-kolab");
  /* topengnya garis tebal zig-zag: selagi garisnya memanjang, huruf tersingkap seperti sedang dikuas */
  var coret = buat(
    "div",
    "porto-kolab-coret",
    '<svg viewBox="0 0 1000 640" preserveAspectRatio="xMinYMid meet">' +
      '<defs><mask id="pk-sapu" maskUnits="userSpaceOnUse" x="-300" y="-200" width="1700" height="1100">' +
      '<path pathLength="1" d="M20 520L170 130L200 540L360 130L390 540L520 100L560 540L690 100L720 540L860 60L880 540L1060 120L1060 520"/>' +
      "</mask></defs>" +
      '<g transform="rotate(-23 500 320)"><g mask="url(#pk-sapu)"><text x="500" y="440" text-anchor="middle">Collab</text></g></g></svg>',
  );
  coret.setAttribute("aria-hidden", "true");
  kolab.appendChild(coret);
  var isi = buat("div", "porto-kolab-isi");
  isi.appendChild(
    dua(
      buat("h2"),
      "Work <em>&amp; collaboration</em>",
      "Kerja <em>&amp; kolaborasi</em>",
    ),
  );
  var kanan = buat("div", "porto-kolab-teks");
  kanan.appendChild(
    dua(
      buat("p"),
      "I'm open to working with shops and teams that need an app, from the first sketch to the final deploy.",
      "Saya terbuka kerja bareng usaha dan tim yang butuh aplikasi, dari coretan pertama sampai tayang.",
    ),
  );
  var ajak = dua(buat("a"), "Get in touch", "Hubungi saya");
  ajak.href = "#contact";
  kanan.appendChild(ajak);
  isi.appendChild(kanan);
  kolab.appendChild(isi);
  /* logo berjalan terus: dua deret yang sama, digeser setengah panjangnya lalu mengulang */
  var pita = buat("div", "porto-kolab-pita");
  var rel = buat("div", "porto-kolab-rel");
  for (var salin = 0; salin < 2; salin++) {
    var deret = buat("ul", "porto-kolab-logo");
    if (salin) deret.setAttribute("aria-hidden", "true");
    [
      ["expo", "Expo"],
      ["react", "React Native"],
      ["typescript", "TypeScript"],
      ["firebase", "Firebase"],
      ["laravel", "Laravel"],
      ["flutter", "Flutter"],
      ["github", "GitHub"],
      ["figma", "Figma"],
    ].forEach(function (d) {
      var li = buat("li");
      var logo = buat("i");
      var alamat = 'url("assets/img/tech/' + d[0] + '.svg")';
      logo.style.webkitMaskImage = alamat;
      logo.style.maskImage = alamat;
      li.appendChild(logo);
      li.appendChild(buat("span", "", d[1]));
      deret.appendChild(li);
    });
    rel.appendChild(deret);
  }
  pita.appendChild(rel);
  kolab.appendChild(pita);
  kipas.parentNode.insertBefore(kolab, kipas);
  if (window.portoGaris && window.innerWidth > 800)
    window.portoGaris(kolab, { warna: "rgba(30,34,20,.1)" });

  /* ---------- 2. sorotan project terbaru ---------- */
  var juara = buat("section", "porto-juara");
  var kata = buat("div", "porto-juara-teks");
  kata.appendChild(buat("h2", "", "Warkop <em>Konco</em>"));
  kata.appendChild(
    dua(
      buat("p"),
      "My newest app: order coffee without the queue, build your own drink, and track it until it is ready.",
      "Aplikasi terbaruku: pesan kopi tanpa antre, racik minuman sendiri, dan pantau sampai siap diambil.",
    ),
  );
  var lihat = dua(buat("a", "btn r"), "Open project", "Buka project");
  lihat.href = "projects/warkop-konco.html";
  kata.appendChild(lihat);
  juara.appendChild(kata);
  var tumpukan = buat("div", "porto-juara-tumpukan");
  /* angka kecepatan: makin besar, makin jauh bergeser saat digulir */
  var lapis = [
    ["a", "warkop1.webp", -0.05],
    ["b", "warkop2.webp", 0.13],
    ["c", "warkop3.webp", -0.16],
  ].map(function (d) {
    var f = buat("figure", "porto-juara-foto " + d[0]);
    var g = buat("img");
    g.src = "assets/img/projects/warkop-konco/" + d[1];
    g.alt = "Warkop Konco";
    g.loading = "lazy";
    f.appendChild(g);
    tumpukan.appendChild(f);
    return { e: f, v: d[2] };
  });
  var cap = dua(buat("span", "porto-juara-cap"), "new!", "baru!");
  cap.setAttribute("aria-hidden", "true");
  tumpukan.appendChild(cap);
  lapis.push({ e: cap, v: 0.22 });
  juara.appendChild(tumpukan);
  hitung.parentNode.insertBefore(juara, hitung);

  /* ---------- gerak mengikuti gulir ---------- */
  var sapu = coret.querySelector("mask path");
  var tulis = 0,
    lama = "",
    bahasa = bhs();
  function putar() {
    if (bhs() !== bahasa) {
      bahasa = bhs();
      teks.forEach(function (t) {
        t[0].innerHTML = bahasa === "id" ? t[2] : t[1];
      });
    }
    var H = window.innerHeight,
      r = kolab.getBoundingClientRect();
    if (r.top < H && r.bottom > 0) {
      var tuju = diam ? 1 : jepit((H * 0.82 - r.top) / (H * 0.72));
      tulis = diam ? 1 : tulis + (tuju - tulis) * 0.12;
      var kunci = tulis.toFixed(3);
      if (kunci !== lama) {
        lama = kunci;
        sapu.style.strokeDashoffset = (1 - tulis).toFixed(3);
        sapu.style.opacity = tulis > 0.002 ? 1 : 0;
      }
    }
    var s = juara.getBoundingClientRect();
    if (!diam && s.top < H && s.bottom > 0) {
      var t = tumpukan.getBoundingClientRect(),
        jarak = t.top + t.height / 2 - H / 2;
      lapis.forEach(function (l) {
        l.e.style.translate = "0 " + (jarak * l.v).toFixed(1) + "px";
      });
    }
  }
  if (window.gsap) gsap.ticker.add(putar);
  else
    (function ulang() {
      putar();
      requestAnimationFrame(ulang);
    })();
})();
