/* studio/ (dulu porto-studio.js) — studio 3D buatan Blender (assets/3d/studio.glb): meja kerja,
   server, dan mesin sablon. Cahayanya sudah dipanggang di Blender, jadi di sini
   hanya layar, lampu, rakel, dan kamera yang bergerak. */
(function () {
  "use strict";
  var T = window.THREE;
  if (!T || !T.GLTFLoader) return;
  var S = (window.PortoStudioBagian = window.PortoStudioBagian || {});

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
  S.bloomOn = false;
  function hdr(c, k) {
    if (!S.bloomOn) return c;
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

  S.hdr = hdr;
  S.buatRenderer = buatRenderer;
  S.buatBloom = buatBloom;
  S.muat = muat;
})();
