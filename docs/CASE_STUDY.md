# NOIRÉ: case study

**Role:** brand, art direction, 3D, front-end development (solo)
**Stack:** React 19 · TypeScript · Three.js / React Three Fiber · Motion · Zustand · Vite · Vercel
**Live:** [noire-bice.vercel.app](https://noire-bice.vercel.app) · **Code:** [github.com/nazar0193/noire](https://github.com/nazar0193/noire)

![The Le Cairn flacon on the NOIRÉ home page](screenshots/home.jpg)

---

## 1. Brief

Design and build the online flagship of a niche perfume house that doesn't exist yet. It should feel like a quiet luxury brand rather than a template, and it has to work as a shop: catalogue, product detail, bag, checkout, mobile. Constraints I set myself:

- No paid assets or 3D models; everything visual is made in the project or credited.
- Honest about what's real: no fake payments, no card fields, a clear "demo" line wherever it matters.
- Prices in Kazakhstani tenge, with a currency layer that can take more markets.

## 2. Concept: scent as memory

The house line is *"Scent is a form of memory."* Each of the eight compositions belongs to a moment rather than a season: *Silence* is "the quiet after the door closes", *After Hours* is "a bar that never quite closes". The site is organised into **chapters** whose background moves between ink, ivory, sand and umber as you scroll, like the light changing through a day.

## 3. The problem with the first version

An honest audit of the first build found ten weaknesses. The biggest was that **the bottle was generic**: a rectangle with a gold cap, the most common perfume silhouette there is. It had no story and nothing to remember, and since the bottle appears in almost every image, the whole brand felt like mood rather than system. Other findings: type that was too small, uniform animation that delayed content, no brand or service pages, a mobile version that was just desktop squeezed down, and no SEO or sharing metadata.

## 4. Designing the flacon

I prototyped three silhouettes in a dev-only `/concepts` route, in real-time 3D rather than sketches, so each could be judged from the front, the side and in three colourways:

1. **Accent**: a slab with the accent stroke as a sculpted bar
2. **Le Cairn**: a heavy pebble of glass with a smaller stone on top
3. **Arche**: an arched silhouette

**Le Cairn** won. A cairn is a stack of stones left to mark a place, the oldest memory marker we have, so the object carries the brand idea literally. The defining detail: the black ceramic stone is set at **28°**, the exact angle of the accent on the É of NOIRÉ.

<p align="center"><img src="screenshots/maison.jpg" width="85%" alt="Le Cairn explained on the Maison page"/></p>

Design rules for the flacon:

- **Recognisable from two sides.** It reads as a broad, low pebble from the front and as a slim lens from the side, both with the tilted stone on top.
- **Weight.** Thick walls, about 0.17 units of glass at the base, and a body that sits low and leans slightly.
- **One family, eight characters.** The form never changes. The juice colour, print colour and stone finish do: matte ceramic for Eaux de Parfum, polished for Extraits.

## 5. One angle as the identity system

The 28° angle became the brand's grammar. It is the accent in the wordmark, the stone on the flacon, the favicon and Cairn mark (a pebble and a tilted stone, drawn in two strokes), the size-picker icons, the bullet marks on the About page, and the FAQ toggle, which tilts to 28° when opened.

![One angle, at every size](screenshots/signature.jpg)

## 6. Technical implementation

### A procedural flacon
`src/three/Bottle.tsx` builds every surface from a sphere deformed into a **superellipsoid** with extra controls for weight (a fuller lower half), lean, taper and a "keel" that deepens the base. Seams are welded with `mergeVertices` so highlights run unbroken.

- **Glass:** drei's `MeshTransmissionMaterial` with high thickness and short attenuation, so edges deepen in tone like cast glass.
- **Juice:** an inner cavity mesh cut by a **clipping plane**. The plane is re-transformed every frame in `onBeforeRender`, so the surface stays level while the flacon turns. A meniscus disc is computed from the cavity's cross-section at the fill height.
- **Print:** a canvas texture (`foil.ts`) projected onto the curved face with `DecalGeometry`. Its colour follows the juice's linear-light luminance (foil on dark juices, ink on pale ones). The print is hidden from the transmission pass so it doesn't appear twice through the glass.

### One model, every image
Rather than shooting product photos, a dev-only **studio** (`/studio`) stages the flacon on seamless backdrops with fixed camera set-ups (card, front, angle, detail), plus the Discovery Set case and a 1200 × 630 social card whose type is drawn with the site's own web fonts. A Playwright script drives it in headless Chrome on the GPU and writes 34 renders to `public/renders`. Changing the bottle means re-running one command.

![All eight compositions](screenshots/flacons.jpg)

### Performance
- The Three.js bundle is split into its own chunk and only loaded on routes with a canvas.
- Canvases pause their frame loop when scrolled out of view (verified at 0 draw calls).
- On portrait screens the hero flacon is rescaled to fit; the product viewer fits its camera to the viewport.
- Rendered images are WebP, lazy-loaded, with long-term caching set in `vercel.json`.

### Commerce
- **Bag lines** go through one model (`lineView`), so fragrances by size and the Discovery Set share the drawer, checkout and totals.
- **Currency** is a registry with rates, symbol placement and boutique rounding; unit prices skip the rounding so "per ml" stays meaningful.
- **Checkout** validates Kazakh six-digit postcodes, switches between courier and pick-up, caps free samples at two, and states clearly that nothing is charged or sent.

## 7. The audit fixes, in short

| Weakness | What changed |
| --- | --- |
| Generic bottle | Le Cairn, procedural, used in every image |
| Glass looked plastic | Thick transmission glass, level juice, projected print |
| Mood, not system | The 28° accent, Cairn mark and chapter palette everywhere |
| Small type | Body 16 px, labels about 12 px, better contrast |
| Slow, uniform motion | Faster page transitions; loader once per visit |
| No brand or service pages | Maison, Client Care, Discovery Set, About this project |
| Mobile as shrunk desktop | Sticky add-to-bag, compact size picker, filters that don't pin |
| Commerce gaps | Discovery Set, currency switcher, price per ml |
| SEO and sharing | Per-route meta, Product JSON-LD, social card, sitemap, robots |

## 8. What I'd do next

- Prerender per-route HTML at build time so social previews show each product rather than the house card.
- A real headless backend (Shopify Storefront API or Medusa) behind the existing cart model.
- An HDR studio environment per fragrance, and a short turntable video for social.

---

*NOIRÉ is fictional. No real brand is referenced or imitated; editorial photographs are credited on the site.*
