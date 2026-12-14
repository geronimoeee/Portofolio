/* lando/ (dulu lando-fx.js) — motion patterns studied from landonorris.com, re-implemented from scratch.
   Vanilla WAAPI, no deps, no assets copied. Disable by removing the <script>/<link> tags. */
(function () {
  "use strict";
  var L = (window.LandoBagian = window.LandoBagian || {});

  var reduce =
    window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  var $ = function (s, c) {
    return (c || document).querySelector(s);
  };
  var $$ = function (s, c) {
    return Array.prototype.slice.call((c || document).querySelectorAll(s));
  };

  // GSAP-equivalent easings
  var EASE_IO = "cubic-bezier(.455,.03,.515,.955)"; // power2.inOut
  var EASE_OUT3 = "cubic-bezier(.215,.61,.355,1)"; // power3.out

  if (!reduce) root.classList.add("fx-on");

  /* ---------- 0. Accent color (read by the cursor trail, the aurora and image fallbacks) ---------- */
  L.acCache = "210,255,0";
  function readAC() {
    var v = getComputedStyle(root).getPropertyValue("--ac").replace(/\s/g, "");
    L.acCache = v || "210,255,0";
  }
  window.__acRGB = function () {
    return L.acCache;
  }; // read by app.js aurora + the cursor trail
  readAC();

  /* ---------- 0b. Theme picker: lime is the default, the others override CSS variables via data-theme ---------- */
  var THEMES = [
    { id: "lime", name: "Lime", c: "#d2ff00" },
    { id: "cyan", name: "Cyan", c: "#00e5ff" },
    { id: "orange", name: "Orange", c: "#ff6b00" },
    { id: "pink", name: "Pink", c: "#ff3d81" },
    { id: "mint", name: "Mint", c: "#3ddc97" },
    { id: "lavender", name: "Lavender", c: "#b69cff" },
  ];
  function themeById(id) {
    for (var i = 0; i < THEMES.length; i++)
      if (THEMES[i].id === id) return THEMES[i];
    return THEMES[0];
  }
  function paintFavicon(color) {
    var link = $('link[rel~="icon"]');
    if (!link) return;
    link.href =
      "data:image/svg+xml," +
      encodeURIComponent(
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='" +
          color +
          "'/>" +
          "<text x='50' y='72' font-size='64' text-anchor='middle' fill='black' font-family='Impact'>K</text></svg>",
      );
  }
  var swatches = [];
  var toggleBtn = null;
  function applyTheme(id, save) {
    var t = themeById(id);
    if (t.id === "lime") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", t.id);
    if (save) {
      try {
        localStorage.setItem("fx-theme", t.id);
      } catch (e) {}
    }
    readAC();
    paintFavicon(t.c);
    swatches.forEach(function (b) {
      b.setAttribute(
        "aria-pressed",
        b.dataset.theme === t.id ? "true" : "false",
      );
    });
    if (toggleBtn) toggleBtn.style.setProperty("--sw", t.c);
  }
  var picker = document.createElement("div");
  picker.className = "fx-themes";
  toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.className = "fx-theme-toggle";
  toggleBtn.setAttribute("aria-label", "Choose accent color");
  toggleBtn.setAttribute("aria-expanded", "false");
  toggleBtn.title = "Theme color";
  var list = document.createElement("div");
  list.className = "fx-theme-list";
  list.setAttribute("role", "group");
  list.setAttribute("aria-label", "Accent color");
  function setOpen(open, focusToggle) {
    picker.classList.toggle("open", open);
    toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (!open && focusToggle) toggleBtn.focus();
  }
  toggleBtn.addEventListener("click", function () {
    setOpen(!picker.classList.contains("open"));
  });
  THEMES.forEach(function (t) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "fx-swatch";
    b.dataset.theme = t.id;
    b.title = t.name;
    b.setAttribute("aria-label", t.name + " theme");
    b.style.setProperty("--sw", t.c);
    b.addEventListener("click", function () {
      applyTheme(t.id, true);
      setOpen(false, true);
    });
    swatches.push(b);
    list.appendChild(b);
  });
  picker.appendChild(toggleBtn);
  picker.appendChild(list);
  document.addEventListener("click", function (e) {
    if (!picker.contains(e.target)) setOpen(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && picker.classList.contains("open"))
      setOpen(false, true);
  });
  /* hanya satu warna (lime): pemilih warna tidak dipasang ke halaman */
  applyTheme("lime", true);

  L.reduce = reduce;
  L.EASE_IO = EASE_IO;
  L.$$ = $$;
  L.EASE_OUT3 = EASE_OUT3;
  L.$ = $;
  L.root = root;
})();
