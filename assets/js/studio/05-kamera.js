/* studio/05-kamera.js: studio, mesin sablon, dan kamera. */
(function () {
  "use strict";
  var T = window.THREE;
  if (!T || !T.GLTFLoader) return;
  var S = (window.PortoStudioBagian = window.PortoStudioBagian || {});
  var buatRenderer = S.buatRenderer;
  var buatBloom = S.buatBloom;
  var muat = S.muat;
  var hidupkan = S.hidupkan;
  var DIAM = S.DIAM;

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
    S.bloomOn = !!kom;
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
      if (!perbarui || !perbarui.uji || S.tahap > 0.6) return;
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
        S.tahap = s;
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
        perbarui(t, cam);
        if (kom && S.bloomOn) kom.render();
        else r.render(scene, cam);
        /* terlalu lambat: bloom dimatikan permanen */
        var kini = performance.now();
        if (tLamaF) {
          var d = kini - tLamaF;
          if (d < 250) {
            dtRata += (d - dtRata) * 0.05;
            nFrame++;
            if (S.bloomOn && nFrame > 150 && dtRata > 28) S.bloomOn = false;
          }
        }
        tLamaF = kini;
        var tanda = kom && S.bloomOn ? "on" : "off";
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
