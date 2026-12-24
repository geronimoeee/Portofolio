/* porto-unggulan.js — bagian "project unggulan", mengikuti gulir dalam lima babak:
   1) judul muncul huruf demi huruf dengan coretan nama project
   2) judul terbelah, tirai naik, layar yang rebah berdiri menghadap pembaca
   3) dua layar lain menyebar dari belakangnya
   4) layar utama berganti: dasbor, order, planning, bahan (tab di bawah ikut terisi)
   5) layar mundur, nama project dan tombol muncul */
(function () {
  "use strict";
  var proyek = document.getElementById("projects");
  if (!proyek || !window.portoPakai("unggulan")) return;
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var G = "assets/img/projects/rocketprintz/";

  function buat(tag, kelas, isi) {
    var e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (isi) e.innerHTML = isi;
    return e;
  }
  function jepit(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function halus(v) {
    v = jepit(v);
    return v * v * (3 - 2 * v);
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
  function gambar(berkas, alt) {
    var g = buat("img");
    g.src = G + berkas;
    g.alt = alt || "";
    g.loading = "lazy";
    return g;
  }

  var s = buat("section", "porto-unggulan");
  var tempel = buat("div", "pu-tempel");

  /* babak 1: judul */
  var judul = buat("div", "pu-judul");
  judul.setAttribute("role", "heading");
  judul.setAttribute("aria-level", "2");
  var kata = [buat("span", "pu-kata"), buat("span", "pu-kata")];
  var huruf = [];
  function isiJudul() {
    var v = bhs() === "id" ? ["Project", "Unggulan"] : ["Featured", "Project"];
    judul.setAttribute("aria-label", v.join(" "));
    huruf = [];
    kata.forEach(function (k, n) {
      k.textContent = "";
      k.setAttribute("aria-hidden", "true");
      v[n].split("").forEach(function (h) {
        var b = buat("b");
        b.textContent = h;
        k.appendChild(b);
        huruf.push(b);
      });
    });
  }
  isiJudul();
  var tangan = buat("i", "pu-tangan", "RocketPrintz");
  tangan.setAttribute("aria-hidden", "true");
  judul.appendChild(kata[0]);
  judul.appendChild(kata[1]);
  judul.appendChild(tangan);
  tempel.appendChild(judul);

  /* babak 2 sampai 5 hidup di dalam tirai */
  var tirai = buat("div", "pu-tirai");
  var nama = buat("span", "pu-nama", "RocketPrintz");
  nama.setAttribute("aria-hidden", "true");
  tirai.appendChild(nama);
  var panggung = buat("div", "pu-panggung");
  var kiri = buat("div", "pu-layar sisi");
  kiri.appendChild(gambar("rocketprintz1.png"));
  var kanan = buat("div", "pu-layar sisi");
  kanan.appendChild(gambar("rocketprintz5.png"));
  var utama = buat("div", "pu-layar utama");
  var halaman = [
    ["rocketprintz2.png", "Dashboard", "Dasbor"],
    ["rocketprintz3.png", "Orders", "Order"],
    ["rocketprintz4.png", "Planning", "Planning"],
    ["rocketprintz6.png", "Materials", "Bahan"],
  ];
  var lapis = halaman.map(function (h) {
    var g = gambar(h[0], "RocketPrintz, " + h[1]);
    utama.appendChild(g);
    return g;
  });
  panggung.appendChild(kiri);
  panggung.appendChild(kanan);
  panggung.appendChild(utama);
  tirai.appendChild(panggung);

  /* waktu mulai tiap halaman pada garis gulir */
  var MULAI = [0.36, 0.48, 0.59, 0.7],
    SELESAI = 0.81;
  var tab = buat("div", "pu-tab");
  var tombol = halaman.map(function (h, i) {
    var b = buat("button");
    b.type = "button";
    b.appendChild(buat("i"));
    b.appendChild(dua(buat("span"), h[1], h[2]));
    b.addEventListener("click", function () {
      var y = s.getBoundingClientRect().top + window.scrollY + (s.offsetHeight - window.innerHeight) * (MULAI[i] + 0.075);
      if (window.portoLenis) window.portoLenis.scrollTo(y);
      else window.scrollTo({ top: y, behavior: "smooth" });
    });
    tab.appendChild(b);
    return b;
  });
  tirai.appendChild(tab);

  var info = buat("div", "pu-info");
  info.appendChild(buat("h2", "", "RocketPrintz"));
  info.appendChild(
    dua(buat("p"), "Production and raw material inventory for a printing business.", "Produksi dan persediaan bahan baku untuk usaha percetakan."),
  );
  var tautan = dua(buat("a", "btn r"), "Open project", "Buka project");
  tautan.href = "projects/rocketprintz.html";
  info.appendChild(tautan);
  tirai.appendChild(info);
  tempel.appendChild(tirai);
  s.appendChild(tempel);
  proyek.parentNode.insertBefore(s, proyek);

  /* layar sedikit menoleh ke arah kursor */
  var mx = 0,
    toleh = 0;
  addEventListener(
    "pointermove",
    function (e) {
      if (e.pointerType !== "touch") mx = e.clientX / innerWidth - 0.5;
    },
    { passive: true },
  );

  var jalan = 0,
    bahasa = bhs(),
    kunciTab = "";
  function putar() {
    if (bhs() !== bahasa) {
      bahasa = bhs();
      isiJudul();
      teks.forEach(function (t) {
        t[0].innerHTML = bahasa === "id" ? t[2] : t[1];
      });
    }
    var H = window.innerHeight,
      r = s.getBoundingClientRect();
    if (r.top > H || r.bottom < 0) return;
    var L = tempel.clientWidth,
      sempit = L < 800;
    var datang = diam ? 1 : jepit((H - r.top) / (H * 0.95));
    var tuju = diam ? 0.97 : jepit(-r.top / (r.height - H));
    jalan = Math.abs(tuju - jalan) > 0.35 || diam ? tuju : jalan + (tuju - jalan) * 0.16;
    var p = jalan;

    /* 1: huruf naik satu per satu, coretan menyusul */
    var belah = halus((p - 0.03) / 0.17);
    if (p < 0.3) {
      huruf.forEach(function (b, i) {
        var k = halus(datang * 1.9 - 0.35 - i * 0.045);
        b.style.transform = "translate3d(0," + ((1 - k) * 112).toFixed(1) + "%,0) rotate(" + ((1 - k) * 14).toFixed(1) + "deg)";
      });
      kata[0].style.transform = "translate3d(" + (-belah * L * 0.62).toFixed(1) + "px,0,0) scale(" + (1 + belah * 0.25).toFixed(3) + ")";
      kata[1].style.transform = "translate3d(" + (belah * L * 0.62).toFixed(1) + "px,0,0) scale(" + (1 + belah * 0.25).toFixed(3) + ")";
      tangan.style.clipPath = "inset(-30% " + ((1 - halus((datang - 0.72) / 0.28)) * 100).toFixed(1) + "% -30% -5%)";
      tangan.style.opacity = (1 - belah * 1.6).toFixed(2);
    }

    /* 2: tirai naik, layar rebah lalu berdiri */
    var naik = halus((p - 0.07) / 0.17);
    tirai.style.transform = "translate3d(0," + ((1 - naik) * 100).toFixed(2) + "%,0)";
    tirai.style.borderRadius = ((1 - naik) * 46).toFixed(1) + "px " + ((1 - naik) * 46).toFixed(1) + "px 0 0";
    /* saat bagian ini ditinggalkan, latar gelapnya memudar dan tepi bawahnya melebur */
    var keluar = diam ? 0 : jepit((H - r.bottom) / (H * 0.7));
    tirai.style.opacity = (1 - halus(keluar)).toFixed(3);
    var topeng = keluar ? "linear-gradient(#000 " + (100 - jepit(keluar * 4) * 60).toFixed(1) + "%, transparent)" : "none";
    tirai.style.webkitMaskImage = topeng;
    tirai.style.maskImage = topeng;
    /* judul sudah tertutup tirai: disembunyikan supaya tidak tembus saat tirai memudar */
    judul.style.visibility = p < 0.3 ? "" : "hidden";
    var diri = halus((p - 0.13) / 0.2);
    /* 5: layar mundur memberi tempat untuk nama project */
    var mundur = halus((p - SELESAI - 0.02) / 0.13);
    toleh += (mx - toleh) * 0.07;
    panggung.style.transform =
      "translate3d(0," + (-mundur * H * (sempit ? 0.12 : 0.09)).toFixed(1) + "px,0) scale(" + (1 - mundur * 0.16).toFixed(3) + ")";
    utama.style.transform =
      "perspective(1500px) translate3d(0," + ((1 - diri) * H * 0.26).toFixed(1) + "px,0) rotateX(" + ((1 - diri) * 64).toFixed(2) + "deg) rotateY(" + (toleh * 9 * diri * (1 - mundur)).toFixed(2) + "deg) scale(" + (0.6 + 0.4 * diri).toFixed(3) + ")";

    /* 3: layar samping menyebar (ke atas-bawah di layar sempit) */
    var sebar = halus((p - 0.27) / 0.12);
    [
      [kiri, -1],
      [kanan, 1],
    ].forEach(function (x) {
      var a = x[1];
      x[0].style.opacity = sebar.toFixed(2);
      x[0].style.transform = sempit
        ? "translate3d(" + (a * sebar * 8).toFixed(1) + "%," + (a * sebar * 108).toFixed(1) + "%,0) rotate(" + (a * sebar * 5).toFixed(1) + "deg) scale(0.84)"
        : "perspective(1500px) translate3d(" + (a * sebar * 66).toFixed(1) + "%," + (sebar * 9).toFixed(1) + "%,0) rotateY(" + (-a * sebar * 34).toFixed(1) + "deg) scale(0.78)";
    });

    /* 4: halaman berganti dari bawah */
    var aktif = 0;
    lapis.forEach(function (g, i) {
      if (!i) return;
      var w = halus((p - MULAI[i] + 0.015) / 0.055);
      g.style.clipPath = "inset(" + ((1 - w) * 100).toFixed(2) + "% 0 0 0)";
      g.style.transform = "scale(" + (1.14 - 0.14 * w).toFixed(3) + ")";
      if (w > 0.5) aktif = i;
    });
    var batas = MULAI.concat(SELESAI);
    var kunci = "";
    tombol.forEach(function (b, i) {
      var isi = jepit((p - batas[i]) / (batas[i + 1] - batas[i]));
      kunci += isi.toFixed(2) + (i === aktif ? "*" : "") + ";";
    });
    if (kunci !== kunciTab) {
      kunciTab = kunci;
      tombol.forEach(function (b, i) {
        b.classList.toggle("aktif", i === aktif && p >= MULAI[0]);
        b.firstChild.style.setProperty("--isi", jepit((p - batas[i]) / (batas[i + 1] - batas[i])).toFixed(3));
      });
    }
    var munculTab = halus((p - 0.29) / 0.07) * (1 - jepit(mundur * 2.5));
    tab.style.opacity = munculTab.toFixed(2);
    tab.style.pointerEvents = munculTab > 0.5 ? "auto" : "none";

    nama.style.transform = "translate3d(" + (6 - p * 34).toFixed(2) + "%,0,0)";
    /* nama project baru muncul setelah tab hilang, supaya tidak saling menimpa */
    var tampil = jepit((mundur - 0.4) / 0.6);
    info.style.opacity = tampil.toFixed(2);
    info.style.transform = "translate3d(0," + ((1 - tampil) * 50).toFixed(1) + "px,0)";
    info.style.pointerEvents = tampil > 0.5 ? "auto" : "none";
  }
  if (window.gsap) gsap.ticker.add(putar);
  else
    (function ulang() {
      putar();
      requestAnimationFrame(ulang);
    })();
})();
