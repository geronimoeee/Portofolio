/* porto-cair.js — latar sutra cair: kain mengalir (WebGL buatan sendiri di atas Three.js). */
(function () {
  "use strict";
  var T = window.THREE;
  if (!T) return;

  function warnaAksen(v) {
    var c = (window.__acRGB ? window.__acRGB() : "210,255,0")
      .split(",")
      .map(Number);
    v.set(c[0] / 255, c[1] / 255, c[2] / 255);
  }
  function adegan(uni, fragmen) {
    var scene = new T.Scene();
    scene.add(
      new T.Mesh(
        new T.PlaneGeometry(2, 2),
        new T.ShaderMaterial({
          uniforms: uni,
          vertexShader:
            "void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",
          fragmentShader: fragmen,
          blending: T.NoBlending,
          depthTest: false,
          depthWrite: false,
        }),
      ),
    );
    return scene;
  }

  /* ========== sutra cair ========== */
  var SUTRA = `
uniform vec2 uRes, uTetikus;
uniform float uWaktu;
uniform vec3 uWarna, uDasar;

float tinggi(vec2 p) {
  float t = uWaktu * 0.2;
  for (float i = 1.0; i < 4.0; i++) {
    p.x += 0.6 / i * sin(i * 1.5 * p.y + t * (1.0 + i * 0.3) + i * 1.3);
    p.y += 0.45 / i * cos(i * 1.3 * p.x - t * (0.8 + i * 0.2) + i * 2.1);
  }
  return sin(p.x * 1.9 + p.y * 1.2) * 0.5 + 0.5;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes.y;
  vec2 m = uTetikus * vec2(uRes.x / uRes.y, 1.0);
  vec2 dm = uv - m;
  vec2 p = uv * 1.9 + dm * exp(-dot(dm, dm) * 12.0) * 0.7;
  float e = 0.015;
  float h = tinggi(p);
  vec3 n = normalize(vec3((h - tinggi(p + vec2(e, 0.0))) / e, (h - tinggi(p + vec2(0.0, e))) / e, 1.15));
  vec3 L = normalize(vec3(-0.5, 0.7, 0.55));
  float terang = max(dot(n, L), 0.0);
  float kilap = pow(max(dot(n, normalize(L + vec3(0.0, 0.0, 1.0))), 0.0), 26.0);
  float garis = pow(max(dot(n, normalize(vec3(0.75, -0.2, 0.62))), 0.0), 60.0);
  vec3 film = 0.5 + 0.5 * cos(6.2831 * (n.x * 0.6 + n.y * 0.35 + h * 0.3 + vec3(0.0, 0.33, 0.67)));
  vec3 c = uDasar;
  c += uWarna * pow(terang, 3.0) * 0.24;
  c += mix(uWarna, vec3(1.0), 0.55) * kilap * 0.75;
  c += vec3(0.5, 0.3, 1.0) * garis * 0.5;
  c += film * (1.0 - n.z) * 0.15;
  c *= 0.55 + 0.45 * h;
  /* serat: garis cahaya halus yang mengikuti lipatan kain */
  float serat = pow(0.5 + 0.5 * sin(h * 26.0 + p.x * 1.4 - uWaktu * 0.5), 14.0);
  c += mix(uWarna, film, 0.35) * serat * smoothstep(0.1, 0.8, h) * (0.07 + (1.0 - n.z) * 0.3);
  gl_FragColor = vec4(c, 1.0);
}
`;

  /* memasang latar sutra di dalam elemen; panggil destroy() untuk melepasnya */
  function sutra(el) {
    var r = new T.WebGLRenderer({ antialias: false });
    var ponsel = matchMedia("(pointer: coarse)").matches;
    r.setPixelRatio(ponsel ? 0.45 : 1);
    var ganjil = false;
    var k = r.domElement;
    k.style.cssText =
      "position:absolute;top:0;left:0;width:100%;height:100%;display:block";
    el.appendChild(k);
    var uni = {
      uRes: { value: new T.Vector2() },
      uTetikus: { value: new T.Vector2(0.7, 0.5) },
      uWaktu: { value: 0 },
      uWarna: { value: new T.Vector3() },
      uDasar: { value: new T.Vector3(0.067, 0.067, 0.067) },
    };
    warnaAksen(uni.uWarna.value);
    var scene = adegan(uni, SUTRA),
      cam = new T.Camera();
    function ukur() {
      r.setSize(
        Math.max(el.clientWidth, 1),
        Math.max(el.clientHeight, 1),
        false,
      );
      r.getDrawingBufferSize(uni.uRes.value);
    }
    ukur();
    var pantau = new ResizeObserver(ukur);
    pantau.observe(el);
    var tx = 0.7,
      ty = 0.5;
    function tetikus(e) {
      var b = el.getBoundingClientRect();
      tx = (e.clientX - b.left) / b.width;
      ty = 1 - (e.clientY - b.top) / b.height;
    }
    window.addEventListener("pointermove", tetikus, { passive: true });
    var guliran = 0;
    function digulir() {
      guliran = performance.now();
    }
    window.addEventListener("scroll", digulir, { passive: true });
    function jalan(t) {
      if (document.hidden) return;
      /* di ponsel: berhenti selama digulir, selebihnya digambar tiap dua frame */
      if (ponsel && (performance.now() - guliran < 160 || (ganjil = !ganjil)))
        return;
      var m = uni.uTetikus.value;
      m.x += (tx - m.x) * 0.05;
      m.y += (ty - m.y) * 0.05;
      /* warna dasar mengikuti bagian halaman yang sedang dilihat (porto-foto.js) */
      var dasar = window.__latarDasar;
      if (dasar) uni.uDasar.value.set(dasar[0], dasar[1], dasar[2]);
      uni.uWaktu.value = t;
      r.render(scene, cam);
    }
    gsap.ticker.add(jalan);
    return {
      destroy: function () {
        gsap.ticker.remove(jalan);
        pantau.disconnect();
        window.removeEventListener("pointermove", tetikus);
        window.removeEventListener("scroll", digulir);
        r.dispose();
        r.forceContextLoss();
        k.remove();
      },
    };
  }

  window.PortoCair = { sutra: sutra };
})();
