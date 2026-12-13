# মহান বিজয় দিবস ২০২৬ — VICTORY (1952 • 1971 • 2024)

A **100% pure-code** procedural Victory Day 2026 poster uniting Bangladesh's three defining chapters — **1952 Language Movement (`অমর একুশে`)**, **1971 Liberation War (`১৯৭১`)**, and the **2024 July Mass Uprising (`২০২৪ • বাংলাদেশ ২.০`)** — centered around the iconic **RMSTU Campus Heritage Monument (Shaheed Minar)** and the misty hills of Rangamati.

> **Zero Photoshop. Zero Canva. Zero external images or CDN fonts.**  
> Every brick, concrete slab, Bangla relief sculpture, water ripple, Shapla lily, peace dove, and crimson sunbeam is mathematically computed and rendered in **HTML5 Canvas 2D** at **2400 &times; 3200 px**.

![Victory Day 2026 Procedural Poster](./output/code-of-victory-2026-poster.png)

## Procedural Architecture (`src/poster.js`)

1. **Atmospheric Twilight Sky & 2D FBM Texture** — Seeded 2D fractional Brownian motion cloud grain, crimson dawn halo, and starfield.
2. **Algorithmic Bangladesh Map Constellation** — 68-vertex geographic boundary projection with constellation triangulation behind the rising sun.
3. **Rising Crimson Sun & Symmetrical Binary Orbital Ring** — 48 volumetric god-rays, internal polar grid, 5° precision ticks, and curved binary/milestone ring (`1952 • 1971 • 2024`).
4. **Layered Rangamati Hills** — Multi-harmonic trigonometric + FBM ridge profiles with subtle horizon circuit filaments.
5. **3D-Projected RMSTU Heritage Monument (`1952 • 1971 • 2024`)**:
   - **Left Concrete Monolith (`২০২৪ / বাংলাদেশ ২.০`)**: Perspective-slanted twin concrete planes with formwork joints and raised 3D Bangla relief typography honoring the 2024 July Uprising.
   - **Procedural Running-Bond Terracotta Masonry**: Brick-by-brick seeded color variation, recessed mortar joints, and architectural openings.
   - **5 Tall White Concrete Pillars (`১৯৭১`)**: 3D vertical concrete fins carrying bold green-and-crimson sculpted `১ ৯ ৭ ১` numerals.
   - **Far-Right Language Wall (`অমর একুশে • মাতৃভাষা ১৯৫২`)**: Sculpted white Bangla relief lettering (`অমর একুশে`, `মাতৃভাষা ১৯৫২`, `অ`, `ক`, `বাংলা`).
6. **Heroic Unity Silhouettes & Rippling Flag** — Organic celebratory figures alongside sinusoidally shaded waving Bangladesh flags.
7. **Soaring Peace Doves** — 7 cubic Bézier doves gliding across the crimson sun.
8. **Rippled Reflecting Pool & Polar Shapla Lilies (শাপলা)** — Real scanline-mirrored water reflection with sinusoidal wave distortion and procedural Shapla blossoms.
9. **Pure Bilingual Editorial Typography** — Clean, clutter-free header (`মহান বিজয় দিবস` / `VICTORY`) and poetic footer (`রক্তে অর্জিত স্বাধীনতা • ৫২ থেকে ৭১, ৭১ থেকে ২৪`).

## View, Animate & Export

- **Interactive Browser Gallery**: Open `index.html` in any modern browser to view the poster, click **Replay Live Code-Draw** to watch all 10 procedural layers build live, toggle the **Math Blueprint** overlay, or download the lossless `2400×3200` PNG.
- **Headless Lossless Export (macOS + Google Chrome)**:
  ```bash
  node export.mjs
  ```
  Saves and verifies `output/code-of-victory-2026-poster.png` at `2400×3200`.
