/* porto-nyasar.js — halaman 404: mesin arcade 3D di antara dua angka 4, layarnya "GAME OVER".
   Tanpa WebGL, angka 0 biasa tetap tampil. */
(function () {
  "use strict";
  var wadah = document.querySelector(".nf-benda");
  var latar = document.querySelector(".porto-kontur");
  /* halaman ini bisa muncul di alamat mana pun, jadi semua file dicari dari letak skrip */
  var akar = new URL("../../", document.currentScript.src).href;
  if (latar && window.portoGaris) window.portoGaris(latar);
  var T = window.THREE,
    U = window.PortoUmum;
  if (!wadah || !T || !U || !window.gsap) return;
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var BB = '"Bebas Neue", Impact, sans-serif';

  var poros = new T.Group(),
    model = null,
    bagian = {},
    putar = 0;
  var layar = U.kanvas(800, 604, false),
    papan = U.kanvas(880, 240, false);
  var P;
  try {
    P = U.panggung(wadah, { fov: 30, ambien: 0.45, terang: 0.8, gambar: gambar });
  } catch (e) {
    return;
  }
  P.scene.add(poros);
  var lampu = new T.PointLight(U.aksen(), 1.2, 7);
  lampu.position.set(0, 0.4, 1.8);
  P.scene.add(lampu);

  function lukisPapan() {
    var x = papan.x;
    x.fillStyle = "#14150e";
    x.fillRect(0, 0, 880, 240);
    x.fillStyle = "rgb(" + U.rgb().join(",") + ")";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.font = "400 170px " + BB;
    x.fillText("LOST?", 440, 130);
    papan.t.needsUpdate = true;
  }
  var isiLama = "";
  function lukisLayar(t) {
    var id = U.bahasa() === "id",
      nyala = diam || Math.floor(t * 1.6) % 2 === 0,
      kunci = id + "|" + nyala;
    if (kunci === isiLama) return;
    isiLama = kunci;
    var x = layar.x,
      w = "rgb(" + U.rgb().join(",") + ")";
    x.fillStyle = "#0c0e08";
    x.fillRect(0, 0, 800, 604);
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillStyle = "#f4f4ed";
    x.font = "400 190px " + BB;
    x.fillText("GAME OVER", 400, 235, 700);
    if (nyala) {
      x.fillStyle = w;
      x.font = "400 74px " + BB;
      x.fillText(id ? "KLIK UNTUK PULANG" : "CLICK TO GO HOME", 400, 430, 700);
    }
    layar.t.needsUpdate = true;
  }

  U.muatBenda(akar, wadah)
    .then(function (gltf) {
      model = U.ambil(gltf, "arcade");
      model.traverse(function (o) {
        if (o.name === "arcade_layar")
          o.material = new T.MeshBasicMaterial({ map: layar.t });
        if (o.name === "arcade_papan")
          o.material = new T.MeshBasicMaterial({ map: papan.t });
        if (o.name === "arcade_stik") bagian.stik = o;
      });
      poros.add(model);
      wadah.classList.add("siap");
      lukisPapan();
      /* digambar ulang setelah hurufnya termuat */
      if (document.fonts)
        document.fonts.load("400 100px " + BB).then(
          function () {
            isiLama = "";
            lukisPapan();
          },
          function () {},
        );
    })
    .catch(function () {});

  U.sentuh(
    wadah,
    function () {
      location.href = "/";
    },
    function (dx) {
      putar += dx * 0.01;
    },
  );

  function gambar(t, dt) {
    if (!model) return;
    lukisLayar(t);
    putar *= Math.pow(0.35, dt);
    poros.rotation.y = P.mx * 0.35 + putar + (diam ? -0.25 : Math.sin(t * 0.6) * 0.3);
    if (!diam) {
      poros.position.y = Math.sin(t * 1.3) * 0.05;
      if (bagian.stik) bagian.stik.rotation.z = Math.sin(t * 3.1) * 0.22;
    }
    P.cam.position.set(0, 2.1, Math.max(6.6, 3.6 / P.aspek));
    P.cam.lookAt(0, 1.42, 0);
  }
})();
