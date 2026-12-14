/* porto-vga.js — mainan 3D di halaman Pilih VGA: kartu grafis yang bisa dibongkar
   dan pohon keputusan C4.5 yang bisa dicoba. */
(function () {
  "use strict";
  var T = window.THREE,
    U = window.PortoUmum;
  if (!T || !U) return;
  var BB = '"Bebas Neue", Impact, sans-serif';
  var LIME = "#cdf000";

  /* ================================================== kartu grafis */
  function kartu(kepala) {
    var wadah = U.elemen("div", "porto-vga");
    var info = U.elemen("div", "porto-rak-info mono");
    info.setAttribute("aria-live", "polite");
    wadah.appendChild(info);
    kepala.style.position = "relative";
    kepala.classList.add("porto-ada-vga");
    kepala.appendChild(wadah);

    var P = U.panggung(wadah, {
      fov: 30,
      ambien: 0.5,
      terang: 0.9,
      gambar: gambar,
    });
    var alat = new T.Group();
    P.scene.add(alat);

    function kotak(w, h, d, hex, opsi) {
      return new T.Mesh(new T.BoxGeometry(w, h, d), U.bahan(hex, opsi));
    }
    function nyala(geo) {
      return new T.Mesh(
        geo,
        new T.MeshBasicMaterial({ color: new T.Color(LIME) }),
      );
    }
    /* tiap lapisan punya jarak sendiri saat dibongkar */
    var lapisan = [];
    function lapis(dekat, jauh) {
      var g = new T.Group();
      alat.add(g);
      lapisan.push({ g: g, dekat: dekat, jauh: jauh });
      return g;
    }

    var papan = lapis(-0.3, -1.25);
    papan.add(kotak(4.1, 1.85, 0.07, "#0f3b2c", { kasar: 0.6 }));
    for (var p = 0; p < 22; p++) {
      var pin = kotak(0.055, 0.2, 0.075, "#e0b64a", { logam: 0.8, kasar: 0.3 });
      pin.position.set(-1.55 + p * 0.08, -1.01, 0);
      papan.add(pin);
    }
    var pelat = kotak(0.08, 2.15, 0.75, "#b9bcc3", { logam: 0.85, kasar: 0.3 });
    pelat.position.set(-2.12, 0.05, 0.22);
    papan.add(pelat);

    var sirip = lapis(-0.07, -0.35);
    for (var s = 0; s < 30; s++) {
      var f = kotak(0.035, 1.62, 0.34, "#5a5f6a", { logam: 0.75, kasar: 0.35 });
      f.position.x = -1.82 + s * 0.125;
      sirip.add(f);
    }

    var kipas = [];
    var lapisKipas = lapis(0.19, 0.55);
    [-0.98, 0.98].forEach(function (x) {
      var k = new T.Group();
      k.position.x = x;
      for (var b = 0; b < 11; b++) {
        var bilah = kotak(0.56, 0.21, 0.025, "#2a2e36", { kasar: 0.4 });
        var poros = new T.Group();
        poros.rotation.z = (b / 11) * Math.PI * 2;
        bilah.position.x = 0.45;
        bilah.rotation.x = 0.45;
        poros.add(bilah);
        k.add(poros);
      }
      var tengah = new T.Mesh(
        new T.CylinderGeometry(0.19, 0.19, 0.11, 32),
        U.bahan("#14161b", { kasar: 0.3 }),
      );
      tengah.rotation.x = Math.PI / 2;
      k.add(tengah);
      var cincin = nyala(new T.TorusGeometry(0.11, 0.014, 10, 40));
      cincin.position.z = 0.062;
      k.add(cincin);
      lapisKipas.add(k);
      kipas.push(k);
    });

    var tudung = lapis(0.3, 1.45);
    var bentuk = new T.Shape();
    bentuk.moveTo(-2.08, -0.93);
    bentuk.lineTo(2.08, -0.93);
    bentuk.lineTo(2.08, 0.72);
    bentuk.lineTo(1.86, 0.93);
    bentuk.lineTo(-2.08, 0.93);
    [-0.98, 0.98].forEach(function (x) {
      var lubang = new T.Path();
      lubang.absarc(x, 0, 0.8, 0, Math.PI * 2, true);
      bentuk.holes.push(lubang);
    });
    tudung.add(
      new T.Mesh(
        new T.ExtrudeGeometry(bentuk, {
          depth: 0.1,
          bevelEnabled: true,
          bevelSize: 0.02,
          bevelThickness: 0.02,
          curveSegments: 48,
        }),
        U.bahan("#171a20", { kasar: 0.35, logam: 0.4 }),
      ),
    );
    [-0.98, 0.98].forEach(function (x) {
      var cincin = nyala(new T.TorusGeometry(0.82, 0.022, 10, 90));
      cincin.position.set(x, 0, 0.13);
      tudung.add(cincin);
    });
    var garis = nyala(new T.BoxGeometry(0.05, 0.9, 0.02));
    garis.position.set(0, 0, 0.14);
    garis.rotation.z = -0.32;
    tudung.add(garis);

    var bongkar = false,
      b = 0,
      putar = 0,
      tekuk = 0,
      bahasa = "",
      cepat = 9;
    function tulis() {
      var id = U.bahasa() === "id";
      info.textContent = bongkar
        ? id
          ? "Klik lagi untuk merakit"
          : "Click again to put it back"
        : id
          ? "Klik untuk membongkar, seret untuk memutar"
          : "Click to take it apart, drag to rotate";
    }
    U.sentuh(
      wadah,
      function () {
        bongkar = !bongkar;
        tulis();
      },
      function (dx, dy) {
        putar += dx * 0.01;
        tekuk = Math.max(-0.6, Math.min(0.6, tekuk + dy * 0.006));
      },
    );

    function gambar(t, dt) {
      if (bahasa !== U.bahasa()) {
        bahasa = U.bahasa();
        tulis();
      }
      b += ((bongkar ? 1 : 0) - b) * Math.min(1, dt * 5);
      lapisan.forEach(function (l) {
        l.g.position.z = l.dekat + (l.jauh - l.dekat) * b;
      });
      cepat += ((bongkar ? 2.5 : 9) - cepat) * Math.min(1, dt * 2);
      kipas.forEach(function (k, i) {
        k.rotation.z -= dt * cepat * (i ? 1.06 : 1);
      });
      alat.rotation.set(
        -0.12 + tekuk + P.my * 0.08,
        -0.42 - b * 0.5 + putar + P.mx * 0.22,
        0.04,
      );
      alat.position.y = Math.sin(t * 1.3) * 0.05;
      var d = Math.max(9.2 + b * 2, (2.75 + b * 0.7) / (0.268 * P.aspek));
      P.cam.position.set(0, 0, d);
      P.cam.lookAt(0, 0, 0);
    }
  }

  /* ================================================== pohon keputusan */
  /* hasil C4.5 dari 34 data latih contoh di aplikasi (halaman "Pohon keputusan") */
  var E = "Entry",
    M = "Menengah",
    H = "Tinggi";
  var POHON = [
    "budget",
    {
      Rendah: E,
      Sedang: [
        "kebutuhan",
        {
          Office: E,
          Gaming: ["psu", { Kecil: E, Cukup: M, Besar: M }],
          Editing: ["psu", { Kecil: E, Cukup: M, Besar: M }],
        },
      ],
      Tinggi: [
        "kebutuhan",
        {
          Office: E,
          Gaming: [
            "resolusi",
            {
              HD: M,
              FHD: ["psu", { Cukup: M, Besar: H }],
              QHD: ["psu", { Kecil: E, Cukup: H, Besar: H }],
            },
          ],
          Editing: [
            "psu",
            { Cukup: ["resolusi", { HD: M, FHD: M, QHD: H }], Besar: H },
          ],
        },
      ],
    },
  ];
  var SOAL = {
    budget: {
      en: ["Budget", "Under 3 million", "3 to 6 million", "Over 6 million"],
      id: ["Anggaran", "Di bawah 3 jt", "3 sampai 6 jt", "Di atas 6 jt"],
      nilai: ["Rendah", "Sedang", "Tinggi"],
    },
    kebutuhan: {
      en: ["Use", "Office", "Gaming", "Editing"],
      id: ["Kebutuhan", "Kantor", "Game", "Edit video"],
      nilai: ["Office", "Gaming", "Editing"],
    },
    resolusi: {
      en: ["Monitor", "HD", "Full HD", "QHD"],
      id: ["Monitor", "HD", "Full HD", "QHD"],
      nilai: ["HD", "FHD", "QHD"],
    },
    psu: {
      en: ["Power supply", "Under 450 W", "450 to 650 W", "Over 650 W"],
      id: ["Daya PSU", "Di bawah 450 W", "450 sampai 650 W", "Di atas 650 W"],
      nilai: ["Kecil", "Cukup", "Besar"],
    },
  };
  var KELAS = {
    Entry: {
      warna: "#14d9c1",
      en: "Entry class",
      id: "Kelas Entry",
      contoh: "GT 1030, RX 6400, GTX 1650, RX 6500 XT",
    },
    Menengah: {
      warna: "#9473ff",
      en: "Mid class",
      id: "Kelas Menengah",
      contoh: "RX 6600, RTX 3050, RX 7600, RTX 4060",
    },
    Tinggi: {
      warna: LIME,
      en: "High class",
      id: "Kelas Tinggi",
      contoh: "RX 7700 XT, RTX 4060 Ti, RX 7800 XT, RTX 4070 SUPER",
    },
  };

  function pohon(sesudah) {
    var blok = U.elemen("div", "porto-pohon");
    var judul = U.elemen("h3", "porto-judul");
    var wadah = U.elemen("div", "porto-pohon-3d");
    var soal = U.elemen("div", "porto-pohon-soal");
    var hasil = U.elemen("p", "porto-pohon-hasil");
    hasil.setAttribute("aria-live", "polite");
    blok.append(judul, wadah, soal, hasil);
    sesudah.parentNode.insertBefore(blok, sesudah.nextSibling);

    var pilih = {
      budget: "Tinggi",
      kebutuhan: "Gaming",
      resolusi: "QHD",
      psu: "Besar",
    };
    var barisSoal = Object.keys(SOAL).map(function (kunci) {
      var baris = U.elemen("div", "porto-pohon-baris");
      baris.setAttribute("role", "group");
      var nama = U.elemen("span", "mono");
      baris.appendChild(nama);
      var tombol = SOAL[kunci].nilai.map(function (nilai) {
        var t = U.elemen("button");
        t.type = "button";
        t.onclick = function () {
          pilih[kunci] = nilai;
          jalankan();
        };
        baris.appendChild(t);
        return t;
      });
      soal.appendChild(baris);
      return { kunci: kunci, baris: baris, nama: nama, tombol: tombol };
    });

    var P = U.panggung(wadah, {
      fov: 30,
      ambien: 0.55,
      terang: 0.8,
      gambar: gambar,
    });
    var semua = new T.Group();
    P.scene.add(semua);

    /* daun dijejer rata, induk berada di tengah anak-anaknya */
    var daun = 0,
      simpul = [];
    function susun(isi, tingkat, induk, nilai) {
      var s = { induk: induk, nilai: nilai, anak: {}, tingkat: tingkat };
      simpul.push(s);
      if (typeof isi === "string") {
        s.kelas = isi;
        s.x = daun++;
      } else {
        s.atribut = isi[0];
        var xs = Object.keys(isi[1]).map(function (k) {
          s.anak[k] = susun(isi[1][k], tingkat + 1, s, k);
          return s.anak[k].x;
        });
        s.x = (xs[0] + xs[xs.length - 1]) / 2;
      }
      return s;
    }
    var akar = susun(POHON, 0, null, null);
    var JARAK = 0.72,
      TINGGI = 1.3;

    var bola = new T.SphereGeometry(1, 20, 14),
      batang = new T.CylinderGeometry(1, 1, 1, 8);
    simpul.forEach(function (s) {
      s.pos = new T.Vector3(
        (s.x - (daun - 1) / 2) * JARAK,
        (2 - s.tingkat) * TINGGI,
        0,
      );
      s.bahan = U.bahan(s.kelas ? KELAS[s.kelas].warna : "#6b7180", {
        kasar: 0.35,
      });
      s.mesh = new T.Mesh(
        s.kelas ? new T.BoxGeometry(1.7, 1.7, 1.7) : bola,
        s.bahan,
      );
      s.mesh.position.copy(s.pos);
      semua.add(s.mesh);
      if (s.induk) {
        var arah = s.pos.clone().sub(s.induk.pos);
        s.garisBahan = U.bahan("#3a3f4b", { kasar: 0.5 });
        s.garis = new T.Mesh(batang, s.garisBahan);
        s.garis.position.copy(s.induk.pos).addScaledVector(arah, 0.5);
        s.garis.quaternion.setFromUnitVectors(
          new T.Vector3(0, 1, 0),
          arah.clone().normalize(),
        );
        s.panjang = arah.length();
        semua.add(s.garis);
      }
    });

    var kelereng = new T.Mesh(
      bola,
      new T.MeshBasicMaterial({ color: 0xffffff }),
    );
    kelereng.scale.setScalar(0.13);
    semua.add(kelereng);

    var label = [0, 1, 2, 3, 4].map(function () {
      var l = U.kanvas(384, 96);
      var sp = new T.Sprite(
        new T.SpriteMaterial({ map: l.t, transparent: true, depthTest: false }),
      );
      sp.visible = false;
      sp.renderOrder = 4;
      semua.add(sp);
      return { l: l, s: sp };
    });
    function lukis(l, teks, latar) {
      var x = l.l.x;
      x.clearRect(0, 0, 384, 96);
      x.fillStyle = latar || "rgba(10,11,14,.92)";
      x.beginPath();
      if (x.roundRect) x.roundRect(12, 12, 360, 72, 36);
      else x.rect(12, 12, 360, 72);
      x.fill();
      x.fillStyle = latar ? "#0b0c0e" : "#f4f4ec";
      x.font = "400 50px " + BB;
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText(teks.toUpperCase(), 192, 52, 330);
      l.l.t.needsUpdate = true;
    }

    var jalur = [akar],
      maju = 0,
      bahasa = "";
    function jalankan() {
      var s = akar;
      jalur = [s];
      while (!s.kelas) {
        /* nilai yang tidak ada datanya jatuh ke cabang pertama, seperti cabang mayoritas */
        s = s.anak[pilih[s.atribut]] || s.anak[Object.keys(s.anak)[0]];
        jalur.push(s);
      }
      maju = 0;
      tulis();
    }

    function tulis() {
      var bhs = U.bahasa(),
        id = bhs === "id",
        akhir = jalur[jalur.length - 1],
        dipakai = jalur.slice(0, -1).map(function (s) {
          return s.atribut;
        });
      judul.textContent = id
        ? "Jawab, lalu lihat pohonnya memutuskan"
        : "Answer, then watch the tree decide";
      barisSoal.forEach(function (b) {
        var teks = SOAL[b.kunci][bhs];
        b.nama.textContent = teks[0];
        b.baris.setAttribute("aria-label", teks[0]);
        b.baris.classList.toggle("lewat", dipakai.indexOf(b.kunci) < 0);
        b.tombol.forEach(function (t, i) {
          t.textContent = teks[i + 1];
          t.setAttribute(
            "aria-pressed",
            pilih[b.kunci] === SOAL[b.kunci].nilai[i],
          );
        });
      });
      var k = KELAS[akhir.kelas];
      hasil.textContent = "";
      var b = U.elemen("b", "", k[bhs]);
      b.style.color = k.warna;
      hasil.append(
        b,
        U.elemen(
          "span",
          "",
          (id ? " · contoh: " : " · e.g. ") +
            k.contoh +
            (id
              ? ". Jawaban yang redup tidak ditanyakan di jalur ini."
              : ". Dimmed questions are not asked on this path."),
        ),
      );
      label.forEach(function (l, i) {
        var s = jalur[i];
        l.s.visible = false;
        if (!s) return;
        if (s.kelas) lukis(l, KELAS[s.kelas][bhs], KELAS[s.kelas].warna);
        else lukis(l, SOAL[s.atribut][bhs][0]);
        l.s.position.copy(s.pos);
        l.s.position.y += s.kelas ? -0.55 : 0.45;
        l.s.position.z = 0.2;
      });
    }
    jalankan();

    var putih = new T.Color(1, 1, 1),
      redup = U.warna("#3a3f4b"),
      terang = U.warna(LIME),
      mulai = false;
    function gambar(t, dt) {
      if (bahasa !== U.bahasa()) {
        bahasa = U.bahasa();
        tulis();
      }
      /* jalur baru berjalan setelah pohonnya benar-benar kelihatan */
      var kotak = wadah.getBoundingClientRect();
      if (kotak.top < window.innerHeight * 0.6) mulai = true;
      if (mulai) maju = Math.min(jalur.length - 1, maju + dt * 1.6);

      simpul.forEach(function (s) {
        var i = jalur.indexOf(s),
          aktif = i >= 0 && i <= maju + 0.02;
        var besar = s.kelas ? 0.13 : 0.12;
        if (aktif) besar *= 1.55 + (s.kelas ? Math.sin(t * 4) * 0.12 : 0);
        s.mesh.scale.setScalar(besar);
        s.bahan.emissive.copy(s.bahan.color).multiplyScalar(aktif ? 0.6 : 0);
        if (s.kelas) s.mesh.rotation.y += dt * (aktif ? 1.8 : 0.3);
        if (s.garis) {
          var lewat = i > 0 && i <= maju + 0.02;
          s.garisBahan.color.copy(lewat ? terang : redup);
          s.garisBahan.emissive.copy(terang).multiplyScalar(lewat ? 0.5 : 0);
          s.garis.scale.set(
            lewat ? 0.05 : 0.022,
            s.panjang,
            lewat ? 0.05 : 0.022,
          );
        }
      });
      var ke = Math.floor(maju),
        dari = jalur[ke],
        tuju = jalur[Math.min(ke + 1, jalur.length - 1)];
      kelereng.position.lerpVectors(dari.pos, tuju.pos, maju - ke);
      kelereng.position.z = 0.22;
      kelereng.visible = maju < jalur.length - 1;
      kelereng.material.color.copy(putih);

      var besarLabel = P.aspek < 1.4 ? 2.2 : 1;
      label.forEach(function (l, i) {
        l.s.visible = i < jalur.length && i <= maju + 0.02;
        l.s.scale.set(1.5 * besarLabel, 0.375 * besarLabel, 1);
      });
      var lebar = daun * JARAK;
      var d = Math.max(14.2, (lebar / 2 + 0.6) / (0.268 * P.aspek));
      semua.rotation.y = P.mx * 0.1;
      P.cam.position.set(0, 0, d);
      P.cam.lookAt(0, -0.05, 0);
    }
  }

  window.PortoVga = { kartu: kartu, pohon: pohon };
})();
