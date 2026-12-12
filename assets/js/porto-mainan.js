/* porto-mainan.js — dua benda 3D interaktif di halaman utama:
   kartu identitas bertali di About dan vending machine sertifikat di
   Certifications (model dari blender/mainan.py).
   Keduanya membaca data situs, jadi isi baru ikut tampil sendiri. */
(function () {
  "use strict";
  var T = window.THREE,
    U = window.PortoUmum;
  if (!T || !U) return;
  var BB = '"Bebas Neue", Impact, sans-serif';
  var SANS = '"Plus Jakarta Sans", system-ui, sans-serif';
  var MONO = '"JetBrains Mono", Consolas, monospace';

  function jepit(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  function halus(t) {
    t = jepit(t, 0, 1);
    return t * t * t * (t * (t * 6 - 15) + 10);
  }
  /* mendekati target dengan kecepatan yang sama di berapa pun frame rate */
  function dekati(a, b, laju, dt) {
    return a + (b - a) * (1 - Math.exp(-laju * dt));
  }
  function kotakBulat(x, a, b, w, h, r) {
    x.beginPath();
    if (x.roundRect) x.roundRect(a, b, w, h, r);
    else x.rect(a, b, w, h);
  }
  function saatTemaGanti(fn) {
    new MutationObserver(function () {
      setTimeout(fn, 40);
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
  }
  function muatGambar(alamat, sesudah) {
    if (location.protocol === "file:") return;
    var g = new Image();
    g.onload = function () {
      sesudah(g);
    };
    g.src = alamat;
  }

  /* ================================================== kartu identitas bertali */
  function kartu() {
    var tentang = document.getElementById("about");
    if (!tentang) return;
    var blok = U.elemen("div", "porto-kartu");
    var wadah = U.elemen("div", "porto-kartu-3d");
    var ket = U.elemen("p", "porto-kartu-ket mono");
    var tombol = U.elemen("div", "porto-tombol");
    var bBalik = U.elemen("button", "btn mono");
    bBalik.type = "button";
    tombol.appendChild(bBalik);
    blok.append(wadah, ket, tombol);
    tentang.appendChild(blok);

    var P = U.panggung(wadah, {
      fov: 30,
      ambien: 0.6,
      terang: 0.8,
      gambar: gambar,
    });

    var LEBAR = 2,
      TINGGI = 3.1;
    var depan = U.kanvas(800, 1240),
      belakang = U.kanvas(800, 1240),
      tali = U.kanvas(1024, 128);
    tali.t.wrapS = T.RepeatWrapping;
    var foto = null,
      perluLukis = true;
    muatGambar("assets/img/foto-profil.webp", function (g) {
      foto = tanpaLingkar(g);
      perluLukis = true;
    });
    if (document.fonts)
      document.fonts.ready.then(function () {
        perluLukis = true;
      });
    saatTemaGanti(function () {
      perluLukis = true;
    });

    /* foto asli punya garis tepi tosca; dibuat tembus pandang untuk kartu */
    function tanpaLingkar(g) {
      var k = document.createElement("canvas");
      k.width = g.naturalWidth;
      k.height = g.naturalHeight;
      var x = k.getContext("2d");
      x.drawImage(g, 0, 0);
      var data = x.getImageData(0, 0, k.width, k.height),
        d = data.data;
      for (var i = 0; i < d.length; i += 4) {
        var tosca = Math.min(d[i + 1], d[i + 2]) - d[i];
        if (tosca > 25) d[i + 3] *= Math.max(0, 1 - (tosca - 25) / 35);
        /* buang semburat tosca yang tersisa di pinggir rambut dan baju */
        if (tosca > 8) {
          d[i + 1] = Math.min(d[i + 1], d[i] + 8);
          d[i + 2] = Math.min(d[i + 2], d[i] + 8);
        }
      }
      x.putImageData(data, 0, 0);
      return k;
    }
    function warnaAksen() {
      return "rgb(" + U.rgb().join(",") + ")";
    }
    function dasar(x) {
      x.clearRect(0, 0, 800, 1240);
      x.fillStyle = "#101114";
      kotakBulat(x, 0, 0, 800, 1240, 56);
      x.fill();
      x.textAlign = "left";
      x.textBaseline = "alphabetic";
    }

    function lukisDepan() {
      var x = depan.x;
      dasar(x);
      x.fillStyle = warnaAksen();
      kotakBulat(x, 56, 54, 92, 70, 8);
      x.fill();
      x.fillStyle = "#101114";
      x.font = "400 58px " + BB;
      x.textAlign = "center";
      x.fillText("KA", 102, 111);
      x.textAlign = "right";
      x.fillStyle = "#8d919c";
      x.font = "500 28px " + MONO;
      x.fillText("PORTFOLIO " + new Date().getFullYear(), 744, 101);

      x.save();
      kotakBulat(x, 56, 168, 688, 700, 28);
      x.clip();
      var latar = x.createLinearGradient(0, 168, 0, 868);
      latar.addColorStop(0, "#3b414b");
      latar.addColorStop(1, "#1c1f24");
      x.fillStyle = latar;
      x.fillRect(56, 168, 688, 700);
      x.fillStyle = warnaAksen();
      x.beginPath();
      x.arc(396, 500, 272, 0, Math.PI * 2);
      x.fill();
      if (foto) {
        var w = foto.width,
          h = foto.height;
        x.filter = "saturate(1.08) contrast(1.03)";
        x.drawImage(
          foto,
          w * 0.045,
          h * 0.22,
          w * 0.75,
          h * 0.763,
          56,
          168,
          688,
          700,
        );
        x.filter = "none";
      }
      x.restore();

      x.textAlign = "left";
      x.fillStyle = "#f4f4ec";
      x.font = "400 124px " + BB;
      x.fillText("KAKA ANDITYA", 56, 998, 688);
      x.fillText("PAMBAYUNG", 56, 1104, 688);
      x.fillStyle = "#8d919c";
      x.font = "500 32px " + SANS;
      x.fillText("Web & Mobile Developer", 58, 1162);
      x.fillStyle = warnaAksen();
      x.fillRect(56, 1196, 688, 8);
      depan.t.needsUpdate = true;
    }

    function lukisBelakang() {
      var x = belakang.x,
        id = U.bahasa() === "id";
      dasar(x);
      x.fillStyle = "#f4f4ec";
      x.font = "400 96px " + BB;
      x.fillText(id ? "PERJALANAN" : "JOURNEY", 60, 150);

      var y = 240;
      /* dibaca dari timeline di halaman, jadi ikut berubah kalau ditambah */
      [].slice
        .call(document.querySelectorAll("#about .tl-item"), 0, 3)
        .forEach(function (li) {
          function isi(s) {
            var e = li.querySelector(s);
            return e ? e.textContent.trim().replace(/\s+/g, " ") : "";
          }
          x.fillStyle = warnaAksen();
          x.fillRect(60, y - 26, 6, 150);
          x.font = "500 26px " + MONO;
          x.fillText(isi(".tl-yr"), 92, y, 648);
          x.fillStyle = "#f4f4ec";
          x.font = "400 58px " + BB;
          x.fillText(isi("b").toUpperCase(), 92, y + 68, 648);
          x.fillStyle = "#8d919c";
          x.font = "500 30px " + SANS;
          x.fillText(isi(".tl-org"), 92, y + 118, 648);
          y += 196;
        });

      var proyek = window.PROJ || [];
      var alat = [];
      proyek.forEach(function (p) {
        p.t.forEach(function (n) {
          if (alat.indexOf(n) < 0) alat.push(n);
        });
      });
      y = Math.max(y + 10, 660);
      x.fillStyle = "#2a2d34";
      x.fillRect(60, y, 680, 3);
      y += 62;
      x.font = "500 28px " + MONO;
      var kiri = 60;
      alat.slice(0, 8).forEach(function (n) {
        var l = x.measureText(n).width + 40;
        if (kiri + l > 740) {
          kiri = 60;
          y += 72;
        }
        x.strokeStyle = "#454955";
        x.lineWidth = 2;
        kotakBulat(x, kiri, y - 36, l, 54, 10);
        x.stroke();
        x.fillStyle = "#d6d8de";
        x.fillText(n, kiri + 20, y);
        kiri += l + 14;
      });

      [
        [proyek.length, id ? "PROYEK" : "PROJECTS", 60],
        [(window.CERT || []).length, id ? "SERTIFIKAT" : "CERTIFICATES", 420],
      ].forEach(function (a) {
        x.fillStyle = warnaAksen();
        x.font = "400 130px " + BB;
        x.fillText(String(a[0]), a[2], 1080);
        x.fillStyle = "#8d919c";
        x.font = "500 26px " + MONO;
        x.fillText(a[1], a[2], 1124);
      });
      x.fillStyle = "#f4f4ec";
      x.font = "500 28px " + MONO;
      x.fillText(window.EMAIL || "", 60, 1195, 680);
      belakang.t.needsUpdate = true;
    }

    function lukisTali() {
      var x = tali.x;
      x.fillStyle = warnaAksen();
      x.fillRect(0, 0, 1024, 128);
      x.fillStyle = "rgba(0,0,0,.25)";
      x.fillRect(0, 0, 1024, 9);
      x.fillRect(0, 119, 1024, 9);
      x.strokeStyle = "rgba(16,17,20,.55)";
      x.lineWidth = 4;
      x.setLineDash([18, 14]);
      [22, 106].forEach(function (y) {
        x.beginPath();
        x.moveTo(0, y);
        x.lineTo(1024, y);
        x.stroke();
      });
      x.setLineDash([]);
      x.fillStyle = "#101114";
      x.font = "400 66px " + BB;
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText("KAKA ANDITYA PAMBAYUNG", 512, 68, 930);
      tali.t.needsUpdate = true;
    }

    /* ---- badan kartu ---- */
    var benda = new T.Group();
    P.scene.add(benda);
    var bentuk = new T.Shape();
    var a = LEBAR / 2,
      b = TINGGI / 2,
      r = 0.14;
    bentuk.moveTo(-a + r, -b);
    bentuk.lineTo(a - r, -b);
    bentuk.quadraticCurveTo(a, -b, a, -b + r);
    bentuk.lineTo(a, b - r);
    bentuk.quadraticCurveTo(a, b, a - r, b);
    bentuk.lineTo(-a + r, b);
    bentuk.quadraticCurveTo(-a, b, -a, b - r);
    bentuk.lineTo(-a, -b + r);
    bentuk.quadraticCurveTo(-a, -b, -a + r, -b);
    var tebal = new T.ExtrudeGeometry(bentuk, {
      depth: 0.04,
      bevelEnabled: true,
      bevelSize: 0.014,
      bevelThickness: 0.012,
      bevelSegments: 5,
      curveSegments: 24,
    });
    tebal.translate(0, 0, -0.02);
    var logam = U.bahan("#b9bec9", { kasar: 0.25, logam: 0.9 });
    benda.add(new T.Mesh(tebal, logam));
    function muka(peta, sisi) {
      var m = new T.Mesh(
        new T.PlaneGeometry(LEBAR, TINGGI),
        new T.MeshStandardMaterial({
          color: 0x000000,
          map: peta,
          emissive: 0xffffff,
          emissiveMap: peta,
          roughness: 0.28,
          transparent: true,
        }),
      );
      m.position.z = sisi * 0.0345;
      if (sisi < 0) m.rotation.y = Math.PI;
      benda.add(m);
    }
    muka(depan.t, 1);
    muka(belakang.t, -1);
    function pasang(induk, geo, y) {
      var m = new T.Mesh(geo, logam);
      m.position.y = y;
      induk.add(m);
      return m;
    }
    /* di kartu: penjepit dan cincin */
    pasang(benda, new T.BoxGeometry(0.42, 0.11, 0.09), b - 0.005);
    pasang(benda, new T.TorusGeometry(0.1, 0.024, 16, 48), b + 0.13);
    /* di ujung tali: penahan pita, poros putar, dan pengait */
    var kait = new T.Group();
    P.scene.add(kait);
    var penahan = pasang(
      kait,
      new T.CylinderGeometry(0.085, 0.085, 0.36, 32),
      0,
    );
    penahan.rotation.z = Math.PI / 2;
    penahan.scale.z = 0.75;
    pasang(kait, new T.CylinderGeometry(0.045, 0.06, 0.12, 24), -0.1);
    pasang(kait, new T.TorusGeometry(0.062, 0.02, 14, 32), -0.19).rotation.y =
      Math.PI / 2.6;

    /* ---- tali: dua pita lebar yang bertemu di penahan ---- */
    var RUAS = 12,
      PANJANG = 0.22,
      JARAK = b + 0.36,
      JANGKAR = 5,
      LEBAR_TALI = 0.25;
    var SAMPEL = 48;
    var bahanTali = new T.MeshBasicMaterial({
      map: tali.t,
      side: T.DoubleSide,
      vertexColors: true,
    });
    var pita = [-1, 1].map(function (sisi) {
      var geo = new T.BufferGeometry();
      var n = (SAMPEL + 1) * 2;
      [
        ["position", 3],
        ["uv", 2],
        ["color", 3],
      ].forEach(function (a) {
        geo.setAttribute(
          a[0],
          new T.BufferAttribute(new Float32Array(n * a[1]), a[1]),
        );
      });
      var indeks = [];
      for (var i = 0; i < SAMPEL; i++) {
        var k = i * 2;
        indeks.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
      geo.setIndex(indeks);
      var m = new T.Mesh(geo, bahanTali);
      m.frustumCulled = false;
      P.scene.add(m);
      var titikPita = [];
      for (var j = 0; j <= RUAS; j++) titikPita.push(new T.Vector3());
      return {
        sisi: sisi,
        geo: geo,
        titik: titikPita,
        kurva: new T.CatmullRomCurve3(titikPita),
      };
    });

    /* ---- fisika: rantai titik (verlet) 3D; titik terakhir adalah pusat kartu ---- */
    var titik = [];
    var miringAwal = wadah.clientWidth < 700 ? 0.17 : 0.42;
    for (var i = 0; i <= RUAS + 1; i++) {
      var jauh = i <= RUAS ? i * PANJANG : RUAS * PANJANG + JARAK;
      var x0 = jauh * Math.sin(miringAwal),
        y0 = JANGKAR - jauh * Math.cos(miringAwal),
        z0 = -jauh * 0.12;
      titik.push({ x: x0, y: y0, z: z0, px: x0, py: y0, pz: z0 });
    }
    var KARTU = RUAS + 1;
    var pegang = null;
    function bobot(i) {
      if (i === 0 || (pegang && i === KARTU)) return 0;
      if (i === KARTU) return 0.12;
      return i === RUAS ? 0.5 : 1;
    }
    function langkah(h) {
      for (var i = 1; i <= KARTU; i++) {
        var p = titik[i];
        var vx = (p.x - p.px) * 0.993,
          vy = (p.y - p.py) * 0.993,
          vz = (p.z - p.pz) * 0.986;
        p.px = p.x;
        p.py = p.y;
        p.pz = p.z;
        p.x += vx;
        p.y += vy - 18 * h * h;
        p.z += vz - p.z * 3 * h * h;
      }
      if (pegang) {
        var c = titik[KARTU];
        c.x = dekati(c.x, pegang.x, 22, h);
        c.y = dekati(c.y, pegang.y, 22, h);
        c.z = dekati(c.z, pegang.z, 14, h);
      }
      for (var u = 0; u < 28; u++)
        for (var j = 0; j < KARTU; j++) {
          var s = titik[j],
            e = titik[j + 1];
          var dx = e.x - s.x,
            dy = e.y - s.y,
            dz = e.z - s.z,
            d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
          var ws = bobot(j),
            we = bobot(j + 1);
          if (!(ws + we)) continue;
          var beda = (d - (j < RUAS ? PANJANG : JARAK)) / d / (ws + we);
          s.x += dx * beda * ws;
          s.y += dy * beda * ws;
          s.z += dz * beda * ws;
          e.x -= dx * beda * we;
          e.y -= dy * beda * we;
          e.z -= dz * beda * we;
        }
    }

    var DEKAT = 0.45; // kartu yang dipegang maju sedikit ke depan
    var jarakKamera = 9.5;
    var titikDunia = new T.Vector3();
    function dunia(ev) {
      var k = wadah.getBoundingClientRect();
      titikDunia
        .set(
          ((ev.clientX - k.left) / k.width) * 2 - 1,
          -((ev.clientY - k.top) / k.height) * 2 + 1,
          0.5,
        )
        .unproject(P.cam)
        .sub(P.cam.position);
      return titikDunia
        .multiplyScalar((DEKAT - P.cam.position.z) / titikDunia.z)
        .add(P.cam.position);
    }
    var genggam = null;
    function pegangKe(ev) {
      var w = dunia(ev);
      /* kartu tetap di dalam bingkai supaya tidak terpotong */
      var tepi = Math.max(0.3, 0.268 * jarakKamera * P.aspek - 1.7);
      var x = jepit(w.x + genggam.x, -tepi, tepi),
        y = jepit(w.y + genggam.y, -0.4, 2.2);
      /* tidak bisa ditarik lebih jauh dari panjang talinya */
      var batas = RUAS * PANJANG + JARAK;
      var d = Math.sqrt(x * x + (y - JANGKAR) * (y - JANGKAR) + DEKAT * DEKAT);
      var k = Math.min(1, batas / d);
      pegang = { x: x * k, y: JANGKAR + (y - JANGKAR) * k, z: DEKAT * k };
    }
    var balik = 0;
    wadah.addEventListener("pointerdown", function (ev) {
      if (!P.kena(ev, [benda])) return;
      var w = dunia(ev);
      genggam = { x: titik[KARTU].x - w.x, y: titik[KARTU].y - w.y };
      pegangKe(ev);
    });
    U.sentuh(
      wadah,
      function (ev) {
        if (P.kena(ev, [benda])) balik++;
      },
      function (dx, dy, ev) {
        if (genggam) pegangKe(ev);
      },
      function () {
        genggam = pegang = null;
      },
    );
    bBalik.onclick = function () {
      balik++;
    };

    var sisa = 0,
      putar = -0.9,
      lajuPutar = 0,
      puntir = 0,
      bahasaAktif = "";
    var arah = new T.Vector3(),
      lebar = new T.Vector3(),
      q = new T.Vector3();
    function gambar(t, dt) {
      if (bahasaAktif !== U.bahasa() || perluLukis) {
        bahasaAktif = U.bahasa();
        perluLukis = false;
        lukisDepan();
        lukisBelakang();
        lukisTali();
        var id = bahasaAktif === "id";
        ket.textContent = id
          ? "Tarik kartunya. Klik untuk membaliknya."
          : "Drag the card. Click to flip it.";
        bBalik.textContent = id ? "BALIK KARTU" : "FLIP CARD";
      }

      /* langkah tetap 1/120 detik supaya ayunannya mulus */
      sisa = Math.min(sisa + dt, 0.1);
      while (sisa >= 1 / 120) {
        langkah(1 / 120);
        sisa -= 1 / 120;
      }

      var klip = titik[RUAS],
        pusat = titik[KARTU];
      var ayun = (pusat.x - pusat.px) * 120;
      var sasaran =
        balik * Math.PI +
        jepit(ayun * -0.12, -0.55, 0.55) +
        P.mx * 0.22 +
        Math.sin(t * 0.7) * 0.07;
      lajuPutar += (sasaran - putar) * 55 * dt;
      lajuPutar *= Math.exp(-8 * dt);
      putar += lajuPutar * dt;
      var guling = Math.atan2(pusat.x - klip.x, klip.y - pusat.y),
        angguk = jepit(
          -Math.atan2(pusat.z - klip.z, klip.y - pusat.y),
          -0.6,
          0.6,
        );
      benda.position.set(pusat.x, pusat.y, pusat.z);
      benda.rotation.set(angguk - P.my * 0.08, putar, guling, "ZXY");
      /* tali ikut terpuntir saat kartunya berputar */
      puntir = dekati(
        puntir,
        jepit((putar - balik * Math.PI) * 0.7, -1.15, 1.15),
        9,
        dt,
      );
      kait.position.set(klip.x, klip.y, klip.z);
      kait.rotation.set(angguk, puntir, guling, "ZXY");

      pita.forEach(function (p) {
        for (var i = 0; i <= RUAS; i++) {
          var sisaTali = 1 - i / RUAS;
          p.titik[i].set(
            titik[i].x + p.sisi * (0.8 * sisaTali + 0.045),
            titik[i].y,
            titik[i].z + p.sisi * 0.012,
          );
        }
        var pos = p.geo.attributes.position,
          uv = p.geo.attributes.uv,
          cat = p.geo.attributes.color;
        var panjang = 0,
          lx = 0,
          ly = 0;
        for (var j = 0; j <= SAMPEL; j++) {
          var bagian = j / SAMPEL;
          p.kurva.getPoint(bagian, q);
          p.kurva.getTangent(bagian, arah);
          if (j) panjang += Math.hypot(q.x - lx, q.y - ly);
          lx = q.x;
          ly = q.y;
          var sudut = puntir * bagian * bagian * bagian * p.sisi;
          lebar
            .set(-arah.y, arah.x, 0)
            .normalize()
            .applyAxisAngle(arah, sudut)
            .multiplyScalar(LEBAR_TALI / 2);
          pos.setXYZ(j * 2, q.x + lebar.x, q.y + lebar.y, q.z + lebar.z);
          pos.setXYZ(j * 2 + 1, q.x - lebar.x, q.y - lebar.y, q.z - lebar.z);
          uv.setXY(j * 2, panjang / 2, 1);
          uv.setXY(j * 2 + 1, panjang / 2, 0);
          /* pita yang belakang dan yang sedang terpuntir lebih gelap */
          var terang =
            (p.sisi > 0 ? 1 : 0.72) * (0.45 + 0.55 * Math.abs(Math.cos(sudut)));
          cat.setXYZ(j * 2, terang, terang, terang);
          cat.setXYZ(j * 2 + 1, terang * 0.8, terang * 0.8, terang * 0.8);
        }
        pos.needsUpdate = uv.needsUpdate = cat.needsUpdate = true;
      });

      jarakKamera = Math.max(9.5, 2.5 / (0.536 * P.aspek));
      P.cam.position.set(0, 1.2, jarakKamera);
      P.cam.lookAt(0, 1.2, 0);
    }
  }

  /* ================================================== vending machine sertifikat */
  function vending() {
    var daftar = document.getElementById("certGrid");
    var semua = window.CERT || [];
    if (!daftar || !semua.length) return;
    var wadah = U.elemen("div", "porto-vending");
    var ket = U.elemen("p", "porto-vending-ket mono");
    ket.setAttribute("aria-live", "polite");
    var tombol = U.elemen("div", "porto-tombol");
    var bUtama = U.elemen("button", "btn r mono");
    var bUlang = U.elemen("button", "btn mono");
    bUtama.type = bUlang.type = "button";
    bUlang.hidden = true;
    tombol.append(bUtama, bUlang);
    daftar.parentNode.insertBefore(wadah, daftar);
    daftar.parentNode.insertBefore(ket, daftar);
    daftar.parentNode.insertBefore(tombol, daftar);

    var P = U.panggung(wadah, {
      fov: 30,
      ambien: 0.5,
      terang: 0.75,
      gambar: gambar,
    });
    var mesin = new T.Group();
    P.scene.add(mesin);
    var dalam = new T.PointLight(0xfff0d0, 0.7, 2.6);
    dalam.position.set(-0.2, 2.35, 0.3);
    mesin.add(dalam);

    var layar = U.kanvas(280, 170, false),
      papan = U.kanvas(1460, 240, false);

    /* satu gambar kartu per sertifikat, ditambah satu untuk rak yang kosong */
    var petaSertifikat = semua.map(function (c) {
      var k = U.kanvas(600, 420);
      k.x.fillStyle = "#fff";
      k.x.fillRect(0, 0, 600, 420);
      k.x.fillStyle = "#1c1e23";
      k.x.textAlign = "center";
      k.x.font = "400 56px " + BB;
      k.x.fillText(c.n.toUpperCase(), 300, 226, 540);
      muatGambar(window.certImg ? window.certImg(c) : c.img, function (g) {
        var s = Math.min(568 / g.naturalWidth, 388 / g.naturalHeight);
        var w = g.naturalWidth * s,
          h = g.naturalHeight * s;
        k.x.fillStyle = "#fff";
        k.x.fillRect(0, 0, 600, 420);
        k.x.drawImage(g, 300 - w / 2, 210 - h / 2, w, h);
        k.t.needsUpdate = true;
      });
      return k.t;
    });
    var kartuKosong = U.kanvas(600, 420);
    var pinggir = U.bahan("#e9e6dc", { kasar: 0.6 });
    var RAK = [];
    [2.15, 1.67, 1.19].forEach(function (y) {
      [-0.47, 0.07].forEach(function (x) {
        RAK.push(new T.Vector3(x, y, 0.34));
      });
    });
    /* urutan rak yang diisi lebih dulu: baris tengah, atas, lalu bawah */
    var URUT = [2, 3, 0, 1, 4, 5];
    var slot = RAK.map(function (di) {
      var muka = new T.MeshBasicMaterial({ map: kartuKosong.t });
      var k = new T.Mesh(new T.BoxGeometry(0.4, 0.28, 0.016), [
        pinggir,
        pinggir,
        pinggir,
        pinggir,
        muka,
        pinggir,
      ]);
      k.position.copy(di);
      k.userData.muka = muka;
      mesin.add(k);
      return k;
    });

    var pilih = 0,
      nomorSlot = URUT[0],
      kartu = slot[nomorSlot];
    /* lebih dari enam sertifikat: rak berganti halaman mengikuti pilihan */
    function pilihSertifikat(n) {
      pilih = n;
      var awal = Math.floor(n / 6) * 6;
      URUT.forEach(function (s, i) {
        var ada = awal + i < semua.length;
        var k = slot[s];
        k.userData.cert = ada ? awal + i : -1;
        k.userData.muka.map = ada ? petaSertifikat[awal + i] : kartuKosong.t;
        k.position.copy(RAK[s]);
        k.rotation.set(0, 0, 0);
        k.scale.setScalar(1);
      });
      nomorSlot = URUT[n % 6];
      kartu = slot[nomorSlot];
    }
    pilihSertifikat(0);

    var kaca = new T.Mesh(
      new T.PlaneGeometry(1.08, 1.5),
      new T.MeshStandardMaterial({
        color: 0xbfe0ff,
        roughness: 0.05,
        metalness: 0.9,
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
      }),
    );
    kaca.position.set(-0.2, 1.71, 0.45);
    mesin.add(kaca);

    var per = [],
      tekanTombol = null;
    U.saatDekat(wadah).then(function () {
      new T.GLTFLoader().load("assets/3d/mainan.glb", function (gltf) {
        var m = U.ambil(gltf, "vending");
        m.traverse(function (o) {
          if (o.name === "vending_papan")
            o.material = new T.MeshBasicMaterial({ map: papan.t });
          if (o.name === "vending_layar")
            o.material = new T.MeshBasicMaterial({ map: layar.t });
          var cocok = /^vending_per_(\d)$/.exec(o.name);
          if (cocok) per[+cocok[1]] = o;
          if (o.name === "vending_tombol") {
            tekanTombol = o;
            o.userData.z = o.position.z;
          }
        });
        mesin.add(m);
      });
    });

    var fase = "diam",
      mulai = 0,
      kini = 0,
      bahasa = "",
      tekan = 0;
    var LAMA = {
      dorong: 1.2,
      jatuh: 0.85,
      jeda: 0.3,
      keluar: 1.1,
      kembali: 0.8,
    };
    var SESUDAH = {
      dorong: "jatuh",
      jatuh: "jeda",
      jeda: "keluar",
      keluar: "tampil",
      kembali: "diam",
    };
    var DEPAN = new T.Vector3(0, 1.55, 1.75);
    var WADAH_Y = 0.56;

    function teksLayar() {
      var id = U.bahasa() === "id";
      if (fase === "diam")
        return [id ? "TEKAN" : "PRESS", id ? "TOMBOL HIJAU" : "GREEN BUTTON"];
      if (fase === "tampil")
        return [
          id ? "AMBIL!" : "ENJOY!",
          id ? "KLIK KARTUNYA" : "CLICK THE CARD",
        ];
      return [id ? "TUNGGU" : "WAIT", "..."];
    }
    function lukisLayar() {
      var x = layar.x,
        isi = teksLayar();
      x.fillStyle = "#0b1a10";
      x.fillRect(0, 0, 280, 170);
      x.fillStyle = "#7dff9a";
      x.textAlign = "center";
      x.font = "400 72px " + BB;
      x.fillText(isi[0], 140, 84, 260);
      x.font = "400 32px " + BB;
      x.fillText(isi[1], 140, 136, 260);
      layar.t.needsUpdate = true;
    }
    function lukisTetap() {
      var id = U.bahasa() === "id";
      var x = papan.x;
      x.fillStyle = "#14151a";
      x.fillRect(0, 0, 1460, 240);
      x.fillStyle = "rgb(" + U.rgb().join(",") + ")";
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.font = "400 170px " + BB;
      x.fillText(id ? "SERTIFIKAT" : "CERTIFICATES", 730, 132, 1380);
      papan.t.needsUpdate = true;
      var k = kartuKosong.x;
      k.fillStyle = "#3a3f4b";
      k.fillRect(0, 0, 600, 420);
      k.fillStyle = "#8b93a5";
      k.textAlign = "center";
      k.textBaseline = "middle";
      k.font = "400 190px " + BB;
      k.fillText("?", 300, 170);
      k.font = "400 84px " + BB;
      k.fillText(id ? "SEGERA" : "SOON", 300, 340);
      kartuKosong.t.needsUpdate = true;
    }
    function tulis() {
      var id = U.bahasa() === "id";
      var tampil = fase === "tampil";
      var data = semua[pilih];
      bUtama.textContent = tampil
        ? id
          ? "LIHAT SERTIFIKAT"
          : "VIEW CERTIFICATE"
        : id
          ? "KELUARKAN SERTIFIKAT"
          : "GET THE CERTIFICATE";
      bUlang.textContent = id ? "MASUKKAN LAGI" : "PUT IT BACK";
      bUlang.hidden = !tampil;
      bUtama.disabled = !tampil && fase !== "diam";
      ket.textContent = tampil
        ? data.n + " — " + data.y
        : semua.length > 1
          ? id
            ? "Klik salah satu sertifikat, atau tekan tombolnya."
            : "Click a certificate, or press the button."
          : id
            ? "Tekan tombolnya, sertifikatnya jatuh."
            : "Press the button and the certificate drops.";
      lukisLayar();
    }
    function ganti(baru) {
      fase = baru;
      mulai = kini;
      tulis();
    }
    function buka() {
      var baris = daftar.querySelector('.cr[data-i="' + pilih + '"]');
      if (baris) baris.click();
    }
    function utama() {
      if (fase === "diam") {
        tekan = 1;
        ganti("dorong");
      } else if (fase === "tampil") buka();
    }
    bUtama.onclick = utama;
    bUlang.onclick = function () {
      if (fase === "tampil") ganti("kembali");
    };
    U.sentuh(wadah, function (e) {
      if (fase === "tampil") {
        if (P.kena(e, [kartu])) buka();
        return;
      }
      if (fase !== "diam") return;
      var k = P.kena(e, [mesin]);
      if (!k) return;
      /* kaca ada di depan kartu, jadi kartu dicari terpisah */
      var kena = P.kena(e, slot);
      if (kena && kena.object.userData.cert >= 0)
        pilihSertifikat(kena.object.userData.cert);
      utama();
    });

    /* jatuh bebas dengan dua pantulan kecil */
    function pantul(u) {
      var n = 7.5625,
        d = 2.75;
      if (u < 1 / d) return n * u * u;
      if (u < 2 / d) return n * (u -= 1.5 / d) * u + 0.75;
      if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + 0.9375;
      return n * (u -= 2.625 / d) * u + 0.984375;
    }

    function gambar(t, dt) {
      kini = t;
      if (bahasa !== U.bahasa()) {
        bahasa = U.bahasa();
        lukisTetap();
        tulis();
      }
      var u = LAMA[fase] ? jepit((t - mulai) / LAMA[fase], 0, 1) : 0;
      var asal = RAK[nomorSlot];
      if (fase === "diam") {
        kartu.position.copy(asal);
        kartu.rotation.set(0, 0, 0);
        kartu.scale.setScalar(1);
      } else if (fase === "dorong") {
        var e = halus(u);
        kartu.position.set(asal.x, asal.y, asal.z + 0.06 * e);
        kartu.rotation.z = Math.sin(u * Math.PI * 8) * 0.03;
        if (per[nomorSlot]) per[nomorSlot].rotation.z = -e * Math.PI * 4;
      } else if (fase === "jatuh") {
        kartu.position.set(
          asal.x,
          asal.y + (WADAH_Y - asal.y) * pantul(u),
          0.4,
        );
        kartu.rotation.z = Math.sin(u * Math.PI) * 0.45;
      } else if (fase === "keluar") {
        var k = halus(u);
        kartu.position.set(
          asal.x + (DEPAN.x - asal.x) * k,
          WADAH_Y + (DEPAN.y - WADAH_Y) * k + Math.sin(k * Math.PI) * 0.25,
          0.4 + (DEPAN.z - 0.4) * k,
        );
        kartu.rotation.set(0, k * Math.PI * 2, 0);
        kartu.scale.setScalar(1 + k * 1.9);
      } else if (fase === "tampil") {
        kartu.position.set(
          DEPAN.x,
          DEPAN.y + Math.sin((t - mulai) * 1.6) * 0.035,
          DEPAN.z,
        );
        kartu.rotation.set(
          -P.my * 0.15,
          dekati(kartu.rotation.y % (Math.PI * 2), P.mx * 0.3, 6, dt),
          0,
        );
        kartu.scale.setScalar(2.9);
      } else if (fase === "kembali") {
        var b = halus(u);
        kartu.position.lerpVectors(DEPAN, asal, b);
        kartu.rotation.set(0, 0, 0);
        kartu.scale.setScalar(2.9 - 1.9 * b);
      }
      if (LAMA[fase] && u >= 1) {
        var selesai = fase;
        /* sesudah dimasukkan, tombol berikutnya mengeluarkan sertifikat lain */
        if (selesai === "kembali") pilihSertifikat((pilih + 1) % semua.length);
        ganti(SESUDAH[selesai]);
      }

      tekan = Math.max(0, tekan - dt * 3);
      if (tekanTombol)
        tekanTombol.position.z =
          tekanTombol.userData.z - Math.sin(tekan * Math.PI) * 0.035;
      var lurus = fase === "keluar" || fase === "tampil";
      mesin.rotation.y = dekati(
        mesin.rotation.y,
        lurus ? 0 : P.mx * 0.22,
        4,
        dt,
      );
      var d = Math.max(7.4, 2.3 / (0.536 * P.aspek));
      P.cam.position.set(0, 1.9, d);
      P.cam.lookAt(0, 1.43, 0);
    }
  }

  window.PortoMainan = { kartu: kartu, vending: vending };
})();
