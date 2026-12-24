/* porto-3d.js — menyalakan adegan Three.js di halaman utama:
   cerita di studio 3D, kartu identitas, vending machine, kota skill, mesin arcade, dan printer struk. */
(function () {
  "use strict";
  if (!window.THREE) return;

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
      aman("cerita", function () {
        window.PortoCerita.mulai();
      });
      aman("kartu identitas", function () {
        window.PortoMainan.kartu();
      });
      aman("vending", function () {
        if (!window.portoPakai("vending")) return;
        window.PortoMainan.vending();
      });
      aman("kota skill", function () {
        window.PortoFitur.kota();
      });
      aman("arcade", function () {
        if (!window.portoPakai("arcade")) return;
        window.PortoFitur.arcade();
      });
      aman("struk", function () {
        window.PortoFitur.struk();
      });
    },
  };
})();
