/* porto-kopi.js — racik minuman 3D di halaman Warkop Konco. Mesinnya model Blender
   (assets/3d/kopi.glb); gelas dan isinya digambar di sini. Warna bahan sama dengan
   yang dipakai di aplikasinya. */
(function () {
  "use strict";
  var T = window.THREE,
    U = window.PortoUmum;
  if (!T || !U) return;

  /* porsi: tebal lapisan; aduk: warna setelah tercampur; kuat: seberapa pekat */
  var BAHAN = {
    aren: {
      en: "Palm sugar",
      id: "Gula aren",
      warna: "#5A2D19",
      aduk: "#8A4A24",
      porsi: 1,
      kuat: 2.5,
    },
    susu: { en: "Milk", id: "Susu", warna: "#F3E6D0", porsi: 3, kuat: 1 },
    espresso: {
      en: "Espresso",
      id: "Espresso",
      warna: "#35201A",
      aduk: "#6A3A1E",
      porsi: 2,
      kuat: 2.2,
    },
    matcha: { en: "Matcha", id: "Matcha", warna: "#8DB36B", porsi: 2, kuat: 2 },
    cokelat: {
      en: "Chocolate",
      id: "Cokelat",
      warna: "#6B3A22",
      porsi: 2,
      kuat: 2.2,
    },
    boba: { en: "Boba", id: "Boba", warna: "#2B1A14", boba: true },
    krim: {
      en: "Whipped cream",
      id: "Krim kocok",
      warna: "#FFF3DF",
      krim: true,
    },
  };
  /* diputar sendiri selama belum disentuh */
  var RESEP = [
    ["boba", "aren", "susu", "espresso"],
    ["matcha", "susu", "krim"],
    ["boba", "cokelat", "susu", "krim"],
  ];
  var TEKS = {
    en: {
      kosong: "Build your own drink",
      aduk: "Stir",
      ulang: "Empty glass",
      penuh: "The glass is full",
      isi: "Pour a drink first",
      membuang: "Emptying the glass",
      diaduk: "stirred",
    },
    id: {
      kosong: "Racik minumanmu",
      aduk: "Aduk",
      ulang: "Kosongkan",
      penuh: "Gelasnya sudah penuh",
      isi: "Tuang minuman dulu",
      membuang: "Mengosongkan gelas",
      diaduk: "sudah diaduk",
    },
  };

  var DASAR = 0.25, // tinggi dasar bagian dalam gelas
    TINGGI = 1.36,
    SATU = 0.15, // tinggi satu porsi
    CORONG = 2.12;
  function jari(h) {
    return 0.36 + 0.13 * (h / TINGGI);
  }
  function jepit(v) {
    return Math.max(0, Math.min(1, v));
  }

  function racik(kepala) {
    var wadah = U.elemen("div", "porto-racik");
    var tiga = U.elemen("div", "porto-racik-3d");
    var info = U.elemen("p", "porto-racik-info mono");
    info.setAttribute("aria-live", "polite");
    var baris = U.elemen("div", "porto-racik-tombol");
    wadah.append(tiga, info, baris);
    kepala.style.position = "relative";
    kepala.classList.add("porto-ada-racik");
    kepala.appendChild(wadah);

    var tombol = {};
    Object.keys(BAHAN).forEach(function (k) {
      var b = U.elemen("button");
      b.type = "button";
      var titik = U.elemen("i");
      titik.style.background = BAHAN[k].warna;
      b.append(titik, U.elemen("span"));
      b.addEventListener("click", function () {
        ambilAlih(k);
        antre(k);
      });
      tombol[k] = b;
      baris.appendChild(b);
    });
    ["aduk", "ulang"].forEach(function (k) {
      var b = U.elemen("button", "aksi");
      b.type = "button";
      b.appendChild(U.elemen("span"));
      b.addEventListener("click", function () {
        ambilAlih(k);
        antre(k);
      });
      tombol[k] = b;
      baris.appendChild(b);
    });

    var P = U.panggung(tiga, {
      fov: 30,
      ambien: 0.55,
      terang: 0.9,
      bayangan: 3,
      gambar: gambar,
    });
    var semua = new T.Group();
    P.scene.add(semua);

    /* ---------- mesin dari Blender ---------- */
    var merek = U.kanvas(768, 192, false);
    function lukisMerek() {
      var x = merek.x;
      x.fillStyle = "#2f7d32";
      x.fillRect(0, 0, 768, 192);
      x.fillStyle = "#f3e6d0";
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.font = '400 120px "Bebas Neue", Impact, sans-serif';
      x.fillText("WARKOP KONCO", 384, 102);
      merek.t.needsUpdate = true;
    }
    lukisMerek();
    if (document.fonts) document.fonts.ready.then(lukisMerek);
    new T.GLTFLoader().load(
      "../assets/3d/kopi.glb",
      function (gltf) {
        gltf.scene.traverse(function (o) {
          if (!o.isMesh) return;
          if (o.name === "layar_merek")
            o.material = new T.MeshBasicMaterial({ map: merek.t });
          else o.castShadow = o.receiveShadow = true;
        });
        semua.add(gltf.scene);
        tiga.classList.add("siap");
      },
      undefined,
      function (e) {
        console.warn("Model kopi gagal dimuat:", e.message || e);
      },
    );

    /* ---------- gelas ---------- */
    var isi = new T.Group(),
      gelas = new T.Group();
    semua.add(isi, gelas);
    var kaca = new T.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.05,
      metalness: 0.2,
      transparent: true,
      opacity: 0.16,
      side: T.DoubleSide,
      depthWrite: false,
    });
    var bentuk = [
      [0.001, 0.215],
      [0.37, 0.215],
      [0.39, 0.24],
      [0.52, DASAR + TINGGI + 0.12],
    ].map(function (p) {
      return new T.Vector2(p[0], p[1]);
    });
    var badan = new T.Mesh(new T.LatheGeometry(bentuk, 72), kaca);
    badan.renderOrder = 3;
    var bibir = new T.Mesh(
      new T.TorusGeometry(0.52, 0.014, 12, 72),
      new T.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.1,
        transparent: true,
        opacity: 0.6,
      }),
    );
    bibir.rotation.x = Math.PI / 2;
    bibir.position.y = DASAR + TINGGI + 0.12;
    gelas.add(badan, bibir);
    var sedotan = new T.Mesh(
      new T.CylinderGeometry(0.035, 0.035, 1.85, 20),
      U.bahan("#57b44a", { kasar: 0.35 }),
    );
    sedotan.castShadow = true;
    gelas.add(sedotan);

    /* ---------- aliran tuang ---------- */
    var aliran = new T.Mesh(
      new T.CylinderGeometry(0.032, 0.045, 1, 16),
      U.bahan("#ffffff", { kasar: 0.25 }),
    );
    aliran.visible = false;
    semua.add(aliran);

    /* ---------- boba dan krim ---------- */
    var bolaBoba = new T.SphereGeometry(0.075, 20, 14);
    var bahanBoba = U.bahan("#2B1A14", { kasar: 0.2 });
    var boba = [];
    var krim = new T.Group();
    var bahanKrim = U.bahan("#FFF3DF", { kasar: 0.7 });
    [
      [0, 0.07, 0, 0.27],
      [0.24, 0.04, 0.05, 0.17],
      [-0.23, 0.04, 0.08, 0.18],
      [0.05, 0.04, -0.24, 0.17],
      [-0.06, 0.04, 0.25, 0.16],
      [0.17, 0.05, -0.15, 0.17],
      [-0.17, 0.05, -0.16, 0.16],
      [0.02, 0.23, 0.02, 0.18],
      [0.0, 0.36, 0.0, 0.09],
    ].forEach(function (p) {
      var m = new T.Mesh(new T.SphereGeometry(p[3], 24, 18), bahanKrim);
      m.position.set(p[0], p[1], p[2]);
      m.scale.y = 0.75;
      m.castShadow = true;
      krim.add(m);
    });
    krim.visible = false;
    semua.add(krim);

    /* garis pusaran di permukaan, hanya tampak saat diaduk */
    var pusaran = new T.Group();
    var bahanPusar = new T.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    [
      [0.13, 0],
      [0.23, 2.1],
      [0.32, 4.2],
    ].forEach(function (a) {
      var m = new T.Mesh(
        new T.TorusGeometry(a[0], 0.012, 8, 48, Math.PI * 1.2),
        bahanPusar,
      );
      m.rotation.set(-Math.PI / 2, 0, a[1]);
      pusaran.add(m);
    });
    pusaran.visible = false;
    semua.add(pusaran);

    /* ---------- keadaan ---------- */
    var lapisan = [], // {k, tinggi, kini, mesh, warna}
      daftar = [], // nama bahan yang sudah masuk
      antrean = [],
      jalan = null, // aksi yang sedang berlangsung
      otomatis = true,
      resepKe = 0,
      tunggu = 0.6,
      penuh = false,
      aduk = 0,
      diaduk = false,
      pesan = "", // kalimat sementara pengganti daftar bahan
      bahasa = "";

    function terisi() {
      return lapisan.reduce(function (n, l) {
        return n + l.kini;
      }, 0);
    }
    function antre(k) {
      /* mengosongkan langsung berjalan, tidak menunggu antrean */
      if (k === "ulang") return buang();
      if (antrean.length < 6) antrean.push(k);
    }
    /* sentuhan pertama: hentikan demo. Bahan baru mulai dari gelas kosong,
       sedangkan aduk dan kosongkan bekerja pada minuman yang sedang tampil. */
    function ambilAlih(k) {
      if (!otomatis) return;
      otomatis = false;
      antrean = [];
      if (k === "aduk" || k === "ulang") return;
      jalan = null;
      kosongkan();
    }
    function buang() {
      antrean = [];
      jalan = null;
      if (!lapisan.length && !boba.length && !krim.visible) return kosongkan();
      lapisan.forEach(function (l) {
        l.penuhnya = l.kini;
      });
      pesan = "membuang";
      jalan = { k: "buang", u: 0, lama: 1.4 };
      tulis();
    }
    function kosongkan() {
      lapisan.forEach(function (l) {
        isi.remove(l.mesh);
        l.mesh.geometry.dispose();
        l.mesh.material.dispose();
      });
      boba.forEach(function (b) {
        isi.remove(b.mesh);
      });
      lapisan = [];
      boba = [];
      daftar = [];
      krim.visible = false;
      krim.userData.sejak = 0;
      aliran.visible = false;
      penuh = false;
      diaduk = false;
      pesan = "";
      tulis();
    }
    function tulis() {
      var t = TEKS[U.bahasa()];
      var isian = daftar
        .map(function (k) {
          return BAHAN[k][U.bahasa()];
        })
        .join(" + ");
      info.textContent = pesan
        ? t[pesan]
        : penuh
          ? t.penuh
          : !daftar.length
            ? t.kosong
            : isian + (diaduk ? " (" + t.diaduk + ")" : "");
    }

    function mulaiAksi(k) {
      pesan = "";
      if (k === "aduk") {
        if (!lapisan.length) {
          pesan = "isi";
          tulis();
          return;
        }
        var total = new T.Color(0, 0, 0),
          bobot = 0;
        function campur(hex, w) {
          var c = U.warna(hex);
          total.r += c.r * w;
          total.g += c.g * w;
          total.b += c.b * w;
          bobot += w;
        }
        lapisan.forEach(function (l) {
          var b = BAHAN[l.k];
          campur(b.aduk || b.warna, l.kini * b.kuat);
        });
        /* krim kocok ikut larut */
        if (krim.visible) campur(BAHAN.krim.warna, 0.35);
        total.multiplyScalar(1 / bobot);
        lapisan.forEach(function (l) {
          l.awal = l.mesh.material.color.clone();
          l.tujuan = total;
        });
        penuh = false;
        diaduk = true;
        tulis();
        jalan = { k: k, u: 0, lama: 2.4 };
        return;
      }
      diaduk = false;
      var b = BAHAN[k];
      if (b.boba) {
        if (boba.length >= 36) return;
        for (var i = 0; i < 18; i++) {
          var n = boba.length;
          var m = new T.Mesh(bolaBoba, bahanBoba);
          /* ditempel ke dinding gelas supaya terlihat dari luar */
          var lantai = Math.floor(n / 9),
            sudut = (n / 9) * Math.PI * 2 + lantai * 0.35,
            r = jari(0.05 + lantai * 0.115) - 0.048;
          isi.add(m);
          boba.push({
            mesh: m,
            x: Math.cos(sudut) * r,
            z: Math.sin(sudut) * r,
            y: DASAR + 0.07 + lantai * 0.115,
            tunda: i * 0.06,
            u: 0,
          });
          m.visible = false;
        }
        jalan = { k: k, u: 0, lama: 1.5 };
      } else if (b.krim) {
        if (krim.visible) return;
        krim.visible = true;
        jalan = { k: k, u: 0, lama: 0.9 };
      } else {
        var sisa = TINGGI - terisi();
        if (sisa < SATU * 0.6) {
          penuh = true;
          tulis();
          return;
        }
        var mesh = new T.Mesh(
          new T.BufferGeometry(),
          U.bahan(b.warna, { kasar: 0.35 }),
        );
        mesh.castShadow = true;
        isi.add(mesh);
        var l = {
          k: k,
          tinggi: Math.min(b.porsi * SATU, sisa),
          kini: 0,
          mesh: mesh,
        };
        lapisan.push(l);
        aliran.material.color.copy(U.warna(b.warna));
        jalan = { k: k, u: 0, lama: 0.5 + b.porsi * 0.22, lapis: l };
      }
      penuh = false;
      if (daftar.indexOf(k) < 0) daftar.push(k);
      tulis();
    }

    function bentukLapisan() {
      var bawah = 0;
      lapisan.forEach(function (l) {
        var h = Math.max(l.kini, 0.001);
        if (l.dibuat !== bawah + "|" + h) {
          l.dibuat = bawah + "|" + h;
          l.mesh.geometry.dispose();
          l.mesh.geometry = new T.CylinderGeometry(
            jari(bawah + h),
            jari(bawah),
            h,
            64,
          );
          l.mesh.position.y = DASAR + bawah + h / 2;
        }
        bawah += h;
      });
    }

    /* demo otomatis: tuang satu resep, aduk, kosongkan, lalu resep berikutnya */
    function demo(dt) {
      if (jalan || antrean.length) return;
      tunggu -= dt;
      if (tunggu > 0) return;
      if (daftar.length) {
        buang();
        tunggu = 0.6;
      } else {
        antrean = RESEP[resepKe++ % RESEP.length].concat("aduk");
        tunggu = 2.4;
      }
    }

    function gambar(t, dt) {
      if (U.bahasa() !== bahasa) {
        bahasa = U.bahasa();
        Object.keys(BAHAN).forEach(function (k) {
          tombol[k].lastChild.textContent = BAHAN[k][bahasa];
        });
        tombol.aduk.lastChild.textContent = TEKS[bahasa].aduk;
        tombol.ulang.lastChild.textContent = TEKS[bahasa].ulang;
        tulis();
      }
      if (otomatis) demo(dt);
      if (!jalan && antrean.length) mulaiAksi(antrean.shift());

      aliran.visible = false;
      var goyang = 0,
        susut = 1; // ukuran krim dan boba saat larut atau dibuang
      if (jalan) {
        jalan.u += dt;
        var p = jepit(jalan.u / jalan.lama);
        if (jalan.lapis) {
          jalan.lapis.kini = jalan.lapis.tinggi * jepit((p - 0.12) / 0.76);
          /* ujung aliran turun, lalu pangkalnya menyusul saat selesai */
          var permukaan = DASAR + terisi();
          var atas = CORONG - (CORONG - permukaan) * jepit((p - 0.86) / 0.14);
          var ujung = CORONG - (CORONG - permukaan) * jepit(p / 0.12);
          aliran.visible = atas - ujung > 0.01;
          aliran.scale.set(
            1 + Math.sin(t * 40) * 0.08,
            Math.max(0.001, atas - ujung),
            1,
          );
          aliran.position.y = (atas + ujung) / 2;
        } else if (jalan.k === "aduk") {
          goyang = jepit(p / 0.15) * jepit((1 - p) / 0.2);
          var maju = dt * 11 * goyang;
          aduk += maju;
          lapisan.forEach(function (l) {
            l.mesh.material.color
              .copy(l.awal)
              .lerp(l.tujuan, jepit((p - 0.1) / 0.75));
          });
          /* boba ikut terbawa pusaran */
          var c = Math.cos(maju * 0.6),
            sn = Math.sin(maju * 0.6);
          boba.forEach(function (b) {
            var x = b.x * c - b.z * sn;
            b.z = b.x * sn + b.z * c;
            b.x = x;
          });
          susut = 1 - jepit(p / 0.7);
        } else if (jalan.k === "buang") {
          var tersisa = 1 - p * p * (3 - 2 * p);
          lapisan.forEach(function (l) {
            l.kini = l.penuhnya * tersisa;
          });
          boba.forEach(function (b) {
            b.mesh.scale.setScalar(jepit(tersisa * 1.7));
          });
          susut = tersisa;
        }
        if (p >= 1) {
          if (jalan.k === "buang") kosongkan();
          else if (jalan.k === "aduk") krim.visible = false;
          jalan = null;
        }
      }
      bentukLapisan();
      lapisan.forEach(function (l) {
        l.mesh.visible = l.kini > 0.004;
      });

      boba.forEach(function (b) {
        if (b.tunda > 0) {
          b.tunda -= dt;
          return;
        }
        b.u = jepit(b.u + dt * 1.8);
        b.mesh.visible = true;
        var jatuh = b.u * b.u;
        b.mesh.position.set(
          b.x * jepit(b.u * 3),
          CORONG - (CORONG - b.y) * jatuh,
          b.z * jepit(b.u * 3),
        );
      });
      if (krim.visible) {
        krim.userData.sejak = jepit((krim.userData.sejak || 0) + dt * 1.6);
        var s = krim.userData.sejak;
        var muncul =
          (1 + 2.4 * Math.pow(s - 1, 3) + 1.4 * Math.pow(s - 1, 2)) * susut;
        krim.position.y = DASAR + terisi();
        var lebar = jari(terisi()) / 0.44;
        krim.scale.set(lebar * muncul, muncul, lebar * muncul);
      }
      pusaran.visible = goyang > 0.01;
      pusaran.position.y = DASAR + terisi() + 0.012;
      pusaran.rotation.y = -aduk;
      pusaran.scale.setScalar(jari(terisi()) / 0.43);
      bahanPusar.opacity = goyang * 0.75;
      /* sedotan berputar mengaduk, lalu kembali bersandar */
      var diam = 1 - goyang;
      sedotan.position.set(
        0.16 * diam + Math.cos(aduk) * 0.17 * goyang,
        DASAR + 0.98 + goyang * 0.06,
        -0.05 * diam + Math.sin(aduk) * 0.17 * goyang,
      );
      sedotan.rotation.set(
        Math.sin(aduk) * 0.2 * goyang,
        0,
        -0.17 * diam - Math.cos(aduk) * 0.2 * goyang,
      );

      semua.rotation.y = P.mx * 0.35 + Math.sin(t * 0.4) * 0.07;
      var d = Math.max(7.4, 3.7 / (0.536 * P.aspek));
      P.cam.position.set(0, 1.55 + d * 0.2, d * 0.98);
      P.cam.lookAt(0, 1.5, 0);
    }
  }

  window.PortoKopi = { racik: racik };
})();
