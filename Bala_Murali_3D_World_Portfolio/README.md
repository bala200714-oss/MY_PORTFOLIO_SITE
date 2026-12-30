# Bala Murali — White & Orange 3D Portfolio

A standalone, responsive portfolio built around Bala's own portrait, a particle-formed name, and a scroll-driven architectural 3D environment.

## Main experience
- White / ivory base with orange highlights and editorial typography.
- Loading screen where particles assemble into the BALA MURALI wordmark.
- Original portrait enhanced to a 2x high-quality WebP rendition, with a connected particle surface, subtle depth drift and pointer response.
- Three.js PBR scene with physically lit materials, soft shadows, a hardcover book, parted cloud gate, detailed wooden doors, warm sconces and a corridor exit arch.
- Clickable house doors open the matching information panels.
- Cloud-wipe transitions reveal chapters as they enter the viewport.
- Responsive mobile layout and reduced-motion support.

## Run locally
1. Extract the ZIP.
2. Open the extracted folder in VS Code.
3. Start with Live Server (or any local static HTTP server).
4. Open the local URL. Do not double-click `index.html`: Three.js is loaded as an ES module through an import map.

## Deploy
Upload the extracted folder to Netlify using manual deploy, or connect it to a Git repository. This is a separate site bundle; it does not modify any existing live deployment.

## Technical notes
- Three.js is loaded from jsDelivr CDN; Google Fonts are loaded from Google Fonts.
- `assets/bala-portrait-hq.webp` is a 2x Lanczos resample with restrained sharpening and color/contrast tuning of the original image. This improves display scaling but does not invent missing photographic detail.
- The architectural scene uses procedural Three.js geometry and PBR materials rather than low-detail spinning primitives. It includes shadow mapping and multiple warm/cool lights.
- 3D scene, high-resolution portrait and particle density are tuned for desktop and mobile; reduce-motion preferences are respected.
