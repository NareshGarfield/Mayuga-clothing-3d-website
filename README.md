# Silk Atelier

A scroll-driven silk saree boutique built with **Next.js (App Router)**, **GSAP + ScrollTrigger**, **Lenis** and **Three.js**.
The section list and interactions follow the prompts in the uploaded NOOLAM showcase (PROMPTS.md), rebuilt with our own brand, copy and illustrations.

## Run it

```terminal
npm install
npm run dev      # http://localhost:3000
```

## Sections (in scroll order)

| Section | File | What it does |
|---|---|---|
| Hero + glass nav + ticker | `Hero.tsx`, `layout/Navbar.tsx`, `layout/Ticker.tsx` | Looping showroom video, word reveal, two CTAs, wishlist/bag counters, fixed gold ticker |
| Six Moods | `SixMoods.tsx` | Six looks in golden gopuram-arch windows (SVG `clipPath`), lift and glow on hover |
| Try the Look | `TryTheLook.tsx` | 8-model drag/swipe carousel (centre sharp, sides blurred), "In this look" panel, 10% bundle |
| Pick a Silk | `PickASilk.tsx` | Fanned arc of solid-colour cards, big condensed titles behind the model, cursor tilt, press-down, + adds to bag |
| The Rack | `TheRack.tsx` | Chrome rod and hangers, filter chips with counts, hover caption, click to lift into a blurred detail view (sizes, Front/Back, arrows, Esc) |
| Muse Film | `MuseFilm.tsx` | Gold-framed 16:9 film, sound toggle, two infinite photo columns scrolling in opposite directions |
| Muse Reels | `MuseReels.tsx` | 3D arc of reel cards, auto-advance with gold progress bar, prev/pause/next, full-screen view |
| Bridal Collection | `Bridal.tsx` | Arch-topped curved carousel, discount tags, add to cart, wishlist |
| The Weave | `ThreeSilks.tsx` + `three/RibbonCanvas.tsx` | Three.js shader ribbon driven by scroll, swatches change its colour |

Bag and wishlist are in-memory (`src/lib/store.tsx`): they work across sections but reset on refresh.

## Make it yours

- **Brand, nav and ticker copy:** `src/data/site.ts`
- **Catalogue:** `src/data/silks.ts`, `looks.ts`, `rack.ts`, `bridal.ts`, `reels.ts`, `moods.ts`
- **Images:** everything in `public/` is an original illustration drawn in code. Replace any file with a real photo under the same name:
  - `moods/1-6.webp`, `bridal/1-6.webp`: 3:4 arch images
  - `models/look-1..8.webp`: full-length model, transparent background
  - `cards/<silk>.webp`: model for Pick a Silk, transparent
  - `silks/<silk>.webp`: fabric textures (also used on rack garments)
  - `rack/1..12.webp`: garment on hanger, transparent, about 420x640
  - `reels/1-5.webp`: 9:16 reel posters. Wire real videos into `MuseReels.tsx`
  - `video/hero.mp4` and `hero-poster.jpg`: keep any replacement under ~5 MB. The Muse Film reuses this clip, and it has no audio, so the sound toggle does nothing until you add a track.
- **Ribbon look:** the GLSL strings at the top of `RibbonCanvas.tsx`.

## Notes

- `prefers-reduced-motion` disables the GSAP entrance animations and Lenis smooth scroll.
- Use your own photography and brand. Don't reuse another site's images, logo or copy.
