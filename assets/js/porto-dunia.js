/* porto-dunia.js — mainan 3D di halaman Our Memory: pulau kecil berisi dua dunia yang
   dipisah sungai. Klik mengganti waktu (senja, malam, siang), seret untuk memutar. */
(function () {
  "use strict";
  var T = window.THREE,
    U = window.PortoUmum;
  if (!T || !U) return;
  var R = 2.4; // jari-jari pulau

  /* angka acak yang selalu sama, supaya susunan pulaunya tidak berubah tiap dibuka */
  var benih = 7;
  function acak() {
    benih = (benih * 16807) % 2147483647;
    return benih / 2147483647;
  }
  function tengahSungai(z) {
    return Math.sin(z * 1.1 + 0.4) * 0.24;
  }

  /* waktu: [langit, tanah, kuat langit, matahari, kuat matahari, arah matahari, nyala lampu] */
  var WAKTU = [
    {
      en: "Sunset",
      id: "Senja",
      langit: 0xffc9b8,
      tanah: 0x4a3550,
      ambien: 0.62,
      surya: 0xff9a5c,
      terang: 1.45,
      arah: [-6, 3.2, 4],
      nyala: 0.75,
    },
    {
      en: "Night",
      id: "Malam",
      langit: 0x6f86c9,
      tanah: 0x10131f,
      ambien: 0.34,
      surya: 0x9fb4ff,
      terang: 0.32,
      arah: [4, 7, 3],
      nyala: 1,
    },
    {
      en: "Day",
      id: "Siang",
      langit: 0xe2efff,
      tanah: 0x5c5a3c,
      ambien: 0.72,
      surya: 0xfff1d6,
      terang: 1.35,
      arah: [4, 8, 6],
      nyala: 0,
    },
  ];

  function pulau(kepala) {
    var wadah = U.elemen("div", "porto-vga");
    var info = U.elemen("div", "porto-rak-info mono");
    info.setAttribute("aria-live", "polite");
    wadah.appendChild(info);
    kepala.style.position = "relative";
    kepala.classList.add("porto-ada-vga");
    kepala.appendChild(wadah);

    var P = U.panggung(wadah, {
      fov: 28,
      ambien: 0,
      terang: 1,
      bayangan: 3.4,
      gambar: gambar,
    });
    /* cahayanya berganti menurut waktu, jadi pantulan ruangan bawaan dimatikan */
    P.scene.environment = null;
    var hemi = new T.HemisphereLight(0xffffff, 0x222222, 0.6);
    P.scene.add(hemi);

    var dunia = new T.Group();
    P.scene.add(dunia);

    /* ---------- bahan dan pembantu ---------- */
    var simpanan = {};
    function bahan(hex, kasar) {
      var k = hex + (kasar || "");
      if (!simpanan[k]) {
        simpanan[k] = U.bahan(hex, { kasar: kasar || 0.9 });
        simpanan[k].flatShading = true;
      }
      return simpanan[k];
    }
    function taruh(induk, geo, mat, x, y, z) {
      var m = new T.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0);
      m.castShadow = m.receiveShadow = true;
      induk.add(m);
      return m;
    }
    function kotak(induk, w, h, d, mat, x, y, z) {
      return taruh(induk, new T.BoxGeometry(w, h, d), mat, x, y, z);
    }
    function grup(x, z, putar, skala) {
      var g = new T.Group();
      g.position.set(x, 0, z);
      g.rotation.y = putar || 0;
      if (skala) g.scale.setScalar(skala);
      dunia.add(g);
      return g;
    }
    /* jendela dan lentera: warnanya sendiri, menyala saat hari gelap */
    var lampu = new T.MeshStandardMaterial({
      color: U.warna("#6b5a3c"),
      emissive: U.warna("#ffb347"),
      emissiveIntensity: 0,
      roughness: 0.6,
    });

    /* ---------- tanah ---------- */
    var rumput = new T.Mesh(new T.CylinderGeometry(R, R * 0.97, 0.22, 56), [
      bahan("#5d7d3a"),
      bahan("#7ea24a"),
      bahan("#5d7d3a"),
    ]);
    rumput.position.y = -0.11;
    rumput.receiveShadow = true;
    dunia.add(rumput);
    var batu = new T.CylinderGeometry(R * 0.97, 1.85, 0.56, 24, 3);
    var titik = batu.attributes.position;
    for (var i = 0; i < titik.count; i++) {
      var ty = titik.getY(i);
      if (ty > 0.25) continue;
      var geser = 0.86 + Math.sin(i * 12.9) * 0.13;
      titik.setXYZ(i, titik.getX(i) * geser, ty, titik.getZ(i) * geser);
    }
    batu.computeVertexNormals();
    taruh(dunia, batu, bahan("#8a6b4c"), 0, -0.49, 0);

    /* pita yang mengikuti lengkung sungai: dipakai untuk air dan tepinya */
    function pita(lebar, y, mat) {
      var tepi = [],
        n = 40;
      for (var a = 0; a <= n; a++) {
        var z = -R + (a / n) * R * 2;
        [-1, 1].forEach(function (s) {
          var x = tengahSungai(z) + s * lebar;
          var jauh = Math.sqrt(Math.max(0, R * R * 0.998 - x * x));
          tepi.push(x, y, Math.max(-jauh, Math.min(jauh, z)));
        });
      }
      var geo = new T.BufferGeometry(),
        urut = [];
      geo.setAttribute("position", new T.Float32BufferAttribute(tepi, 3));
      for (var b = 0; b < n; b++) {
        var o = b * 2;
        urut.push(o, o + 2, o + 1, o + 1, o + 2, o + 3);
      }
      geo.setIndex(urut);
      geo.computeVertexNormals();
      var m = new T.Mesh(geo, mat);
      m.receiveShadow = true;
      dunia.add(m);
      return m;
    }
    pita(0.42, 0.006, bahan("#c9b083"));
    var air = U.bahan("#3f93a8", { kasar: 0.62 });
    pita(0.32, 0.012, air);
    /* air terjun di tepi depan pulau */
    var jatuh = new T.PlaneGeometry(0.62, 0.62, 1, 8);
    var jp = jatuh.attributes.position;
    for (i = 0; i < jp.count; i++)
      jp.setZ(i, Math.sqrt(Math.max(0, 0.31 - jp.getY(i))) * 0.2);
    jatuh.computeVertexNormals();
    /* ujung bawahnya memudar supaya tidak terpotong lurus */
    var pudar = U.kanvas(4, 64);
    var warnaPudar = pudar.x.createLinearGradient(0, 0, 0, 64);
    warnaPudar.addColorStop(0.25, "#fff");
    warnaPudar.addColorStop(1, "#000");
    pudar.x.fillStyle = warnaPudar;
    pudar.x.fillRect(0, 0, 4, 64);
    var terjun = new T.Mesh(
      jatuh,
      new T.MeshStandardMaterial({
        color: U.warna("#bfe6ee"),
        roughness: 0.4,
        transparent: true,
        opacity: 0.86,
        alphaMap: pudar.t,
        side: T.DoubleSide,
      }),
    );
    terjun.position.set(tengahSungai(R), -0.3, R * 0.985);
    dunia.add(terjun);

    /* ---------- jembatan merah ---------- */
    var merah = bahan("#c8321f", 0.6);
    var jembatan = new T.Group();
    jembatan.position.set(tengahSungai(0.35), 0, 0.35);
    dunia.add(jembatan);
    function busur(t) {
      return 0.05 + Math.sin(t * Math.PI) * 0.26;
    }
    for (i = 0; i < 13; i++) {
      var t0 = (i + 0.5) / 13;
      var papan = kotak(jembatan, 0.115, 0.04, 0.5, bahan("#8a3b25"), -0.72 + t0 * 1.44, busur(t0), 0);
      papan.rotation.z = Math.cos(t0 * Math.PI) * 0.5;
    }
    [-0.25, 0.25].forEach(function (z) {
      [0.13, 0.24].forEach(function (naik) {
        var titikRel = [];
        for (var a = 0; a <= 12; a++)
          titikRel.push(new T.Vector3(-0.74 + (a / 12) * 1.48, busur(a / 12) + naik, z));
        taruh(jembatan, new T.TubeGeometry(new T.CatmullRomCurve3(titikRel), 26, 0.018, 6), merah);
      });
      for (var p = 0; p <= 6; p++) {
        var t1 = p / 6;
        kotak(jembatan, 0.045, 0.3, 0.045, merah, -0.72 + t1 * 1.44, busur(t1) + 0.13, z);
      }
    });

    /* ---------- dunia kiri: desa ---------- */
    var krem = bahan("#efe3c8"),
      kayu = bahan("#5a3d28"),
      genteng = bahan("#54596b"),
      genteng2 = bahan("#a4693a");
    function atapPelana(induk, w, h, d, mat, y) {
      var s = new T.Shape();
      s.moveTo(-w / 2, 0);
      s.lineTo(w / 2, 0);
      s.lineTo(0, h);
      var geo = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
      geo.translate(0, 0, -d / 2);
      return taruh(induk, geo, mat, 0, y, 0);
    }
    function rumah(x, z, putar, skala, atap) {
      var g = grup(x, z, putar, skala);
      kotak(g, 0.56, 0.36, 0.44, krem, 0, 0.18, 0);
      atapPelana(g, 0.74, 0.34, 0.56, atap, 0.35);
      [-0.27, 0, 0.27].forEach(function (bx) {
        kotak(g, 0.035, 0.36, 0.46, kayu, bx, 0.18, 0);
      });
      kotak(g, 0.58, 0.035, 0.46, kayu, 0, 0.34, 0);
      kotak(g, 0.09, 0.2, 0.02, kayu, 0.135, 0.1, 0.228);
      kotak(g, 0.11, 0.1, 0.02, lampu, -0.135, 0.2, 0.228);
      kotak(g, 0.02, 0.1, 0.12, lampu, 0.285, 0.2, 0);
      kotak(g, 0.08, 0.24, 0.08, bahan("#8c8478"), -0.17, 0.6, -0.1);
    }
    rumah(-1.62, 0.42, 0.75, 1, genteng);
    rumah(-1.0, -1.3, 0.25, 1.05, genteng2);
    rumah(-1.72, -0.5, 1.1, 0.9, genteng);

    /* plaza dan air mancur */
    taruh(dunia, new T.CylinderGeometry(0.46, 0.46, 0.02, 36), bahan("#cfc7b8"), -0.98, 0.01, 0.95);
    var mancur = grup(-0.98, 0.95, 0, 1);
    var pualam = bahan("#eee8dc", 0.7);
    taruh(mancur, new T.CylinderGeometry(0.21, 0.18, 0.08, 20), pualam, 0, 0.06, 0);
    taruh(mancur, new T.CylinderGeometry(0.18, 0.18, 0.02, 20), air, 0, 0.1, 0);
    taruh(mancur, new T.CylinderGeometry(0.03, 0.045, 0.2, 10), pualam, 0, 0.18, 0);
    taruh(mancur, new T.CylinderGeometry(0.11, 0.05, 0.05, 16), pualam, 0, 0.29, 0);

    /* kincir angin */
    var kincir = grup(-0.42, -1.92, 0.35, 0.92);
    taruh(kincir, new T.CylinderGeometry(0.15, 0.23, 0.72, 10), krem, 0, 0.36, 0);
    taruh(kincir, new T.ConeGeometry(0.2, 0.2, 10), bahan("#8f3a2b"), 0, 0.82, 0);
    var baling = new T.Group();
    baling.position.set(0, 0.66, 0.21);
    kincir.add(baling);
    for (i = 0; i < 4; i++) {
      var lengan = new T.Group();
      lengan.rotation.z = (i * Math.PI) / 2;
      kotak(lengan, 0.03, 0.46, 0.02, kayu, 0, 0.23, 0);
      kotak(lengan, 0.11, 0.32, 0.012, bahan("#f4ecd8"), 0.06, 0.29, 0);
      baling.add(lengan);
    }

    /* ---------- dunia kanan: desa Jepang ---------- */
    var putihDinding = bahan("#f2efe6"),
      gelap = bahan("#33363f");
    function torii(x, z, putar, skala) {
      var g = grup(x, z, putar, skala);
      [-0.28, 0.28].forEach(function (tx) {
        var tiang = taruh(g, new T.CylinderGeometry(0.036, 0.045, 0.72, 10), merah, tx, 0.36, 0);
        tiang.rotation.z = tx > 0 ? 0.04 : -0.04;
        taruh(g, new T.CylinderGeometry(0.06, 0.065, 0.06, 10), gelap, tx * 1.05, 0.03, 0);
      });
      kotak(g, 0.76, 0.05, 0.05, merah, 0, 0.55, 0);
      kotak(g, 0.06, 0.12, 0.04, merah, 0, 0.63, 0);
      var s = new T.Shape();
      s.moveTo(-0.5, 0.06);
      s.quadraticCurveTo(0, -0.03, 0.5, 0.06);
      s.lineTo(0.53, 0.14);
      s.quadraticCurveTo(0, 0.05, -0.53, 0.14);
      var geo = new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false, curveSegments: 14 });
      geo.translate(0, 0, -0.05);
      taruh(g, geo, merah, 0, 0.68, 0);
      var atas = taruh(g, geo.clone().scale(1.04, 0.45, 1.25), gelap, 0, 0.765, 0);
      atas.castShadow = false;
    }
    torii(1.02, 0.62, -1.15, 1);

    function pagoda(x, z, putar, skala) {
      var g = grup(x, z, putar, skala);
      kotak(g, 0.78, 0.06, 0.78, bahan("#a39b8c"), 0, 0.03, 0);
      [
        [0.52, 0.06],
        [0.42, 0.42],
        [0.32, 0.76],
      ].forEach(function (l, n) {
        kotak(g, l[0], 0.24, l[0], putihDinding, 0, l[1] + 0.12, 0);
        [-1, 1].forEach(function (a) {
          [-1, 1].forEach(function (b) {
            kotak(g, 0.04, 0.24, 0.04, merah, (a * l[0]) / 2, l[1] + 0.12, (b * l[0]) / 2);
          });
        });
        kotak(g, l[0] * 0.4, 0.11, l[0] + 0.012, lampu, 0, l[1] + 0.13, 0);
        kotak(g, l[0] + 0.012, 0.11, l[0] * 0.4, lampu, 0, l[1] + 0.13, 0);
        var atap = taruh(g, new T.CylinderGeometry(l[0] * 0.42, l[0] * 1.02, 0.14, 4, 1), genteng, 0, l[1] + 0.31, 0);
        atap.rotation.y = Math.PI / 4;
        if (n === 2) {
          var puncak = taruh(g, new T.ConeGeometry(0.15, 0.16, 4), genteng, 0, l[1] + 0.44, 0);
          puncak.rotation.y = Math.PI / 4;
          taruh(g, new T.CylinderGeometry(0.012, 0.018, 0.22, 6), bahan("#d8a93c", 0.5), 0, l[1] + 0.6, 0);
        }
      });
    }
    pagoda(1.18, -1.0, 0.35, 1.05);

    function sakura(x, z, skala) {
      var g = grup(x, z, acak() * 6, skala);
      var batang = taruh(g, new T.CylinderGeometry(0.03, 0.055, 0.42, 7), kayu, 0, 0.21, 0);
      batang.rotation.z = 0.08;
      [
        [0, 0.58, 0, 0.23],
        [0.19, 0.5, 0.05, 0.17],
        [-0.17, 0.5, 0.08, 0.18],
        [0.03, 0.5, -0.18, 0.17],
        [-0.04, 0.72, 0.03, 0.15],
      ].forEach(function (b, n) {
        var geo = new T.IcosahedronGeometry(b[3], 1);
        taruh(g, geo, bahan(n % 2 ? "#f0a5bd" : "#f7c1d0"), b[0], b[1], b[2]).rotation.set(n, n * 2, 0);
      });
    }
    sakura(1.75, 0.2, 1.05);
    sakura(0.72, -1.85, 0.95);
    sakura(1.45, 1.35, 1.1);
    sakura(0.72, 1.72, 0.8);

    function pinus(x, z, skala) {
      var g = grup(x, z, acak() * 6, skala);
      taruh(g, new T.CylinderGeometry(0.025, 0.04, 0.16, 6), kayu, 0, 0.08, 0);
      [
        [0.2, 0.28, 0.25],
        [0.155, 0.25, 0.4],
        [0.1, 0.22, 0.54],
      ].forEach(function (k) {
        taruh(g, new T.ConeGeometry(k[0], k[1], 8), bahan("#3f6b3c"), 0, k[2], 0);
      });
    }
    pinus(-1.85, 1.12, 0.9);
    pinus(-1.55, -1.45, 1.05);
    pinus(-2.12, 0.02, 0.85);
    pinus(1.95, -0.75, 1);
    pinus(-1.42, 1.72, 0.75);

    /* lampu jalan dan lentera batu di kedua sisi jembatan */
    [
      [-0.62, 0.72],
      [-0.7, -0.35],
      [0.78, 1.15],
      [0.72, -0.35],
    ].forEach(function (l) {
      var g = grup(l[0], l[1], 0, 1);
      taruh(g, new T.CylinderGeometry(0.014, 0.02, 0.26, 6), gelap, 0, 0.13, 0);
      kotak(g, 0.075, 0.085, 0.075, lampu, 0, 0.3, 0);
      taruh(g, new T.ConeGeometry(0.075, 0.05, 4), gelap, 0, 0.365, 0).rotation.y = Math.PI / 4;
    });

    /* bunga di padang: titik kecil, satu gambar untuk semuanya */
    var WARNA_BUNGA = ["#8f6fd0", "#e8d45a", "#e46a7c", "#f4f0e2"];
    var bunga = new T.InstancedMesh(
      new T.IcosahedronGeometry(0.024, 0),
      new T.MeshStandardMaterial({ roughness: 0.9, flatShading: true }),
      150,
    );
    var letak = new T.Matrix4(),
      n = 0;
    while (n < 150) {
      var sudut = acak() * Math.PI * 2,
        jari = Math.sqrt(acak()) * (R - 0.12);
      var bx = Math.cos(sudut) * jari,
        bz = Math.sin(sudut) * jari;
      if (Math.abs(bx - tengahSungai(bz)) < 0.52) continue;
      if (Math.hypot(bx + 0.98, bz - 0.95) < 0.5) continue;
      letak.makeTranslation(bx, 0.03, bz);
      bunga.setMatrixAt(n, letak);
      bunga.setColorAt(n, U.warna(WARNA_BUNGA[bx > 0 ? (n % 2) * 2 : n % 4]));
      n++;
    }
    dunia.add(bunga);

    /* lampion terbang, hanya naik di malam hari */
    var kertas = new T.MeshBasicMaterial({
      color: U.warna("#ffb765"),
      transparent: true,
      opacity: 0,
    });
    var lampion = [];
    for (i = 0; i < 16; i++) {
      var l = new T.Mesh(new T.CylinderGeometry(0.052, 0.038, 0.1, 8), kertas);
      l.userData = {
        x: (acak() - 0.5) * 3.4,
        z: (acak() - 0.5) * 2.6,
        mulai: acak(),
        laju: 0.07 + acak() * 0.05,
      };
      dunia.add(l);
      lampion.push(l);
    }
    /* cahaya hangat di plaza dan di sekitar pagoda */
    var hangat = [
      [-1.05, 0.7, 0.7],
      [1.05, 0.7, -0.2],
    ].map(function (p) {
      var c = new T.PointLight(0xffa24d, 0, 2.6, 2);
      c.position.set(p[0], p[1], p[2]);
      dunia.add(c);
      return c;
    });

    /* ---------- waktu dan gerak ---------- */
    var pilih = 0,
      putar = 0,
      tekuk = 0,
      bahasa = "",
      malam = 0;
    var kini = {
      langit: new T.Color(WAKTU[0].langit),
      tanah: new T.Color(WAKTU[0].tanah),
      surya: new T.Color(WAKTU[0].surya),
      arah: new T.Vector3().fromArray(WAKTU[0].arah),
      ambien: WAKTU[0].ambien,
      terang: WAKTU[0].terang,
      nyala: WAKTU[0].nyala,
    };
    var warnaTuju = new T.Color(),
      arahTuju = new T.Vector3();
    function tulis() {
      var id = U.bahasa() === "id";
      info.textContent =
        WAKTU[pilih][id ? "id" : "en"] +
        (id
          ? ". Klik untuk ganti waktu, seret untuk memutar"
          : ". Click to change the time, drag to rotate");
    }
    U.sentuh(
      wadah,
      function () {
        pilih = (pilih + 1) % WAKTU.length;
        tulis();
      },
      function (dx, dy) {
        putar += dx * 0.01;
        tekuk = Math.max(-0.3, Math.min(0.5, tekuk + dy * 0.005));
      },
    );

    function gambar(t, dt) {
      if (bahasa !== U.bahasa()) {
        bahasa = U.bahasa();
        tulis();
      }
      var w = WAKTU[pilih],
        k = Math.min(1, dt * 3);
      ["langit", "tanah", "surya"].forEach(function (s) {
        kini[s].lerp(warnaTuju.setHex(w[s]), k);
      });
      ["ambien", "terang", "nyala"].forEach(function (s) {
        kini[s] += (w[s] - kini[s]) * k;
      });
      kini.arah.lerp(arahTuju.fromArray(w.arah), k);
      hemi.color.copy(kini.langit);
      hemi.groundColor.copy(kini.tanah);
      hemi.intensity = kini.ambien;
      P.matahari.color.copy(kini.surya);
      P.matahari.intensity = kini.terang;
      P.matahari.position.copy(kini.arah);
      lampu.emissiveIntensity = kini.nyala * 1.5;
      hangat.forEach(function (c) {
        c.intensity = kini.nyala * 1.1;
      });

      malam += ((pilih === 1 ? 1 : 0) - malam) * Math.min(1, dt * 1.6);
      kertas.opacity = malam;
      lampion.forEach(function (l, i) {
        l.visible = malam > 0.02;
        var naik = (l.userData.mulai + t * l.userData.laju) % 1;
        l.position.set(
          l.userData.x + Math.sin(t * 0.6 + i) * 0.08,
          0.5 + naik * 1.9,
          l.userData.z,
        );
        /* mengecil di awal dan akhir, supaya tidak muncul tiba-tiba */
        l.scale.setScalar(Math.max(0.001, Math.min(1, naik * 6, (1 - naik) * 5)));
      });

      baling.rotation.z -= dt * 0.7;
      terjun.material.opacity = 0.8 + Math.sin(t * 7) * 0.05;
      dunia.rotation.y = 0.38 + Math.sin(t * 0.25) * 0.12 + putar + P.mx * 0.18;
      dunia.position.y = 0.12 + Math.sin(t * 1.1) * 0.04;

      var naik2 = 0.42 + tekuk + P.my * 0.05;
      var d = Math.max(9.6, 2.75 / (0.249 * P.aspek));
      P.cam.position.set(0, Math.sin(naik2) * d, Math.cos(naik2) * d);
      P.cam.lookAt(0, 0.12, 0);
    }
  }

  window.PortoDunia = { pulau: pulau };
})();
