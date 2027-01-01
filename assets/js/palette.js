/* palette.js — menu melayang: satu tombol di kanan bawah, isinya meluncur keluar.
   Ctrl+K / Cmd+K tetap membukanya. Butuh data.js (PROJ, EMAIL). */
(function () {
  "use strict";
  var root = new URL("../../", document.currentScript.src);
  var isHome = !!document.getElementById("hero");
  var diam = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var TEXT = {
    en: {
      open: "Open menu",
      close: "Close menu",
      sections: [
        "Home",
        "About",
        "Skills",
        "Projects",
        "Certifications",
        "Contact",
      ],
      copy: "Copy email",
      copied: "Email copied: ",
      manual: "Copy manually: ",
      lang: "Bahasa Indonesia",
    },
    id: {
      open: "Buka menu",
      close: "Tutup menu",
      sections: [
        "Beranda",
        "Tentang",
        "Keahlian",
        "Proyek",
        "Sertifikasi",
        "Kontak",
      ],
      copy: "Salin email",
      copied: "Email disalin: ",
      manual: "Salin manual: ",
      lang: "English",
    },
  };
  var IDS = ["hero", "about", "skills", "projects", "certs", "contact"];

  function ikon(isi) {
    return (
      '<i aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      isi +
      "</svg></i>"
    );
  }
  var IKON = {
    hero: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    about:
      '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    skills: '<path d="M8 6l-6 6 6 6"/><path d="M16 6l6 6-6 6"/>',
    projects:
      '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    certs: '<circle cx="12" cy="9" r="6"/><path d="M9 14l-2 8 5-3 5 3-2-8"/>',
    contact:
      '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 7 9-7"/>',
    rocketprintz:
      '<path d="M12 2c4 3 5 8 3 13H9C7 10 8 5 12 2z"/><circle cx="12" cy="9" r="1.5"/><path d="M9 15l-3 4M15 15l3 4M12 18v4"/>',
    "warkop-konco":
      '<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z"/><path d="M17 11h1a3 3 0 0 1 0 6h-2M8 3v3M12 3v3"/>',
    "pilih-vga":
      '<rect x="3" y="6" width="18" height="11" rx="2"/><circle cx="9" cy="11.5" r="2.5"/><circle cx="16" cy="11.5" r="2"/><path d="M6 17v3M10 17v3"/>',
    "our-memory":
      '<path d="M2 5c6 2 14 2 20 0M4 10h16M7 6v15M17 6v15M12 6v4"/>',
    menx:
      '<path d="M7 16a5 5 0 0 1 10 0zM12 8V4M6.5 10.5l-2-2M17.5 10.5l2-2M4 16H2M22 16h-2M5 20h14"/>',
    kurasi:
      '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    email:
      '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
    lang: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  };

  function lang() {
    return document.documentElement.lang === "id" ? "id" : "en";
  }
  function follow(href) {
    if (window.portoPindah) window.portoPindah(href);
    else location.href = href;
  }
  function notify(msg) {
    if (window.toast) return window.toast(msg);
    var t = document.getElementById("toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast";
      t.setAttribute("role", "status");
      document.body.appendChild(t);
      t.offsetWidth;
    }
    t.textContent = msg;
    t.classList.add("on");
    setTimeout(function () {
      t.classList.remove("on");
    }, 2200);
  }
  function copyEmail() {
    var T = TEXT[lang()];
    var fail = function () {
      notify(T.manual + EMAIL);
    };
    try {
      navigator.clipboard.writeText(EMAIL).then(function () {
        notify(T.copied + EMAIL);
      }, fail);
    } catch (e) {
      fail();
    }
  }
  function keBagian(id) {
    var sec = isHome && document.getElementById(id);
    if (!sec) return follow(new URL("index.html#" + id, root).href);
    if (window.portoLenis) window.portoLenis.scrollTo(sec, { offset: -60 });
    else sec.scrollIntoView();
  }

  function daftar() {
    var T = TEXT[lang()];
    var halaman = IDS.map(function (id, i) {
      return [
        id,
        T.sections[i],
        function () {
          keBagian(id);
        },
      ];
    });
    var lain = PROJ.map(function (p) {
      var slug = p.n.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      return [
        slug,
        p.n,
        function () {
          follow(new URL("projects/" + slug + ".html", root).href);
        },
      ];
    });
    lain.push(
      ["email", T.copy, copyEmail],
      [
        "lang",
        T.lang,
        function () {
          var b = document.querySelector(
            '.lang-btn[data-lang="' + (lang() === "id" ? "en" : "id") + '"]',
          );
          if (b) b.click();
        },
      ],
    );
    return [halaman, lain];
  }

  var menu = document.createElement("div");
  menu.className = "fo";
  var tirai = document.createElement("div");
  tirai.className = "fo-tirai";
  var isi = document.createElement("div");
  isi.className = "fo-isi";
  isi.id = "fo-isi";
  isi.hidden = true;
  var tombol = document.createElement("button");
  tombol.type = "button";
  tombol.className = "fo-tombol";
  tombol.setAttribute("aria-controls", "fo-isi");
  tombol.setAttribute("aria-expanded", "false");
  tombol.innerHTML = "<span></span><span></span><span></span>";
  menu.appendChild(isi);
  menu.appendChild(tombol);
  document.body.appendChild(tirai);
  document.body.appendChild(menu);
  tombol.setAttribute("aria-label", TEXT[lang()].open);

  var terbuka = false,
    urutan = 0;

  function item() {
    return [].slice.call(isi.querySelectorAll(".fo-item"));
  }
  /* jarak tiap item ke tombol, supaya tampak meluncur keluar dari sana */
  function asal(el) {
    var a = el.getBoundingClientRect(),
      b = tombol.getBoundingClientRect();
    return {
      x: b.left + b.width / 2 - (a.left + a.width / 2),
      y: b.top + b.height / 2 - (a.top + a.height / 2),
    };
  }

  function buka() {
    if (terbuka) return;
    terbuka = true;
    urutan++;
    isi.textContent = "";
    daftar().forEach(function (kelompok) {
      var kolom = document.createElement("div");
      kolom.className = "fo-kolom";
      kelompok.forEach(function (x) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "fo-item";
        b.innerHTML = ikon(IKON[x[0]] || IKON.projects) + "<span></span>";
        b.lastChild.textContent = x[1];
        b.addEventListener("click", function () {
          tutup();
          x[2]();
        });
        kolom.appendChild(b);
      });
      isi.appendChild(kolom);
    });
    isi.hidden = false;
    menu.classList.add("buka");
    tirai.classList.add("buka");
    tombol.setAttribute("aria-expanded", "true");
    tombol.setAttribute("aria-label", TEXT[lang()].close);
    var semua = item();
    if (window.Motion && !diam) {
      var jarak = semua.map(asal);
      semua.forEach(function (el, i) {
        var d = jarak[i];
        var dekat = Math.hypot(d.x, d.y);
        Motion.animate(
          el,
          {
            x: [d.x, 0],
            y: [d.y, 0],
            scale: [0.15, 1],
            opacity: [0, 1],
            rotate: [-25, 0],
          },
          {
            type: "spring",
            stiffness: 320,
            damping: 22,
            delay: dekat * 0.00045,
          },
        );
      });
    }
    semua[0].focus({ preventScroll: true });
  }

  function tutup(fokus) {
    if (!terbuka) return;
    terbuka = false;
    var ke = ++urutan;
    menu.classList.remove("buka");
    tirai.classList.remove("buka");
    tombol.setAttribute("aria-expanded", "false");
    tombol.setAttribute("aria-label", TEXT[lang()].open);
    if (fokus) tombol.focus();
    function sembunyi() {
      if (ke === urutan) isi.hidden = true;
    }
    if (window.Motion && !diam) {
      item().forEach(function (el, i) {
        var d = asal(el);
        Motion.animate(
          el,
          { x: d.x, y: d.y, scale: 0.15, opacity: 0 },
          { duration: 0.25, delay: i * 0.012, ease: "easeIn" },
        );
      });
      setTimeout(sembunyi, 420);
    } else sembunyi();
  }

  tombol.addEventListener("click", function () {
    if (terbuka) tutup();
    else buka();
  });
  tirai.addEventListener("click", function () {
    tutup();
  });
  document.addEventListener("keydown", function (e) {
    if (
      (e.ctrlKey || e.metaKey) &&
      !e.altKey &&
      !e.shiftKey &&
      e.key.toLowerCase() === "k"
    ) {
      // dialog lain (sertifikat, zoom gambar) sedang terbuka
      if (document.querySelector("dialog[open], .md.on")) return;
      e.preventDefault();
      return terbuka ? tutup(true) : buka();
    }
    if (!terbuka) return;
    if (e.key === "Escape") return tutup(true);
    var arah = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!arah) return;
    e.preventDefault();
    var semua = item();
    var i = semua.indexOf(document.activeElement);
    semua[(i + arah + semua.length) % semua.length].focus();
  });
})();
