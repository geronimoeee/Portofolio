/* studio/04-hidupkan.js: memasang tekstur hidup pada model. */
(function () {
  "use strict";
  var T = window.THREE;
  if (!T || !T.GLTFLoader) return;
  var S = (window.PortoStudioBagian = window.PortoStudioBagian || {});
  var titikCahaya = S.titikCahaya;
  var gambarBergilir = S.gambarBergilir;
  var langit = S.langit;
  var papanKopi = S.papanKopi;
  var cetakan = S.cetakan;
  var uap = S.uap;
  var sinar = S.sinar;
  var jaringan = S.jaringan;
  var robot = S.robot;
  var pesawat = S.pesawat;
  var melayang = S.melayang;
  var hdr = S.hdr;

  /* memasang tekstur hidup pada model; mengembalikan fungsi pembaruan per bingkai */
  S.tahap = 0;
  /* pengguna yang mematikan animasi: gerak otomatis dibekukan, klik tetap bekerja */
  var DIAM = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function hidupkan(model, akar) {
    function deret(folder, n, jenis) {
      var a = [];
      for (var i = 1; i <= n; i++)
        a.push(
          akar +
            "assets/img/projects/" +
            folder +
            "/" +
            folder +
            i +
            "." +
            jenis,
        );
      return a;
    }
    var laptop, hp, kopi, sertifikat, cetak, rakel, kucing, langitLukis;
    var jarum = {},
      bohlam = [],
      piring = [],
      tinta = [],
      neon = [],
      led = [];
    var glowBohlam = titikCahaya("255,214,150");
    var glowPutih = titikCahaya("255,255,255");
    var lampu = [];
    model.traverse(function (o) {
      if (!o.isMesh) return;
      var nama = o.name || "";
      function polos(opsi) {
        o.material = new T.MeshBasicMaterial(opsi);
      }
      if (nama === "layar_laptop") {
        laptop = gambarBergilir(
          1280,
          800,
          deret("rocketprintz", 6, "png"),
          "#f8fafc",
          true,
          38,
        );
        polos({ map: laptop.t });
      } else if (nama === "layar_hp") {
        hp = gambarBergilir(
          540,
          1170,
          deret("kurasi", 8, "webp"),
          "#101110",
          false,
        );
        polos({ map: hp.t });
      } else if (nama === "layar_kopi") {
        var warkop = [];
        for (var n = 1; n <= 8; n++)
          warkop.push(
            akar + "assets/img/projects/warkop-konco/warkop" + n + ".webp",
          );
        kopi = gambarBergilir(540, 1170, warkop, "#fbf8f2", true, 78);
        polos({ map: kopi.t });
      } else if (nama === "layar_langit") {
        langitLukis = langit();
        polos({ map: langitLukis.t });
      } else if (nama.indexOf("neon_") === 0 || nama.indexOf("led_") === 0) {
        var dasar = o.material.color.clone();
        polos({ color: dasar.clone() });
        o.userData.dasar = dasar;
        o.userData.glow = [];
        var titik = [];
        if (nama.indexOf("neon_") === 0) {
          /* halo hanya di tabung, bukan di ujung bulatnya */
          o.geometry.computeBoundingBox();
          var bb = o.geometry.boundingBox;
          if (
            Math.max(
              bb.max.x - bb.min.x,
              bb.max.y - bb.min.y,
              bb.max.z - bb.min.z,
            ) > 0.1
          )
            titik = [0];
        }
        if (!titik.length) {
          o.geometry.computeBoundingBox();
          var sp = o.geometry.boundingBox.max.x * 0.85,
            jml = sp > 0.5 ? 5 : 2;
          for (var gi = 0; gi < jml; gi++)
            titik.push(-sp + (2 * sp * gi) / (jml - 1));
        }
        titik.forEach(function (px) {
          var gl = new T.Sprite(
            new T.SpriteMaterial({
              map: glowPutih,
              color: dasar.clone(),
              transparent: true,
              depthWrite: false,
              blending: T.AdditiveBlending,
            }),
          );
          gl.position.x = px;
          gl.scale.setScalar(nama.indexOf("neon_") === 0 ? 0.2 : 0.42);
          o.add(gl);
          o.userData.glow.push(gl);
        });
        (nama.indexOf("neon_") === 0 ? neon : led).push(o);
      } else if (nama.indexOf("piringan") === 0) {
        piring.push(o);
        polos({ color: o.material.color.clone() });
      } else if (nama.indexOf("jarum_") === 0) {
        jarum[nama] = o;
        polos({ color: o.material.color.clone() });
      } else if (nama.indexOf("bohlam_") === 0) {
        polos({ color: 0xffd9a0 });
        bohlam.push(o);
        var gl = new T.Sprite(
          new T.SpriteMaterial({
            map: glowBohlam,
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
          }),
        );
        gl.scale.setScalar(0.26);
        gl.name = "glow";
        o.add(gl);
        o.userData.glow = gl;
      } else if (nama === "layar_papan_kopi") {
        polos({ map: papanKopi().t });
      } else if (nama === "layar_sertifikat") {
        sertifikat = gambarBergilir(
          760,
          520,
          [
            akar + "assets/img/certs/ccna-srwe.webp",
            akar + "assets/img/certs/imphnen.webp",
          ],
          "#ece9e0",
          false,
        );
        polos({ map: sertifikat.t });
      } else if (nama === "layar_cetak") {
        cetak = cetakan();
        polos({ map: cetak.t, transparent: true });
      } else if (nama.indexOf("lampu_") === 0) {
        polos({ color: 0x0c1a0c });
        lampu.push(o);
      } else {
        if (nama === "rakel") rakel = o;
        if (nama === "kucing") kucing = o;
        tinta.push(o);
        var peta = o.material.map;
        if (peta) peta.anisotropy = 8;
        polos({ map: peta });
      }
    });
    var asal = rakel && rakel.position.clone();
    /* di atas cangkir mesin espresso */
    var asap = uap(model, -3.01, 1.13, 0.8);
    var asapMug = uap(model, -0.38, 1.26, -1.5);
    var berkas = sinar(model);
    var kabelData = jaringan(model);
    var penyapu = robot(model);
    var kertas = pesawat(model);
    var siang = new T.Color(1, 1, 1),
      malamC = new T.Color(0.3, 0.38, 0.68),
      tintaC = new T.Color();
    var not = melayang(model, [1.95, 0.72, -2.0], "n", 4, 0.7, [
      "#cdf000",
      "#b79cff",
      "#4de3d2",
    ]);
    var hati = melayang(model, [-0.6, 0.42, 0.66], "h", 4, 0.55, [
      "#ff7aa8",
      "#ffb3cf",
      "#ff5d93",
    ]);
    var asalSeru = [0, 0.4, 0];
    var seru = melayang(model, asalSeru, "!", 1, 0.1, ["#ff5a4a"]);
    penyapu.grup.traverse(function (c) {
      c.userData.aksi = "robot";
    });
    /* keadaan interaksi */
    var tLamaU = null,
      piringHidup = !DIAM,
      laju = 1,
      sudutPiring = 0,
      bangun = -99,
      neonSampai = -99,
      malamManual = null,
      malamNow = 0;
    var proksi = [];
    function kotakKlik(aksi, w, h, d, x, y, z) {
      var m = new T.Mesh(
        new T.BoxGeometry(w, h, d),
        new T.MeshBasicMaterial({ visible: false }),
      );
      m.position.set(x, y, z);
      m.userData.aksi = aksi;
      model.add(m);
      proksi.push(m);
    }
    kotakKlik("piringan", 1.5, 0.55, 0.45, 2.05, 0.75, -2.1);
    kotakKlik("neon", 1.3, 0.7, 0.12, 2.0, 1.62, -2.37);
    kotakKlik("jendela", 1.2, 1.3, 0.12, -1.0, 2.1, -2.42);
    if (kucing) kucing.userData.aksi = "kucing";
    var sinarKlik = new T.Raycaster();
    var tKini = 0;
    /* suara: menyalakan suara lewat tombol ikut memutar piringan hitam */
    window.addEventListener("porto-suara", function (e) {
      if (e.detail && e.detail.nyala) {
        piringHidup = true;
        if (window.PortoSuara) window.PortoSuara.setPiringan(true);
      }
    });
    if (window.PortoSuara) window.PortoSuara.setPiringan(piringHidup);
    var tidur = melayang(model, [-0.6, 0.42, 0.66], "z", 3, 0.42, ["#f2efe4"]);
    var hijau = new T.Color(0x9dff3c),
      redup = new T.Color(0x12301a),
      toska = new T.Color(0x35e0d0);
    var ketuk = -1;
    var api = function (tr, kamera) {
      var t = DIAM ? 3.2 : tr;
      var ganti = Math.floor(t / 2.8);
      if (laptop) laptop.pada(ganti);
      if (hp) hp.pada(ganti);
      if (kopi) kopi.pada(ganti);
      asap(t);
      asapMug(t);
      tKini = tr;
      var dtU = tLamaU === null ? 0 : Math.min(0.1, Math.max(0, tr - tLamaU));
      tLamaU = tr;
      laju += ((piringHidup ? 1 : 0) - laju) * Math.min(1, dtU * 4);
      sudutPiring += dtU * 3.5 * laju;
      /* malam mengikuti cerita; setelah jendela diklik, pilihan siang atau malam bertahan di semua bab */
      var malamAuto = Math.max(0, Math.min(1, (S.tahap - 0.9) / 4.1)) * 0.88;
      malamAuto = malamAuto * malamAuto * (3 - 2 * malamAuto);
      malamNow +=
        ((malamManual !== null ? malamManual : malamAuto) - malamNow) *
        Math.min(1, dtU * 3);
      var malam = malamNow;
      tintaC.copy(siang).lerp(malamC, malam);
      tinta.forEach(function (o) {
        o.material.color.copy(tintaC);
      });
      if (langitLukis) langitLukis.malam = malam;
      berkas(t);
      berkas.pudar &&
        berkas.pudar(
          (1 - Math.min(1, malam * 1.3)) * Math.max(0, 1 - S.tahap * 2.2),
        );
      kabelData(t, S.tahap);
      penyapu(tr, DIAM);
      kertas(t, kamera);
      not(t, Math.min(1, laju * 1.2));
      var lamaB = tr - bangun;
      var bk =
        lamaB < 0
          ? 0
          : Math.min(1, lamaB / 0.2) *
            Math.max(0, Math.min(1, (3.4 - lamaB) / 0.8));
      tidur(t, 1 - bk);
      hati(t, bk);
      asalSeru[0] = penyapu.grup.position.x;
      asalSeru[2] = penyapu.grup.position.z;
      seru(t, penyapu.sedangJeda(tr) ? 1 : 0);
      piring.forEach(function (p) {
        p.rotation.y = -sudutPiring;
      });
      /* neon berkedip sesekali; setelah diklik warnanya berganti-ganti */
      var ph = t % 9,
        kedip = ph < 0.4 ? (Math.sin(ph * 70) > -0.2 ? 1 : 0.2) : 1,
        pelangi = tr < neonSampai;
      neon.forEach(function (o, i) {
        var c = o.material.color;
        if (pelangi)
          c.copy(o.userData.dasar).offsetHSL((tr * 0.6 + i * 0.03) % 1, 0, 0);
        else c.copy(o.userData.dasar);
        var warnaGlow = c.clone();
        hdr(c, 1.5);
        if (!pelangi) c.multiplyScalar(kedip);
        o.userData.glow.forEach(function (gl) {
          gl.material.color.copy(warnaGlow);
          gl.material.opacity =
            (0.28 + 0.4 * malam) * (pelangi ? 1 : kedip) * (S.bloomOn ? 0.55 : 1);
        });
      });
      led.forEach(function (o) {
        hdr(o.material.color.copy(o.userData.dasar), 1.5);
        o.userData.glow.forEach(function (gl) {
          gl.material.opacity = (0.22 + 0.5 * malam) * (S.bloomOn ? 0.55 : 1);
        });
      });
      if (langitLukis) langitLukis.pada(t);
      /* jam dinding menunjukkan waktu asli pengunjung */
      var kini = new Date(),
        det = kini.getSeconds() + kini.getMilliseconds() / 1000,
        men = kini.getMinutes() + det / 60,
        jam = (kini.getHours() % 12) + men / 60;
      if (jarum.jarum_detik)
        jarum.jarum_detik.rotation.z = -(det / 60) * Math.PI * 2;
      if (jarum.jarum_menit)
        jarum.jarum_menit.rotation.z = -(men / 60) * Math.PI * 2;
      if (jarum.jarum_jam)
        jarum.jarum_jam.rotation.z = -(jam / 12) * Math.PI * 2;
      /* lampu tumblr berkedip pelan */
      bohlam.forEach(function (b, i) {
        var v = 0.72 + 0.28 * Math.sin(t * 1.6 + i * 1.93);
        b.material.color.setRGB(v, v * 0.82, v * 0.52);
        hdr(b.material.color, 1.3);
        if (b.userData.glow)
          b.userData.glow.material.opacity =
            (0.22 + 0.7 * malam) * v * (S.bloomOn ? 0.6 : 1);
      });
      /* kucing bernapas: skala dijaga terhadap pusat tubuhnya */
      if (kucing) {
        var napas = Math.sin(t * 2.2);
        /* diklik: melompat kecil, punggung melengkung, lalu mendengkur (bergetar halus) */
        var sy = 1 + 0.045 * napas + 0.07 * bk + bk * Math.sin(t * 38) * 0.012,
          sxz = 1 + 0.014 * napas - 0.025 * bk;
        var lompat =
          lamaB >= 0 && lamaB < 0.4
            ? 0.09 * Math.sin((lamaB / 0.4) * Math.PI)
            : 0;
        kucing.scale.set(sxz, sy, sxz);
        kucing.position.set(
          -0.809 * (1 - sxz),
          0.166 * (1 - sy) + lompat,
          0.529 * (1 - sxz),
        );
      }
      var k = Math.floor(t * 5);
      if (k !== ketuk) {
        ketuk = k;
        lampu.forEach(function (l, i) {
          var nyala = Math.sin(k * 12.9898 + i * 78.233) > -0.2;
          l.material.color.copy(nyala ? (i % 4 ? hijau : toska) : redup);
          if (nyala) hdr(l.material.color, 1.3);
        });
      }
      if (!rakel) return;
      /* 0–55% menyapu, 55–80% terangkat lalu kembali */
      var f = (t % 4.2) / 4.2;
      var sapu = Math.min(f / 0.55, 1);
      var balik = Math.max(0, Math.min((f - 0.55) / 0.25, 1));
      sapu = sapu * sapu * (3 - 2 * sapu);
      var maju = balik > 0 ? 1 - balik : sapu;
      rakel.position.set(
        asal.x,
        asal.y + Math.sin(balik * Math.PI) * 0.14,
        asal.z - 0.17 + maju * 0.34,
      );
      if (cetak) cetak.sapu(f > 0.94 ? 0 : balik > 0 ? 1 : sapu);
    };
    /* benda yang bisa diklik: cari yang kena sinar dari titik layar (nx, ny dalam -1..1) */
    api.uji = function (nx, ny, kam) {
      var sasaran = proksi.concat(penyapu.grup);
      if (kucing) sasaran.push(kucing);
      sinarKlik.setFromCamera({ x: nx, y: ny }, kam);
      var kena = sinarKlik.intersectObjects(sasaran, true);
      for (var i = 0; i < kena.length; i++) {
        var o = kena[i].object;
        while (o && !o.userData.aksi) o = o.parent;
        if (o) return o.userData.aksi;
      }
      return null;
    };
    api.lakukan = function (aksi) {
      var suara = window.PortoSuara;
      if (aksi === "kucing") bangun = tKini;
      else if (aksi === "piringan")
        piringHidup = suara ? suara.klikPiringan(piringHidup) : !piringHidup;
      else if (aksi === "robot") penyapu.jeda(tKini);
      else if (aksi === "neon") neonSampai = tKini + 4;
      else if (aksi === "jendela") {
        malamManual = malamNow > 0.5 ? 0 : 0.96;
      }
      if (suara && aksi !== "piringan")
        suara.sfx(
          aksi === "jendela" ? (malamManual > 0.5 ? "malam" : "siang") : aksi,
        );
    };
    return api;
  }

  S.hidupkan = hidupkan;
  S.DIAM = DIAM;
})();
