/* studio/02-tekstur.js: isi layar dan tekstur kanvas. */
(function () {
  "use strict";
  var T = window.THREE;
  if (!T || !T.GLTFLoader) return;
  var S = (window.PortoStudioBagian = window.PortoStudioBagian || {});

  /* ---------- isi layar ---------- */
  function kanvas(w, h) {
    var k = document.createElement("canvas");
    k.width = w;
    k.height = h;
    var t = new T.CanvasTexture(k);
    t.flipY = false;
    t.encoding = T.sRGBEncoding;
    t.anisotropy = 8;
    return { x: k.getContext("2d"), t: t, w: w, h: h };
  }
  function gambarBergilir(w, h, daftar, latar, selebar, jarakAtas) {
    var k = kanvas(w, h),
      simpan = [],
      ke = -1;
    k.x.fillStyle = latar;
    k.x.fillRect(0, 0, w, h);
    k.pada = function (n) {
      var i = n % daftar.length;
      if (i === ke || location.protocol === "file:") return;
      ke = i;
      var g = simpan[i];
      function lukis() {
        var s = selebar
          ? w / g.naturalWidth
          : Math.max(w / g.naturalWidth, h / g.naturalHeight);
        k.x.fillStyle = latar;
        k.x.fillRect(0, 0, w, h);
        k.x.drawImage(
          g,
          (w - g.naturalWidth * s) / 2,
          jarakAtas || 0,
          g.naturalWidth * s,
          g.naturalHeight * s,
        );
        if (jarakAtas && h > w) {
          /* bilah status di sekitar Dynamic Island */
          k.x.fillStyle = "#17181a";
          k.x.font = "700 30px system-ui, sans-serif";
          k.x.fillText("9.41", 54, jarakAtas * 0.66);
          k.x.fillRect(w - 104, jarakAtas * 0.4, 50, 22);
        } else if (jarakAtas) {
          /* bilah menu MacBook, notch berada di tengahnya */
          k.x.fillStyle = "#17181a";
          k.x.fillRect(0, 0, w, jarakAtas);
        }
        k.t.needsUpdate = true;
      }
      if (!g) {
        g = simpan[i] = new Image();
        g.onload = lukis;
        g.src = daftar[i];
      } else if (g.complete) lukis();
    };
    k.pada(0);
    return k;
  }
  /* desain yang "tersablon" di kaos, muncul mengikuti sapuan rakel */
  function cetakan() {
    var k = kanvas(540, 480);
    var lama = -1;
    k.sapu = function (p) {
      var n = Math.round(p * 60);
      if (n === lama) return;
      lama = n;
      var x = k.x;
      x.clearRect(0, 0, 540, 480);
      x.save();
      x.beginPath();
      x.rect(0, 0, 540, 480 * (n / 60));
      x.clip();
      x.fillStyle = "#17181a";
      x.textAlign = "center";
      x.font = '400 150px "Bebas Neue", Impact, sans-serif';
      x.fillText("ROCKET", 270, 190);
      x.fillText("PRINTZ", 270, 330);
      x.fillRect(80, 365, 380, 22);
      x.restore();
      k.t.needsUpdate = true;
    };
    k.sapu(1);
    return k;
  }

  /* langit di balik jendela: sore yang pelan-pelan jadi malam mengikuti cerita */
  function langit() {
    var P = 512,
      Q = 342;
    var k = kanvas(P, Q);
    var diam = document.createElement("canvas");
    diam.width = P;
    diam.height = Q;
    var bintang = [];
    var bibit = 11;
    function acak() {
      bibit = (bibit * 16807) % 2147483647;
      return bibit / 2147483647;
    }
    function campur(a, b, m) {
      var r = [];
      for (var i = 0; i < 3; i++) r.push(Math.round(a[i] + (b[i] - a[i]) * m));
      return "rgb(" + r.join(",") + ")";
    }
    function lukis(m) {
      var c = diam.getContext("2d");
      var g = c.createLinearGradient(0, 0, 0, Q);
      g.addColorStop(0, campur([29, 26, 69], [8, 10, 32], m));
      g.addColorStop(0.35, campur([91, 58, 119], [18, 22, 58], m));
      g.addColorStop(0.62, campur([232, 111, 87], [34, 40, 92], m));
      g.addColorStop(0.8, campur([255, 179, 107], [52, 58, 118], m));
      g.addColorStop(1, campur([255, 216, 154], [70, 76, 134], m));
      c.fillStyle = g;
      c.fillRect(0, 0, P, Q);
      var sy = 222 + m * 190;
      var mt = c.createRadialGradient(320, sy, 3, 320, sy, 135);
      mt.addColorStop(0, "rgba(255,246,205,1)");
      mt.addColorStop(0.12, "rgba(255,212,140,.9)");
      mt.addColorStop(1, "rgba(255,150,90,0)");
      c.fillStyle = mt;
      c.fillRect(0, 0, P, Q);
      if (m > 0.2) {
        var bl = Math.min(1, (m - 0.2) / 0.5);
        var mo = c.createRadialGradient(410, 76, 4, 410, 76, 60);
        mo.addColorStop(0, "rgba(255,255,240," + 0.5 * bl + ")");
        mo.addColorStop(1, "rgba(180,190,255,0)");
        c.fillStyle = mo;
        c.fillRect(300, 0, 212, 170);
        c.fillStyle = "rgba(255,252,235," + bl + ")";
        c.beginPath();
        c.arc(410, 76, 15, 0, 7);
        c.fill();
        c.fillStyle = "rgba(205,205,225," + 0.55 * bl + ")";
        c.beginPath();
        c.arc(405, 72, 3.2, 0, 7);
        c.arc(416, 82, 2.4, 0, 7);
        c.fill();
      }
      bibit = 11;
      [
        [campur([80, 52, 116], [28, 32, 74], m), 50, 60, false],
        [campur([29, 19, 53], [10, 12, 30], m), 26, 50, true],
      ].forEach(function (l) {
        for (var x = -10; x < P; ) {
          var w = 20 + acak() * 36,
            h = l[1] + acak() * l[2];
          c.fillStyle = l[0];
          c.fillRect(x, Q - h, w, h);
          if (l[3])
            for (var wy = Q - h + 6; wy < Q - 5; wy += 10)
              for (var wx = x + 4; wx < x + w - 5; wx += 8)
                if (acak() > 0.6 - 0.45 * m) {
                  c.fillStyle = "rgba(255,210,122," + (0.7 + 0.25 * m) + ")";
                  c.fillRect(wx, wy, 3, 5);
                }
          x += w + 1 + acak() * 4;
        }
      });
      bintang = [];
      for (var i = 0; i < 70; i++)
        bintang.push([
          acak() * P,
          acak() * Q * 0.5,
          0.8 + acak() * 1.4,
          acak() * 6,
        ]);
    }
    var lama = -1,
      mLama = -1;
    k.malam = 0;
    k.pada = function (t) {
      var n = Math.floor(t * 10);
      var mq = Math.round(k.malam * 16);
      if (n === lama && mq === mLama) return;
      lama = n;
      if (mq !== mLama) {
        mLama = mq;
        lukis(mq / 16);
      }
      var m = mq / 16;
      k.x.drawImage(diam, 0, 0);
      var cx = k.x;
      [
        [60, 26, 0.9],
        [150, 52, 0.6],
        [90, 94, 1.2],
      ].forEach(function (aw, i) {
        var gx = ((aw[0] + t * (3 + i * 1.6)) % (P + 160)) - 80;
        cx.fillStyle = campur([255, 176, 150], [92, 100, 160], m)
          .replace("rgb", "rgba")
          .replace(")", "," + (0.34 + i * 0.05) + ")");
        for (var j = 0; j < 4; j++) {
          cx.beginPath();
          cx.ellipse(
            gx + j * 17 * aw[2],
            aw[1] + (j % 2) * 4,
            20 * aw[2],
            7 * aw[2],
            0,
            0,
            7,
          );
          cx.fill();
        }
      });
      for (var bi = 0; bi < 3; bi++) {
        var fase = ((t + bi * 3.1) % 19) / 19;
        if (fase > 0.55 || m > 0.6) continue;
        var bx = -20 + (fase / 0.55) * (P + 40),
          by = 120 + Math.sin(fase * 20 + bi) * 9 - bi * 16,
          ka = Math.sin(t * 13 + bi * 2) * 4;
        cx.strokeStyle = "#2a1a3d";
        cx.lineWidth = 1.5;
        cx.beginPath();
        cx.moveTo(bx - 8, by - ka);
        cx.quadraticCurveTo(bx - 3, by + 1, bx, by + 2);
        cx.quadraticCurveTo(bx + 3, by + 1, bx + 8, by - ka);
        cx.stroke();
      }
      var kb = 0.2 + 0.8 * m;
      bintang.forEach(function (b) {
        cx.fillStyle =
          "rgba(255,255,255," +
          kb * (0.25 + 0.6 * Math.abs(Math.sin(t * 1.3 + b[3]))) +
          ")";
        cx.fillRect(b[0], b[1], b[2] * 0.7, b[2] * 0.7);
      });
      k.t.needsUpdate = true;
    };
    k.pada(0);
    return k;
  }

  /* papan nama kedai kopi di dinding */
  function papanKopi() {
    var k = kanvas(780, 480);
    function lukis() {
      var x = k.x;
      x.fillStyle = "#2f7d32";
      x.fillRect(0, 0, 780, 480);
      x.strokeStyle = "#f3e6d0";
      x.lineWidth = 8;
      x.strokeRect(24, 24, 732, 432);
      x.fillStyle = "#f3e6d0";
      x.textAlign = "center";
      x.font = '400 168px "Bebas Neue", Impact, sans-serif';
      x.fillText("WARKOP", 390, 205);
      x.fillText("KONCO", 390, 360);
      x.font = '700 34px "Plus Jakarta Sans", sans-serif';
      x.fillText("Pesan kopi tanpa antre", 390, 420);
      k.t.needsUpdate = true;
    }
    lukis();
    if (document.fonts) document.fonts.ready.then(lukis);
    return k;
  }

  /* tekstur titik cahaya lembut */
  function titikCahaya(rgb) {
    var g = document.createElement("canvas");
    g.width = g.height = 64;
    var c = g.getContext("2d");
    var p = c.createRadialGradient(32, 32, 1, 32, 32, 31);
    p.addColorStop(0, "rgba(" + rgb + ",1)");
    p.addColorStop(0.35, "rgba(" + rgb + ",.45)");
    p.addColorStop(1, "rgba(" + rgb + ",0)");
    c.fillStyle = p;
    c.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(g);
  }

  S.titikCahaya = titikCahaya;
  S.gambarBergilir = gambarBergilir;
  S.langit = langit;
  S.papanKopi = papanKopi;
  S.cetakan = cetakan;
})();
