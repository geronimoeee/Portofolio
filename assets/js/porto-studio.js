/* porto-studio.js — studio 3D buatan Blender (assets/3d/studio.glb): meja kerja,
   server, dan mesin sablon. Cahayanya sudah dipanggang di Blender, jadi di sini
   hanya layar, lampu, rakel, dan kamera yang bergerak. */
(function () {
  "use strict";
  var T = window.THREE;
  if (!T || !T.GLTFLoader) return;

  var dimuat = {};
  function muat(akar) {
    var alamat = akar + "assets/3d/studio.glb";
    if (!dimuat[alamat])
      dimuat[alamat] = new Promise(function (ya, gagal) {
        new T.GLTFLoader().load(alamat, ya, undefined, gagal);
      });
    return dimuat[alamat];
  }

  /* bloom: benda menyala (neon, lampu, LED) memancar. Warnanya dibuat melebihi 1 (hdr) supaya
     hanya benda menyala yang memancar, bukan layar putih. Mati sendiri di perangkat yang lambat. */
  var bloomOn = false;
  function hdr(c, k) {
    if (!bloomOn) return c;
    var l = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
    var m = k / Math.max(l, 0.05);
    if (m > 1) c.multiplyScalar(m);
    return c;
  }
  function buatBloom(r, scene, cam) {
    try {
      if (!r.capabilities.isWebGL2) return null;
      if (matchMedia("(pointer: coarse)").matches) return null; // efek pendar terlalu berat untuk ponsel
      if (
        !(
          r.extensions.has("EXT_color_buffer_float") ||
          r.extensions.has("EXT_color_buffer_half_float")
        )
      )
        return null;
      if (
        !(
          T.EffectComposer &&
          T.UnrealBloomPass &&
          T.RenderPass &&
          T.ShaderPass &&
          T.GammaCorrectionShader
        )
      )
        return null;
      var rt = new T.WebGLRenderTarget(2, 2, {
        type: T.HalfFloatType,
        format: T.RGBAFormat,
        minFilter: T.LinearFilter,
        magFilter: T.LinearFilter,
      });
      rt.samples = 4;
      var k = new T.EffectComposer(r, rt);
      k.renderTarget2.samples = 4;
      k.setPixelRatio(r.getPixelRatio());
      k.addPass(new T.RenderPass(scene, cam));
      var pancar = new T.UnrealBloomPass(
        new T.Vector2(256, 256),
        0.75,
        0.55,
        1.0,
      );
      /* cahaya ditambahkan ke warna saja; alpha dibiarkan supaya latar di luar ruangan tetap tembus */
      var m = pancar.materialCopy;
      m.blending = T.CustomBlending;
      m.blendSrc = T.SrcAlphaFactor;
      m.blendDst = T.OneFactor;
      m.blendSrcAlpha = T.ZeroFactor;
      m.blendDstAlpha = T.OneFactor;
      k.addPass(pancar);
      k.addPass(new T.ShaderPass(T.GammaCorrectionShader));
      return k;
    } catch (e) {
      return null;
    }
  }

  function buatRenderer(wadah) {
    var r = new T.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(
      Math.min(
        window.devicePixelRatio || 1,
        matchMedia("(pointer: coarse)").matches ? 1.2 : 1.5,
      ),
    );
    r.outputEncoding = T.sRGBEncoding;
    r.domElement.setAttribute("aria-hidden", "true");

    wadah.appendChild(r.domElement);
    return r;
  }

  /* ---------- isi layar ---------- */
  function kanvas(w, h) {
    var k = document.createElement("canvas");
    k.width = w;
    k.height = h;
    var t = new T.CanvasTexture(k);
    t.flipY = false;
    t.encoding = T.sRGBEncoding;
    t.anisotropy = 8;
    return { x: k.getContext("2d"), t: t, w: w, h: h };
  }
  function gambarBergilir(w, h, daftar, latar, selebar, jarakAtas) {
    var k = kanvas(w, h),
      simpan = [],
      ke = -1;
    k.x.fillStyle = latar;
    k.x.fillRect(0, 0, w, h);
    k.pada = function (n) {
      var i = n % daftar.length;
      if (i === ke || location.protocol === "file:") return;
      ke = i;
      var g = simpan[i];
      function lukis() {
        var s = selebar
          ? w / g.naturalWidth
          : Math.max(w / g.naturalWidth, h / g.naturalHeight);
        k.x.fillStyle = latar;
        k.x.fillRect(0, 0, w, h);
        k.x.drawImage(
          g,
          (w - g.naturalWidth * s) / 2,
          jarakAtas || 0,
          g.naturalWidth * s,
          g.naturalHeight * s,
        );
        if (jarakAtas && h > w) {
          /* bilah status di sekitar Dynamic Island */
          k.x.fillStyle = "#17181a";
          k.x.font = "700 30px system-ui, sans-serif";
          k.x.fillText("9.41", 54, jarakAtas * 0.66);
          k.x.fillRect(w - 104, jarakAtas * 0.4, 50, 22);
        } else if (jarakAtas) {
          /* bilah menu MacBook, notch berada di tengahnya */
          k.x.fillStyle = "#17181a";
          k.x.fillRect(0, 0, w, jarakAtas);
        }
        k.t.needsUpdate = true;
      }
      if (!g) {
        g = simpan[i] = new Image();
        g.onload = lukis;
        g.src = daftar[i];
      } else if (g.complete) lukis();
    };
    k.pada(0);
    return k;
  }
  /* desain yang "tersablon" di kaos, muncul mengikuti sapuan rakel */
  function cetakan() {
    var k = kanvas(540, 480);
    var lama = -1;
    k.sapu = function (p) {
      var n = Math.round(p * 60);
      if (n === lama) return;
      lama = n;
      var x = k.x;
      x.clearRect(0, 0, 540, 480);
      x.save();
      x.beginPath();
      x.rect(0, 0, 540, 480 * (n / 60));
      x.clip();
      x.fillStyle = "#17181a";
      x.textAlign = "center";
      x.font = '400 150px "Bebas Neue", Impact, sans-serif';
      x.fillText("ROCKET", 270, 190);
      x.fillText("PRINTZ", 270, 330);
      x.fillRect(80, 365, 380, 22);
      x.restore();
      k.t.needsUpdate = true;
    };
    k.sapu(1);
    return k;
  }

  /* langit di balik jendela: sore yang pelan-pelan jadi malam mengikuti cerita */
  function langit() {
    var P = 512,
      Q = 342;
    var k = kanvas(P, Q);
    var diam = document.createElement("canvas");
    diam.width = P;
    diam.height = Q;
    var bintang = [];
    var bibit = 11;
    function acak() {
      bibit = (bibit * 16807) % 2147483647;
      return bibit / 2147483647;
    }
    function campur(a, b, m) {
      var r = [];
      for (var i = 0; i < 3; i++) r.push(Math.round(a[i] + (b[i] - a[i]) * m));
      return "rgb(" + r.join(",") + ")";
    }
    function lukis(m) {
      var c = diam.getContext("2d");
      var g = c.createLinearGradient(0, 0, 0, Q);
      g.addColorStop(0, campur([29, 26, 69], [8, 10, 32], m));
      g.addColorStop(0.35, campur([91, 58, 119], [18, 22, 58], m));
      g.addColorStop(0.62, campur([232, 111, 87], [34, 40, 92], m));
      g.addColorStop(0.8, campur([255, 179, 107], [52, 58, 118], m));
      g.addColorStop(1, campur([255, 216, 154], [70, 76, 134], m));
      c.fillStyle = g;
      c.fillRect(0, 0, P, Q);
      var sy = 222 + m * 190;
      var mt = c.createRadialGradient(320, sy, 3, 320, sy, 135);
      mt.addColorStop(0, "rgba(255,246,205,1)");
      mt.addColorStop(0.12, "rgba(255,212,140,.9)");
      mt.addColorStop(1, "rgba(255,150,90,0)");
      c.fillStyle = mt;
      c.fillRect(0, 0, P, Q);
      if (m > 0.2) {
        var bl = Math.min(1, (m - 0.2) / 0.5);
        var mo = c.createRadialGradient(410, 76, 4, 410, 76, 60);
        mo.addColorStop(0, "rgba(255,255,240," + 0.5 * bl + ")");
        mo.addColorStop(1, "rgba(180,190,255,0)");
        c.fillStyle = mo;
        c.fillRect(300, 0, 212, 170);
        c.fillStyle = "rgba(255,252,235," + bl + ")";
        c.beginPath();
        c.arc(410, 76, 15, 0, 7);
        c.fill();
        c.fillStyle = "rgba(205,205,225," + 0.55 * bl + ")";
        c.beginPath();
        c.arc(405, 72, 3.2, 0, 7);
        c.arc(416, 82, 2.4, 0, 7);
        c.fill();
      }
      bibit = 11;
      [
        [campur([80, 52, 116], [28, 32, 74], m), 50, 60, false],
        [campur([29, 19, 53], [10, 12, 30], m), 26, 50, true],
      ].forEach(function (l) {
        for (var x = -10; x < P; ) {
          var w = 20 + acak() * 36,
            h = l[1] + acak() * l[2];
          c.fillStyle = l[0];
          c.fillRect(x, Q - h, w, h);
          if (l[3])
            for (var wy = Q - h + 6; wy < Q - 5; wy += 10)
              for (var wx = x + 4; wx < x + w - 5; wx += 8)
                if (acak() > 0.6 - 0.45 * m) {
                  c.fillStyle = "rgba(255,210,122," + (0.7 + 0.25 * m) + ")";
                  c.fillRect(wx, wy, 3, 5);
                }
          x += w + 1 + acak() * 4;
        }
      });
      bintang = [];
      for (var i = 0; i < 70; i++)
        bintang.push([
          acak() * P,
          acak() * Q * 0.5,
          0.8 + acak() * 1.4,
          acak() * 6,
        ]);
    }
    var lama = -1,
      mLama = -1;
    k.malam = 0;
    k.pada = function (t) {
      var n = Math.floor(t * 10);
      var mq = Math.round(k.malam * 16);
      if (n === lama && mq === mLama) return;
      lama = n;
      if (mq !== mLama) {
        mLama = mq;
        lukis(mq / 16);
      }
      var m = mq / 16;
      k.x.drawImage(diam, 0, 0);
      var cx = k.x;
      [
        [60, 26, 0.9],
        [150, 52, 0.6],
        [90, 94, 1.2],
      ].forEach(function (aw, i) {
        var gx = ((aw[0] + t * (3 + i * 1.6)) % (P + 160)) - 80;
        cx.fillStyle = campur([255, 176, 150], [92, 100, 160], m)
          .replace("rgb", "rgba")
          .replace(")", "," + (0.34 + i * 0.05) + ")");
        for (var j = 0; j < 4; j++) {
          cx.beginPath();
          cx.ellipse(
            gx + j * 17 * aw[2],
            aw[1] + (j % 2) * 4,
            20 * aw[2],
            7 * aw[2],
            0,
            0,
            7,
          );
          cx.fill();
        }
      });
      for (var bi = 0; bi < 3; bi++) {
        var fase = ((t + bi * 3.1) % 19) / 19;
        if (fase > 0.55 || m > 0.6) continue;
        var bx = -20 + (fase / 0.55) * (P + 40),
          by = 120 + Math.sin(fase * 20 + bi) * 9 - bi * 16,
          ka = Math.sin(t * 13 + bi * 2) * 4;
        cx.strokeStyle = "#2a1a3d";
        cx.lineWidth = 1.5;
        cx.beginPath();
        cx.moveTo(bx - 8, by - ka);
        cx.quadraticCurveTo(bx - 3, by + 1, bx, by + 2);
        cx.quadraticCurveTo(bx + 3, by + 1, bx + 8, by - ka);
        cx.stroke();
      }
      var kb = 0.2 + 0.8 * m;
      bintang.forEach(function (b) {
        cx.fillStyle =
          "rgba(255,255,255," +
          kb * (0.25 + 0.6 * Math.abs(Math.sin(t * 1.3 + b[3]))) +
          ")";
        cx.fillRect(b[0], b[1], b[2] * 0.7, b[2] * 0.7);
      });
      k.t.needsUpdate = true;
    };
    k.pada(0);
    return k;
  }

  /* papan nama kedai kopi di dinding */
  function papanKopi() {
    var k = kanvas(780, 480);
    function lukis() {
      var x = k.x;
      x.fillStyle = "#2f7d32";
      x.fillRect(0, 0, 780, 480);
      x.strokeStyle = "#f3e6d0";
      x.lineWidth = 8;
      x.strokeRect(24, 24, 732, 432);
      x.fillStyle = "#f3e6d0";
      x.textAlign = "center";
      x.font = '400 168px "Bebas Neue", Impact, sans-serif';
      x.fillText("WARKOP", 390, 205);
      x.fillText("KONCO", 390, 360);
      x.font = '700 34px "Plus Jakarta Sans", sans-serif';
      x.fillText("Pesan kopi tanpa antre", 390, 420);
      k.t.needsUpdate = true;
    }
    lukis();
    if (document.fonts) document.fonts.ready.then(lukis);
    return k;
  }

  /* tekstur titik cahaya lembut */
  function titikCahaya(rgb) {
    var g = document.createElement("canvas");
    g.width = g.height = 64;
    var c = g.getContext("2d");
    var p = c.createRadialGradient(32, 32, 1, 32, 32, 31);
    p.addColorStop(0, "rgba(" + rgb + ",1)");
    p.addColorStop(0.35, "rgba(" + rgb + ",.45)");
    p.addColorStop(1, "rgba(" + rgb + ",0)");
    c.fillStyle = p;
    c.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(g);
  }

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
    return function (t) {
      var a = t * 0.3;
      m.position.copy(di(a));
      depan.copy(di(a + 0.06));
      m.lookAt(depan);
      m.rotateZ(0.45);
      jejak.forEach(function (sp, i) {
        sp.position.copy(di(a - (i + 1) * 0.07));
        sp.scale.setScalar(0.05 * (1 - i / 10));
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

  /* memasang tekstur hidup pada model; mengembalikan fungsi pembaruan per bingkai */
  var tahap = 0;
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
          [akar + "assets/img/certs/imphnen.webp"],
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
    var api = function (tr) {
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
      var malamAuto = Math.max(0, Math.min(1, (tahap - 0.9) / 4.1)) * 0.88;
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
          (1 - Math.min(1, malam * 1.3)) * Math.max(0, 1 - tahap * 2.2),
        );
      kabelData(t, tahap);
      penyapu(tr, DIAM);
      kertas(t);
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
            (0.28 + 0.4 * malam) * (pelangi ? 1 : kedip) * (bloomOn ? 0.55 : 1);
        });
      });
      led.forEach(function (o) {
        hdr(o.material.color.copy(o.userData.dasar), 1.5);
        o.userData.glow.forEach(function (gl) {
          gl.material.opacity = (0.22 + 0.5 * malam) * (bloomOn ? 0.55 : 1);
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
            (0.22 + 0.7 * malam) * v * (bloomOn ? 0.6 : 1);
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

  /* ---------- studio penuh, kameranya dikendalikan gulir ---------- */
  /* tiap perhentian: [posisi kamera], [titik pandang] */
  var KAMERA = [
    [
      [5.7, 6.0, 8.2],
      [-0.15, 0.9, -0.5],
    ], // seluruh ruangan
    [
      [-0.85, 2.08, -0.02],
      [-1.55, 1.32, -1.86],
    ], // laptop
    [
      [-0.28, 1.62, -0.34],
      [-0.72, 1.31, -1.55],
    ], // HP
    [
      [-0.2, 2.3, 0.75],
      [0.55, 0.85, -1.9],
    ], // server
    [
      [3.55, 3.05, 3.3],
      [2.02, 0.95, 0.25],
    ], // mesin sablon
    [
      [-0.45, 2.42, 2.85],
      [-3.15, 1.64, 1.5],
    ], // pojok kopi Warkop Konco
  ];

  function studio(wadah, akar) {
    var r = buatRenderer(wadah);
    var scene = new T.Scene();
    var cam = new T.PerspectiveCamera(34, 1, 0.05, 80);
    var perbarui = null;
    var kom = buatBloom(r, scene, cam);
    bloomOn = !!kom;
    var dtRata = 0,
      nFrame = 0,
      tLamaF = 0;
    /* interaksi: klik kucing, robot, piringan hitam, neon, atau jendela (hanya saat seluruh ruangan terlihat) */
    var sudahCoba = false,
      ptr = null,
      hitung = 0,
      teksPetunjuk = "";
    var petunjuk = document.createElement("div");
    petunjuk.className = "porto-petunjuk";
    petunjuk.setAttribute("aria-hidden", "true");
    if (wadah.parentNode) wadah.parentNode.appendChild(petunjuk);
    var INTERAKTIF =
      "a,button,input,textarea,select,label,nav,header,summary,[role=button],.fo-tirai";
    function titikLayar(e) {
      var rc = r.domElement.getBoundingClientRect();
      if (
        e.clientX < rc.left ||
        e.clientX > rc.right ||
        e.clientY < rc.top ||
        e.clientY > rc.bottom
      )
        return null;
      return {
        x: ((e.clientX - rc.left) / rc.width) * 2 - 1,
        y: -(((e.clientY - rc.top) / rc.height) * 2 - 1),
      };
    }
    document.addEventListener("click", function (e) {
      if (!perbarui || !perbarui.uji || tahap > 0.6) return;
      if (e.target.closest && e.target.closest(INTERAKTIF)) return;
      var p = titikLayar(e);
      if (!p) return;
      var a = perbarui.uji(p.x, p.y, cam);
      if (a) {
        perbarui.lakukan(a);
        sudahCoba = true;
        window.dispatchEvent(new CustomEvent("porto-aksi", { detail: a }));
      }
    });
    document.addEventListener(
      "pointermove",
      function (e) {
        ptr = e;
      },
      { passive: true },
    );
    muat(akar).then(
      function (gltf) {
        var model = gltf.scene.clone(true);
        perbarui = hidupkan(model, akar);
        scene.add(model);
        wadah.classList.add("siap");
      },
      function (e) {
        console.warn("Model studio gagal dimuat:", e.message || e);
      },
    );
    var W = 0,
      H = 0;
    var pos = new T.Vector3(),
      lihat = new T.Vector3(),
      a = new T.Vector3(),
      b = new T.Vector3();
    return {
      /* s: perhentian 0–5 (boleh pecahan) */
      gambar: function (s, t, mx, my) {
        if (!perbarui) return;
        var w = wadah.clientWidth,
          h = wadah.clientHeight;
        if (w !== W || h !== H) {
          W = w;
          H = h;
          r.setSize(W, H);
          if (kom) kom.setSize(W, H);
        }
        tahap = s;
        /* petunjuk dan kursor tangan hanya saat seluruh ruangan terlihat */
        var induk = wadah.parentNode;
        var tampil = s < 0.35 && !sudahCoba;
        petunjuk.classList.toggle("tampil", tampil);
        if (tampil) {
          var tk =
            window.curLang === "id"
              ? "Coba klik: kucing, robot, piringan hitam, neon, jendela"
              : "Try clicking: the cat, the robot, the vinyl, the neon, the window";
          if (tk !== teksPetunjuk) {
            teksPetunjuk = tk;
            petunjuk.textContent = tk;
          }
        }
        if (induk && ++hitung % 3 === 0) {
          var bisa = false;
          if (
            ptr &&
            s <= 0.6 &&
            perbarui.uji &&
            !(ptr.target.closest && ptr.target.closest(INTERAKTIF))
          ) {
            var q = titikLayar(ptr);
            bisa = !!(q && perbarui.uji(q.x, q.y, cam));
          }
          induk.classList.toggle("bisa-klik", bisa);
        }
        var i = Math.max(0, Math.min(KAMERA.length - 2, Math.floor(s))),
          f = Math.max(0, Math.min(1, s - i));
        pos.fromArray(KAMERA[i][0]).lerp(a.fromArray(KAMERA[i + 1][0]), f);
        lihat.fromArray(KAMERA[i][1]).lerp(b.fromArray(KAMERA[i + 1][1]), f);
        pos.y += Math.sin(f * Math.PI) * 0.35;
        var diamAwal = Math.max(0, 1 - s * 1.6);
        var tk = DIAM ? 0 : t;
        pos.x += Math.sin(tk * 0.22) * 0.45 * diamAwal;
        pos.y += Math.sin(tk * 0.17) * 0.12 * diamAwal;
        var aspek = W / H,
          sempit = W < 800;
        /* layar tegak: mundur supaya benda tetap muat */
        if (aspek < 1.2)
          pos
            .sub(lihat)
            .multiplyScalar(Math.max(1, 0.95 / aspek))
            .add(lihat);
        /* layar HP: tampilan seluruh ruangan mundur sedikit agar pojok kopi ikut terlihat */
        if (aspek < 0.8)
          pos
            .sub(lihat)
            .multiplyScalar(1 + 0.22 * Math.max(0, 1 - s))
            .add(lihat);
        var jauh = pos.distanceTo(lihat);
        pos.x += mx * jauh * 0.1;
        pos.y -= my * jauh * 0.07;
        cam.position.copy(pos);
        cam.lookAt(lihat);
        cam.aspect = aspek;
        /* sisakan ruang untuk teks: benda digeser ke kanan (desktop) atau atas (HP) */
        var dekat = Math.min(1, s);
        cam.setViewOffset(
          W,
          H,
          sempit ? 0 : -W * (0.06 + 0.15 * dekat),
          sempit ? H * 0.2 * dekat : 0,
          W,
          H,
        );
        cam.updateProjectionMatrix();
        perbarui(t);
        if (kom && bloomOn) kom.render();
        else r.render(scene, cam);
        /* terlalu lambat: bloom dimatikan permanen */
        var kini = performance.now();
        if (tLamaF) {
          var d = kini - tLamaF;
          if (d < 250) {
            dtRata += (d - dtRata) * 0.05;
            nFrame++;
            if (bloomOn && nFrame > 150 && dtRata > 28) bloomOn = false;
          }
        }
        tLamaF = kini;
        var tanda = kom && bloomOn ? "on" : "off";
        if (wadah.dataset.bloom !== tanda) wadah.dataset.bloom = tanda;
      },
    };
  }

  /* ---------- mesin sablon saja, untuk halaman project ---------- */
  function mesin(wadah, akar) {
    var r = buatRenderer(wadah);
    var scene = new T.Scene();
    var cam = new T.PerspectiveCamera(30, 1, 0.05, 60);
    var putaran = new T.Group();
    scene.add(putaran);
    var perbarui = null;
    muat(akar).then(function (gltf) {
      var model = gltf.scene.clone(true);
      perbarui = hidupkan(model, akar);
      model.children.slice().forEach(function (o) {
        if (["mesin", "rakel", "layar_cetak"].indexOf(o.name) < 0)
          model.remove(o);
      });
      model.position.set(-2.05, -0.75, -0.15);
      putaran.add(model);
    });
    var W = 0,
      H = 0;
    return {
      gambar: function (t, mx) {
        if (!perbarui) return;
        var w = wadah.clientWidth,
          h = wadah.clientHeight;
        if (w !== W || h !== H) {
          W = w;
          H = h;
          r.setSize(W, H);
          cam.aspect = W / H;
          cam.updateProjectionMatrix();
        }
        var d = 4.5 * Math.max(1, 1.15 / cam.aspect);
        cam.position.set(0, d * 0.56, d * 0.84);
        cam.lookAt(0, 0.05, 0);
        putaran.rotation.y = Math.sin(t * 0.35) * 0.55 + mx * 0.9;
        perbarui(t);
        r.render(scene, cam);
      },
    };
  }

  window.PortoStudio = { studio: studio, mesin: mesin };
})();
