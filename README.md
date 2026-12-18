<div align="center">

# NOIRÉ: The Art of Scent

**A fictional luxury perfume house, designed and built end to end:<br/>brand, signature flacon, real-time 3D, product photography and a complete storefront.**

[**Live site → noire-bice.vercel.app**](https://noire-bice.vercel.app) · [Case study](docs/CASE_STUDY.md)

![NOIRÉ home page: the Le Cairn flacon in real-time 3D behind the headline "Scent is a form of memory."](docs/screenshots/home.jpg)

</div>

> **Portfolio project.** NOIRÉ is not a real brand and nothing is for sale. Checkout is a full demonstration flow: no payment is taken, no card details are asked for, and no data leaves the browser. See [what is real and what is demo](#real-vs-demo).

---

## The idea

Most perfume sites sell a rectangle with a gold cap. NOIRÉ starts from an object instead: **Le Cairn**, a palm-sized pebble of heavy glass closed by a smaller stone of black ceramic, set at **28°**, the exact angle of the accent on the É in the wordmark. That one angle runs through the whole identity: the logo accent, the favicon mark, the stopper on every flacon, even the FAQ toggles.

The flacon is generated procedurally in Three.js. Every product image on the site is rendered from that same 3D model in a small in-house "studio" tool, so the 3D viewer, the product cards and the social preview are always the same object.

<table>
<tr>
<td width="50%"><img src="docs/screenshots/maison.jpg" alt="Maison page: Le Cairn flacon story with renders"/></td>
<td width="50%"><img src="docs/screenshots/signature.jpg" alt="The signature: wordmark accent, Cairn mark, 28° angle and the ceramic stone"/></td>
</tr>
<tr>
<td><img src="docs/screenshots/product.jpg" alt="Product page with interactive 3D flacon, sizes and price per ml"/></td>
<td><img src="docs/screenshots/discovery-set.jpg" alt="Discovery Set page: eight miniature flacons in a lacquered case"/></td>
</tr>
</table>

<p align="center"><img src="docs/screenshots/mobile-home.jpg" width="24%" alt="Home on a phone"/> <img src="docs/screenshots/mobile-collection.jpg" width="24%" alt="Collection on a phone"/></p>

<p align="center"><img src="docs/screenshots/flacons.jpg" width="70%" alt="All eight compositions rendered in the Le Cairn flacon"/></p>

## Features

**Storefront**
- Catalogue of 8 fragrances with three sizes each, notes pyramid, scent-profile chart, sillage and longevity
- Collection page with family filters, note search and sorting
- Product page with an interactive 3D flacon (drag to turn), render gallery, **price per ml**, related compositions, and a **sticky add-to-bag bar on mobile**
- **Discovery Set** (8 × 2 ml) as its own product, sold through the same bag and checkout
- Bag drawer with free-delivery progress, quantity controls and suggestions
- Wishlist and bag persisted in `localStorage`
- Multi-step demo checkout: validation, Kazakhstan postcodes, courier or pick-up, two free samples, gift message, order summary and confirmation
- Currency switcher (KZT ₸ / EUR € / USD $) on a currency layer built for more markets
- Search overlay across names, families and notes, with matched notes highlighted
- "Find your scent" guide on the home page

**Brand**
- Brand pages: **Maison** (the house and the flacon), **Client Care** (delivery, returns, FAQ, demo contact form), **About this project** (real vs demo)
- One visual system: Cormorant Garamond + Inter Tight, a warm ink/ivory/sand/umber palette that shifts by chapter as you scroll, and the 28° accent everywhere
- Social share card and per-route titles, descriptions, canonical links and Product JSON-LD

**3D and rendering**
- Le Cairn built from superellipsoid surfaces (deformed sphere geometry with welded seams), thick cast glass via `MeshTransmissionMaterial`, juice held level by a clipping plane that follows the flacon as it turns, and the label projected onto the curved glass with `DecalGeometry`
- Print colour chosen from the juice's luminance: champagne foil on dark juices, ink on pale ones; matte stones for Eaux de Parfum, polished for Extraits
- Animated smoke shader, dust, and frame-loop pausing when the canvas is off-screen (0 draw calls while scrolled away)
- `/studio` (dev only): renders every product shot, the Discovery Set and the social card headlessly and writes them to `public/renders`

## Tech stack

| Area | Tools |
| --- | --- |
| UI | React 19, TypeScript, React Router |
| 3D | Three.js, React Three Fiber, drei |
| Motion | Motion (Framer Motion), Lenis |
| State | Zustand (persisted) |
| Build | Vite 8 (Rolldown) with manual vendor/three chunks |
| Hosting | Vercel (auto-deploy from `main`) |
| Tooling | Playwright-core + system Chrome for screenshots and studio renders; sharp for contact sheets |

The 3D bundle is lazy-loaded and split into its own chunk, so routes without a canvas don't download it.

## Run it locally

Requires Node.js 20+.

```bash
git clone https://github.com/nazar0193/noire.git
cd noire
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

No environment variables or API keys are needed.

### Re-rendering the product images (optional)

With `npm run dev` running and Google Chrome installed:

```bash
node scripts/studio-run.mjs              # all 34 renders
node scripts/studio-run.mjs after-hours  # one product (card, hero, angle, detail)
node scripts/studio-run.mjs og           # the social card
```

The script drives `/studio` in headless Chrome on the GPU and saves WebP/JPEG files into `public/renders/`. `scripts/shoot.mjs` takes the screenshots used in this README.

## Deployment

The repository is connected to Vercel: every push to `main` builds and deploys to **https://noire-bice.vercel.app**. `vercel.json` sets the build command, a single-page-app fallback rewrite, long-term caching for hashed assets and renders, and basic security headers.

To deploy your own copy: import the repository at [vercel.com/new](https://vercel.com/new) (framework preset **Vite**, no settings to change), or run `npx vercel --prod` from the project folder.

## Project structure

```
src/
  three/        Bottle.tsx (Le Cairn), foil.ts (print texture), scenes, Studio.tsx (dev renderer)
  pages/        Home, Collection, ProductPage, DiscoverySet, Maison, ClientCare, About, Checkout, Wishlist
  components/   Header, CartDrawer, overlays (search, loader, footer), primitives (wordmark, Cairn mark, buttons)
  data/         products, cart line model, editorial photo credits
  store/        shop (bag, wishlist, currency) and UI state
  lib/          money (currency layer), colour, scroll helpers
  hooks/        page meta, section theming, prices
scripts/        studio-run, shoot (screenshots), contact-sheet, image optimisation
docs/           case study and screenshots
```

## Real vs demo

| Works | Demonstration only |
| --- | --- |
| Catalogue, filters, search, wishlist, bag | The brand, perfumers and story are fictional |
| Price, delivery and currency maths | No payment is taken; no card fields exist |
| Checkout validation and flow | Orders are not stored or shipped |
| Real-time 3D flacon and in-house renders | Contact form and newsletter send nothing |
| Persistence in your browser | No accounts, no backend, fixed sample exchange rates |

## Credits

Design and development: [@nazar0193](https://github.com/nazar0193).
Editorial photographs from Unsplash: Petr Sidorov, photoloord Anu, Juan Boche, Valeria Reverdo, Anna Tarazevich (credited on the site). Every flacon image is rendered from the project's own 3D model. Typefaces: Cormorant Garamond and Inter Tight (SIL Open Font License).
