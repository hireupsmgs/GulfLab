# Responsive and accessibility QA

Results of the Phase 9 checks on the Home page (dev build in Chrome; Lighthouse on the production build). Re-run these when the real
photos, icons and logos replace the placeholders, and before each release.

## Viewport matrix

Each size was checked for: horizontal page scroll, elements spilling past the viewport edge,
clipped text, and interactive targets smaller than 44×44px (inline links inside paragraphs are
exempt, as WCAG 2.5.8 allows).

| Width × height | Device class           | Page scroll | Spill | Clipped text | Targets < 44px |
| -------------- | ---------------------- | ----------- | ----- | ------------ | -------------- |
| 320 × 640      | Small phone            | None        | None  | None         | 0              |
| 360 × 740      | Android phone          | None        | None  | None         | 0              |
| 375 × 812      | iPhone                 | None        | None  | None         | 0              |
| 414 × 896      | Large phone            | None        | None  | None         | 0              |
| 667 × 375      | Phone, landscape       | None        | None  | None         | 0              |
| 812 × 375      | Large phone, landscape | None        | None  | None         | 0              |
| 768 × 1024     | Tablet, portrait       | None        | None  | None         | 0              |
| 1024 × 768     | Tablet, landscape      | None        | None  | None         | 0              |
| 1280 × 800     | Laptop                 | None        | None  | None         | 0              |
| 1366 × 768     | Laptop                 | None        | None  | None         | 0              |
| 1536 × 864     | Laptop (inline nav on) | None        | None  | None         | 0              |
| 1920 × 1080    | Desktop (design width) | None        | None  | None         | 0              |
| 2560 × 1440    | QHD                    | None        | None  | None         | 0              |
| 3840 × 2160    | 4K                     | None        | None  | None         | 0              |

Landscape phones keep the sticky header at 85–90px, leaving most of the 375px height for content.
The bottom bar pads by `env(safe-area-inset-bottom)` for notched devices.

## Accessibility checks

| Check                                         | Tool / method                                                                                    | Result                                                 |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| Automated rules (WCAG 2.2 AA + best practice) | axe-core in Vitest (`src/tests/a11y.test.tsx`) and in Chrome at 375 and 1920                     | 0 violations                                           |
| Colour contrast on solid backgrounds          | axe-core in Chrome                                                                               | 0 violations                                           |
| Colour contrast over photos                   | Hide text, screenshot, compare text colour with the brightest pixels behind it (1920, 1280, 375) | Hero title ≥ 3.3:1, intro ≥ 5.5:1; commitment ≥ 6:1    |
| Text spacing (WCAG 1.4.12)                    | Injected spacing overrides                                                                       | Nothing clipped                                        |
| 200% text zoom (WCAG 1.4.4)                   | Root font size doubled                                                                           | Nothing clipped                                        |
| Windows high contrast                         | Chrome `forced-colors: active` emulation                                                         | All states visible                                     |
| Reduced motion                                | Chrome `prefers-reduced-motion: reduce`                                                          | No smooth scroll, no animation or transition over 10ms |
| Keyboard access to scrollable regions         | axe-core                                                                                         | Pass                                                   |
| Touch targets                                 | Script above                                                                                     | All ≥ 44×44px                                          |

## Fixes made during QA

- Two navigation landmarks were both named "Main"; the menu one is now "Site menu".
- The testimonials track takes keyboard focus when it holds nothing focusable.
- High contrast: current language, selected tab, active carousel dot and card outlines now show.
- 200% text zoom: the services panel wraps below the tab list instead of shrinking to 264px.
- Touch targets: footer contact links, the phone header logo, short footer links and the inline
  header nav links now reach 44×44px.
- Footer bottom bar: on phones the links are spaced instead of joined by "|", which dangled at line
  ends.
- Hero card inset now scales to the design's 30px at 1920 (was 10px).
- With the real hero photo the yellow title measured 2.4–2.6:1; the hero overlay was darkened
  from 45–60% to 55–70%, bringing it to 3.3–3.5:1.

## Known and accepted

- **Menu button border**: the brand yellow `#ffcc00` border is about 1.5:1 against the white
  header. WCAG 1.4.11 only requires contrast for what identifies the control; the dark menu icon
  (`#1c1c1c` on cream, about 16:1) does that, so the border is kept as designed.
- **Placeholders**: textures, icons and logos are still placeholders. The hero, about and
  commitment photos are the real Figma exports; the about photo is only 1024px wide, so a 2x
  export would sharpen it on large screens.

## Lighthouse

Lighthouse 13.6.0 (run with `npx`, not a project dependency) against the production build served
by `vite preview`, with Lighthouse's default mobile throttling and its desktop preset. Scores are
Performance / Accessibility / Best Practices / SEO; performance is the median of 5 runs.

| Page              | Profile | Phase 9 start        | Final (Phase 9.6)                   | LCP  | TBT    | CLS |
| ----------------- | ------- | -------------------- | ----------------------------------- | ---- | ------ | --- |
| Home              | Desktop | 100 / 100 / 96 / 100 | 100 / 100 / 100 / 100               | 0.6s | ~10ms  | 0   |
| Home              | Mobile  | 77 / 100 / 96 / 100  | 89 / 100 / 100 / 100 (range 89–91)  | 3.0s | ~250ms | 0   |
| Home, real photos | Mobile  | —                    | 84 / 100 / 100 / 100 (range 75–87)  | 3.5s | ~310ms | 0   |
| `/drilling`       | Mobile  | 83 / 100 / 96 / 66\* | 89 / 100 / 100 / 66\* (range 81–91) | 2.7s | ~320ms | 0   |
| 404               | Mobile  | 81 / 100 / 96 / 66\* | 94 / 100 / 100 / 66\* (1 run)       | 2.6s | 200ms  | 0   |

\*Intentional: placeholder and 404 pages carry `noindex`, which Lighthouse's SEO score counts
against them.

**What limits mobile performance.** The site renders in the browser, so the largest paint waits
for the main JavaScript bundle (about 147 kB gzipped, of which Lighthouse estimates 68 kB is not
needed for the first screen) to download and run on a throttled phone. Ways to go further, none
done yet: `zod/mini` (about 12 kB gzipped less), splitting rarely used code out of the main bundle,
or pre-rendering pages to HTML at build time.

**Real photos.** With the real hero photo, the largest paint is the photo (3.5s) rather than the
heading text (3.0s). Preloading the photo (download starts at about 50ms) and removing its fade-in
were both measured and made no difference: the photo cannot paint until the JavaScript has
rendered the page, so pre-rendering is the change that would help. Lighthouse's remaining image
saving (47 kB) is the ground-investigation service photo, which still needs a resized export.

To reproduce: `npm run build`, `npx vite preview --port 4173`, then
`npx lighthouse@13.6.0 http://localhost:4173/ --chrome-flags=--headless=new` (add
`--preset=desktop` for desktop). Reports go in `reports/`, which git ignores.
