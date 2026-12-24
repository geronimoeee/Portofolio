/* studio/03-benda.js: robot, pesawat kertas, sinar, uap. */
(function () {
  "use strict";
  var T = window.THREE;
  if (!T || !T.GLTFLoader) return;
  var S = (window.PortoStudioBagian = window.PortoStudioBagian || {});
  var titikCahaya = S.titikCahaya;
  var hdr = S.hdr;

  /* kabel data antar benda; denyut cahaya mengalir sesuai bab yang sedang tampil */
  function jaringan(model) {
    function V(x, y, z) {
      return new T.Vector3(x, z, -y);
    }
    var jalur = [
      {
        fokus: 1,
        p: [
          [-1.2, 1.8, 1.075],
          [-0.8, 1.86, 1.075],
          [-0.38, 1.88, 1.075],
          [-0.2, 1.9, 1.075],
          [-0.14, 1.9, 1.07],
          [-0.11, 1.9, 0.97],
          [-0.02, 1.92, 0.75],
          [0.1, 1.93, 0.6],
          [0.17, 1.93, 0.55],
        ],
      },
      {
        fokus: 2,
        p: [
          [-0.72, 1.66, 1.075],
          [-0.7, 1.78, 1.075],
          [-0.68, 1.87, 1.075],
        ],
      },
      {
        fokus: 4,
        p: [
          [0.55, 1.5, 0.03],
          [0.9, 1.0, 0.03],
          [1.4, 0.35, 0.03],
          [1.85, -0.05, 0.03],
          [1.9, -0.1, 0.25],
        ],
      },
      {
        fokus: 5,
        p: [
          [0.4, 1.5, 0.03],
          [0.1, 0.6, 0.03],
          [-0.2, -1.0, 0.03],
          [-1.5, -1.85, 0.03],
          [-2.3, -1.82, 0.03],
          [-2.7, -1.78, 0.03],
          [-2.92, -1.72, 0.2],
        ],
      },
    ];
    var kabel = new T.MeshBasicMaterial({ color: 0x1e2a1c });
    var tekstur = titikCahaya("205,240,0");
    jalur.forEach(function (j) {
      j.kurva = new T.CatmullRomCurve3(
        j.p.map(function (q) {
          return V(q[0], q[1], q[2]);
        }),
      );
      var tabung = new T.Mesh(
        new T.TubeGeometry(j.kurva, 60, 0.009, 6, false),
        kabel,
      );
      tabung.name = "kabel";
      model.add(tabung);
      j.denyut = [];
      for (var i = 0; i < 3; i++) {
        var sp = new T.Sprite(
          new T.SpriteMaterial({
            map: tekstur,
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
          }),
        );
        model.add(sp);
        j.denyut.push(sp);
      }
    });
    return function (t, s) {
      jalur.forEach(function (j) {
        var aktif = Math.max(0, 1 - Math.abs(s - j.fokus) / 1.1);
        j.denyut.forEach(function (sp, i) {
          var u = (t * (0.1 + 0.22 * aktif) + i / 3) % 1;
          sp.position.copy(j.kurva.getPointAt(u));
          sp.scale.setScalar(0.07 + 0.07 * aktif);
          sp.material.opacity = (0.35 + 0.65 * aktif) * Math.sin(u * Math.PI);
        });
      });
    };
  }

  /* robot penyapu lantai yang berkeliling pelan */
  function robot(model) {
    var g = new T.Group();
    g.name = "robot";
    var badan = new T.Mesh(
      new T.CylinderGeometry(0.17, 0.17, 0.06, 40),
      new T.MeshBasicMaterial({ color: 0xcfcabb }),
    );
    badan.position.y = 0.045;
    g.add(badan);
    var tutup = new T.Mesh(
      new T.CylinderGeometry(0.15, 0.15, 0.012, 40),
      new T.MeshBasicMaterial({ color: 0xece9e0 }),
    );
    tutup.position.y = 0.081;
    g.add(tutup);
    var lampuR = new T.Mesh(
      new T.CylinderGeometry(0.045, 0.045, 0.012, 24),
      new T.MeshBasicMaterial({ color: 0xcdf000 }),
    );
    lampuR.position.y = 0.09;
    g.add(lampuR);
    var bumper = new T.Mesh(
      new T.TorusGeometry(0.168, 0.014, 8, 24, Math.PI * 0.8),
      new T.MeshBasicMaterial({ color: 0x2b2d31 }),
    );
    bumper.rotation.x = Math.PI / 2;
    bumper.rotation.z = -Math.PI * 0.4;
    bumper.position.y = 0.045;
    g.add(bumper);
    var bayang = document.createElement("canvas");
    bayang.width = bayang.height = 64;
    var c = bayang.getContext("2d");
    var p = c.createRadialGradient(32, 32, 4, 32, 32, 31);
    p.addColorStop(0, "rgba(0,0,0,.55)");
    p.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = p;
    c.fillRect(0, 0, 64, 64);
    var alas = new T.Mesh(
      new T.PlaneGeometry(0.62, 0.62),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(bayang),
        transparent: true,
        depthWrite: false,
      }),
    );
    alas.rotation.x = -Math.PI / 2;
    alas.position.y = 0.004;
    g.add(alas);
    model.add(g);
    var CX = 0.1,
      CY = -1.6,
      JARI = 0.17;
    /* rintangan di lantai: [x, y, radius] dalam koordinat Blender; robot menghindarinya */
    var rintangan = [
      [-0.85, -0.5, 0.55], // kucing tidur
      [2.05, -0.15, 0.62], // alas mesin sablon
      [3.2, -1.1, 0.5], // tumpukan paket
      [2.66, -1.5, 0.42], // paket
      [-1.5, 0.55, 0.45], // kursi
      [-3.0, -1.35, 0.7], // bar kopi
    ];
    function di(a) {
      var x = CX + 1.5 * Math.sin(a),
        y = CY + 0.3 * Math.sin(2 * a);
      /* dorong keluar dari tiap rintangan sampai ada jarak aman */
      for (var k = 0; k < 2; k++)
        rintangan.forEach(function (o) {
          var dx = x - o[0],
            dy = y - o[1],
            d = Math.sqrt(dx * dx + dy * dy),
            batas = o[2] + JARI + 0.05;
          if (d < batas) {
            if (d < 0.001) {
              dx = 0;
              dy = -1;
              d = 1;
            }
            x = o[0] + (dx / d) * batas;
            y = o[1] + (dy / d) * batas;
          }
        });
      /* tetap di dalam lantai */
      x = Math.max(-3.3, Math.min(3.3, x));
      y = Math.max(-2.2, Math.min(2.2, y));
      return new T.Vector3(x, 0.016, -y);
    }
    var depan = new T.Vector3();
    var aR = 0,
      tLamaR = null,
      jedaMulai = -99;
    var fungsi = function (t, diam) {
      var dt = tLamaR === null ? 0 : Math.min(0.1, Math.max(0, t - tLamaR));
      tLamaR = t;
      /* diketuk: berhenti, berputar di tempat, lalu lanjut */
      var lama = t - jedaMulai;
      var kec =
        lama < 0
          ? 1
          : lama < 0.25
            ? 1 - lama / 0.25
            : lama < 2.2
              ? 0
              : Math.min(1, (lama - 2.2) / 0.6);
      aR += dt * 0.26 * (diam ? 0 : kec);
      g.position.copy(di(aR));
      depan.copy(di(aR + 0.05));
      g.lookAt(depan);
      g.rotateY(-Math.PI / 2);
      if (lama > 0.25 && lama < 2.2) {
        var q = (lama - 0.25) / 1.95;
        g.rotateY(Math.PI * 2 * q * q * (3 - 2 * q));
        lampuR.material.color.setRGB(1, 0.15 + 0.2 * Math.sin(t * 14), 0.1);
      } else {
        lampuR.material.color.setRGB(
          0.6 + 0.4 * Math.sin(t * 3),
          0.8 + 0.2 * Math.sin(t * 3),
          0,
        );
        hdr(lampuR.material.color, 1.3);
      }
    };
    fungsi.grup = g;
    fungsi.jeda = function (t) {
      jedaMulai = t;
    };
    fungsi.sedangJeda = function (t) {
      var l = t - jedaMulai;
      return l > 0.1 && l < 2.2;
    };
    return fungsi;
  }

  /* pesawat kertas terbang melingkar di atas ruangan */
  function pesawat(model) {
    var v = new Float32Array([
      0, 0, 0.3, -0.16, 0.02, -0.2, 0, -0.07, -0.2, 0, 0, 0.3, 0, -0.07, -0.2,
      0.16, 0.02, -0.2, 0, 0, 0.3, -0.16, 0.02, -0.2, 0.16, 0.02, -0.2,
    ]);
    var w = new Float32Array([
      1, 1, 0.97, 0.9, 0.9, 0.85, 0.8, 0.8, 0.76, 0.72, 0.75, 0.6, 0.62, 0.66,
      0.5, 0.78, 0.82, 0.6, 0.82, 0.95, 0.35, 0.82, 0.95, 0.35, 0.82, 0.95,
      0.35,
    ]);
    var geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(v, 3));
    geo.setAttribute("color", new T.BufferAttribute(w, 3));
    var m = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
    );
    m.name = "pesawat";
    m.scale.setScalar(0.95);
    model.add(m);
    var tekstur = titikCahaya("205,240,0");
    var jejak = [];
    for (var i = 0; i < 9; i++) {
      var sp = new T.Sprite(
        new T.SpriteMaterial({
          map: tekstur,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      );
      model.add(sp);
      jejak.push(sp);
    }
    function di(a) {
      return new T.Vector3(
        0.1 + 2.1 * Math.cos(a),
        2.85 + 0.25 * Math.sin(a * 2),
        -(0.1 + 1.55 * Math.sin(a)),
      );
    }
    var depan = new T.Vector3();
    return function (t, kamera) {
      var a = t * 0.3;
      m.position.copy(di(a));
      /* dekat kamera pesawatnya mengecil sampai hilang, supaya tidak menutupi layar */
      var dekat = kamera
        ? Math.max(
            0,
            Math.min(1, (m.position.distanceTo(kamera.position) - 2) / 1.2),
          )
        : 1;
      m.visible = dekat > 0.01;
      m.scale.setScalar(0.95 * dekat);
      depan.copy(di(a + 0.06));
      m.lookAt(depan);
      m.rotateZ(0.45);
      jejak.forEach(function (sp, i) {
        sp.position.copy(di(a - (i + 1) * 0.07));
        sp.visible = m.visible;
        sp.scale.setScalar(0.05 * dekat * (1 - i / 10));
        sp.material.opacity = 0.5 * (1 - i / 9);
      });
    };
  }

  /* berkas sinar matahari dari jendela dengan debu melayang */
  function sinar(model) {
    var X0 = -1.53,
      X1 = -0.47,
      Z0 = 1.55,
      Z1 = 2.65,
      PJ = 0.62;
    function titik(x, z, u) {
      return [x - 1.25 * u, z - 2.4 * u, -(2.4 - 4.2 * u)];
    }
    var sudut = [
      [X0, Z0],
      [X1, Z0],
      [X1, Z1],
      [X0, Z1],
    ];
    var pos = [],
      warna = [],
      idx = [];
    [0, PJ].forEach(function (u, k) {
      sudut.forEach(function (c) {
        pos.push.apply(pos, titik(c[0], c[1], u));
        var a = k ? 0 : 0.05;
        warna.push(1 * a, 0.64 * a, 0.32 * a);
      });
    });
    for (var c = 0; c < 4; c++) {
      var d = (c + 1) % 4;
      idx.push(c, d, 4 + d, c, 4 + d, 4 + c);
    }
    var g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(warna, 3));
    g.setIndex(idx);
    var m = new T.Mesh(
      g,
      new T.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    m.name = "sinar";
    m.renderOrder = 3;
    model.add(m);
    var bulat = document.createElement("canvas");
    bulat.width = bulat.height = 32;
    var c2 = bulat.getContext("2d");
    var pd = c2.createRadialGradient(16, 16, 1, 16, 16, 15);
    pd.addColorStop(0, "rgba(255,236,200,1)");
    pd.addColorStop(1, "rgba(255,200,140,0)");
    c2.fillStyle = pd;
    c2.fillRect(0, 0, 32, 32);
    var N = 70,
      dasar = [],
      pa = new Float32Array(N * 3);
    for (var i = 0; i < N; i++)
      dasar.push([
        Math.random(),
        Math.random() * PJ * 0.95,
        Math.random(),
        Math.random() * 6.28,
      ]);
    var gp = new T.BufferGeometry();
    gp.setAttribute("position", new T.BufferAttribute(pa, 3));
    var pts = new T.Points(
      gp,
      new T.PointsMaterial({
        map: new T.CanvasTexture(bulat),
        size: 0.04,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    pts.frustumCulled = false;
    model.add(pts);
    var fungsi;
    var pudarFn = function (k) {
      m.material.opacity = k;
      pts.visible = k > 0.02;
    };
    fungsi = function (t) {
      for (var i = 0; i < N; i++) {
        var b = dasar[i];
        var u = b[1],
          x = X0 + (X1 - X0) * b[0] + Math.sin(t * 0.4 + b[3]) * 0.04,
          z =
            Z0 +
            (Z1 - Z0) * b[2] +
            Math.cos(t * 0.33 + b[3]) * 0.05 -
            ((t * 0.02 + b[3]) % 0.1);
        var p = titik(x, z, u);
        pa[i * 3] = p[0];
        pa[i * 3 + 1] = p[1];
        pa[i * 3 + 2] = p[2];
      }
      gp.attributes.position.needsUpdate = true;
      pts.material.opacity = 0.6 + 0.2 * Math.sin(t * 0.8);
    };
    fungsi.pudar = pudarFn;
    return fungsi;
  }

  /* simbol yang naik pelan: not musik, Zzz, hati, tanda seru. k (0–1) mengatur kemunculannya */
  function melayang(model, asal, jenis, jumlah, tinggi, warna) {
    var daftar = [];
    for (var i = 0; i < jumlah; i++) {
      var g = document.createElement("canvas");
      g.width = g.height = 64;
      var c = g.getContext("2d");
      c.fillStyle = c.strokeStyle = warna[i % warna.length];
      if (jenis === "z") {
        c.font = "bold 46px Arial, sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(i % 2 ? "z" : "Z", 32, 34);
      } else if (jenis === "!") {
        c.font = "bold 58px Arial, sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText("!", 32, 34);
      } else if (jenis === "h") {
        c.beginPath();
        c.moveTo(32, 54);
        c.bezierCurveTo(4, 34, 10, 8, 32, 24);
        c.bezierCurveTo(54, 8, 60, 34, 32, 54);
        c.fill();
      } else {
        c.beginPath();
        c.ellipse(24, 46, 10, 7, -0.4, 0, 7);
        c.fill();
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(32, 44);
        c.lineTo(32, 12);
        c.quadraticCurveTo(46, 16, 46, 30);
        c.stroke();
      }
      var s = new T.Sprite(
        new T.SpriteMaterial({
          map: new T.CanvasTexture(g),
          transparent: true,
          depthWrite: false,
        }),
      );
      model.add(s);
      daftar.push(s);
    }
    return function (t, k) {
      if (k === undefined) k = 1;
      daftar.forEach(function (s, i) {
        s.visible = k > 0.01;
        if (!s.visible) return;
        var u = (t * (jenis === "!" ? 0.5 : 0.22) + i / daftar.length) % 1;
        s.position.set(
          asal[0] + Math.sin(t * 1.1 + i * 2.4) * 0.07 * u + u * 0.06,
          asal[1] + u * tinggi,
          asal[2],
        );
        s.scale.setScalar(
          (jenis === "z" ? 0.07 : jenis === "!" ? 0.12 : 0.09) + u * 0.06,
        );
        s.material.opacity = k * 0.9 * Math.sin(u * Math.PI);
      });
    };
  }

  /* uap hangat di atas cangkir */
  function uap(model, x, y, z) {
    var g = document.createElement("canvas");
    g.width = g.height = 64;
    var c = g.getContext("2d");
    var pudar = c.createRadialGradient(32, 32, 2, 32, 32, 31);
    pudar.addColorStop(0, "rgba(255,255,255,1)");
    pudar.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = pudar;
    c.fillRect(0, 0, 64, 64);
    var peta = new T.CanvasTexture(g);
    var daftar = [];
    for (var i = 0; i < 7; i++) {
      var s = new T.Sprite(
        new T.SpriteMaterial({
          map: peta,
          transparent: true,
          depthWrite: false,
        }),
      );
      s.name = "uap";
      model.add(s);
      daftar.push(s);
    }
    return function (t) {
      daftar.forEach(function (s, i) {
        var u = (t * 0.35 + i / daftar.length) % 1;
        s.position.set(
          x + Math.sin(t * 1.3 + i * 2) * 0.025 * u,
          y + u * 0.26,
          z + Math.cos(t + i) * 0.015 * u,
        );
        s.scale.setScalar(0.035 + u * 0.09);
        s.material.opacity = 0.35 * Math.sin(u * Math.PI);
      });
    };
  }

  S.uap = uap;
  S.sinar = sinar;
  S.jaringan = jaringan;
  S.robot = robot;
  S.pesawat = pesawat;
  S.melayang = melayang;
})();
