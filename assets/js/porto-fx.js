/* porto-fx.js — Lenis, GSAP, Rough Notation, Lottie, dan Motion untuk portofolio 
   Semua efek menunggu intro swarm selesai supaya tidak saling mengganggu. */
(function () {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var root = document.documentElement;
  function $(s) {
    return document.querySelector(s);
  }
  function $$(s) {
    return Array.prototype.slice.call(document.querySelectorAll(s));
  }
  function aksen() {
    return "rgb(" + (window.__acRGB ? window.__acRGB() : "210,255,0") + ")";
  }

  function tungguIntro(lanjut) {
    if (root.dataset.swarm !== "1") return lanjut();
    var mulai = Date.now();
    var cek = setInterval(function () {
      var sw = window.__swarmRebuild;
      var selesai = sw ? !sw.app : Date.now() - mulai > 15000;
      if (!selesai) return;
      clearInterval(cek);
      setTimeout(lanjut, sw ? 1200 : 0);
    }, 250);
  }

  /* ---------- Lenis: gulir halus ---------- */
  function pasangLenis() {
    var lenis = new Lenis({
      lerp: 0.09,
      anchors: { offset: -84 },
      prevent: function (n) {
        return n.getAttribute && n.getAttribute("role") === "dialog";
      },
    });
    window.portoLenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) {
      lenis.raf(t * 1000);
    });
    gsap.ticker.lagSmoothing(0);
    var md = $("#md");
    if (md)
      new MutationObserver(function () {
        if (md.hidden) lenis.start();
        else lenis.stop();
      }).observe(md, { attributes: true, attributeFilter: ["hidden"] });
  }

  /* ---------- GSAP + ScrollTrigger ---------- */
  function pasangGsap() {
    $$(".div .ln").forEach(function (el) {
      gsap.from(el, {
        scaleX: 0,
        transformOrigin: "left",
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top 95%",
          end: "top 55%",
          scrub: true,
        },
      });
    });

    gsap.to(".hero .portrait", {
      y: 70,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    /* garis timeline tergambar mengikuti gulir */
    var tl = $(".tl");
    if (tl) {
      var garis = document.createElement("li");
      garis.className = "porto-garis";
      garis.setAttribute("aria-hidden", "true");
      tl.appendChild(garis); // di akhir, agar urutan .tl-item tidak berubah
      gsap.fromTo(
        garis,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: tl,
            start: "top 70%",
            end: "bottom 55%",
            scrub: true,
          },
        },
      );
      $$(".tl-item").forEach(function (li) {
        var titik = li.querySelector(".tl-dot");
        ScrollTrigger.create({
          trigger: li,
          start: "top 66%",
          onEnter: function () {
            titik.classList.add("porto-nyala");
          },
          onLeaveBack: function () {
            titik.classList.remove("porto-nyala");
          },
        });
        gsap.from(li, {
          x: 70,
          opacity: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: li, start: "top 88%" },
        });
      });
    }

    gsap.from(".ab-meta > div", {
      y: 30,
      opacity: 0,
      duration: 0.6,
      stagger: 0.1,
      ease: "back.out(1.6)",
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".ab-meta", start: "top 90%" },
    });
    gsap.from(".cr", {
      x: -60,
      opacity: 0,
      duration: 0.6,
      stagger: 0.12,
      ease: "power3.out",
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: "#certGrid", start: "top 85%" },
    });
  }

  /* ---------- Rough Notation: coretan tangan ---------- */
  var coretan = [],
    pengamat = [];
  function coret() {
    pengamat.forEach(function (p) {
      p.disconnect();
    });
    coretan.forEach(function (c) {
      c.remove();
    });
    pengamat = [];
    coretan = [];
    [
      [
        ".hr .d strong",
        { type: "underline", strokeWidth: 2.5, iterations: 3, multiline: true },
      ],
      [".portrait .badge", { type: "box", strokeWidth: 2, padding: 7 }],
      ["#about .sh h2", { type: "underline", strokeWidth: 4, padding: 0 }],
      [
        ".ab-bio .q",
        {
          type: "bracket",
          brackets: ["left", "right"],
          strokeWidth: 3,
          padding: 6,
        },
      ],
      ["#skills .sh h2", { type: "underline", strokeWidth: 4, padding: 0 }],
      ["#projects .sh h2", { type: "underline", strokeWidth: 4, padding: 0 }],
      ["#certs .sh h2", { type: "underline", strokeWidth: 4, padding: 0 }],
      ["#contact h2", { type: "circle", strokeWidth: 2.5, padding: [22, 34] }],
    ].forEach(function (x) {
      var el = $(x[0]);
      if (!el) return;
      var o = x[1];
      o.color = aksen();
      o.animationDuration = 900;
      var a = RoughNotation.annotate(el, o);
      coretan.push(a);
      var p = new IntersectionObserver(
        function (e) {
          if (!e[e.length - 1].isIntersecting) return;
          p.disconnect();
          // tunggu animasi masuk judul selesai agar posisi coretan pas
          var bungkus = el.closest(".fx-clip");
          (function tampil() {
            if (bungkus && !bungkus.classList.contains("fx-done"))
              return setTimeout(tampil, 150);
            setTimeout(
              function () {
                a.show();
              },
              bungkus ? 150 : 1700,
            );
          })();
        },
        { threshold: 0.2 },
      );
      // judul dibungkus .fx-clip yang awalnya terpotong penuh, jadi amati pembungkusnya
      p.observe(
        el.closest(".fx-clip") ? el.closest(".fx-clip").parentNode : el,
      );
      pengamat.push(p);
    });
  }

  /* ---------- Lottie: centang saat email disalin ---------- */
  function dataCentang() {
    var rgb = (window.__acRGB ? window.__acRGB() : "210,255,0")
      .split(",")
      .map(function (n) {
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
                c: tetap(rgb.concat(1)),
                o: tetap(100),
                w: tetap(7),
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
    return {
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
        lapis(2, { ty: "el", p: tetap([0, 0]), s: tetap([84, 84]) }, 0, 30),
      ],
    };
  }
  function pasangLottie() {
    var tombol = $("#copy");
    if (!tombol || !window.lottie) return;
    var wadah = document.createElement("div");
    wadah.className = "porto-centang";
    wadah.setAttribute("aria-hidden", "true");
    document.body.appendChild(wadah);
    var anim, tunda;
    tombol.addEventListener("click", function () {
      if (anim) anim.destroy();
      anim = lottie.loadAnimation({
        container: wadah,
        renderer: "svg",
        loop: false,
        autoplay: true,
        animationData: dataCentang(),
      });
      wadah.classList.add("on");
      clearTimeout(tunda);
      tunda = setTimeout(function () {
        wadah.classList.remove("on");
      }, 2200);
    });
  }

  /* ---------- Motion: efek pegas ---------- */
  function pasangMotion() {
    var animate = Motion.animate,
      stagger = Motion.stagger,
      inView = Motion.inView;
    var pegas = { type: "spring", stiffness: 420, damping: 17 };
    function kartuMasuk() {
      var kartu = $$(".sk-card:not(.hide)");
      if (kartu.length)
        animate(
          kartu,
          { opacity: [0, 1], y: [34, 0], scale: [0.9, 1] },
          { delay: stagger(0.04), type: "spring", stiffness: 260, damping: 20 },
        );
    }
    var sekali = false;
    inView("#stackGrid", function () {
      if (sekali) return;
      sekali = true;
      kartuMasuk();
    });
    document.addEventListener("click", function (e) {
      var t = e.target.closest(
        ".tab, .lang-btn, .porto-tautan a, .hr .btns .btn, #copy",
      );
      if (!t) return;
      animate(t, { scale: [0.82, 1] }, pegas);
      if (t.closest("#tabs")) kartuMasuk();
      ScrollTrigger.refresh();
    });
    document.addEventListener(
      "pointerenter",
      function (e) {
        if (e.target.classList && e.target.classList.contains("tag"))
          animate(e.target, { y: [-7, 0], rotate: [-6, 0] }, pegas);
      },
      true,
    );
    var md = $("#md");
    if (md)
      new MutationObserver(function () {
        if (!md.hidden)
          animate(".md .mb", { scale: [0.75, 1], rotate: [-3, 0] }, pegas);
      }).observe(md, { attributes: true, attributeFilter: ["hidden"] });
  }

  function aman(nama, f) {
    try {
      f();
    } catch (e) {
      console.warn("[porto-fx] " + nama + " gagal:", e);
    }
  }

  function mulai() {
    root.classList.add("porto-on");
    gsap.registerPlugin(ScrollTrigger);
    document.fonts.ready.then(function () {
      aman("lenis", pasangLenis);
      aman("three dan vanta", function () {
        window.Porto3D.mulai();
      });
      aman("gsap", pasangGsap);
      aman("rough notation", coret);
      aman("lottie", pasangLottie);
      aman("motion", pasangMotion);

      /* teks dirender ulang saat bahasa diganti: gambar ulang coretan */
      var asli = window.applyLang;
      if (asli)
        window.applyLang = function () {
          asli.apply(this, arguments);
          setTimeout(function () {
            coret();
            ScrollTrigger.refresh();
          }, 80);
        };
      new MutationObserver(function () {
        setTimeout(coret, 60);
      }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
      ScrollTrigger.refresh();
      /* bagian baru menambah tinggi halaman: antar ulang ke bagian yang diminta */
      var tujuan =
        location.hash.length > 1 &&
        document.getElementById(location.hash.slice(1));
      if (tujuan && window.portoLenis) {
        window.portoLenis.resize();
        window.portoLenis.scrollTo(tujuan, {
          immediate: true,
          force: true,
          offset: -60,
        });
      }
      window.dispatchEvent(new Event("porto:siap"));
    });
  }

  function siap() {
    tungguIntro(mulai);
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", siap, { once: true });
  else siap();
})();
