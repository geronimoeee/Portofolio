# Portfolio — Kaka Anditya Pambayung

Personal portfolio site of an Informatics Engineering student and developer. Static HTML, CSS and JavaScript with 3D scenes, scroll animations and an English / Indonesian language switch. No framework.

## Pages

| File              | Content                                                                   |
| ----------------- | ------------------------------------------------------------------------- |
| `index.html`      | Home: hero, 3D story room, about, skills, projects, certificates, contact |
| `on-web.html`     | Web projects                                                              |
| `on-mobile.html`  | Mobile projects                                                           |
| `projects/*.html` | Case studies: RocketPrintz, Kurasi, Warkop Konco                          |
| `404.html`        | Not-found page                                                            |

## Built with

- [Three.js](https://threejs.org/) (r134) with post-processing and Draco-compressed GLB models
- [GSAP](https://gsap.com/) with ScrollTrigger, Flip and SplitText
- [Lenis](https://lenis.darkroom.engineering/) for smooth scrolling
- Motion, Howler, Rough Notation, Lottie, Vanta
- 3D models authored with Blender scripts in `blender/`
- Service worker (`sw.js`) and web manifest, so the site can be installed and works offline after the first visit

All libraries are bundled in `assets/vendor/`; no CDN is needed except Google Fonts.

## Run locally

The site is static, so any local web server works. On Windows with XAMPP installed, double-click `buka.bat`. It starts PHP's built-in server and opens http://localhost:8770/.

Without XAMPP, from this folder:

```
npx serve -l 8770
```

Do not open `index.html` by double-clicking it: browsers block the 3D model loading on `file://`.

## Build

```
npm install
npm run build
```

`build.js` copies the site to `dist/`, obfuscates the scripts in `assets/js/`, and compresses the GLB models with Draco. Deploy the contents of `dist/`.

## Deploy

Configured for [Vercel](https://vercel.com/): `vercel.json` sets the build command (`npm run build`) and the output directory (`dist`). Import the repository on Vercel and deploy with the default settings.

## Structure

```
assets/
  3d/        GLB models
  audio/     sound
  css/       stylesheets
  img/       images and project screenshots
  js/        site scripts
  vendor/    third-party libraries
blender/     scripts that generate the 3D scenes
projects/    case study pages
build.js     production build
sw.js        service worker
```

## Contact

Kaka Anditya Pambayung. Contact details are on the site's contact section.
