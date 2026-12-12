/* porto-proyek.js — mainan 3D di halaman project:
   lemari koleksi (Kurasi), origami yang melipat saat digulir, domino alur order (RocketPrintz). */
(function () {
  "use strict";
  var T = window.THREE,
    U = window.PortoUmum;
  if (!T || !U) return;
  var BB = '"Bebas Neue", Impact, sans-serif';

  function jepit(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  function halus(t) {
    t = jepit(t, 0, 1);
    return t * t * (3 - 2 * t);
  }

  /* ================================================== lemari koleksi */
  function rak(kepala) {
    var wadah = U.elemen("div", "porto-rak");
    var info = U.elemen("div", "porto-rak-info mono");
    var pangkat = U.elemen("span", "porto-pangkat");
    var nama = U.elemen("span");
    info.append(pangkat, nama);
    info.setAttribute("aria-live", "polite");
    wadah.appendChild(info);
    kepala.style.position = "relative";
    kepala.appendChild(wadah);

    var BARANG = [
      {
        n: "kamera",
        judul: "CANON AE-1 PROGRAM",
        pangkat: "LEGENDARY",
        warna: "#ffd04a",
        y: 2.235,
        skala: 1.2,
      },
      {
        n: "piringan",
        judul: "KIND OF BLUE, PRESSING 1959",
        pangkat: "EPIC",
        warna: "#c4a6ff",
        y: 1.235,
        skala: 1.05,
      },
      {
        n: "sepatu",
        judul: "ASICS GEL-KAYANO 14",
        pangkat: "WISHLIST",
        warna: "#7fe3b0",
        y: 0.245,
        skala: 1.35,
      },
    ];
    var P = U.panggung(wadah, {
      fov: 30,
      ambien: 0.4,
      terang: 0.75,
      gambar: gambar,
    });
    var semua = new T.Group();
    P.scene.add(semua);
    [2.75, 1.75, 0.75].forEach(function (y) {
      var l = new T.PointLight(0xffe2b0, 0.55, 2.2);
      l.position.set(0, y, 0.45);
      semua.add(l);
    });
    var barang = [],
      pilih = -1,
      putar = 0,
      bahasa = "";

    U.muatBenda("../", wadah).then(function (gltf) {
      semua.add(U.ambil(gltf, "lemari"));
      BARANG.forEach(function (b, i) {
        var isi = U.ambil(gltf, b.n);
        var kotak = new T.Box3().setFromObject(isi);
        var tengah = kotak.getCenter(new T.Vector3());
        /* poros di tengah benda supaya berputar di tempat */
        isi.position.set(-tengah.x, -tengah.y, -tengah.z);
        var poros = new T.Group();
        poros.add(isi);
        poros.userData = { i: i, tinggi: tengah.y - kotak.min.y, b: b, v: 0 };
        semua.add(poros);
        barang.push(poros);
      });
    });

    function tulis() {
      var id = U.bahasa() === "id";
      if (pilih < 0) {
        pangkat.hidden = true;
        nama.textContent = id
          ? "Klik barang di lemari"
          : "Click an item in the cabinet";
      } else {
        var b = BARANG[pilih];
        pangkat.hidden = false;
        pangkat.textContent = b.pangkat;
        pangkat.style.background = b.warna;
        nama.textContent = b.judul;
      }
    }
    U.sentuh(
      wadah,
      function (e) {
        var k = P.kena(e, barang);
        var o = k && k.object;
        while (o && o.userData.i === undefined) o = o.parent;
        pilih = o && o.userData.i !== pilih ? o.userData.i : -1;
        putar = 0;
        tulis();
      },
      function (dx) {
        putar += dx * 0.012;
      },
    );

    var tuju = new T.Vector3();
    function gambar(t, dt) {
      if (bahasa !== U.bahasa()) {
        bahasa = U.bahasa();
        tulis();
      }
      barang.forEach(function (p, i) {
        var u = p.userData,
          b = u.b,
          aktif = i === pilih;
        u.v += ((aktif ? 1 : 0) - u.v) * Math.min(1, dt * 6);
        var di = tuju.set(
          0,
          b.y +
            u.tinggi * b.skala +
            (aktif ? 0 : Math.sin(t * 1.4 + i * 2) * 0.012),
          0.02,
        );
        p.position.set(
          0,
          di.y + (1.75 - di.y) * u.v,
          di.z + (1.7 - di.z) * u.v,
        );
        p.scale.setScalar(b.skala * (1 + u.v * 0.45));
        var diam = Math.sin(t * 0.6 + i * 1.7) * 0.35;
        p.rotation.y = diam * (1 - u.v) + (t * 0.8 + putar) * u.v;
      });
      semua.rotation.y = (pilih < 0 ? -0.28 : -0.1) + P.mx * 0.22;
      var d = Math.max(7.6, 3.2 / (0.536 * P.aspek));
      P.cam.position.set(0, 2.5, d);
      P.cam.lookAt(0, 1.62, 0);
    }
  }

  /* ================================================== origami */
  function teksturKertas() {
    var k = U.kanvas(256, 256);
    var x = k.x;
    x.fillStyle = "#f1ede1";
    x.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 900; i++) {
      x.fillStyle = "rgba(120,105,80," + Math.random() * 0.12 + ")";
      x.fillRect(
        Math.random() * 256,
        Math.random() * 256,
        1 + Math.random() * 3,
        1,
      );
    }
    x.strokeStyle = "rgba(90,80,60,.55)";
    x.lineWidth = 3;
    x.strokeRect(1.5, 1.5, 253, 253);
    x.setLineDash([10, 9]);
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(256, 256);
    x.moveTo(256, 0);
    x.lineTo(0, 256);
    x.stroke();
    return k.t;
  }

  /* satu lembar kertas berbentuk salib: sayapnya melipat ke belakang jadi balok pipih.
     lipat(0) = terbentang, lipat(1) = tertutup */
  function jaring(w, h, d, porsi, bahanDepan, bahanLain) {
    var g = new T.Group();
    function bidang(induk, pw, ph, x, y, bahan) {
      var m = new T.Mesh(new T.PlaneGeometry(pw, ph), bahan);
      m.position.set(x, y, 0);
      m.castShadow = true;
      induk.add(m);
    }
    function engsel(induk, x, y) {
      var e = new T.Group();
      e.position.set(x, y, 0);
      induk.add(e);
      return e;
    }
    bidang(g, w, h, 0, 0, bahanDepan);
    var samping = [1, -1].map(function (s) {
      var a = engsel(g, (s * w) / 2, 0);
      bidang(a, d, h, (s * d) / 2, 0, bahanLain);
      var b = engsel(a, s * d, 0);
      bidang(b, w * porsi, h, (s * w * porsi) / 2, 0, bahanLain);
      return { s: s, a: a, b: b };
    });
    /* sayap atas-bawah sedikit lebih dangkal supaya tidak berimpit dengan sayap samping */
    var tegak = [1, -1].map(function (s) {
      var t = d * 0.82;
      var a = engsel(g, 0, (s * h) / 2);
      bidang(a, w, t, 0, (s * t) / 2, bahanLain);
      var b = engsel(a, 0, s * t);
      bidang(b, w, h * porsi, 0, (s * h * porsi) / 2, bahanLain);
      return { s: s, a: a, b: b };
    });
    var Q = Math.PI / 2;
    return {
      grup: g,
      lipat: function (f) {
        var p = halus(f / 0.3),
          q = halus((f - 0.18) / 0.34),
          r = halus((f - 0.46) / 0.3),
          s = halus((f - 0.64) / 0.36);
        samping.forEach(function (x) {
          x.a.rotation.y = x.s * p * Q;
          x.b.rotation.y = x.s * q * Q;
        });
        tegak.forEach(function (x) {
          x.a.rotation.x = -x.s * r * Q;
          x.b.rotation.x = -x.s * s * Q;
        });
      },
    };
  }

  function origami(sebelum, jenis, alamatFoto) {
    var hp = jenis === "hp";
    var blok = U.elemen("section", "porto-lipat");
    var lengket = U.elemen("div", "porto-lipat-isi");
    var wadah = U.elemen("div", "porto-lipat-3d");
    var judul = U.elemen("h3", "porto-judul");
    var batang = U.elemen("div", "porto-lipat-batang");
    var isiBatang = U.elemen("i");
    batang.appendChild(isiBatang);
    lengket.append(wadah, judul, batang);
    blok.appendChild(lengket);
    sebelum.parentNode.insertBefore(blok, sebelum);

    var P = U.panggung(wadah, {
      fov: 30,
      ambien: 0.65,
      terang: 0.55,
      gambar: gambar,
    });
    var serat = teksturKertas();
    var kulit = [];
    function berkulit(warnaJadi) {
      var m = new T.MeshStandardMaterial({
        map: serat,
        roughness: 0.92,
        side: T.DoubleSide,
      });
      kulit.push({ m: m, jadi: U.warna(warnaJadi) });
      return m;
    }
    var gambarLayar = U.kanvas(hp ? 540 : 1280, hp ? 1170 : 800);
    var x = gambarLayar.x;
    function pulau() {
      if (!hp) return;
      x.fillStyle = "#000";
      x.beginPath();
      if (x.roundRect) x.roundRect(186, 14, 168, 46, 23);
      else x.rect(186, 14, 168, 46);
      x.fill();
    }
    x.fillStyle = "#101216";
    x.fillRect(0, 0, gambarLayar.w, gambarLayar.h);
    if (location.protocol !== "file:") {
      var foto = new Image();
      foto.onload = function () {
        var s = hp
          ? Math.max(540 / foto.naturalWidth, 1170 / foto.naturalHeight)
          : 1280 / foto.naturalWidth;
        x.fillStyle = "#f8fafc";
        x.fillRect(0, 0, gambarLayar.w, gambarLayar.h);
        x.drawImage(
          foto,
          (gambarLayar.w - foto.naturalWidth * s) / 2,
          0,
          foto.naturalWidth * s,
          foto.naturalHeight * s,
        );
        pulau();
        gambarLayar.t.needsUpdate = true;
      };
      foto.src =
        alamatFoto ||
        "../assets/img/projects/" +
          (hp ? "kurasi/kurasi1.webp" : "rocketprintz/rocketprintz2.png");
    }
    var layarMat = new T.MeshBasicMaterial({
      map: gambarLayar.t,
      transparent: true,
      opacity: 0,
    });

    var alat = new T.Group();
    var isi = new T.Group();
    alat.add(isi);
    P.scene.add(alat);
    var bagian = [],
      tambahan = [],
      dasarGrup = null,
      tutupPoros = null;
    if (hp) {
      var badan = jaring(
        1.5,
        3.05,
        0.16,
        0.48,
        berkulit("#0b0c0e"),
        berkulit("#8d877d"),
      );
      var kaca = new T.Mesh(new T.PlaneGeometry(1.39, 2.93), layarMat);
      kaca.position.z = 0.008;
      badan.grup.add(kaca);
      badan.grup.position.z = 0.08;
      isi.add(badan.grup);
      bagian.push(badan);
    } else {
      var dasar = jaring(
        3.3,
        2.15,
        0.1,
        0.3,
        berkulit("#b9bcc3"),
        berkulit("#a5a8b0"),
      );
      dasar.grup.rotation.x = -Math.PI / 2;
      dasarGrup = dasar.grup;
      isi.add(dasarGrup);
      var tuts = U.kanvas(660, 430);
      tuts.x.fillStyle = "#17181b";
      for (var b = 0; b < 5; b++)
        for (var k = 0; k < 13; k++)
          tuts.x.fillRect(52 + k * 43, 36 + b * 38, 37, 32);
      tuts.x.strokeStyle = "#6c6f77";
      tuts.x.lineWidth = 3;
      tuts.x.strokeRect(205, 252, 250, 150);
      var papan = new T.Mesh(
        new T.PlaneGeometry(3.3, 2.15),
        new T.MeshBasicMaterial({ map: tuts.t, transparent: true, opacity: 0 }),
      );
      papan.position.z = 0.006;
      dasarGrup.add(papan);
      tambahan.push(papan.material);
      tutupPoros = new T.Group();
      var tutup = jaring(
        3.3,
        2.15,
        0.06,
        0.3,
        berkulit("#0b0c0e"),
        berkulit("#b9bcc3"),
      );
      tutup.grup.rotation.x = -Math.PI / 2;
      tutup.grup.position.z = -1.075;
      var kacaL = new T.Mesh(new T.PlaneGeometry(3.14, 1.96), layarMat);
      kacaL.position.z = 0.008;
      tutup.grup.add(kacaL);
      tutupPoros.add(tutup.grup);
      isi.add(tutupPoros);
      bagian.push(dasar, tutup);
    }

    var TEKS = {
      id: [
        "Selembar kertas.",
        "Dilipat jadi rancangan.",
        hp ? "Jadi aplikasi di HP." : "Jadi sistem yang berjalan.",
      ],
      en: [
        "A blank sheet.",
        "Folded into a plan.",
        hp ? "Now it is an app." : "Now it is a working system.",
      ],
    };
    var maju = 0,
      kunci = "";
    var putih = new T.Color(0.72, 0.72, 0.72);
    function gambar(t, dt) {
      var b = blok.getBoundingClientRect();
      var p = jepit(-b.top / Math.max(1, b.height - window.innerHeight), 0, 1);
      maju += (jepit(p * 1.12, 0, 1) - maju) * Math.min(1, dt * 7);
      var lipat = jepit((maju - 0.06) / 0.58, 0, 1),
        jadi = halus((maju - 0.7) / 0.26);
      bagian.forEach(function (bg) {
        bg.lipat(lipat);
      });
      kulit.forEach(function (k) {
        k.m.color.copy(putih).lerp(k.jadi, jadi);
        /* serat kertas hilang saat berubah jadi logam dan kaca */
        var peta = jadi > 0.55 ? null : serat;
        if (k.m.map !== peta) {
          k.m.map = peta;
          k.m.needsUpdate = true;
        }
        k.m.roughness = 0.92 - jadi * 0.55;
        k.m.metalness = jadi * 0.5;
      });
      layarMat.opacity = jadi;
      tambahan.forEach(function (m) {
        m.opacity = jadi;
      });
      var buka = 1 - halus(lipat);
      var jauh;
      if (hp) {
        /* dilipat dilihat dari belakang, lalu berbalik memperlihatkan layar */
        var balik = halus((maju - 0.62) / 0.26);
        alat.rotation.set(
          -0.45 * buka * (1 - balik),
          (Math.PI + 0.45) * (1 - balik) + P.mx * 0.25 * (1 - jadi),
          0.1 * buka,
        );
        /* kamera baru mendekat setelah sayap atas-bawah mulai menutup */
        jauh = 7.6 + (1 - halus((lipat - 0.55) / 0.45)) * 6.8;
        P.cam.position.set(0, 0, Math.max(jauh, jauh * (0.58 / P.aspek)));
        P.cam.lookAt(0, 0, 0);
      } else {
        /* dua lembar terpisah (berdampingan, atau atas-bawah di layar tegak),
           lalu menyatu menjadi alas dan layar */
        var satu = halus((maju - 0.56) / 0.18),
          pisah = 1 - satu,
          tegak = P.aspek < 1,
          lebar = tegak ? 0 : (1.95 + buka * 1.05) * pisah,
          alasZ = tegak ? (1.35 + buka * 0.7) * pisah : 0,
          tutupZ = (tegak ? -(1.35 + buka * 0.7) * pisah : 0) - 2.15 * satu;
        dasarGrup.position.set(-lebar, 0, alasZ);
        tutupPoros.position.set(
          lebar,
          0.01 + Math.sin(satu * Math.PI) * 0.7,
          tutupZ + 1.075,
        );
        tutupPoros.rotation.x = halus((maju - 0.72) / 0.24) * 1.3;
        isi.position.set(0, -0.55 * jadi, 0.4 * jadi);
        alat.rotation.set(0, (-0.35 * satu + P.mx * 0.2) * (1 - jadi), 0);
        if (tegak) jauh = (8.1 + pisah * buka * 3.8) / (P.aspek * 1.05);
        else
          jauh =
            Math.max(1, 1.3 / P.aspek) * (8.2 + pisah * (3.8 + buka * 4.8));
        var tinggi = 1.05 - halus(maju) * 0.65;
        P.cam.position.set(0, Math.sin(tinggi) * jauh, Math.cos(tinggi) * jauh);
        P.cam.lookAt(0, 0.1 * jadi, -0.3 * satu);
      }
      isiBatang.style.transform = "scaleX(" + maju.toFixed(3) + ")";
      var ke = maju < 0.14 ? 0 : maju < 0.8 ? 1 : 2;
      if (kunci !== U.bahasa() + ke) {
        kunci = U.bahasa() + ke;
        judul.textContent = TEKS[U.bahasa()][ke];
      }
    }
  }

  /* ================================================== domino alur order */
  function domino(sesudah) {
    var TEKS = {
      id: {
        judul: "Satu order, efek berantai",
        tombol: ["DORONG", "SUSUN ULANG"],
        langkah: [
          ["Order", "Admin mencatat order yang masuk."],
          ["Jadwal", "Produksinya direncanakan dan dijadwalkan."],
          ["Produksi", "Operator memulai dan menyelesaikan produksi."],
          ["Stok", "Stok bahan baku dan batas minimumnya terpantau."],
        ],
      },
      en: {
        judul: "One order, a chain reaction",
        tombol: ["PUSH", "RESET"],
        langkah: [
          ["Order", "The admin records the incoming order."],
          ["Planning", "Production is planned and scheduled."],
          ["Production", "The operator starts and finishes the job."],
          ["Stock", "Raw material levels and minimums stay tracked."],
        ],
      },
    };
    var blok = U.elemen("div", "porto-domino");
    var judul = U.elemen("h3", "porto-judul");
    var wadah = U.elemen("div", "porto-domino-3d");
    var daftar = U.elemen("ol", "porto-domino-langkah");
    var tombol = U.elemen("div", "porto-tombol");
    var tekan = U.elemen("button", "btn r mono");
    tekan.type = "button";
    tombol.appendChild(tekan);
    var butir = [0, 1, 2, 3].map(function () {
      var li = U.elemen("li");
      li.append(U.elemen("b"), U.elemen("span"));
      daftar.appendChild(li);
      return li;
    });
    blok.append(judul, wadah, tombol, daftar);
    sesudah.parentNode.insertBefore(blok, sesudah.nextSibling);

    var P = U.panggung(wadah, {
      fov: 30,
      ambien: 0.5,
      terang: 0.9,
      bayangan: 8,
      gambar: gambar,
    });
    var lantai = new T.Mesh(
      new T.PlaneGeometry(30, 14),
      new T.ShadowMaterial({ opacity: 0.45 }),
    );
    lantai.rotation.x = -Math.PI / 2;
    lantai.receiveShadow = true;
    P.scene.add(lantai);
    var meja = new T.Mesh(
      new T.BoxGeometry(12.6, 0.16, 3.8),
      U.bahan("#20232b", { kasar: 0.8 }),
    );
    meja.position.y = -0.09;
    meja.receiveShadow = true;
    P.scene.add(meja);

    var WARNA = ["#cdf000", "#14d9c1", "#9473ff", "#ff9442"];
    function jalur(i) {
      var x = -5.2 + (i * 10.4) / 12;
      return new T.Vector3(x, 0, Math.sin(x * 0.62) * 0.75);
    }
    var balok = [];
    for (var i = 0; i < 13; i++) {
      var utama = i % 4 === 0,
        ke = i / 4;
      var h = utama ? 1.6 : 1.18,
        tb = utama ? 0.22 : 0.15,
        lb = utama ? 0.92 : 0.6;
      var bahan = U.bahan(utama ? WARNA[ke] : "#e8e5da", { kasar: 0.35 });
      var geo = new T.BoxGeometry(tb, h, lb);
      geo.translate(-tb / 2, h / 2, 0);
      var m = new T.Mesh(geo, bahan);
      m.castShadow = m.receiveShadow = true;
      /* titik-titik domino di kedua muka */
      var titik = utama ? ke + 1 : 2;
      for (var s = 0; s < 2; s++)
        for (var n = 0; n < titik; n++) {
          var pip = new T.Mesh(
            new T.CircleGeometry(utama ? 0.095 : 0.065, 20),
            new T.MeshBasicMaterial({ color: 0x0c0d10 }),
          );
          pip.position.set(
            s ? 0.004 : -tb - 0.004,
            h * ((n + 1) / (titik + 1)),
            n % 2 ? 0.1 : titik > 1 ? -0.1 : 0,
          );
          pip.rotation.y = s ? Math.PI / 2 : -Math.PI / 2;
          m.add(pip);
        }
      var arah = jalur(i + 0.5).sub(jalur(i - 0.5));
      var dudukan = new T.Group();
      dudukan.position.copy(jalur(i));
      dudukan.rotation.y = Math.atan2(-arah.z, arah.x);
      dudukan.add(m);
      P.scene.add(dudukan);
      var jarak = i < 12 ? jalur(i + 1).distanceTo(jalur(i)) : 0;
      balok.push({
        m: m,
        h: h,
        bahan: bahan,
        a: 0,
        v: 0,
        jalan: false,
        kena: i < 12 ? Math.asin(Math.min(0.97, (jarak - 0.16) / h)) : 0,
      });
    }

    var label = [0, 1, 2, 3].map(function (k) {
      var l = U.kanvas(384, 96);
      var s = new T.Sprite(
        new T.SpriteMaterial({ map: l.t, transparent: true, depthTest: false }),
      );
      s.scale.set(1.7, 0.425, 1);
      s.position.copy(jalur(k * 4)).setY(2.25);
      P.scene.add(s);
      return { l: l, s: s, nyala: null };
    });
    function lukisLabel(k, nyala) {
      var l = label[k],
        x = l.l.x,
        teks = k + 1 + ". " + TEKS[U.bahasa()].langkah[k][0].toUpperCase();
      x.clearRect(0, 0, 384, 96);
      x.fillStyle = nyala ? WARNA[k] : "rgba(10,11,14,.9)";
      x.beginPath();
      if (x.roundRect) x.roundRect(22, 12, 340, 72, 36);
      else x.rect(22, 12, 340, 72);
      x.fill();
      x.fillStyle = nyala ? "#0b0c0e" : "#f4f4ec";
      x.font = "400 52px " + BB;
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText(teks, 192, 52, 320);
      l.l.t.needsUpdate = true;
      l.nyala = nyala;
    }

    var jatuh = false,
      bangun = false,
      bahasa = "",
      terlihat = 0,
      otomatis = false;
    function dorong() {
      if (jatuh) {
        jatuh = false;
        bangun = true;
      } else {
        bangun = false;
        jatuh = true;
        balok.forEach(function (b) {
          b.a = 0;
          b.v = 0;
          b.jalan = false;
        });
        balok[0].jalan = true;
        balok[0].v = 1.2;
      }
      tulisTombol();
    }
    function tulisTombol() {
      tekan.textContent = TEKS[U.bahasa()].tombol[jatuh ? 1 : 0];
    }
    tekan.onclick = function () {
      otomatis = true;
      dorong();
    };
    U.sentuh(wadah, function () {
      otomatis = true;
      dorong();
    });

    function hitung(dt) {
      for (var n = 0; n < 4; n++) {
        var d = dt / 4;
        for (var i = 0; i < balok.length; i++) {
          var b = balok[i];
          if (!b.jalan) continue;
          var akhir = i === balok.length - 1 ? 1.5 : 1.36;
          b.v += Math.sin(b.a + 0.14) * (13 / b.h) * d;
          b.a += b.v * d;
          var lanjut = balok[i + 1];
          if (lanjut) {
            if (!lanjut.jalan && b.a >= b.kena) {
              lanjut.jalan = true;
              lanjut.v = Math.max(0.9, b.v * 0.75);
            }
            /* tertahan oleh balok di depannya */
            akhir = Math.min(akhir, b.kena + lanjut.a * 0.75);
          }
          if (b.a > akhir) {
            b.a = akhir;
            b.v = lanjut ? Math.min(b.v, Math.max(lanjut.v, 0.3)) : 0;
          }
        }
      }
    }

    function gambar(t, dt) {
      if (bahasa !== U.bahasa()) {
        bahasa = U.bahasa();
        judul.textContent = TEKS[bahasa].judul;
        TEKS[bahasa].langkah.forEach(function (l, k) {
          butir[k].children[0].textContent = k + 1 + ". " + l[0];
          butir[k].children[1].textContent = l[1];
          lukisLabel(k, false);
        });
        tulisTombol();
      }
      var b = wadah.getBoundingClientRect();
      if (!otomatis && b.top < window.innerHeight * 0.45) {
        if (!terlihat) terlihat = t;
        if (t - terlihat > 0.9) {
          otomatis = true;
          dorong();
        }
      }
      if (jatuh) hitung(dt);
      else if (bangun)
        balok.forEach(function (x) {
          x.a *= Math.pow(0.004, dt);
        });
      balok.forEach(function (x) {
        x.m.rotation.z = -x.a;
      });
      var besar = P.aspek < 1.6 ? 1.45 : 1;
      label.forEach(function (l, k) {
        l.s.scale.set(1.7 * besar, 0.425 * besar, 1);
        var nyala = balok[k * 4].a > 0.45;
        if (nyala !== l.nyala) {
          lukisLabel(k, nyala);
          butir[k].classList.toggle("on", nyala);
        }
        balok[k * 4].bahan.emissive
          .copy(balok[k * 4].bahan.color)
          .multiplyScalar(nyala ? 0.35 : 0);
      });
      var d = Math.max(14, 12.6 / (0.536 * P.aspek));
      var arah = new T.Vector3(-0.42 + P.mx * 0.1, 0.52, 1).normalize();
      P.cam.position.copy(arah.multiplyScalar(d));
      P.cam.lookAt(0, 0.75, 0);
    }
  }

  window.PortoProyek = { rak: rak, origami: origami, domino: domino };
})();
