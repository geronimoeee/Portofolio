/* porto-menx.js — mainan 3D di halaman MenX: HP berisi layar aplikasi di depan matahari
   terbit dari ikonnya. Klik mengganti mode terang dan gelap, seret untuk memutar. */
(function () {
  "use strict";
  var T = window.THREE,
    U = window.PortoUmum;
  if (!T || !U) return;
  var GAMBAR = "../assets/img/projects/menx/";
  var LEBAR = 1.5,
    TINGGI = (LEBAR * 1750) / 780;

  function kotakBulat(w, h, r) {
    var b = new T.Shape(),
      x = w / 2,
      y = h / 2;
    b.moveTo(-x + r, -y);
    b.lineTo(x - r, -y);
    b.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
    b.lineTo(x, y - r);
    b.absarc(x - r, y - r, r, 0, Math.PI / 2);
    b.lineTo(-x + r, y);
    b.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
    b.lineTo(-x, -y + r);
    b.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
    return b;
  }
  /* bidang bersudut bulat yang gambarnya pas dari tepi ke tepi */
  function bidang(w, h, r, opsi) {
    var g = new T.ShapeGeometry(kotakBulat(w, h, r), 16);
    var p = g.attributes.position,
      uv = g.attributes.uv;
    for (var i = 0; i < p.count; i++)
      uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    return new T.Mesh(g, new T.MeshBasicMaterial(opsi));
  }
  function balok(w, h, r, tebal, bahan) {
    var g = new T.ExtrudeGeometry(kotakBulat(w, h, r), {
      depth: tebal,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      bevelSegments: 3,
      curveSegments: 20,
    });
    g.translate(0, 0, -tebal / 2);
    return new T.Mesh(g, bahan);
  }

  function hp(kepala) {
    var wadah = U.elemen("div", "porto-vga");
    var info = U.elemen("div", "porto-rak-info mono");
    info.setAttribute("aria-live", "polite");
    wadah.appendChild(info);
    kepala.style.position = "relative";
    kepala.classList.add("porto-ada-vga");
    kepala.appendChild(wadah);

    var P = U.panggung(wadah, {
      fov: 30,
      ambien: 0.6,
      terang: 0.9,
      gambar: gambar,
    });
    var semua = new T.Group();
    P.scene.add(semua);

    /* ---------- HP dengan dua layar: terang dan gelap ---------- */
    var ponsel = new T.Group();
    semua.add(ponsel);
    ponsel.add(
      balok(
        LEBAR + 0.1,
        TINGGI + 0.1,
        0.27,
        0.13,
        U.bahan("#1b1d16", { kasar: 0.35, logam: 0.5 }),
      ),
    );
    var pemuat = new T.TextureLoader();
    function layar(berkas, z) {
      var t = pemuat.load(GAMBAR + berkas);
      t.encoding = T.sRGBEncoding;
      t.anisotropy = 8;
      var m = bidang(LEBAR, TINGGI, 0.22, { map: t, transparent: true });
      m.position.z = z;
      ponsel.add(m);
      return m;
    }
    layar("menx1.webp", 0.09);
    var gelapLayar = layar("menx7.webp", 0.094);
    gelapLayar.renderOrder = 1;

    /* ---------- matahari terbit dari ikon MenX, dan bulan ---------- */
    var langit = new T.Group();
    langit.position.set(0, -0.35, -0.75);
    semua.add(langit);
    function polos(hex) {
      return new T.MeshBasicMaterial({
        color: U.warna(hex),
        side: T.DoubleSide,
      });
    }
    var surya = new T.Group();
    langit.add(surya);
    var cakram = new T.Mesh(
      new T.CircleGeometry(1.45, 64, 0, Math.PI),
      polos("#f2a33a"),
    );
    surya.add(cakram);
    var sinar = [0, 45, 90, 135, 180].map(function (sudut) {
      var poros = new T.Group();
      poros.rotation.z = (sudut * Math.PI) / 180;
      var s = bidang(0.55, 0.2, 0.099, {
        color: U.warna("#f2a33a"),
        side: T.DoubleSide,
      });
      s.position.x = 2.05;
      poros.add(s);
      langit.add(poros);
      return poros;
    });
    var ufuk = bidang(5.1, 0.07, 0.034, {
      color: U.warna("#f4f4ed"),
      side: T.DoubleSide,
    });
    ufuk.position.y = -0.14;
    langit.add(ufuk);
    var sabit = new T.Shape();
    sabit.absarc(0, 0, 0.5, Math.PI * 0.35, Math.PI * 1.65, false);
    sabit.absarc(0.24, 0, 0.45, -Math.PI * 0.47, Math.PI * 0.47, true);
    var bulan = new T.Mesh(new T.ShapeGeometry(sabit, 32), polos("#d9d4f5"));
    bulan.position.set(1.45, 1.8, 0);
    bulan.rotation.z = -0.4;
    langit.add(bulan);

    /* ---------- petak mata kuliah, warnanya sama dengan di aplikasi ---------- */
    var petak = [
      ["RP", "#c8a03c", "#a03a20", -1.62, 0.92, 0.35],
      ["KP", "#3c2460", "#7a68c8", 1.66, 0.5, 0.5],
      ["TI", "#8c2848", "#b0409a", -1.55, -1.1, 0.55],
      ["MP", "#1c5a50", "#3a9a86", 1.58, -1.18, 0.3],
    ].map(function (d, i) {
      var k = U.kanvas(256, 256);
      var g = k.x.createLinearGradient(0, 0, 256, 256);
      g.addColorStop(0, d[1]);
      g.addColorStop(1, d[2]);
      k.x.fillStyle = g;
      k.x.fillRect(0, 0, 256, 256);
      k.x.fillStyle = "#fff";
      k.x.font = '800 92px "Plus Jakarta Sans", sans-serif';
      k.x.textAlign = "center";
      k.x.textBaseline = "middle";
      k.x.fillText(d[0], 128, 134);
      k.t.needsUpdate = true;
      var kotak = new T.Group();
      kotak.add(balok(0.62, 0.62, 0.16, 0.1, U.bahan(d[1], { kasar: 0.4 })));
      var muka = bidang(0.64, 0.64, 0.17, { map: k.t });
      muka.position.z = 0.073;
      kotak.add(muka);
      kotak.position.set(d[3], d[4], d[5]);
      semua.add(kotak);
      return { g: kotak, y: d[4], fase: i * 1.7 };
    });

    var gelap = false,
      k = 0,
      putar = 0,
      tekuk = 0,
      bahasa = "";
    function tulis() {
      var id = U.bahasa() === "id";
      info.textContent = gelap
        ? id
          ? "Klik untuk mode terang, seret untuk memutar"
          : "Click for light mode, drag to rotate"
        : id
          ? "Klik untuk mode gelap, seret untuk memutar"
          : "Click for dark mode, drag to rotate";
    }
    U.sentuh(
      wadah,
      function () {
        gelap = !gelap;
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
      k += ((gelap ? 1 : 0) - k) * Math.min(1, dt * 4);
      gelapLayar.material.opacity = k;
      /* matahari tenggelam di balik ufuk, lalu bulan muncul */
      surya.visible = k < 0.97;
      surya.scale.set(1 - k * 0.12, 1 - k, 1);
      sinar.forEach(function (s, i) {
        var n = Math.max(0.001, 1 - k * 1.6);
        s.visible = n > 0.01;
        s.scale.set(n, n, 1);
        s.children[0].position.x = 2.05 + Math.sin(t * 2 + i) * 0.03;
      });
      var b = Math.max(0.001, k * 1.5 - 0.5);
      bulan.scale.set(b, b, 1);
      bulan.position.y = 1.2 + k * 0.6;
      petak.forEach(function (p) {
        p.g.position.y = p.y + Math.sin(t * 1.2 + p.fase) * 0.07;
        p.g.rotation.set(0.05, Math.sin(t * 0.8 + p.fase) * 0.25, 0.04);
      });
      ponsel.position.y = Math.sin(t * 1.3) * 0.04;
      semua.rotation.set(0.04 + tekuk + P.my * 0.08, -0.3 + putar + P.mx * 0.22, 0);
      var d = Math.max(8.1, 2.75 / (0.268 * P.aspek));
      P.cam.position.set(0, 0, d);
      P.cam.lookAt(0, -0.12, 0);
    }
  }

  window.PortoMenx = { hp: hp };
})();
