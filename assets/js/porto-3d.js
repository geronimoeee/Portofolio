/* porto-3d.js — menyalakan adegan Three.js di halaman utama: latar sutra cair,
   cerita di studio 3D, kartu identitas, vending machine, kota skill, mesin arcade, dan printer struk. */
(function () {
  "use strict";
  if (!window.THREE) return;

  /* ---------- latar sutra cair: satu lapisan diam di belakang seluruh halaman ---------- */
  var tuan,
    efek = null;
  function pasangSutra() {
    if (!window.PortoCair) return;
    tuan = document.createElement("div");
    tuan.className = "porto-latar";
    tuan.setAttribute("aria-hidden", "true");
    document.body.insertBefore(tuan, document.body.firstChild);
    efek = window.PortoCair.sutra(tuan);
  }

  function aman(nama, f) {
    try {
      f();
    } catch (e) {
      console.warn("[porto-3d] " + nama + " gagal:", e);
    }
  }

  function adaWebGL() {
    try {
      var k = document.createElement("canvas");
      return !!(k.getContext("webgl2") || k.getContext("webgl"));
    } catch (e) {
      return false;
    }
  }

  window.Porto3D = {
    mulai: function () {
      if (!adaWebGL()) return;
      aman("sutra", pasangSutra);
      aman("cerita", function () {
        window.PortoCerita.mulai();
      });
      aman("kartu identitas", function () {
        window.PortoMainan.kartu();
      });
      aman("vending", function () {
        window.PortoMainan.vending();
      });
      aman("kota skill", function () {
        window.PortoFitur.kota();
      });
      aman("arcade", function () {
        window.PortoFitur.arcade();
      });
      aman("struk", function () {
        window.PortoFitur.struk();
      });
      /* ganti tema warna: latar dibuat ulang */
      new MutationObserver(function () {
        setTimeout(function () {
          if (!efek) return;
          efek.destroy();
          efek = window.PortoCair.sutra(tuan);
        }, 30);
      }).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
    },
  };
})();
