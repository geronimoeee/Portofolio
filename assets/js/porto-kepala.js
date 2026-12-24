/* porto-kepala.js — kepala halaman ala landonorris.com: nama di kiri atas, monogram di tengah,
   tombol Contact dan tombol menu di kanan atas. Bilah navigasi lama disembunyikan lewat CSS
   (tetap ada di halaman karena tombol bahasanya dipakai menu). */
(function () {
  "use strict";
  var akar = new URL("../../", document.currentScript.src);
  var hero = document.getElementById("hero");
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("porto-kepala-baru");

  /* di layar pendek (misalnya laptop pada zoom 100%) isi hero ikut mengecil, patokannya 1422x666 */
  if (hero) {
    var skala = function () {
      var s = Math.max(0.74, Math.min(1, innerWidth / 1422, innerHeight / 666));
      hero.style.setProperty("--skala", s.toFixed(3));
    };
    skala();
    addEventListener("resize", skala);
  }

  /* kepala halaman mengecil setelah digulir */
  function ukuran() {
    document.documentElement.classList.toggle(
      "porto-digulir",
      window.scrollY > 80,
    );
  }
  addEventListener("scroll", ukuran, { passive: true });
  ukuran();

  /* nama dan monogram menyingkir saat menggulir ke bawah supaya tidak menimpa isi,
     dan kembali saat menggulir ke atas (di layar kecil: hanya di puncak halaman) */
  var gulirLama = window.scrollY;
  addEventListener(
    "scroll",
    function () {
      var y = window.scrollY,
        beda = y - gulirLama;
      if (y > 80 && Math.abs(beda) < 6) return;
      gulirLama = y;
      document.documentElement.classList.toggle(
        "porto-nama-pergi",
        y > 80 && (beda > 0 || window.innerWidth <= 900),
      );
    },
    { passive: true },
  );

  /* halaman tanpa app.js: bahasa mengikuti pilihan yang tersimpan */
  if (!hero) {
    var simpanan = "en";
    try {
      simpanan = localStorage.getItem("rf_lang") || "en";
    } catch (e) {}
    window.curLang = simpanan;
    if (!document.querySelector(".lang-btn")) {
      document.documentElement.lang = simpanan;
      var wadahBahasa = document.createElement("div");
      wadahBahasa.hidden = true;
      ["en", "id"].forEach(function (k) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "lang-btn";
        b.dataset.lang = k;
        b.addEventListener("click", function () {
          try {
            localStorage.setItem("rf_lang", k);
          } catch (e) {}
          document.documentElement.lang = k;
          window.curLang = k;
        });
        wadahBahasa.appendChild(b);
      });
      document.body.appendChild(wadahBahasa);
    }
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".lang-btn");
      if (b) window.curLang = b.dataset.lang;
    });
  }

  /* halaman project: latar garis bergerak yang sama dengan beranda */
  if (!hero && !document.body.dataset.jalur) {
    document.documentElement.classList.add("porto-latar-halaman");
    var kontur = document.createElement("div");
    kontur.className = "porto-kontur";
    kontur.setAttribute("aria-hidden", "true");
    document.body.insertBefore(kontur, document.body.firstChild);
    if (window.portoGaris) window.portoGaris(kontur);
  }

  var MONO =
    "M22 8H42L24 92H4ZM66 8H92L48 52H30L32 44ZM34 48L52 42L70 92H46ZM76 92L112 8H132L142 92H120L119 74H102L95 92ZM109 56H118L116 32Z";

  function pindah(alamat) {
    if (window.portoPindah) window.portoPindah(alamat);
    else location.href = alamat;
  }
  function gulirKe(e, lompat) {
    if (window.portoLenis)
      window.portoLenis.scrollTo(e, { offset: lompat || 0 });
    else if (e === 0)
      window.scrollTo({ top: 0, behavior: diam ? "auto" : "smooth" });
    else e.scrollIntoView({ behavior: diam ? "auto" : "smooth" });
  }
  function tautan(kelas, alamat, isi, label) {
    var a = document.createElement("a");
    a.className = kelas;
    a.href = new URL(alamat, akar).href;
    a.innerHTML = isi;
    if (label) a.setAttribute("aria-label", label);
    document.body.appendChild(a);
    return a;
  }

  var nama = tautan(
    "porto-nama",
    "index.html",
    "<em>Kaka</em><strong>Anditya</strong>",
    "Kaka Anditya Pambayung",
  );
  var mono = tautan(
    "porto-mono",
    "index.html",
    '<svg viewBox="0 0 146 100" aria-hidden="true"><path d="' +
      MONO +
      '"/></svg>',
    "Home",
  );
  var hubungi = tautan(
    "porto-hubungi",
    "index.html#contact",
    '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 8 9 6 9-6"/></svg><span class="porto-hubungi-teks"><i>Contact</i><i aria-hidden="true">Contact</i></span>',
  );

  [nama, mono].forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (hero) gulirKe(0);
      else pindah(new URL("index.html", akar).href);
    });
  });
  hubungi.addEventListener("click", function (e) {
    e.preventDefault();
    e.stopPropagation();
    var s = document.getElementById("contact");
    if (s) gulirKe(s, -60);
    else pindah(new URL("index.html#contact", akar).href);
  });

  var bahasa = "";
  function teks() {
    var kini = window.curLang === "id" ? "id" : "en";
    if (kini === bahasa) return;
    bahasa = kini;
    [].forEach.call(hubungi.querySelectorAll("i"), function (i) {
      i.textContent = kini === "id" ? "Kontak" : "Contact";
    });
  }
  teks();
  setInterval(teks, 300);

  /* hero satu layar: kartu keahlian dipindah ke bawahnya */
  var hud = hero && hero.querySelector(".hud");
  if (hud) {
    var bawah = document.createElement("div");
    bawah.className = "porto-hud-bawah";
    bawah.appendChild(hud);
    var lepas = document.querySelector(".porto-hero-bawah");
    lepas.parentNode.insertBefore(bawah, lepas.nextSibling);
    /* di layar kecil hero hanya foto dan nama; keterangan dan tombolnya pindah ke bawah hero */
    var info = hero.querySelector(".hr"),
      rumah = info.parentNode,
      kecil = matchMedia("(max-width: 1000px)");
    var tempatkan = function () {
      if (kecil.matches) lepas.appendChild(info);
      else rumah.appendChild(info);
    };
    tempatkan();
    kecil.addEventListener("change", tempatkan);
  }
  if (hero) dispatchEvent(new Event("resize"));
})();
