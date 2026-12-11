/* porto-detail.js — efek untuk halaman project: Lenis, Three.js (lemari koleksi / mesin
   sablon, origami, domino, latar sutra), GSAP, Rough Notation, Lottie, dan Motion. */
(function () {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var root = document.documentElement;
  var kurasi = /kurasi/.test(location.pathname);
  var rocket = /rocketprintz/.test(location.pathname);
  var warkop = /warkop-konco/.test(location.pathname);
  function $(s) {
    return document.querySelector(s);
  }
  function $$(s) {
    return Array.prototype.slice.call(document.querySelectorAll(s));
  }
  function rgb() {
    return (window.__acRGB ? window.__acRGB() : "210,255,0")
      .split(",")
      .map(Number);
  }
  function adaWebGL() {
    try {
      var k = document.createElement("canvas");
      return !!(k.getContext("webgl2") || k.getContext("webgl"));
    } catch (e) {
      return false;
    }
  }
  function aman(nama, f) {
    try {
      f();
    } catch (e) {
      console.warn("[porto-detail] " + nama + " gagal:", e);
    }
  }

  /* ---------- Lenis ---------- */
  function pasangLenis() {
    var lenis = new Lenis({
      lerp: 0.09,
      prevent: function (n) {
        return n.nodeName === "DIALOG";
      },
    });
    window.portoLenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) {
      lenis.raf(t * 1000);
    });
    gsap.ticker.lagSmoothing(0);
    var zoom = $("dialog.lb");
    if (zoom)
      new MutationObserver(function () {
        if (zoom.open) lenis.stop();
        else lenis.start();
      }).observe(zoom, { attributes: true, attributeFilter: ["open"] });
  }

  /* ---------- Three.js: benda di samping judul, origami, dan domino ---------- */
  function pasangTiga() {
    var kepala = $("#detail .sh"),
      galeri = $(".gal");
    if (!window.THREE || !adaWebGL()) return;
    if (kepala)
      aman("benda", function () {
        if (kurasi) window.PortoProyek.rak(kepala);
        else if (rocket) pasangMesin(kepala);
        else if (warkop) window.PortoKopi.racik(kepala);
      });
    if (!galeri || !window.PortoProyek) return;
    aman("origami", function () {
      /* project lain: origami memakai gambar pertama galerinya */
      var utama = $("#gim");
      window.PortoProyek.origami(
        galeri,
        rocket ? "laptop" : "hp",
        kurasi || rocket || !utama ? null : utama.getAttribute("src"),
      );
    });
    if (rocket)
      aman("domino", function () {
        window.PortoProyek.domino(galeri);
      });
  }

  /* ---------- mesin sablon 3D (model Blender) untuk halaman RocketPrintz ---------- */
  function pasangMesin(kepala) {
    var wadah = document.createElement("div");
    wadah.className = "porto-mesin";
    wadah.setAttribute("aria-hidden", "true");
    kepala.style.position = "relative";
    kepala.appendChild(wadah);
    var mesin = window.PortoStudio.mesin(wadah, "../");
    var mx = 0,
      tx = 0;
    window.addEventListener(
      "pointermove",
      function (e) {
        tx = e.clientX / window.innerWidth - 0.5;
      },
      { passive: true },
    );
    var terlihat = true;
    new IntersectionObserver(function (e) {
      terlihat = e[e.length - 1].isIntersecting;
    }).observe(wadah);
    gsap.from(wadah, {
      opacity: 0,
      y: 60,
      scale: 0.85,
      duration: 1.2,
      delay: 0.5,
      ease: "power3.out",
    });
    gsap.ticker.add(function (t) {
      if (document.hidden || !terlihat) return;
      mx += (tx - mx) * 0.06;
      mesin.gambar(t, mx);
    });
  }

  /* ---------- GSAP ---------- */
  function pasangGsap() {
    gsap.from(".back", {
      x: -40,
      opacity: 0,
      duration: 0.7,
      delay: 0.5,
      ease: "power3.out",
      clearProps: "transform,opacity",
    });
    gsap.from(".gal", {
      y: 100,
      scale: 0.9,
      rotationX: 14,
      transformPerspective: 1200,
      opacity: 0,
      duration: 1.1,
      ease: "power3.out",
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".gal", start: "top 92%" },
    });
    var layar = $(".gs");
    if (layar && matchMedia("(hover:hover)").matches) {
      gsap.set(layar, { transformPerspective: 1100 });
      var miringX = gsap.quickTo(layar, "rotationX", {
        duration: 0.5,
        ease: "power2.out",
      });
      var miringY = gsap.quickTo(layar, "rotationY", {
        duration: 0.5,
        ease: "power2.out",
      });
      layar.addEventListener("pointermove", function (e) {
        var b = layar.getBoundingClientRect();
        miringY(((e.clientX - b.left) / b.width - 0.5) * 7);
        miringX(-((e.clientY - b.top) / b.height - 0.5) * 6);
      });
      layar.addEventListener("pointerleave", function () {
        miringX(0);
        miringY(0);
      });
    }
    $$(".dm > section").forEach(function (s) {
      gsap.from(s, {
        y: 70,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: s, start: "top 88%" },
      });
    });
    [
      [".fg > div", ".fg", { x: -50 }],
      [".tk > div", ".tk", { scale: 0.7, y: 30 }],
      [".ds dl > div", ".ds", { x: 50 }],
    ].forEach(function (x) {
      if (!$(x[1])) return;
      var o = x[2];
      o.opacity = 0;
      o.duration = 0.6;
      o.stagger = 0.09;
      o.ease = "back.out(1.5)";
      o.clearProps = "transform,opacity";
      o.scrollTrigger = { trigger: x[1], start: "top 85%" };
      gsap.from(x[0], o);
    });
  }

  /* ---------- latar sutra cair di kartu "semua project" ---------- */
  function pasangSutra() {
    var kartu = $(".nx");
    if (!kartu || !window.PortoCair || !adaWebGL()) return;
    var tuan = document.createElement("span");
    tuan.className = "porto-vanta-kartu";
    tuan.setAttribute("aria-hidden", "true");
    kartu.classList.add("porto-ombak");
    kartu.insertBefore(tuan, kartu.firstChild);
    var efek = null,
      terlihat = false;
    function nyala() {
      if (!efek && terlihat) efek = window.PortoCair.sutra(tuan);
    }
    function mati() {
      if (efek) efek.destroy();
      efek = null;
    }
    new IntersectionObserver(function (e) {
      terlihat = e[e.length - 1].isIntersecting;
      if (terlihat) nyala();
      else mati();
    }).observe(kartu);
    new MutationObserver(function () {
      setTimeout(function () {
        mati();
        nyala();
      }, 30);
    }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  }

  /* ---------- Lottie: centang daftar fitur ---------- */
  function pasangLottie() {
    if (!window.lottie) return;
    var c = rgb().map(function (n) {
      return n / 255;
    });
    function tetap(k) {
      return { a: 0, k: k };
    }
    function lapis(ind, bentuk, dari, sampai) {
      return {
        ty: 4,
        ind: ind,
        ip: 0,
        op: 60,
        st: 0,
        ks: {
          o: tetap(100),
          r: tetap(0),
          p: tetap([50, 50, 0]),
          a: tetap([0, 0, 0]),
          s: tetap([100, 100, 100]),
        },
        shapes: [
          {
            ty: "gr",
            it: [
              bentuk,
              {
                ty: "tm",
                m: 1,
                s: tetap(0),
                o: tetap(0),
                e: {
                  a: 1,
                  k: [
                    {
                      t: dari,
                      s: [0],
                      o: { x: [0.3], y: [0] },
                      i: { x: [0.2], y: [1] },
                    },
                    { t: sampai, s: [100] },
                  ],
                },
              },
              {
                ty: "st",
                c: tetap(c.concat(1)),
                o: tetap(100),
                w: tetap(9),
                lc: 2,
                lj: 2,
              },
              {
                ty: "tr",
                p: tetap([0, 0]),
                a: tetap([0, 0]),
                s: tetap([100, 100]),
                r: tetap(0),
                o: tetap(100),
              },
            ],
          },
        ],
      };
    }
    var centang = {
      v: "5.7.0",
      fr: 60,
      ip: 0,
      op: 60,
      w: 100,
      h: 100,
      assets: [],
      layers: [
        lapis(
          1,
          {
            ty: "sh",
            ks: tetap({
              c: false,
              v: [
                [-20, 2],
                [-6, 16],
                [22, -13],
              ],
              i: [
                [0, 0],
                [0, 0],
                [0, 0],
              ],
              o: [
                [0, 0],
                [0, 0],
                [0, 0],
              ],
            }),
          },
          22,
          46,
        ),
        lapis(2, { ty: "el", p: tetap([0, 0]), s: tetap([86, 86]) }, 0, 30),
      ],
    };
    $$(".fg i").forEach(function (el, n) {
      el.textContent = "";
      el.classList.add("porto-lottie");
      var a = lottie.loadAnimation({
        container: el,
        renderer: "svg",
        loop: false,
        autoplay: false,
        animationData: JSON.parse(JSON.stringify(centang)),
      });
      var lihat = new IntersectionObserver(
        function (e) {
          if (!e[e.length - 1].isIntersecting) return;
          lihat.disconnect();
          setTimeout(
            function () {
              a.play();
            },
            300 + (n % 4) * 140,
          );
        },
        { threshold: 1 },
      );
      lihat.observe(el);
    });
  }

  /* ---------- Rough Notation ---------- */
  var coretan = [],
    pengamat = [];
  function coret() {
    pengamat.forEach(function (p) {
      p.disconnect();
    });
    coretan.forEach(function (a) {
      a.remove();
    });
    pengamat = [];
    coretan = [];
    var warna = "rgb(" + rgb().join(",") + ")";
    $$("#detail .sh h2, .dm h3").forEach(function (el) {
      var judul = el.tagName === "H2";
      var a = RoughNotation.annotate(el, {
        type: "underline",
        color: warna,
        strokeWidth: judul ? 5 : 3,
        padding: judul ? 0 : 2,
        iterations: judul ? 3 : 2,
        animationDuration: 900,
      });
      coretan.push(a);
      var bungkus = el.closest(".fx-clip");
      var p = new IntersectionObserver(function (e) {
        if (!e[e.length - 1].isIntersecting) return;
        p.disconnect();
        (function tampil() {
          if (bungkus && !bungkus.classList.contains("fx-done"))
            return setTimeout(tampil, 150);
          setTimeout(
            function () {
              a.show();
            },
            bungkus ? 150 : 1000,
          );
        })();
      });
      p.observe(bungkus ? bungkus.parentNode : el);
      pengamat.push(p);
    });
  }

  /* ---------- Motion ---------- */
  function pasangMotion() {
    var animate = Motion.animate;
    var pegas = { type: "spring", stiffness: 420, damping: 18 };
    var besar = $("#gim");
    if (besar)
      new MutationObserver(function () {
        animate(
          besar,
          { opacity: [0, 1], scale: [1.09, 1] },
          { duration: 0.45, ease: "easeOut" },
        );
      }).observe(besar, { attributes: true, attributeFilter: ["src"] });
    document.addEventListener("click", function (e) {
      var t = e.target.closest(".th button, .lang-btn, .ga, .gz");
      if (t) animate(t, { scale: [0.8, 1] }, pegas);
    });
    $$(".tag").forEach(function (t) {
      t.addEventListener("pointerenter", function () {
        animate(t, { y: [-7, 0], rotate: [-6, 0] }, pegas);
      });
    });
  }

  function mulai() {
    root.classList.add("porto-on", "porto-detail");
    gsap.registerPlugin(ScrollTrigger);
    document.fonts.ready.then(function () {
      aman("lenis", pasangLenis);
      aman("tiga", pasangTiga);
      aman("gsap", pasangGsap);
      aman("sutra", pasangSutra);
      aman("lottie", pasangLottie);
      aman("rough notation", coret);
      aman("motion", pasangMotion);
      $$(".lang-btn").forEach(function (b) {
        b.addEventListener("click", function () {
          setTimeout(function () {
            coret();
            ScrollTrigger.refresh();
          }, 80);
        });
      });
      new MutationObserver(function () {
        setTimeout(coret, 60);
      }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event("porto:siap"));
    });
  }
  mulai();
})();
