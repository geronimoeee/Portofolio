/* porto-draco.js — model 3D di situs yang sudah tayang dikompres (lihat build.js),
   jadi setiap GLTFLoader diberi pembuka kompresinya. File yang tidak dikompres
   (saat dijalankan di komputer sendiri) tetap terbaca seperti biasa. */
(function () {
  "use strict";
  var T = window.THREE;
  if (!T || !T.GLTFLoader || !T.DRACOLoader) return;
  var draco = new T.DRACOLoader();
  draco.setDecoderPath(
    new URL("../vendor/draco/", document.currentScript.src).href,
  );
  var Asli = T.GLTFLoader;
  T.GLTFLoader = function (pengelola) {
    var pemuat = new Asli(pengelola);
    pemuat.setDRACOLoader(draco);
    return pemuat;
  };
})();
