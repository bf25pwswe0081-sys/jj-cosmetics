# JJ — brune Lip Tint (3D Scroll Experience)

An editorial, scroll-driven 3D single-page experience for **JJ Cosmetics — brune** lip tint, built with React, Three.js (`@react-three/fiber` & `@react-three/drei`), GSAP ScrollTrigger, Lenis, Framer Motion, and Tailwind CSS.

## Quick Start

```bash
npm install
npm run dev
```

## Project Structure

- `src/components/` — UI overlays, navigation, custom dot cursor, preloader, cart drawer, and the reusable `LipTube` 3D component
- `src/scenes/` — One 3D scene component per scroll section (`IntroScene`, `HeroScene`, `CacaoMeltScene`, `PecheScene`, `FramboiseScene`, `BagScene`, `FooterScene`) orchestrated by `CanvasStage`
- `src/hooks/` — Scroll timeline (`useScrollTimeline`), mouse parallax (`useMouseParallax`), mobile performance tuning (`useDevicePerformance`), and reduced-motion detection (`useReducedMotion`)
- `src/shaders/` — Custom GLSL shaders (`chocolateSwirlShader.ts`)
- `src/config/brand.ts` — Centralized brand colours, shade definitions, and `.glb` model paths

## Swapping in Real `.glb` Models (One-Line Change)

1. Place your `.glb` files in `public/models/` (for example, `public/models/brune-tube.glb`).
2. Open `src/config/brand.ts` and update `MODEL_PATHS`:

```ts
export const MODEL_PATHS = {
  lipTube: '/models/brune-tube.glb', // swap from null to your .glb path
  hangTag: null,
  toteBag: null,
};
```

Leave any entry as `null` to use the built-in procedural 3D primitives.

## Adding a New Product or Bundle to "The Collection"

All collection products and gift-set bundles live in `src/config/products.ts` under the `PRODUCTS` array. To add a new product:

1. Append a new `makeProduct({ ... })` entry to `PRODUCTS` in `src/config/products.ts` with `id`, `name`, `category` (`'Lips' | 'Eyes' | 'Face' | 'Nails' | 'Skin' | 'Tools' | 'Sets'`), `subcategory`, `price`, `size`, `rating`, `tags`, `shades` (with `name`, `hex`, and optional `finish`), `description`, `details`, `ingredients`, `modelConfig`, and `glbPath`.
2. To create a **bundle / gift set**, include `bundle: { productIds: [...], bundlePrice: 92, savingsLabel: '-15% Bundle Price' }`.
3. The Parametric 3D Factory (`src/components/ParametricProduct3D.tsx`), Collection Grid, Mega-Menu, Marquee, Bestsellers Carousel, and Product Detail Drawer all read directly from `PRODUCTS`.

## Customizing Brand Colours & Shades

All colours and shade metadata live in `src/config/brand.ts` under `BRAND` and `SHADES` (`cacao`, `peche`, `framboise`). Updating a hex value there updates both the 3D materials and the scroll-driven background colour transitions.
