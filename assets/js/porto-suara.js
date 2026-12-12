/* porto-suara.js — suara opsional: musik dari pemutar piringan hitam dan efek kecil.
   Bawaan MATI; pengunjung menyalakannya sendiri lewat tombol speaker atau dengan mengeklik piringan hitam.

   MUSIK SENDIRI: taruh berkas lagumu di assets/audio/ dengan nama musik.mp3.
   Bila berkasnya tidak ada, dipakai lo-fi buatan WebAudio (tanpa berkas, jadi bebas hak cipta). */
(function () {
  var BERKAS = ["assets/audio/musik.mp3"];
  var S = { nyala: false, piringan: true, musik: false, sumber: null };
  var ctx = null,
    master = null,
    busMusik = null,
    busSfx = null,
    bufNoise = null,
    analis = null;
  var howl = null,
    berkasUrl = undefined; // undefined = belum dicek, false = tidak ada
  var tombol = null,
    lofi = null;

  /* ---------- konteks audio ---------- */
  function siapkan() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
    analis = ctx.createAnalyser();
    analis.fftSize = 1024;
    master.connect(analis);
    var hangat = ctx.createBiquadFilter();
    hangat.type = "lowpass";
    hangat.frequency.value = 4800;
    busMusik = ctx.createGain();
    busMusik.gain.value = 0;
    busMusik.connect(hangat);
    hangat.connect(master);
    busSfx = ctx.createGain();
    busSfx.gain.value = 0.8;
    busSfx.connect(master);
    return ctx;
  }
  function derau() {
    if (!bufNoise) {
      var n = ctx.sampleRate * 2;
      bufNoise = ctx.createBuffer(1, n, ctx.sampleRate);
      var d = bufNoise.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    return bufNoise;
  }
  function midi(n) {
    return 440 * Math.pow(2, (n - 69) / 12);
  }
  /* satu nada: osilator dengan amplop, opsional meluncur ke frekuensi lain dan disaring */
  function nada(bus, t0, f, dur, tipe, gain, opsi) {
    opsi = opsi || {};
    var o = ctx.createOscillator();
    o.type = tipe || "sine";
    o.frequency.setValueAtTime(f, t0);
    if (opsi.ke) o.frequency.exponentialRampToValueAtTime(opsi.ke, t0 + dur);
    var g = ctx.createGain();
    var atk = opsi.atk || 0.01;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    if (opsi.lp) {
      var fl = ctx.createBiquadFilter();
      fl.type = "lowpass";
      fl.frequency.value = opsi.lp;
      o.connect(fl);
      fl.connect(g);
    } else o.connect(g);
    g.connect(bus);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }
  /* desis (noise) singkat yang disaring */
  function desis(bus, t0, dur, gain, jenis, freq, q) {
    var s = ctx.createBufferSource();
    s.buffer = derau();
    s.loop = true;
    var fl = ctx.createBiquadFilter();
    fl.type = jenis;
    fl.frequency.value = freq;
    if (q) fl.Q.value = q;
    var g = ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(fl);
    fl.connect(g);
    g.connect(bus);
    s.start(t0, Math.random());
    s.stop(t0 + dur + 0.05);
  }

  /* ---------- efek suara ---------- */
  var SFX = {
    kucing: function (t) {
      var o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(420, t);
      o.frequency.exponentialRampToValueAtTime(880, t + 0.16);
      o.frequency.exponentialRampToValueAtTime(520, t + 0.55);
      var f1 = ctx.createBiquadFilter();
      f1.type = "bandpass";
      f1.Q.value = 3;
      f1.frequency.setValueAtTime(900, t);
      f1.frequency.exponentialRampToValueAtTime(1700, t + 0.2);
      f1.frequency.exponentialRampToValueAtTime(1000, t + 0.55);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35, t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(f1);
      f1.connect(g);
      g.connect(busSfx);
      o.start(t);
      o.stop(t + 0.65);
      /* dengkur: derau rendah yang bergetar ~24 kali per detik */
      var s = ctx.createBufferSource();
      s.buffer = derau();
      s.loop = true;
      var lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 180;
      var am = ctx.createGain();
      am.gain.value = 0.5;
      var lfo = ctx.createOscillator();
      lfo.frequency.value = 24;
      var lg = ctx.createGain();
      lg.gain.value = 0.5;
      lfo.connect(lg);
      lg.connect(am.gain);
      var env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t + 0.5);
      env.gain.exponentialRampToValueAtTime(0.5, t + 0.9);
      env.gain.setValueAtTime(0.5, t + 2.2);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
      s.connect(lp);
      lp.connect(am);
      am.connect(env);
      env.connect(busSfx);
      s.start(t + 0.5);
      s.stop(t + 3.3);
      lfo.start(t + 0.5);
      lfo.stop(t + 3.3);
    },
    robot: function (t) {
      [
        [880, 0],
        [660, 0.09],
        [990, 0.18],
      ].forEach(function (n) {
        nada(busSfx, t + n[1], n[0], 0.08, "square", 0.08, { lp: 3000 });
      });
    },
    neon: function (t) {
      desis(busSfx, t, 0.25, 0.25, "bandpass", 2500, 1.2);
      nada(busSfx, t, 110, 0.3, "sawtooth", 0.06, { lp: 900 });
      nada(busSfx, t + 0.05, 320, 0.25, "sine", 0.07, { ke: 1400 });
      for (var i = 0; i < 4; i++)
        desis(
          busSfx,
          t + 0.12 + i * 0.09 + Math.random() * 0.03,
          0.03,
          0.2,
          "highpass",
          3000,
        );
    },
    malam: function (t) {
      nada(busSfx, t, 784, 0.9, "sine", 0.12);
      nada(busSfx, t + 0.18, 523, 1.1, "sine", 0.12);
    },
    siang: function (t) {
      nada(busSfx, t, 523, 0.9, "sine", 0.12);
      nada(busSfx, t + 0.18, 784, 1.1, "sine", 0.12);
    },
    piringan: function (t) {
      desis(busSfx, t, 0.07, 0.5, "lowpass", 500);
      nada(busSfx, t, 70, 0.12, "sine", 0.25, { ke: 40 });
      for (var i = 0; i < 5; i++)
        desis(busSfx, t + 0.1 + i * 0.05, 0.02, 0.12, "highpass", 4000);
    },
  };
  function sfx(nama) {
    if (!S.nyala || !ctx || !SFX[nama]) return;
    SFX[nama](ctx.currentTime + 0.01);
  }

  /* ---------- lo-fi buatan (dipakai bila tidak ada berkas musik) ---------- */
  function buatLofi() {
    var TEMPO = 74,
      LANGKAH = 60 / TEMPO / 4;
    /* delapan birama: akor, nada dasar bass */
    var AKOR = [
      [[60, 64, 67, 71], 36],
      [[57, 60, 64, 67], 33],
      [[62, 65, 69, 72], 38],
      [[55, 59, 62, 65], 31],
      [[64, 67, 71, 74], 40],
      [[57, 60, 64, 67], 33],
      [[62, 65, 69, 72], 38],
      [[55, 59, 62, 65], 31],
    ];
    var PENTA = [72, 74, 76, 79, 81, 84, 86];
    var langkah = 0,
      berikut = 0,
      timer = null,
      retak = null,
      retakGain = null;
    function main(s, bar, t) {
      var a = AKOR[bar],
        akor = a[0];
      if (s === 0 || s === 10) {
        var pakai = s === 0 ? akor : akor.slice(1);
        pakai.forEach(function (n, i) {
          nada(
            busMusik,
            t + i * 0.012,
            midi(n),
            2.2,
            "triangle",
            s === 0 ? 0.075 : 0.05,
            { lp: 1500, atk: 0.015 },
          );
          nada(
            busMusik,
            t + i * 0.012,
            midi(n) * 1.003,
            2.0,
            "sine",
            s === 0 ? 0.05 : 0.03,
            { atk: 0.015 },
          );
        });
      }
      if (s === 0 || s === 6 || s === 10)
        nada(busMusik, t, midi(a[1]), 0.5, "sine", s === 0 ? 0.26 : 0.18, {
          atk: 0.01,
        });
      if (s === 0 || s === 10 || (s === 7 && Math.random() < 0.3))
        nada(busMusik, t, 130, 0.22, "sine", 0.5, { ke: 45 });
      if (s === 4 || s === 12)
        desis(busMusik, t, 0.12, 0.13, "bandpass", 1700, 0.8);
      if (s % 2 === 0 && Math.random() > 0.15)
        desis(busMusik, t, 0.03, s % 4 === 0 ? 0.05 : 0.03, "highpass", 7000);
      if (s % 2 === 1 && Math.random() < (bar % 2 ? 0.3 : 0.15)) {
        var n = PENTA[Math.floor(Math.random() * PENTA.length)];
        nada(busMusik, t, midi(n), 0.4, "triangle", 0.045, {
          lp: 2400,
          atk: 0.01,
        });
      }
    }
    function jadwal() {
      while (berikut < ctx.currentTime + 0.5) {
        var s = langkah % 16,
          bar = Math.floor(langkah / 16) % AKOR.length;
        main(s, bar, berikut + (s % 2 ? LANGKAH * 0.14 : 0));
        berikut += LANGKAH;
        langkah++;
      }
    }
    function mulai() {
      berikut = ctx.currentTime + 0.1;
      langkah = 0;
      timer = setInterval(jadwal, 100);
      jadwal();
      /* desis piringan: letupan acak yang jarang */
      var n = ctx.sampleRate * 4,
        buf = ctx.createBuffer(1, n, ctx.sampleRate),
        d = buf.getChannelData(0);
      for (var i = 0; i < n; i++)
        d[i] =
          (Math.random() < 0.0005 ? Math.random() * 2 - 1 : 0) * 0.9 +
          (Math.random() * 2 - 1) * 0.01;
      retak = ctx.createBufferSource();
      retak.buffer = buf;
      retak.loop = true;
      var hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1200;
      retakGain = ctx.createGain();
      retakGain.gain.value = 0.4;
      retak.connect(hp);
      hp.connect(retakGain);
      retakGain.connect(busMusik);
      retak.start();
      busMusik.gain.cancelScheduledValues(ctx.currentTime);
      busMusik.gain.setValueAtTime(busMusik.gain.value, ctx.currentTime);
      busMusik.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 1.2);
    }
    function henti() {
      busMusik.gain.cancelScheduledValues(ctx.currentTime);
      busMusik.gain.setValueAtTime(busMusik.gain.value, ctx.currentTime);
      busMusik.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
      var t = timer,
        r = retak;
      timer = null;
      retak = null;
      setTimeout(function () {
        clearInterval(t);
        try {
          if (r) r.stop();
        } catch (e) {}
      }, 700);
    }
    return { mulai: mulai, henti: henti };
  }

  /* ---------- musik: berkas milikmu, atau lo-fi buatan ---------- */
  function cariBerkas() {
    if (berkasUrl !== undefined) return Promise.resolve(berkasUrl);
    var i = 0;
    function coba() {
      if (i >= BERKAS.length) {
        berkasUrl = false;
        return false;
      }
      var u = BERKAS[i++];
      return fetch(u, { method: "HEAD" })
        .then(function (r) {
          var jenis = r.headers.get("content-type") || "";
          if (r.ok && /audio|mpeg|octet/i.test(jenis)) {
            berkasUrl = u;
            return u;
          }
          return coba();
        })
        .catch(function () {
          return coba();
        });
    }
    return Promise.resolve(coba());
  }
  function mulaiMusik() {
    if (S.musik) return;
    S.musik = true;
    cariBerkas().then(function (url) {
      if (!S.musik) return;
      if (url && window.Howl) {
        S.sumber = "berkas";
        if (!howl)
          howl = new Howl({
            src: [url],
            loop: true,
            html5: true,
            volume: 0,
            onloaderror: function () {
              berkasUrl = false;
              howl = null;
              if (S.musik) {
                S.musik = false;
                mulaiMusik();
              }
            },
          });
        howl.play();
        howl.fade(0, 0.6, 1200);
      } else if (ctx) {
        S.sumber = "sintetis";
        lofi = lofi || buatLofi();
        lofi.mulai();
      }
    });
  }
  function hentikanMusik() {
    if (!S.musik) return;
    S.musik = false;
    if (howl) {
      var h = howl;
      h.fade(h.volume(), 0, 500);
      setTimeout(function () {
        if (!S.musik) h.pause();
      }, 550);
    }
    if (lofi && S.sumber === "sintetis") lofi.henti();
  }

  /* ---------- tombol dan status ---------- */
  var IKON_MATI =
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6M21 9l-5 6"/></svg>';
  var IKON_NYALA =
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  function perbarui() {
    if (!tombol) return;
    var id = window.curLang === "id";
    var teks = S.nyala
      ? id
        ? "Suara: nyala"
        : "Sound: on"
      : id
        ? "Suara: mati"
        : "Sound: off";
    tombol.innerHTML = S.nyala ? IKON_NYALA : IKON_MATI;
    tombol.setAttribute("aria-pressed", S.nyala ? "true" : "false");
    tombol.setAttribute("aria-label", teks);
    tombol.title = teks;
  }
  function nyalakan() {
    if (!siapkan()) return;
    if (ctx.state === "suspended") ctx.resume();
    S.nyala = true;
    S.piringan = true;
    window.dispatchEvent(
      new CustomEvent("porto-suara", { detail: { nyala: true } }),
    );
    mulaiMusik();
    perbarui();
  }
  function matikan() {
    S.nyala = false;
    hentikanMusik();
    perbarui();
    setTimeout(function () {
      if (!S.nyala && ctx && ctx.state === "running") ctx.suspend();
    }, 800);
  }
  function pasangTombol() {
    tombol = document.createElement("button");
    tombol.type = "button";
    tombol.className = "porto-suara";
    tombol.addEventListener("click", function () {
      if (S.nyala) matikan();
      else nyalakan();
    });
    document.body.appendChild(tombol);
    perbarui();
    setInterval(perbarui, 1500); // label ikut bahasa
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (ctx && ctx.state === "running") ctx.suspend();
      if (howl && howl.playing()) howl.pause();
    } else if (S.nyala) {
      if (ctx && ctx.state === "suspended") ctx.resume();
      if (howl && S.musik && !howl.playing()) howl.play();
    }
  });

  window.PortoSuara = {
    /* dipanggil studio saat piringan hitam diklik; mengembalikan keadaan baru piringan */
    klikPiringan: function (sedangHidup) {
      if (!S.nyala) {
        nyalakan();
        sfx("piringan");
        return true;
      }
      S.piringan = !sedangHidup;
      if (S.piringan) mulaiMusik();
      else hentikanMusik();
      sfx("piringan");
      return S.piringan;
    },
    setPiringan: function (hidup) {
      S.piringan = hidup;
      if (S.nyala) {
        if (hidup) mulaiMusik();
        else hentikanMusik();
      }
    },
    sfx: sfx,
    status: function () {
      /* puncak: amplitudo tertinggi yang sedang keluar (0 = hening); untuk diagnosis */
      var puncak = 0;
      if (analis) {
        var d = new Float32Array(analis.fftSize);
        analis.getFloatTimeDomainData(d);
        for (var i = 0; i < d.length; i++)
          puncak = Math.max(puncak, Math.abs(d[i]));
      }
      return {
        nyala: S.nyala,
        musik: S.musik,
        sumber: S.sumber,
        ctx: ctx ? ctx.state : null,
        waktu: ctx ? ctx.currentTime : 0,
        puncak: puncak,
        howl: howl ? howl.playing() : false,
      };
    },
  };
  if (document.body) pasangTombol();
  else document.addEventListener("DOMContentLoaded", pasangTombol);
})();
