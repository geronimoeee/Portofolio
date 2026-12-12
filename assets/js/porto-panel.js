/* porto-panel.js — halaman project: baris fitur, teknologi, dan detail dibuka satu per satu
   oleh balok lime, seperti panel data di landonorris.com. Menggantikan animasi geser lama. */
(function () {
  "use strict";
  var GRUP = [".fg", ".tk", ".ds dl"];
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var grup = [];
  GRUP.forEach(function (p) {
    [].forEach.call(document.querySelectorAll(p), function (g) {
      grup.push(g);
    });
  });
  if (!grup.length) return;

  function buka(g) {
    [].forEach.call(g.children, function (baris, i) {
      baris.style.setProperty("--tunda", Math.min(i, 9) * 85 + "ms");
      baris.classList.add("pp-buka");
    });
  }
  if (diam || !("IntersectionObserver" in window)) return;

  grup.forEach(function (g) {
    [].forEach.call(g.children, function (baris) {
      baris.classList.add("pp-baris");
    });
  });
  var o = new IntersectionObserver(
    function (daftar) {
      daftar.forEach(function (d) {
        if (!d.isIntersecting) return;
        o.unobserve(d.target);
        buka(d.target);
      });
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  grup.forEach(function (g) {
    o.observe(g);
  });
})();
