/* porto-umum.js — perlengkapan bersama untuk adegan Three.js kecil. */
(function () {
  "use strict";
  var T = window.THREE;
  if (!T) return;

  function warna(hex) {
    return new T.Color(hex).convertSRGBToLinear();
  }
  function rgb() {
    return (window.__acRGB ? window.__acRGB() : "210,255,0")
      .split(",")
      .map(Number);
  }
  function aksen() {
    var c = rgb();
    return new T.Color(
      c[0] / 255,
      c[1] / 255,
      c[2] / 255,
    ).convertSRGBToLinear();
  }
  function bahasa() {
    return document.documentElement.lang === "id" ? "id" : "en";
  }
  function bahan(hex, opsi) {
    var o = opsi || {};
    return new T.MeshStandardMaterial({
      color: warna(hex),
      roughness: o.kasar === undefined ? 0.55 : o.kasar,
      metalness: o.logam || 0,
      side: o.duaSisi ? T.DoubleSide : T.FrontSide,
    });
  }
  function kanvas(w, h, balik) {
    var k = document.createElement("canvas");
    k.width = w;
    k.height = h;
    var t = new T.CanvasTexture(k);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = 8;
    if (balik === false) t.flipY = false;
    return { el: k, x: k.getContext("2d"), t: t, w: w, h: h };
  }
  function elemen(tag, kelas, isi) {
    var e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (isi !== undefined) e.textContent = isi;
    return e;
  }

  /* pantulan lingkungan: ruangan gelap dengan beberapa panel lampu */
  function lingkungan(r) {
    var ruang = new T.Scene();
    ruang.add(
      new T.Mesh(
        new T.BoxGeometry(20, 20, 20),
        new T.MeshBasicMaterial({ color: warna(0x4a4d55), side: T.BackSide }),
      ),
    );
    [
      [0xffffff, 11, 4, 0, 8, 4],
      [0xdfe6ff, 3, 10, -9, 1, 3],
      [0xfff0d8, 3, 9, 9, 2, -2],
      [0x9a9a9a, 8, 3, 2, -1, 9],
    ].forEach(function (p) {
      var m = new T.Mesh(
        new T.PlaneGeometry(p[1], p[2]),
        new T.MeshBasicMaterial({ color: p[0], side: T.DoubleSide }),
      );
      m.position.set(p[3], p[4], p[5]);
      m.lookAt(0, 0, 0);
      ruang.add(m);
    });
    var g = new T.PMREMGenerator(r);
    var t = g.fromScene(ruang, 0.03).texture;
    g.dispose();
    return t;
  }

  /* satu adegan di dalam `wadah`; hanya digambar saat terlihat */
  function panggung(wadah, opsi) {
    var r = new T.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, matchMedia("(pointer: coarse)").matches ? 1.2 : 1.5));
    r.outputEncoding = T.sRGBEncoding;
    r.domElement.setAttribute("aria-hidden", "true");
    if (opsi.bayangan) {
      r.shadowMap.enabled = true;
      r.shadowMap.type = T.PCFSoftShadowMap;
    }
    wadah.appendChild(r.domElement);
    var scene = new T.Scene();
    scene.environment = lingkungan(r);
    var cam = new T.PerspectiveCamera(opsi.fov || 32, 1, 0.1, 200);
    scene.add(
      new T.HemisphereLight(
        0xdfe8ff,
        0x221a14,
        opsi.ambien === undefined ? 0.45 : opsi.ambien,
      ),
    );
    var matahari = new T.DirectionalLight(
      0xfff4e4,
      opsi.terang === undefined ? 0.85 : opsi.terang,
    );
    matahari.position.set(4, 9, 7);
    if (opsi.bayangan) {
      matahari.castShadow = true;
      matahari.shadow.mapSize.set(1024, 1024);
      var s = opsi.bayangan;
      Object.assign(matahari.shadow.camera, {
        left: -s,
        right: s,
        top: s,
        bottom: -s,
        near: 0.5,
        far: 40,
      });
      matahari.shadow.bias = -0.0006;
      matahari.shadow.radius = 4;
    }
    scene.add(matahari);

    var P = {
      r: r,
      scene: scene,
      cam: cam,
      matahari: matahari,
      W: 1,
      H: 1,
      aspek: 1,
      terlihat: false,
      mx: 0,
      my: 0,
    };
    new IntersectionObserver(
      function (e) {
        P.terlihat = e[e.length - 1].isIntersecting;
      },
      { rootMargin: matchMedia("(pointer: coarse)").matches ? "0px" : "80px" },
    ).observe(wadah);

    var sinar = new T.Raycaster(),
      titik = new T.Vector2();
    P.kena = function (e, sasaran) {
      var b = r.domElement.getBoundingClientRect();
      titik.set(
        ((e.clientX - b.left) / b.width) * 2 - 1,
        -((e.clientY - b.top) / b.height) * 2 + 1,
      );
      sinar.setFromCamera(titik, cam);
      return sinar.intersectObjects(sasaran, true)[0];
    };
    wadah.addEventListener("pointermove", function (e) {
      var b = wadah.getBoundingClientRect();
      P.mx = ((e.clientX - b.left) / b.width) * 2 - 1;
      P.my = ((e.clientY - b.top) / b.height) * 2 - 1;
    });
    wadah.addEventListener("pointerleave", function () {
      P.mx = P.my = 0;
    });

    var lama = 0;
    gsap.ticker.add(function (t) {
      var dt = Math.min(t - lama, 0.05);
      lama = t;
      if (!P.terlihat || document.hidden) return;
      var w = wadah.clientWidth,
        h = wadah.clientHeight;
      if (!w || !h) return;
      if (w !== P.W || h !== P.H) {
        P.W = w;
        P.H = h;
        P.aspek = w / h;
        r.setSize(w, h);
        cam.aspect = P.aspek;
        cam.updateProjectionMatrix();
      }
      opsi.gambar(t, dt, P);
      r.render(scene, cam);
    });
    return P;
  }

  /* klik yang bukan seretan; `seret(dx, dy)` dipanggil selama menyeret */
  function sentuh(el, klik, seret, lepas) {
    var awal = null,
      jauh = 0,
      px = 0,
      py = 0;
    el.addEventListener("pointerdown", function (e) {
      awal = e;
      jauh = 0;
      px = e.clientX;
      py = e.clientY;
      if (seret && el.setPointerCapture) el.setPointerCapture(e.pointerId);
    });
    el.addEventListener("pointermove", function (e) {
      if (!awal) return;
      var dx = e.clientX - px,
        dy = e.clientY - py;
      px = e.clientX;
      py = e.clientY;
      jauh += Math.abs(dx) + Math.abs(dy);
      if (seret) seret(dx, dy, e);
    });
    el.addEventListener("pointerup", function (e) {
      if (!awal) return;
      awal = null;
      if (lepas) lepas(e);
      if (jauh < 8 && klik) klik(e);
    });
    el.addEventListener("pointercancel", function () {
      awal = null;
      if (lepas) lepas();
    });
  }

  /* janji yang selesai saat elemen sudah dekat dengan layar; model 3D baru diunduh saat itu */
  function saatDekat(el) {
    return new Promise(function (ya) {
      if (!el || !("IntersectionObserver" in window)) return ya();
      var o = new IntersectionObserver(
        function (e) {
          if (!e.some(function (x) { return x.isIntersecting; })) return;
          o.disconnect();
          ya();
        },
        { rootMargin: "1400px 0px" },
      );
      o.observe(el);
    });
  }
  var benda = {};
  function muatBenda(akar, dekat) {
    var alamat = akar + "assets/3d/benda.glb";
    return saatDekat(dekat).then(function () {
      if (!benda[alamat])
        benda[alamat] = new Promise(function (ya, gagal) {
          new T.GLTFLoader().load(alamat, ya, undefined, gagal);
        });
      return benda[alamat];
    });
  }
  function ambil(gltf, nama) {
    var o = gltf.scene.getObjectByName(nama).clone(true);
    o.traverse(function (m) {
      if (m.isMesh) {
        m.material = m.material.clone();
        m.castShadow = m.receiveShadow = true;
      }
    });
    return o;
  }

  window.PortoUmum = {
    warna: warna,
    rgb: rgb,
    aksen: aksen,
    bahasa: bahasa,
    bahan: bahan,
    kanvas: kanvas,
    elemen: elemen,
    panggung: panggung,
    sentuh: sentuh,
    muatBenda: muatBenda,
    saatDekat: saatDekat,
    ambil: ambil,
  };
})();
