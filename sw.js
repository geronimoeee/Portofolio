/* sw.js — network first: visitors always get the newest deploy while online,
   and the last copy they saw when offline. */
const CACHE = "porto-v72";
const CORE = [
  "./",
  "index.html",
  "projects/rocketprintz.html",
  "projects/kurasi.html",
  "projects/warkop-konco.html",
  "projects/pilih-vga.html",
  "assets/js/porto-vga.js",
  "assets/css/style/01-dasar-dock.css",
  "assets/css/style/02-hero.css",
  "assets/css/style/03-tentang-skill.css",
  "assets/css/style/04-project-sertifikat.css",
  "assets/css/style/05-kontak.css",
  "assets/css/style/06-detail-project.css",
  "assets/css/lando-fx.css",
  "assets/css/features.css",
  "assets/js/data.js",
  "assets/js/app.js",
  "assets/js/detail.js",
  "assets/js/palette.js",
  "assets/js/pwa.js",
  "assets/js/lando/01-tema.js",
  "assets/js/lando/02-judul.js",
  "assets/js/lando/03-gulir.js",
  "assets/js/lando/04-interaksi.js",
  "assets/css/porto/01-latar-menu.css",
  "assets/css/porto/02-halaman-project.css",
  "assets/css/porto/03-mainan.css",
  "assets/css/porto/04-efek-hero.css",
  "assets/css/porto/05-galeri.css",
  "assets/css/porto/06-garis-cairan.css",
  "assets/js/porto-3d.js",
  "assets/js/porto-cerita.js",
  "assets/js/porto-detail.js",
  "assets/js/porto-transisi.js",
  "assets/js/porto-fx.js",
  "assets/vendor/three.min.js",
  "assets/vendor/three-GLTFLoader.js",
  "assets/js/studio/01-dasar.js",
  "assets/js/studio/02-tekstur.js",
  "assets/js/studio/03-benda.js",
  "assets/js/studio/04-hidupkan.js",
  "assets/js/studio/05-kamera.js",
  "assets/js/porto-umum.js",
  "assets/js/porto-fitur.js",
  "assets/js/porto-proyek.js",
  "assets/js/porto-kopi.js",
  "assets/js/porto-draco.js",
  "assets/vendor/three-DRACOLoader.js",
  "assets/vendor/draco/draco_wasm_wrapper.js",
  "assets/vendor/draco/draco_decoder.wasm",
  "assets/3d/kopi.glb",
  "assets/3d/benda.glb",
  "assets/js/porto-mainan.js",
  "assets/3d/mainan.glb",
  "assets/3d/studio.glb",
  "assets/vendor/rough-notation.iife.js",
  "assets/vendor/lottie_light.min.js",
  "assets/vendor/gsap.min.js",
  "assets/vendor/Flip.min.js",
  "assets/vendor/SplitText.min.js",
  "assets/vendor/howler.min.js",
  "assets/js/porto-suara.js",
  "assets/js/porto-reveal.js",
  "assets/js/porto-lando.js",
  "assets/js/porto-lando2.js",
  "assets/css/lando2/01-bagian.css",
  "assets/css/lando2/02-footer.css",
  "assets/css/lando2/03-menu.css",
  "assets/css/lando2/04-layar-kecil.css",
  "on-web.html",
  "on-mobile.html",
  "assets/js/porto-garis.js",
  "assets/js/porto-animasi.js",
  "assets/js/porto-tambahan.js",
  "assets/js/porto-unggulan.js",
  "assets/js/porto-perjalanan.js",
  "assets/js/porto-foto.js",
  "assets/js/porto-logo.js",
  "assets/js/porto-rekap.js",
  "assets/js/porto-nyasar.js",
  "assets/css/porto-rekap.css",
  "assets/css/porto-ringkas.css",
  "assets/css/porto-ringkas-project.css",
  "assets/js/porto-panel.js",
  "assets/css/porto-panel.css",
  "assets/css/porto-foto.css",
  "assets/css/porto-perjalanan.css",
  "assets/css/porto-unggulan.css",
  "assets/css/porto-tambahan.css",
  "assets/js/porto-kepala.js",
  "assets/js/porto-halaman.js",
  "assets/css/porto-kepala.css",
  "assets/css/porto-halaman.css",
  "assets/img/tech/docker.svg",
  "assets/img/tech/expo.svg",
  "assets/img/tech/figma.svg",
  "assets/img/tech/firebase.svg",
  "assets/img/tech/flutter.svg",
  "assets/img/tech/git.svg",
  "assets/img/tech/github.svg",
  "assets/img/tech/javascript.svg",
  "assets/img/tech/laravel.svg",
  "assets/img/tech/mysql.svg",
  "assets/img/tech/nextdotjs.svg",
  "assets/img/tech/nodedotjs.svg",
  "assets/img/tech/openjdk.svg",
  "assets/img/tech/php.svg",
  "assets/img/tech/postgresql.svg",
  "assets/img/tech/postman.svg",
  "assets/img/tech/python.svg",
  "assets/img/tech/react.svg",
  "assets/img/tech/instagram.svg",
  "assets/img/tech/tiktok.svg",
  "assets/img/tech/facebook.svg",
  "assets/img/tech/sqlite.svg",
  "assets/img/tech/streamlit.svg",
  "assets/img/tech/tailwindcss.svg",
  "assets/img/tech/typescript.svg",
  "assets/vendor/three-CopyShader.js",
  "assets/vendor/three-LuminosityHighPassShader.js",
  "assets/vendor/three-ShaderPass.js",
  "assets/vendor/three-EffectComposer.js",
  "assets/vendor/three-RenderPass.js",
  "assets/vendor/three-UnrealBloomPass.js",
  "assets/vendor/three-GammaCorrectionShader.js",
  "assets/vendor/ScrollTrigger.min.js",
  "assets/vendor/motion.js",
  "assets/vendor/lenis.min.js",
  "assets/img/foto-profil.webp",
  "assets/img/foto-kedua.webp",
  "assets/img/certs/ccna-srwe.webp",
  "assets/img/certs/imphnen.webp",
  "assets/img/projects/rocketprintz/rocketprintz1.png",
  "assets/img/projects/rocketprintz/rocketprintz2.png",
  "assets/img/projects/rocketprintz/rocketprintz3.png",
  "assets/img/projects/rocketprintz/rocketprintz4.png",
  "assets/img/projects/rocketprintz/rocketprintz5.png",
  "assets/img/projects/rocketprintz/rocketprintz6.png",
  "assets/img/icon-192.png",
  "assets/img/projects/kurasi/cover.webp",
  "assets/img/projects/pilih-vga/cover.webp",
  "assets/img/projects/pilih-vga/spkvga1.webp",
  "assets/img/projects/pilih-vga/spkvga2.webp",
  "assets/img/projects/pilih-vga/spkvga3.webp",
  "assets/img/projects/pilih-vga/spkvga4.webp",
  "assets/img/projects/pilih-vga/spkvga5.webp",
  "assets/img/projects/pilih-vga/spkvga6.webp",
  "assets/img/projects/pilih-vga/spkvga7.webp",
  "assets/img/projects/pilih-vga/spkvga8.webp",
  "assets/img/projects/warkop-konco/cover.webp",
  "assets/img/projects/warkop-konco/warkop1.webp",
  "assets/img/projects/warkop-konco/warkop2.webp",
  "assets/img/projects/warkop-konco/warkop3.webp",
  "assets/img/projects/warkop-konco/warkop4.webp",
  "assets/img/projects/warkop-konco/warkop5.webp",
  "assets/img/projects/warkop-konco/warkop6.webp",
  "assets/img/projects/warkop-konco/warkop7.webp",
  "assets/img/projects/warkop-konco/warkop8.webp",
  "assets/img/projects/kurasi/kurasi1.webp",
  "assets/img/projects/kurasi/kurasi2.webp",
  "assets/img/projects/kurasi/kurasi3.webp",
  "assets/img/projects/kurasi/kurasi4.webp",
  "assets/img/projects/kurasi/kurasi5.webp",
  "assets/img/projects/kurasi/kurasi6.webp",
  "assets/img/projects/kurasi/kurasi7.webp",
  "assets/img/projects/kurasi/kurasi8.webp",
];

self.addEventListener("install", (event) => {
  // one missing file must not cancel the whole install
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => Promise.allSettled(CORE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.status === 200) {
          const copy = response.clone();
          event.waitUntil(
            caches.open(CACHE).then((cache) => cache.put(request, copy)),
          );
        }
        return response;
      })
      .catch(async () => {
        const hit = await caches.match(request, { ignoreSearch: true });
        return hit || Response.error();
      }),
  );
});
