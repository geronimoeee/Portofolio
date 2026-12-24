/* porto-fitur.js — tiga mainan 3D di halaman utama:
   kota skill, mesin arcade pemilih project, dan printer struk. */
(function () {
  "use strict";
  var T = window.THREE,
    U = window.PortoUmum;
  if (!T || !U) return;
  var BB = '"Bebas Neue", Impact, sans-serif';
  var MONO = '"JetBrains Mono", Consolas, monospace';

  function acak(a, b) {
    return a + Math.random() * (b - a);
  }
  function kotakBulat(x, a, b, w, h, r) {
    x.beginPath();
    if (x.roundRect) x.roundRect(a, b, w, h, r);
    else x.rect(a, b, w, h);
  }

  /* ================================================== kota skill */
  function kota() {
    var grid = document.getElementById("stackGrid");
    var data = window.STACK;
    if (!grid || !data) return;
    var wadah = U.elemen("div", "porto-kota");
    var ket = U.elemen("p", "porto-ket mono");
    ket.setAttribute("aria-live", "polite");
    wadah.appendChild(ket);
    grid.parentNode.insertBefore(wadah, grid);

    var P = U.panggung(wadah, {
      fov: 28,
      ambien: 0.35,
      terang: 0.7,
      gambar: gambar,
      bayangan: 10,
    });
    var dunia = new T.Group();
    P.scene.add(dunia);

    var WARNA = { be: "#14d9c1", data: "#9473ff", tools: "#ff9442" };
    function warnaCss(k) {
      return WARNA[k] || "rgb(" + U.rgb().join(",") + ")";
    }

    /* tanah dan jalan */
    var peta = U.kanvas(1024, 768);
    var x = peta.x;
    x.fillStyle = "#15171d";
    x.fillRect(0, 0, 1024, 768);
    x.strokeStyle = "#262a34";
    x.lineWidth = 34;
    /* di layar sempit kotanya disusun memanjang ke belakang supaya tetap terbaca */
    var sempit = window.innerWidth < 700;
    var LEBAR = sempit ? 7.8 : 12.6,
      DALAM = sempit ? 11 : 9.2;
    var JALAN = sempit ? [-2.85, -0.95, 0.95, 2.85, 4.75] : [-1.9, 0, 1.9, 3.8];
    JALAN.forEach(function (z) {
      var py = ((z + DALAM / 2) / DALAM) * 768;
      x.beginPath();
      x.moveTo(0, py);
      x.lineTo(1024, py);
      x.stroke();
    });
    x.strokeStyle = "#5a6070";
    x.lineWidth = 3;
    x.setLineDash([18, 16]);
    JALAN.forEach(function (z) {
      var py = ((z + DALAM / 2) / DALAM) * 768;
      x.beginPath();
      x.moveTo(0, py);
      x.lineTo(1024, py);
      x.stroke();
    });
    var tanah = new T.Mesh(
      new T.BoxGeometry(LEBAR, 0.3, DALAM),
      [0, 0, 1, 0, 0, 0].map(function (atas) {
        return atas
          ? new T.MeshStandardMaterial({ map: peta.t, roughness: 0.9 })
          : U.bahan(0x0e0f13);
      }),
    );
    tanah.position.y = -0.15;
    tanah.receiveShadow = true;
    dunia.add(tanah);

    /* urutkan: yang paling mahir paling belakang supaya tidak menutupi */
    var urutan = data
      .map(function (s, i) {
        return i;
      })
      .sort(function (a, b) {
        return data[b].lv - data[a].lv || a - b;
      });
    var BARIS = sempit ? [4, 4, 4, 4, 4] : [6, 6, 6, 4];
    var gedung = [],
      badan = [];
    var n = 0;
    BARIS.forEach(function (isi, b) {
      for (var k = 0; k < isi && n < urutan.length; k++, n++)
        buatGedung(
          urutan[n],
          (k - (isi - 1) / 2) * (sempit ? 1.7 : 1.9) + (b % 2 ? 0.35 : -0.35),
          (sempit ? -3.8 : -2.85) + b * 1.9,
        );
    });

    function jendela(g) {
      var c = g.muka.x;
      c.fillStyle = "#1c202b";
      c.fillRect(0, 0, 96, g.muka.h);
      var w = warnaCss(g.s.c);
      g.lampu.forEach(function (baris, j) {
        baris.forEach(function (nyala, i) {
          c.fillStyle = nyala ? w : "#2d3342";
          c.fillRect(9 + i * 21, 10 + j * 24, 14, 15);
        });
      });
      g.muka.t.needsUpdate = true;
    }
    function buatGedung(i, px, pz) {
      var s = data[i];
      var tinggi = [0, 0.85, 1.65, 2.6][s.lv] + (i % 3) * 0.12;
      var baris = Math.max(2, Math.round(tinggi * 3.4));
      var g = {
        s: s,
        i: i,
        tinggi: tinggi,
        muka: U.kanvas(96, baris * 24 + 10),
        lampu: [],
      };
      for (var j = 0; j < baris; j++)
        g.lampu.push(
          [0, 1, 2, 3].map(function () {
            return Math.random() < 0.45;
          }),
        );
      jendela(g);
      g.sisi = new T.MeshStandardMaterial({
        map: g.muka.t,
        emissive: 0xffffff,
        emissiveMap: g.muka.t,
        emissiveIntensity: 0.65,
        roughness: 0.6,
      });
      g.atap = U.bahan(0x2a2f3c);
      var geo = new T.BoxGeometry(0.86, tinggi, 0.86);
      geo.translate(0, tinggi / 2, 0);
      var m = new T.Mesh(geo, [g.sisi, g.sisi, g.atap, g.atap, g.sisi, g.sisi]);
      m.castShadow = m.receiveShadow = true;
      m.userData.g = g;
      var puncak = new T.Group();
      var pinggir = new T.Mesh(
        new T.BoxGeometry(0.94, 0.07, 0.94),
        new T.MeshBasicMaterial(),
      );
      g.pinggir = pinggir.material;
      puncak.add(pinggir);
      if (s.lv === 3) {
        var tiang = new T.Mesh(
          new T.CylinderGeometry(0.015, 0.025, 0.5, 8),
          U.bahan(0xb9bfca, { logam: 0.8, kasar: 0.3 }),
        );
        tiang.position.y = 0.28;
        puncak.add(tiang);
        g.suar = new T.Mesh(
          new T.SphereGeometry(0.05, 10, 8),
          new T.MeshBasicMaterial({ color: 0xff4455 }),
        );
        g.suar.position.y = 0.55;
        puncak.add(g.suar);
      } else if (s.lv === 2) {
        var kotakAtap = new T.Mesh(
          new T.BoxGeometry(0.34, 0.16, 0.34),
          U.bahan(0x4a5163),
        );
        kotakAtap.position.set(0.12, 0.1, -0.1);
        puncak.add(kotakAtap);
      }
      var tempat = new T.Group();
      tempat.position.set(px, 0, pz);
      tempat.add(m, puncak);
      /* papan nama */
      var label = U.kanvas(384, 96);
      var l = label.x;
      l.font = "400 54px " + BB;
      var lebar = Math.min(370, l.measureText(s.n.toUpperCase()).width + 44);
      l.fillStyle = "rgba(8,9,12,.88)";
      kotakBulat(l, 192 - lebar / 2, 12, lebar, 72, 36);
      l.fill();
      l.fillStyle = "#f4f4ec";
      l.textAlign = "center";
      l.textBaseline = "middle";
      l.fillText(s.n.toUpperCase(), 192, 52, 340);
      var sprite = new T.Sprite(
        new T.SpriteMaterial({
          map: label.t,
          transparent: true,
          depthTest: false,
        }),
      );
      sprite.renderOrder = 2;
      tempat.add(sprite);
      g.mesh = m;
      g.puncak = puncak;
      g.label = sprite;
      g.skala = 0.01;
      dunia.add(tempat);
      gedung.push(g);
      badan.push(m);
    }

    /* mobil lalu-lalang */
    var mobil = [];
    for (var c = 0; c < 12; c++) {
      var m = new T.Mesh(
        new T.BoxGeometry(0.34, 0.12, 0.17),
        new T.MeshBasicMaterial({
          color: U.warna(["#ffd23f", "#ff5a6e", "#dfe6ff", "#14d9c1"][c % 4]),
        }),
      );
      m.userData = {
        v: acak(0.7, 1.6) * (c % 2 ? 1 : -1),
        x: acak(-LEBAR / 2, LEBAR / 2),
      };
      m.position.set(m.userData.x, 0.09, JALAN[c % 4] + (c % 2 ? 0.09 : -0.09));
      dunia.add(m);
      mobil.push(m);
    }

    function warnaiUlang() {
      gedung.forEach(function (g) {
        jendela(g);
        g.pinggir.color.set(U.warna(warnaCss(g.s.c)));
      });
    }
    warnaiUlang();
    new MutationObserver(function () {
      setTimeout(warnaiUlang, 40);
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    var sorot = null,
      putar = 0,
      tarik = false,
      mulai = 0,
      kedip = 0,
      bahasaKet = "";
    function tulisKet() {
      var id = U.bahasa() === "id";
      if (sorot)
        ket.textContent =
          sorot.s.n +
          " — " +
          (id ? sorot.s.r_id : sorot.s.r) +
          " (" +
          (id ? "tingkat " : "level ") +
          sorot.s.lv +
          "/3)";
      else
        ket.textContent = id
          ? "Makin tinggi gedungnya, makin mahir. Geser untuk memutar, klik gedung untuk detail."
          : "The taller the building, the stronger the skill. Drag to rotate, click a building for details.";
    }
    function cari(e) {
      var k = P.kena(e, badan);
      return k ? k.object.userData.g : null;
    }
    wadah.addEventListener("pointermove", function (e) {
      if (tarik) return;
      var g = cari(e);
      if (g !== sorot) {
        sorot = g;
        wadah.style.cursor = g ? "pointer" : "grab";
        tulisKet();
      }
    });
    wadah.addEventListener("pointerleave", function () {
      sorot = null;
      tulisKet();
    });
    U.sentuh(
      wadah,
      function (e) {
        var g = cari(e);
        if (!g) return;
        sorot = g;
        tulisKet();
        var kartu = [].filter.call(
          document.querySelectorAll(".sk-card"),
          function (k) {
            var h = k.querySelector("h3, h4");
            return h && h.textContent.trim() === g.s.n;
          },
        )[0];
        if (!kartu) return;
        if (window.portoLenis)
          window.portoLenis.scrollTo(kartu, { offset: -140 });
        else kartu.scrollIntoView({ behavior: "smooth", block: "center" });
        kartu.classList.add("porto-sorot");
        setTimeout(function () {
          kartu.classList.remove("porto-sorot");
        }, 2200);
      },
      function (dx) {
        tarik = Math.abs(dx) > 1 || tarik;
        putar = Math.max(-1.1, Math.min(1.1, putar + dx * 0.006));
      },
      function () {
        tarik = false;
      },
    );

    function gambar(t, dt) {
      if (!mulai) mulai = t;
      if (bahasaKet !== U.bahasa()) {
        bahasaKet = U.bahasa();
        tulisKet();
      }
      var pilih = window.curSkillTab || "all";
      gedung.forEach(function (g, urut) {
        var cocok = pilih === "all" || g.s.c === pilih;
        var tuju = t - mulai < urut * 0.05 ? 0.01 : cocok ? 1 : 0.1;
        g.skala += (tuju - g.skala) * Math.min(1, dt * 7);
        g.mesh.scale.y = g.skala;
        var atas = g.tinggi * g.skala;
        g.puncak.position.y = atas + 0.03;
        g.puncak.visible = g.skala > 0.5;
        var disorot = g === sorot;
        g.label.position.y =
          atas + (g.s.lv === 3 ? 0.88 : 0.48) + (disorot ? 0.12 : 0);
        g.label.scale.set(disorot ? 2.1 : 1.5, disorot ? 0.52 : 0.375, 1);
        g.label.material.opacity = cocok ? Math.min(1, g.skala * 1.3) : 0;
        g.sisi.emissiveIntensity = cocok ? (disorot ? 1.25 : 0.65) : 0.1;
        if (g.suar) g.suar.visible = Math.sin(t * 3 + urut) > 0;
      });
      if (t - kedip > 0.12) {
        kedip = t;
        var g = gedung[(Math.random() * gedung.length) | 0];
        var j = (Math.random() * g.lampu.length) | 0,
          i = (Math.random() * 4) | 0;
        g.lampu[j][i] = !g.lampu[j][i];
        jendela(g);
      }
      mobil.forEach(function (m) {
        m.position.x += m.userData.v * dt;
        var tepi = LEBAR / 2 - 0.2;
        if (m.position.x > tepi) m.position.x = -tepi;
        if (m.position.x < -tepi) m.position.x = tepi;
      });
      dunia.rotation.y = putar + Math.sin(t * 0.22) * 0.13 + P.mx * 0.06;
      var d = Math.max(20.5, (sempit ? 8.4 : 14.2) / (0.5 * P.aspek));
      var e = sempit ? 0.78 : 0.66;
      P.cam.position.set(0, 0.8 + Math.sin(e) * d, Math.cos(e) * d);
      P.cam.lookAt(0, 0.8, 0);
    }
  }

  /* ================================================== mesin arcade */
  function arcade() {
    var grid = document.getElementById("grid");
    var proyek = window.PROJ;
    if (!grid || !proyek || !proyek.length) return;
    var wadah = U.elemen("div", "porto-arcade");
    wadah.tabIndex = 0;
    wadah.setAttribute("role", "group");
    wadah.setAttribute("aria-label", "Arcade project picker");
    var ket = U.elemen("p", "porto-arcade-ket mono");
    var tombol = U.elemen("div", "porto-tombol");
    var bKiri = U.elemen("button", "btn mono", "◀");
    var bMain = U.elemen("button", "btn r mono", "PLAY");
    var bKanan = U.elemen("button", "btn mono", "▶");
    bKiri.type = bMain.type = bKanan.type = "button";
    bKiri.setAttribute("aria-label", "Previous project");
    bKanan.setAttribute("aria-label", "Next project");
    tombol.append(bKiri, bMain, bKanan);
    grid.parentNode.insertBefore(wadah, grid);
    grid.parentNode.insertBefore(ket, grid);
    grid.parentNode.insertBefore(tombol, grid);

    var P = U.panggung(wadah, {
      fov: 30,
      ambien: 0.4,
      terang: 0.7,
      gambar: gambar,
    });
    var layar = U.kanvas(800, 604, false),
      papan = U.kanvas(880, 240, false);
    var gambarProyek = proyek.map(function (p) {
      var g = new Image();
      if (location.protocol !== "file:") g.src = p.img;
      return g;
    });

    var pilih = 0,
      geser = 0,
      arah = 1,
      muat = 0,
      sentuhTerakhir = -99,
      kini = 0,
      model = null,
      bagian = {},
      tekan = {},
      miring = 0;

    var lampuBawah = new T.PointLight(U.aksen(), 1.2, 7);
    lampuBawah.position.set(0, 0.4, 1.6);
    P.scene.add(lampuBawah);
    var kilauLayar = new T.PointLight(0x9fb8ff, 0.7, 4);
    kilauLayar.position.set(0, 1.9, 0.7);
    P.scene.add(kilauLayar);

    var alas = U.kanvas(256, 256);
    var gr = alas.x.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,.55)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    alas.x.fillStyle = gr;
    alas.x.fillRect(0, 0, 256, 256);
    var lantai = new T.Mesh(
      new T.PlaneGeometry(3.2, 3.2),
      new T.MeshBasicMaterial({
        map: alas.t,
        color: U.aksen(),
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    );
    lantai.rotation.x = -Math.PI / 2;
    P.scene.add(lantai);

    U.muatBenda("", wadah).then(function (gltf) {
      model = U.ambil(gltf, "arcade");
      model.traverse(function (o) {
        if (o.name === "arcade_layar")
          o.material = new T.MeshBasicMaterial({ map: layar.t });
        if (o.name === "arcade_papan")
          o.material = new T.MeshBasicMaterial({ map: papan.t });
        if (/^arcade_(stik|tombol)/.test(o.name)) {
          bagian[o.name] = o;
          o.userData.asal = o.position.clone();
        }
      });
      P.scene.add(model);
      lukisPapan();
    });

    function lukisPapan() {
      var x = papan.x,
        w = "rgb(" + U.rgb().join(",") + ")";
      x.fillStyle = "#12082e";
      x.fillRect(0, 0, 880, 240);
      x.strokeStyle = w;
      x.lineWidth = 10;
      x.strokeRect(14, 14, 852, 212);
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.font = "400 150px " + BB;
      x.fillStyle = "#7d5cf0";
      x.fillText("KAKA ARCADE", 446, 134, 800);
      x.fillStyle = w;
      x.fillText("KAKA ARCADE", 440, 128, 800);
      papan.t.needsUpdate = true;
    }

    function lukisLayar(t) {
      var x = layar.x,
        id = U.bahasa() === "id",
        w = "rgb(" + U.rgb().join(",") + ")",
        p = proyek[pilih];
      x.fillStyle = "#0b0b16";
      x.fillRect(0, 0, 800, 604);
      x.textAlign = "center";
      x.textBaseline = "alphabetic";
      if (muat) {
        var f = Math.min(1, (t - muat) / 1);
        x.fillStyle = w;
        x.font = "400 80px " + BB;
        x.fillText(
          (id ? "MEMUAT " : "LOADING ") + p.n.toUpperCase(),
          400,
          270,
          740,
        );
        x.strokeStyle = w;
        x.lineWidth = 6;
        x.strokeRect(150, 330, 500, 50);
        for (var i = 0; i < Math.floor(f * 16); i++)
          x.fillRect(162 + i * 30, 342, 22, 26);
      } else {
        x.fillStyle = w;
        x.font = "400 52px " + BB;
        x.fillText(id ? "PILIH PROJECT" : "SELECT PROJECT", 400, 62);
        var g = gambarProyek[pilih],
          dx = geser * arah * 760;
        x.save();
        x.beginPath();
        x.rect(40, 84, 720, 340);
        x.clip();
        x.fillStyle = "#1b1b2c";
        x.fillRect(40, 84, 720, 340);
        if (g.complete && g.naturalWidth) {
          var s = Math.max(720 / g.naturalWidth, 340 / g.naturalHeight);
          x.drawImage(
            g,
            400 - (g.naturalWidth * s) / 2 + dx,
            84,
            g.naturalWidth * s,
            g.naturalHeight * s,
          );
        }
        x.restore();
        x.strokeStyle = w;
        x.lineWidth = 5;
        x.strokeRect(40, 84, 720, 340);
        x.fillStyle = "#fff";
        x.font = "400 78px " + BB;
        x.fillText(p.n.toUpperCase(), 400 + dx * 0.4, 500);
        x.fillStyle = "#a7a9c4";
        x.font = "500 26px " + MONO;
        x.fillText(p.t.join("  /  "), 400 + dx * 0.25, 538);
        x.fillStyle = w;
        x.font = "400 38px " + BB;
        x.fillText("◀", 70, 500);
        x.fillText("▶", 730, 500);
        if (Math.floor(t * 2) % 2 === 0)
          x.fillText(
            id
              ? "TEKAN TOMBOL HIJAU UNTUK MASUK"
              : "PRESS THE GREEN BUTTON TO PLAY",
            400,
            586,
          );
      }
      x.fillStyle = "rgba(0,0,0,.2)";
      for (var y = 0; y < 604; y += 6) x.fillRect(0, y, 800, 2);
      layar.t.needsUpdate = true;
    }

    function ganti(d, dariOrang) {
      if (muat) return;
      pilih = (pilih + d + proyek.length) % proyek.length;
      arah = d;
      geser = 1;
      miring = -d * 0.5;
      tekan[d < 0 ? "arcade_tombol_kiri" : "arcade_tombol_kanan"] = 1;
      if (dariOrang) sentuhTerakhir = kini;
    }
    function mainkan() {
      if (muat) return;
      muat = kini || 0.01;
      tekan.arcade_tombol_main = 1;
      var url =
        "projects/" +
        proyek[pilih].n.toLowerCase().replace(/[^a-z0-9]+/g, "-") +
        ".html";
      setTimeout(function () {
        (
          window.portoPindah ||
          function (u) {
            location.href = u;
          }
        )(url);
      }, 1100);
    }
    bKiri.onclick = function () {
      ganti(-1, true);
    };
    bKanan.onclick = function () {
      ganti(1, true);
    };
    bMain.onclick = mainkan;
    wadah.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") ganti(-1, true);
      else if (e.key === "ArrowRight") ganti(1, true);
      else if (e.key === "Enter") mainkan();
      else return;
      e.preventDefault();
    });
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) muat = 0;
    });
    U.sentuh(wadah, function (e) {
      if (!model) return;
      var k = P.kena(e, [model]);
      if (!k) return;
      var o = k.object;
      while (o && !/^arcade_(layar|stik|tombol)/.test(o.name)) o = o.parent;
      if (!o) return;
      if (o.name === "arcade_tombol_kiri") ganti(-1, true);
      else if (o.name === "arcade_tombol_kanan" || o.name === "arcade_stik")
        ganti(1, true);
      else mainkan();
    });
    new MutationObserver(function () {
      setTimeout(function () {
        lukisPapan();
        lampuBawah.color.copy(U.aksen());
        lantai.material.color.copy(U.aksen());
      }, 40);
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    var lukisTerakhir = 0;
    function gambar(t, dt) {
      kini = t;
      /* mode pameran: berganti sendiri bila tidak disentuh */
      if (!muat && t - sentuhTerakhir > 5) {
        sentuhTerakhir = t - 1;
        ganti(1);
      }
      geser *= Math.pow(0.002, dt);
      if (t - lukisTerakhir > 0.033) {
        lukisTerakhir = t;
        lukisLayar(t);
        var label = U.bahasa() === "id" ? "MAIN" : "PLAY";
        if (bMain.textContent !== label) bMain.textContent = label;
        var petunjuk =
          U.bahasa() === "id"
            ? "Pilih project pakai panah, lalu tekan MAIN untuk membukanya."
            : "Pick a project with the arrows, then press PLAY to open it.";
        if (ket.textContent !== petunjuk) ket.textContent = petunjuk;
      }
      miring *= Math.pow(0.004, dt);
      if (model) {
        if (bagian.arcade_stik) bagian.arcade_stik.rotation.z = miring;
        for (var nama in tekan) {
          var o = bagian[nama];
          if (!o) continue;
          tekan[nama] = Math.max(0, tekan[nama] - dt * 4);
          o.position.copy(o.userData.asal);
          o.position.y -= tekan[nama] * 0.025;
          o.position.z -= tekan[nama] * 0.013;
        }
        model.rotation.y = P.mx * 0.3 + Math.sin(t * 0.4) * 0.04;
      }
      var d = Math.max(7.1, 2 / (0.536 * P.aspek));
      P.cam.position.set(0, 2.45, d);
      P.cam.lookAt(0, 1.45, 0);
    }
  }

  /* ================================================== printer struk */
  function struk() {
    var kartu = document.querySelector("main .ct");
    var bagian = kartu && kartu.parentNode;
    if (!kartu) return;
    var blok = U.elemen("div", "porto-struk");
    var wadah = U.elemen("div", "porto-struk-3d");
    var ket = U.elemen("p", "porto-ket mono");
    var tombol = U.elemen("div", "porto-tombol");
    var bSobek = U.elemen("button", "btn r mono");
    var bSimpan = U.elemen("button", "btn mono");
    bSobek.type = bSimpan.type = "button";
    var bCv = U.elemen("a", "btn mono");
    bCv.download = "";
    tombol.append(bSobek, bSimpan, bCv);
    blok.append(wadah, ket, tombol);
    bagian.insertBefore(blok, kartu);

    var P = U.panggung(wadah, {
      fov: 30,
      ambien: 0.5,
      terang: 0.75,
      gambar: gambar,
    });
    var kertas = U.kanvas(480, 960);
    var L = 3.2,
      N = 90;

    function lukis() {
      var x = kertas.x,
        id = U.bahasa() === "id";
      x.clearRect(0, 0, 480, 960);
      x.fillStyle = "#f7f4ea";
      x.beginPath();
      x.moveTo(0, 12);
      for (var i = 0; i <= 24; i++) x.lineTo(i * 20, i % 2 ? 0 : 12);
      x.lineTo(480, 948);
      for (var j = 24; j >= 0; j--) x.lineTo(j * 20, j % 2 ? 960 : 948);
      x.closePath();
      x.fill();
      x.fillStyle = "#1c1b18";
      var y = 96;
      function tengah(teks, font, jarak) {
        x.textAlign = "center";
        x.font = font;
        x.fillText(teks, 240, y, 420);
        y += jarak;
      }
      function baris(a, b) {
        x.font = "500 21px " + MONO;
        x.textAlign = "left";
        x.fillText(a, 36, y, b ? 270 : 408);
        if (b) {
          x.textAlign = "right";
          x.fillText(b, 444, y, 140);
        }
        y += 32;
      }
      function garis() {
        x.fillRect(36, y - 14, 408, 2);
        y += 26;
      }
      tengah("KAKA.DEV", "400 82px " + BB, 36);
      tengah("Kaka Anditya Pambayung", "700 22px " + MONO, 30);
      tengah("Web & Mobile Developer", "500 20px " + MONO, 44);
      garis();
      baris(id ? "PROYEK" : "PROJECT", id ? "JML" : "QTY");
      var proyek = window.PROJ || [];
      proyek
        .slice(0, proyek.length > 3 ? 3 : proyek.length)
        .forEach(function (p) {
          baris(p.n, "1");
          if (proyek.length > 2) return;
          x.fillStyle = "#6a665c";
          baris("  " + p.t.join(", "));
          x.fillStyle = "#1c1b18";
        });
      if (proyek.length > 3)
        baris("+ " + (proyek.length - 3) + (id ? " lainnya" : " more"));
      garis();
      baris(id ? "PALING DIKUASAI" : "STRONGEST SKILLS");
      var kuat = (window.STACK || [])
        .filter(function (s) {
          return s.lv === 3;
        })
        .map(function (s) {
          return s.n;
        });
      for (var k = 0; k < kuat.length; k += 2)
        baris("• " + kuat.slice(k, k + 2).join(", "));
      garis();
      baris(id ? "SERTIFIKAT" : "CERTIFICATE");
      var sert = window.CERT || [];
      sert.slice(0, sert.length > 2 ? 1 : 2).forEach(function (c) {
        baris(c.n.replace(/^sertifikat\s+/i, ""), c.y);
      });
      if (sert.length > 2)
        baris("+ " + (sert.length - 1) + (id ? " lainnya" : " more"));
      garis();
      baris("STATUS", id ? "SIAP KERJA" : "OPEN TO WORK");
      y += 24;
      tengah("kakapambayungajah@gmail.com", "700 21px " + MONO, 36);
      /* kode batang hiasan */
      var bx = 90,
        seri = 7;
      while (bx < 390) {
        seri = (seri * 37 + 11) % 97;
        var w = 2 + (seri % 5);
        x.fillRect(bx, y, w, 56);
        bx += w + 3 + (seri % 3);
      }
      y += 92;
      tengah(
        id ? "TERIMA KASIH SUDAH MAMPIR" : "THANKS FOR STOPPING BY",
        "400 34px " + BB,
        0,
      );
      kertas.t.needsUpdate = true;
    }

    var geo = new T.PlaneGeometry(1.6, 1, 1, N);
    var lembar = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        map: kertas.t,
        side: T.DoubleSide,
        transparent: true,
        alphaTest: 0.05,
      }),
    );
    lembar.frustumCulled = false;
    var kait = new T.Group();
    kait.add(lembar);
    P.scene.add(kait);

    var printer = null,
      led = null;
    U.muatBenda("", wadah).then(function (gltf) {
      printer = U.ambil(gltf, "printer");
      led = printer.getObjectByName("printer_led");
      P.scene.add(printer);
    });

    var cetak = 0,
      tarik = 0,
      ditarik = false,
      jatuh = -1,
      bahasaAktif = "";
    function sobek() {
      if (jatuh >= 0 || cetak < L * 0.5) return;
      jatuh = 0;
    }
    bSobek.onclick = sobek;
    bSimpan.onclick = function () {
      var a = document.createElement("a");
      a.download = "struk-kaka.png";
      a.href = kertas.el.toDataURL("image/png");
      a.click();
    };
    U.sentuh(
      wadah,
      null,
      function (dx, dy) {
        if (jatuh >= 0 || cetak < L) return;
        ditarik = true;
        tarik = Math.max(0, tarik + dy / 150);
        if (tarik > 0.55) sobek();
      },
      function () {
        ditarik = false;
      },
    );

    function bentuk(t) {
      var pos = geo.attributes.position,
        uv = geo.attributes.uv,
        R = 0.22,
        busur = (R * Math.PI) / 2;
      var panjang = Math.max(0.001, cetak + tarik);
      for (var j = 0; j <= N; j++) {
        var s = (panjang * j) / N,
          y,
          z;
        if (s < busur) {
          y = 0.4 - R * (1 - Math.cos(s / R));
          z = 0.68 + R * Math.sin(s / R);
        } else {
          y = 0.4 - R - (s - busur);
          z = 0.68 + R;
        }
        var ayun = Math.max(0, s - busur) / L;
        z += Math.sin(s * 2.4 - t * 1.7) * 0.05 * ayun + ayun * ayun * 0.12;
        var geserX =
          Math.sin(t * 1.1 + s) * 0.025 * ayun + P.mx * 0.12 * ayun * ayun;
        var v = Math.max(0, Math.min(1, (panjang - s) / L));
        for (var i = 0; i < 2; i++) {
          var k = j * 2 + i;
          pos.setXYZ(k, (i - 0.5) * 1.6 + geserX, y, z);
          uv.setXY(k, i, v);
        }
      }
      pos.needsUpdate = uv.needsUpdate = true;
    }

    function gambar(t, dt) {
      if (bahasaAktif !== U.bahasa()) {
        bahasaAktif = U.bahasa();
        var id = bahasaAktif === "id";
        ket.textContent = id
          ? "CV-ku, versi struk belanja. Tarik ke bawah untuk menyobek."
          : "My CV as a shop receipt. Pull it down to tear it off.";
        bSobek.textContent = id ? "SOBEK & CETAK LAGI" : "TEAR & REPRINT";
        bSimpan.textContent = id ? "SIMPAN GAMBAR" : "SAVE IMAGE";
        bCv.textContent = id ? "UNDUH CV PDF" : "DOWNLOAD PDF CV";
        bCv.href = window.I18N[bahasaAktif].cv;
        lukis();
      }
      var mencetak = false;
      if (jatuh >= 0) {
        jatuh += dt;
        kait.position.set(jatuh * 0.5, -jatuh * jatuh * 5, jatuh * 0.4);
        kait.rotation.z = -jatuh * 0.35;
        if (jatuh > 1.15) {
          jatuh = -1;
          cetak = tarik = 0;
          kait.position.set(0, 0, 0);
          kait.rotation.z = 0;
        }
      } else if (printer && cetak < L) {
        mencetak = true;
        /* kertas maju tersendat seperti printer termal */
        if ((t * 9) % 1 < 0.7) cetak = Math.min(L, cetak + dt * 1.7);
      }
      if (!ditarik && jatuh < 0) tarik *= Math.pow(0.001, dt);
      lembar.visible = cetak > 0.02;
      bentuk(t);
      if (printer) {
        printer.position.x = mencetak ? Math.sin(t * 90) * 0.006 : 0;
        printer.rotation.y = P.mx * 0.08;
        if (led) led.visible = !mencetak || Math.sin(t * 22) > 0;
      }
      var d = Math.max(8.2, 2.7 / (0.536 * P.aspek));
      P.cam.position.set(P.mx * 0.4, 1.1, d);
      P.cam.lookAt(0, -0.95, 0);
    }
  }

  window.PortoFitur = { kota: kota, arcade: arcade, struk: struk };
})();
