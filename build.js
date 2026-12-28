// Dijalankan Vercel sebelum situs tayang: menyalin situs ke folder dist/, mengacak
// kode JavaScript buatan sendiri supaya lebih sulit dibaca orang lain, dan
// mengompres model 3D supaya halaman lebih cepat dimuat.
// File asli tidak diubah, jadi tetap diedit seperti biasa.
const fs = require("fs");
const path = require("path");
const pengacak = require("javascript-obfuscator");

const TUJUAN = path.join(__dirname, "dist");
const SITUS = [
  "index.html",
  "on-web.html",
  "on-mobile.html",
  "on-roblox.html",
  "404.html",
  "manifest.webmanifest",
  "robots.txt",
  "sitemap.xml",
  "sw.js",
  "assets",
  "projects",
];

fs.rmSync(TUJUAN, { recursive: true, force: true });
// tidak dipakai situs, jadi tidak ikut tayang
const LEWATI = [
  "assets/img/foto-profil.png",
  "assets/img/certs/imphnen.png",
  "assets/js/porto-cair.js",
  "assets/js/github.js",
  "assets/js/swarm.js",
  "assets/js/swarm-init.js",
  "assets/vendor/vanta.dots.min.js",
  "assets/vendor/vanta.globe.min.js",
  "assets/vendor/vanta.waves.min.js",
].map((n) => path.join(__dirname, n));

for (const nama of SITUS) {
  fs.cpSync(path.join(__dirname, nama), path.join(TUJUAN, nama), {
    recursive: true,
    filter: (asal) => !LEWATI.includes(asal),
  });
}

// source map tidak boleh ikut tayang
function hapusMap(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) hapusMap(p);
    else if (e.name.endsWith(".map")) fs.rmSync(p);
  }
}
hapusMap(TUJUAN);

const folder = path.join(TUJUAN, "assets", "js");
const daftar = fs
  .readdirSync(folder, { recursive: true })
  .filter((n) => n.endsWith(".js"));
daftar.forEach((nama, i) => {
  const berkas = path.join(folder, nama);
  const hasil = pengacak.obfuscate(fs.readFileSync(berkas, "utf8"), {
    compact: true,
    identifierNamesGenerator: "hexadecimal",
    // tiap file diberi awalan sendiri agar nama acaknya tidak bertabrakan
    identifiersPrefix: "k" + i,
    // nama global dipakai antar file, jadi tidak boleh diganti
    renameGlobals: false,
    stringArray: true,
    stringArrayEncoding: ["base64"],
    stringArrayThreshold: 0.8,
    // opsi yang memperlambat animasi sengaja dimatikan
    controlFlowFlattening: false,
    deadCodeInjection: false,
    selfDefending: false,
  });
  fs.writeFileSync(berkas, hasil.getObfuscatedCode());
});
console.log("Selesai: " + daftar.length + " file JavaScript diacak ke dist/");

async function kompresModel() {
  const { NodeIO } = await import("@gltf-transform/core");
  const { ALL_EXTENSIONS } = await import("@gltf-transform/extensions");
  const { draco } = await import("@gltf-transform/functions");
  const draco3d = require("draco3dgltf");
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      "draco3d.encoder": await draco3d.createEncoderModule(),
      "draco3d.decoder": await draco3d.createDecoderModule(),
    });
  const folder3d = path.join(TUJUAN, "assets", "3d");
  for (const nama of fs.readdirSync(folder3d).filter((n) => n.endsWith(".glb"))) {
    const berkas = path.join(folder3d, nama);
    const sebelum = fs.statSync(berkas).size;
    const model = await io.read(berkas);
    // ketelitian UV dibuat tinggi agar tekstur cahaya tidak bergeser
    await model.transform(draco({ quantizePosition: 14, quantizeTexcoord: 14 }));
    await io.write(berkas, model);
    const mb = (n) => (n / 1e6).toFixed(1) + " MB";
    console.log(nama + ": " + mb(sebelum) + " -> " + mb(fs.statSync(berkas).size));
  }
}

kompresModel().catch((e) => {
  console.error(e);
  process.exit(1);
});
