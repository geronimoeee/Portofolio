/* porto-reveal.js — hero: geser kursor atau jari, cairan menyebar di seluruh hero. Di atas latar ia
   tampak sebagai bentuk putih pucat, di atas foto ia menyingkap foto kedua.

   Cairannya simulasi fluida (kecepatan diangkut, lalu dibuat tak termampatkan lewat tekanan),
   metode dan angkanya mengikuti hero landonorris.com (kecuali pemudaran, aslinya 0,96): dorongan kursor 50,
   ukuran kursor 18, kisi 10% layar, 4 putaran tekanan.

   Kartu "project terbaru" disorot: foto kedua menyapu seluruh hero dari atas, tepinya melengkung.

   FOTO KEDUA: simpan sebagai assets/img/foto-kedua.png (atau .webp / .jpg). Paling pas bila
   ukurannya 4:5 (misalnya 800x1000), latarnya transparan, dan posisi kepala serta bahunya sama
   dengan foto-profil.webp. Selama berkasnya belum ada, foto profil tampil biasa. */
(function () {
  "use strict";
  var hero = document.getElementById("hero");
  var bingkai = hero && hero.querySelector(".portrait");
  var img = bingkai && bingkai.querySelector("img");
  if (!img || !window.requestAnimationFrame) return;
  var FOTO_KEDUA = [
    "assets/img/foto-kedua.webp",
    "assets/img/foto-kedua.png",
    "assets/img/foto-kedua.jpg",
  ];
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var ponsel = matchMedia("(pointer: coarse)").matches;
  var ATUR = {
    pudar: ponsel ? 0.995 : 0.975, // aslinya 0,96; dibuat sedikit lebih lama. Di ponsel cairan bertahan lebih lama (jari menyapu sekali, tidak terus bergerak)
    dorong: ponsel ? 90 : 50,
    maks: ponsel ? 2.6 : 1.6, // batas dorongan per sapuan
    kursor: ponsel ? 36 : 18, // jari lebih lebar daripada kursor
    kisi: 0.1,
    putaran: 4,
    dt: 0.014,
    ambang: ponsel ? 0.18 : 0.24, // kecepatan minimal yang terlihat sebagai cairan
    tepi: ponsel ? 0.035 : 0.006, // kelembutan tepi bentuk
    putih: 0.11, // kepekatan bentuk abu di atas latar terang
    diam: ponsel ? 4800 : 4000, // ms tanpa sentuhan sebelum kanvas berhenti
  };

  /* gambar dipaskan ke 800x1000 seperti object-fit: cover, rata bawah */
  function paskan(sumber) {
    var c = document.createElement("canvas");
    c.width = 800;
    c.height = 1000;
    var s = Math.max(800 / sumber.naturalWidth, 1000 / sumber.naturalHeight);
    var w = sumber.naturalWidth * s,
      h = sumber.naturalHeight * s;
    c.getContext("2d").drawImage(sumber, (800 - w) / 2, 1000 - h, w, h);
    return c;
  }

  var VS =
    "attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  var AWAL = "precision highp float;varying vec2 uv;uniform vec2 px;";
  var SHADER = {
    /* kecepatan diangkut oleh dirinya sendiri, dengan koreksi galat maju-mundur (BFECC) */
    angkut:
      AWAL +
      "uniform sampler2D v;uniform float dt,pudar;" +
      "void main(){vec2 r=max(1./px.x,1./px.y)*px;" +
      "vec2 a=uv-texture2D(v,uv).xy*dt*r;" +
      "vec2 b=a+texture2D(v,a).xy*dt*r;" +
      "vec2 c=uv-(b-uv)*.5;" +
      "vec2 d=c-texture2D(v,c).xy*dt*r;" +
      "gl_FragColor=vec4(texture2D(v,d).xy*pudar,0.,1.);}",
    /* dorongan kursor, disapukan sepanjang lintasan dari posisi sebelumnya */
    dorong:
      AWAL +
      "uniform sampler2D v;uniform vec2 dari,ke,gaya,jari;" +
      "void main(){vec2 q=(uv-dari)/jari,s=(ke-dari)/jari;" +
      "float t=clamp(dot(q,s)/max(dot(s,s),.0001),0.,1.);" +
      "float k=1.-min(length(q-s*t),1.);" +
      "gl_FragColor=vec4(texture2D(v,uv).xy+gaya*k*k,0.,1.);}",
    sebar:
      AWAL +
      "uniform sampler2D v;uniform float dt;" +
      "void main(){float x0=texture2D(v,uv-vec2(px.x,0.)).x,x1=texture2D(v,uv+vec2(px.x,0.)).x;" +
      "float y0=texture2D(v,uv-vec2(0.,px.y)).y,y1=texture2D(v,uv+vec2(0.,px.y)).y;" +
      "gl_FragColor=vec4((x1-x0+y1-y0)*.5/dt,0.,0.,1.);}",
    tekanan:
      AWAL +
      "uniform sampler2D tek,div;" +
      "void main(){float a=texture2D(tek,uv+vec2(px.x*2.,0.)).r,b=texture2D(tek,uv-vec2(px.x*2.,0.)).r;" +
      "float c=texture2D(tek,uv+vec2(0.,px.y*2.)).r,d=texture2D(tek,uv-vec2(0.,px.y*2.)).r;" +
      "gl_FragColor=vec4((a+b+c+d)*.25-texture2D(div,uv).r,0.,0.,1.);}",
    kurang:
      AWAL +
      "uniform sampler2D v,tek;uniform float dt;" +
      "void main(){float a=texture2D(tek,uv+vec2(px.x,0.)).r,b=texture2D(tek,uv-vec2(px.x,0.)).r;" +
      "float c=texture2D(tek,uv+vec2(0.,px.y)).r,d=texture2D(tek,uv-vec2(0.,px.y)).r;" +
      "gl_FragColor=vec4(texture2D(v,uv).xy-vec2(a-b,c-d)*.5*dt,0.,1.);}",
    /* tampilan: tepi tegas; di foto menyingkap foto kedua, di latar menjadi abu pucat */
    tampil:
      AWAL +
      "uniform sampler2D v,fa,fb;uniform vec4 kotak;uniform float ambang,putih,tepi,penuh;" +
      "void main(){float l=length(texture2D(v,uv).xy);" +
      "float m=smoothstep(ambang-tepi,ambang+tepi,l);" +
      /* sapuan penuh dari atas ke bawah, tepinya melengkung di tengah jalan */
      "float s=uv.y+sin(uv.x*3.141593)*sin(penuh*3.141593)*.2;" +
      "m=max(m,step(.0001,penuh)*smoothstep(-.0015,.0015,s-1.+penuh));" +
      "vec2 q=(vec2(uv.x,1.-uv.y)-kotak.xy)/kotak.zw;" +
      "vec4 a=vec4(0.),b=vec4(0.);" +
      "if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){a=texture2D(fa,q);b=texture2D(fb,q);}" +
      "vec4 f=mix(a,b,m);" +
      "gl_FragColor=f+(1.-f.a)*vec4(vec3(.157,.173,.125)*putih*m,putih*m);}",
  };

  function mulai(foto, kedua) {
    var kv = document.createElement("canvas");
    kv.className = "porto-reveal";
    kv.setAttribute("aria-hidden", "true");
    var opsi = {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
    };
    var gl = kv.getContext("webgl2", opsi),
      dua = !!gl,
      setengah = null;
    if (dua) {
      if (
        !gl.getExtension("EXT_color_buffer_float") &&
        !gl.getExtension("EXT_color_buffer_half_float")
      )
        return;
    } else {
      gl = kv.getContext("webgl", opsi);
      if (!gl) return; // tanpa WebGL: foto biasa tetap tampil
      setengah = gl.getExtension("OES_texture_half_float");
      if (!setengah || !gl.getExtension("OES_texture_half_float_linear"))
        return;
    }

    function kompil(jenis, isi) {
      var s = gl.createShader(jenis);
      gl.shaderSource(s, isi);
      gl.compileShader(s);
      return s;
    }
    var program = {};
    for (var nama in SHADER) {
      var p = gl.createProgram();
      gl.attachShader(p, kompil(gl.VERTEX_SHADER, VS));
      gl.attachShader(p, kompil(gl.FRAGMENT_SHADER, SHADER[nama]));
      gl.bindAttribLocation(p, 0, "p");
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
      var u = {};
      var n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < n; i++) {
        var info = gl.getActiveUniform(p, i);
        u[info.name] = gl.getUniformLocation(p, info.name);
      }
      program[nama] = { p: p, u: u };
    }
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    function tekstur() {
      var t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    }
    function gambarTekstur(isi) {
      var t = tekstur();
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, isi);
      return t;
    }
    var tFoto = gambarTekstur(foto),
      tKedua = gambarTekstur(kedua);

    var W = 0,
      H = 0,
      medan = null;
    function sasaran() {
      var t = tekstur();
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        dua ? gl.RGBA16F : gl.RGBA,
        W,
        H,
        0,
        gl.RGBA,
        dua ? gl.HALF_FLOAT : setengah.HALF_FLOAT_OES,
        null,
      );
      var f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        t,
        0,
      );
      var utuh =
        gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return utuh ? { t: t, f: f } : null;
    }
    function ukur() {
      var lebar = kv.clientWidth,
        tinggi = kv.clientHeight;
      if (!lebar || !tinggi) return false;
      var r = Math.min(
        window.devicePixelRatio || 1,
        matchMedia("(pointer: coarse)").matches ? 1 : 1.5,
      );
      var cw = Math.round(lebar * r),
        ch = Math.round(tinggi * r);
      if (kv.width === cw && kv.height === ch && medan) return true;
      kv.width = cw;
      kv.height = ch;
      var skala = Math.max(ATUR.kisi, 96 / lebar);
      W = Math.round(lebar * skala);
      H = Math.max(32, Math.round(tinggi * skala));
      medan = {
        v: sasaran(),
        v2: sasaran(),
        div: sasaran(),
        a: sasaran(),
        b: sasaran(),
      };
      if (!medan.v || !medan.v2 || !medan.div || !medan.a || !medan.b)
        medan = null;
      return !!medan;
    }

    function pakai(nama, tujuan, tekstur2) {
      var pr = program[nama];
      gl.useProgram(pr.p);
      var unit = 0;
      for (var k in tekstur2) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tekstur2[k]);
        gl.uniform1i(pr.u[k], unit++);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, tujuan ? tujuan.f : null);
      gl.viewport(0, 0, tujuan ? W : kv.width, tujuan ? H : kv.height);
      if (pr.u.px) gl.uniform2f(pr.u.px, 1 / W, 1 / H);
      return pr.u;
    }
    function lukis() {
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    /* titik-titik yang dilalui kursor sejak bingkai terakhir */
    var kini = null,
      lalu = null,
      terakhir = 0,
      jalan = false,
      terlihat = true;
    var penuh = { v: 0, gerak: false }, // sapuan foto kedua saat kartu disorot
      kosong = true; // cairan sudah dibersihkan

    function langkah(selang) {
      var u;
      u = pakai("angkut", medan.v2, { v: medan.v.t });
      gl.uniform1f(u.dt, ATUR.dt);
      /* di layar 120/144 Hz bingkainya lebih rapat: pudarnya disesuaikan supaya lamanya tetap sama */
      gl.uniform1f(
        u.pudar,
        ponsel ? ATUR.pudar : Math.pow(ATUR.pudar, selang * 60),
      );
      lukis();
      var tukar = medan.v;
      medan.v = medan.v2;
      medan.v2 = tukar;
      if (kini && lalu && (kini[0] !== lalu[0] || kini[1] !== lalu[1])) {
        /* gaya sebanding dengan kecepatan kursor (satuan -1..1 seperti aslinya) */
        var dx = (kini[0] - lalu[0]) * 2,
          dy = (kini[1] - lalu[1]) * 2;
        u = pakai("dorong", medan.v2, { v: medan.v.t });
        gl.uniform2f(u.dari, lalu[0], lalu[1]);
        gl.uniform2f(u.ke, kini[0], kini[1]);
        gl.uniform2f(
          u.gaya,
          Math.max(-ATUR.maks, Math.min(ATUR.maks, (dx / 2) * ATUR.dorong)),
          Math.max(-ATUR.maks, Math.min(ATUR.maks, (dy / 2) * ATUR.dorong)),
        );
        gl.uniform2f(u.jari, (ATUR.kursor * 0.5) / W, (ATUR.kursor * 0.5) / H);
        lukis();
        tukar = medan.v;
        medan.v = medan.v2;
        medan.v2 = tukar;
      }
      if (kini) lalu = kini.slice();
      u = pakai("sebar", medan.div, { v: medan.v.t });
      gl.uniform1f(u.dt, ATUR.dt);
      lukis();
      for (var i = 0; i < ATUR.putaran; i++) {
        pakai("tekanan", medan.b, { tek: medan.a.t, div: medan.div.t });
        lukis();
        tukar = medan.a;
        medan.a = medan.b;
        medan.b = tukar;
      }
      u = pakai("kurang", medan.v2, { v: medan.v.t, tek: medan.a.t });
      gl.uniform1f(u.dt, ATUR.dt);
      lukis();
      tukar = medan.v;
      medan.v = medan.v2;
      medan.v2 = tukar;
    }
    function tampilkan() {
      var k = kv.getBoundingClientRect(),
        r = img.getBoundingClientRect();
      var u = pakai("tampil", null, {
        v: medan.v.t,
        fa: tFoto,
        fb: tKedua,
      });
      gl.uniform1f(u.penuh, penuh.v);
      gl.uniform4f(
        u.kotak,
        (r.left - k.left) / k.width,
        (r.top - k.top) / k.height,
        r.width / k.width,
        r.height / k.height,
      );
      gl.uniform1f(u.ambang, ATUR.ambang);
      gl.uniform1f(u.tepi, ATUR.tepi);
      gl.uniform1f(u.putih, ATUR.putih);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      lukis();
    }
    function berhenti() {
      jalan = false;
      img.style.opacity = "";
      kv.style.visibility = "hidden";
      bersihkan();
    }
    function bersihkan() {
      kosong = true;
      kini = lalu = null;
      if (!medan) return;
      [medan.v, medan.v2, medan.a, medan.b].forEach(function (m) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, m.f);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      });
    }
    var sapu = -1,
      waktuLama = 0;
    function putar(waktu) {
      if (!jalan) return;
      var selang = Math.min(0.05, (waktu - waktuLama) / 1000 || 0.016);
      waktuLama = waktu;
      /* sapuan contoh: memberi tahu bahwa heronya bisa digeser */
      if (sapu >= 0) {
        sapu += selang / 1.3;
        if (sapu >= 1) sapu = -1;
        else {
          var k = kv.getBoundingClientRect(),
            r = img.getBoundingClientRect();
          var x = r.left - k.left + r.width * (-0.05 + 1.1 * sapu),
            y =
              r.top -
              k.top +
              r.height * (0.5 - 0.17 * Math.sin(sapu * Math.PI * 2));
          kini = [x / k.width, 1 - y / k.height];
          terakhir = performance.now();
        }
      }
      if (!terlihat) return berhenti();
      var cair = performance.now() - terakhir <= ATUR.diam;
      if (cair) {
        kosong = false;
        langkah(selang);
      } else if (!kosong) bersihkan();
      tampilkan();
      kv.style.visibility = "visible";
      img.style.opacity = "0";
      if (cair || penuh.gerak) return requestAnimationFrame(putar);
      /* semua sudah tenang: kembali ke foto biasa, atau kanvas dibiarkan pada gambar terakhirnya */
      jalan = false;
      if (!penuh.v) berhenti();
    }
    function hidupkan() {
      if (jalan || !ukur()) return;
      jalan = true;
      waktuLama = performance.now();
      requestAnimationFrame(putar);
    }

    /* getar singkat saat anime mulai terbuka (Android); dilewati jika pengguna belum pernah mengetuk halaman */
    var getarLama = 0;
    function getar() {
      var n = performance.now();
      if (!ponsel || !navigator.vibrate || n - getarLama < 1800) return;
      if (!(navigator.userActivation && navigator.userActivation.hasBeenActive))
        return;
      getarLama = n;
      try {
        navigator.vibrate(14);
      } catch (x) {}
    }
    var sentuhan = 0,
      awalX = 0,
      awalY = 0,
      sudahGetar = false;
    function gerak(e) {
      if (!terlihat) return;
      var h = hero.getBoundingClientRect();
      var diHero =
        e.clientX >= h.left &&
        e.clientX <= h.right &&
        e.clientY >= h.top &&
        e.clientY <= h.bottom;
      /* cincin dan jejak kursor situs disembunyikan selama di hero, supaya cairannya bersih */
      document.body.classList.toggle("porto-di-foto", diHero);
      if (!diHero) {
        if (sapu < 0) kini = lalu = null;
        return;
      }
      var k = kv.getBoundingClientRect();
      if (!k.width) return;
      var titik = [
        (e.clientX - k.left) / k.width,
        1 - (e.clientY - k.top) / k.height,
      ];
      if (sapu >= 0) {
        sapu = -1;
        lalu = null;
      }
      if (!jalan) lalu = titik.slice();
      /* getar saat jari mulai menggeser mendatar, bukan saat hanya menggulir halaman */
      if (
        e.pointerType === "touch" &&
        !sudahGetar &&
        Math.abs(e.clientX - awalX) > 10 &&
        Math.abs(e.clientX - awalX) > Math.abs(e.clientY - awalY)
      ) {
        sudahGetar = true;
        getar();
      }
      kini = titik;
      sentuhan = terakhir = performance.now();
      hidupkan();
    }
    window.addEventListener("pointermove", gerak, { passive: true });
    window.addEventListener(
      "pointerdown",
      function (e) {
        awalX = e.clientX;
        awalY = e.clientY;
        sudahGetar = false;
        lalu = null;
        gerak(e);
      },
      { passive: true },
    );
    window.addEventListener(
      "pointerup",
      function (e) {
        if (e.pointerType === "touch") kini = lalu = null;
      },
      { passive: true },
    );

    bingkai.parentNode.insertBefore(kv, bingkai);
    if (!ukur()) return;
    bingkai.dataset.reveal = "siap";
    addEventListener("resize", function () {
      if (jalan) ukur();
      else if (kv.style.visibility === "visible") hidupkan();
    });

    /* kartu project terbaru disorot: foto kedua menyapu penuh, lama dan iramanya seperti aslinya */
    var kartu = hero.querySelector(".porto-terbaru");
    function sapuPenuh(ke) {
      if (!window.gsap) return;
      penuh.gerak = true;
      gsap.to(penuh, {
        v: ke,
        duration: diam ? 0 : ke ? 1.5 : 1,
        ease: "expo.inOut",
        overwrite: true,
        onComplete: function () {
          penuh.gerak = false;
        },
      });
      hidupkan();
    }
    if (kartu) {
      kartu.addEventListener("pointerenter", function (e) {
        if (e.pointerType === "mouse") sapuPenuh(1);
      });
      kartu.addEventListener("pointerleave", function (e) {
        if (e.pointerType === "mouse") sapuPenuh(0);
      });
      kartu.addEventListener("focus", function () {
        if (kartu.matches(":focus-visible")) sapuPenuh(1);
      });
      kartu.addEventListener("blur", function () {
        if (penuh.v || penuh.gerak) sapuPenuh(0);
      });
    }
    if ("IntersectionObserver" in window)
      new IntersectionObserver(function (e) {
        terlihat = e[e.length - 1].isIntersecting;
      }).observe(hero);
    if (!diam) {
      var contoh = function () {
        if (
          terlihat &&
          !document.hidden &&
          performance.now() - sentuhan > 6000
        ) {
          kini = lalu = null;
          sapu = 0;
          terakhir = performance.now();
          hidupkan();
        }
      };
      (window.portoIntroBuka || Promise.resolve()).then(function () {
        setTimeout(contoh, 1200);
        setInterval(contoh, 8000);
      });
    }
  }

  function siap() {
    var i = 0;
    (function coba() {
      if (i >= FOTO_KEDUA.length) return; // belum ada foto kedua: foto profil tampil biasa
      var lain = new Image();
      lain.onload = function () {
        mulai(paskan(img), paskan(lain));
      };
      lain.onerror = coba;
      lain.src = FOTO_KEDUA[i++];
    })();
  }
  /* menunggu animasi pembuka foto selesai, baru kanvas mengambil alih */
  function tunggu() {
    setTimeout(siap, 2100);
  }
  if (img.complete && img.naturalWidth) tunggu();
  else img.addEventListener("load", tunggu, { once: true });
})();
