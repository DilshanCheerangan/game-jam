# Tiny Worlds ’26

**GDA CUSAT Teen Game Jam — fictional recruitment demonstration.**

An original pixel-art adventure website built with React, TypeScript, Vite, Tailwind CSS, custom CSS, GSAP/ScrollTrigger, Canvas 2D, SVG, and Lucide React. Registration is an interactive **frontend-only demo**, not an actual event registration service.

## Run locally

Use Node.js 22.12+ (or a compatible newer release) and npm. The delivered build was verified using Node.js 26.8.2 and npm 11.19.1.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

```bash
npm run typecheck
npm run build
npm run preview
```

`npm run build` performs the strict TypeScript check and produces a deployable static site in `dist/`. No environment variables, API keys, backend, or paid service are needed. The included lockfile pins the installed dependency versions. Use `npm ci` for a reproducible clean installation. The website has not been published.

## Experience

- Brief, session-aware pixel boot sequence, skipped for reduced-motion preferences.
- Floating HUD with anchor navigation, active location, scroll progress, level indicator, and an accessible mobile menu.
- Original procedural night landscape, layered parallax, pixel moon, floating islands, forest, illuminated portal, and animated adventurer.
- Village NPC with typewriter dialogue, continue/skip/restart controls, and a separately readable introduction.
- Scroll-linked pixel bridges, staggered reveals, and smooth ambient color transitions connect the sections without intercepting scrolling.
- Three collectible hero sparks with keyboard controls, a discovery message, and reset. No progress is persisted.
- Four keyboard-accessible world inspirations: Enchanted Forest, Cosmic Frontier, Ocean Kingdom, and Micro Metropolis. Each has distinct art, atmosphere, palette, and writing, with crossfades, pointer-responsive scenery, and a “Surprise me” destination picker.
- Inventory displaying the supplied event details directly.
- Interactive quest map with scroll illumination, a player marker that travels to the selected checkpoint, animated activity details, and a vertical mobile layout.
- Character selection, player profile, solo/team preferences, review, demo achievement, and reset. Creative character choices and email are optional. Age must be a whole number from 13–19; teams have 2–3 members.
- Native accessible FAQ accordions and a campfire landscape footer.

## Event accuracy and privacy

The brief’s sample date is preserved: **6 December 2026, 10 AM–6 PM, CUSAT campus**. Entry is free, the age group is 13–19, teams consist of 2–3, and the participant capacity is 40. These are supplied sample details, not live availability. There is no countdown, reservation, fabricated sponsor, prize, contact, or social link.

The sample instruction, **“Register through the link in bio,”** is shown as text; no official registration URL was supplied. World ideas are explicitly creative inspiration, not competition categories. The programme is an illustrative activity sequence without invented session times.

Use fictional profile information. Form values exist only in component state and disappear on reset/reload. They are not submitted, put in URLs, logged, saved in localStorage/sessionStorage, or sent to analytics. Only the non-personal `tiny-worlds-boot=seen` preference is written to sessionStorage to avoid replaying the intro. Storage failures do not block the experience. All fonts and assets are served locally.

## Architecture

```text
src/
  components/     BootScreen, GameHUD, Landscape, ParticleField, Sprite, PixelIcon,
                  SceneTransition, HiddenSparks
  data/event.ts   Event facts, world descriptions, programme, FAQs
  hooks/          Reactive reduced-motion preference
  sections/       Hero, About, WorldExplorer, EventInventory,
                  QuestMap, Registration, FAQ, Footer
  styles/         Tokens, layouts, game UI, animation, responsive rules
  App.tsx         Composition and scoped reveal/parallax animations
  main.tsx        React entry and local font imports
public/           Original favicon and font license notices
scripts/          Reproducible Playwright tests and visual inspection
screenshots/      Desktop/mobile captures and machine-readable test report
```

Visual assets are implemented as reusable original source graphics in `Landscape.tsx`, `Sprite.tsx`, and `PixelIcon.tsx`. No remote image assets are required. Canvas scenes use deterministic seeded variation, a consistent pixel grid, hand-defined silhouettes, and layered colors. The hero changes portal composition on narrow screens.

GSAP contexts own section reveals, hero scroll parallax, and the illuminated quest route. Contexts revert on unmount or motion-preference changes. CSS `steps()` powers idle/walking sprites, stepped transitions, and achievement effects. Mouse parallax uses CSS properties without per-frame React updates. The bounded Canvas particle layer uses ResizeObserver and IntersectionObserver, throttles drawing, reduces mobile particles, and skips offscreen drawing. Event listeners, observers, timers, and animation frames are cleaned up.

Native scrolling is retained. Essential text is independent of animation and NPC progress. World tabs support Left/Right, Home, and End. The mobile menu supports Escape and returns focus to its toggle. Form errors are linked to their fields, first errors receive focus, and stage changes move focus to the new heading. Reduced motion removes parallax, boot, typewriting, particles, and continuous animation.

## Verification

Run the local development server in one terminal, then:

```bash
npm test
```

The test runner uses Playwright with installed Google Chrome by default. To use Playwright’s Chromium instead:

```bash
npx playwright install chromium
PLAYWRIGHT_CHANNEL=chromium npm test
```

A custom server URL is supported:

```bash
TEST_URL=http://localhost:4173/ npm test
```

The automated suite checks:

- All anchors, HUD navigation and active location, hero CTAs, footer links, and return to spawn.
- Keyboard spark collection/reset, randomized world selection, scene crossfade cleanup, checkpoint character movement, and scroll-linked section transitions.
- NPC continuation, skip, and restart; four distinct world canvases and keyboard tab selection.
- Every quest checkpoint and the mobile vertical map.
- Required profile fields; invalid ages 12, 20, and 15.5; valid boundary ages 13 and 19; invalid and omitted email.
- Character selection, preserved back navigation, optional character selection, solo and team paths, conditional fields, review, completion, and complete state reset.
- A full mobile registration flow, step-heading visibility, mobile navigation, and Escape behavior.
- FAQ keyboard interaction, reduced-motion behavior, session boot skipping, absence of external requests, and no profile information in browser storage.
- Horizontal bounds at **360, 390, 768, 1024, 1440, and 1920px**, plus browser runtime and console errors.

Actual final results are recorded in [`screenshots/test-results.json`](screenshots/test-results.json). **35/35 browser checks passed**, with zero browser console/runtime errors. TypeScript and the Vite production build passed. No lint tool is configured; no lint pass is claimed. The source was formatted with Prettier.

Screenshots:

- [`screenshots/desktop.png`](screenshots/desktop.png) — 1440 × 900 hero.
- [`screenshots/mobile.png`](screenshots/mobile.png) — 390 × 844 hero.
- [`screenshots/desktop-full.png`](screenshots/desktop-full.png) — full desktop page.
- [`screenshots/mobile-full.png`](screenshots/mobile-full.png) — full mobile page.

## Assets, resources, and AI acknowledgement

- Landscapes, procedural textures, village, sprites, inventory icons, portal, and favicon are original programmatic artwork created for this exercise. No game sprites, stock photographs, or official club logo were copied. The GDA CUSAT identity is a text wordmark accompanied by a generic utility gamepad icon.
- **Pixelify Sans:** The Pixelify Sans Project Authors; **Space Grotesk:** The Space Grotesk Project Authors. Bundled through Fontsource under the SIL Open Font License. Full notices are included in `public/licenses/` and copied into the build.
- Utility icons: **Lucide React**, ISC license. Framework/build tooling: React, Vite, TypeScript, and Tailwind CSS under their respective package licenses. Animation: **GSAP** under the license distributed with that package. Testing: **Playwright**, Apache-2.0. Dependency license notices remain in the installed packages.
- **AI assistance:** OpenAI Codex assisted with the design, implementation, original programmatic artwork, documentation, and browser testing. This repository does not claim independent personal authorship or unassisted contributions on behalf of an applicant.

## Known limits

This is intentionally a frontend demonstration: no actual registration, email delivery, capacity management, account, or public deployment is implemented. The programme does not claim confirmed session times. Verification used desktop Chrome and emulated viewport sizes; physical devices, Safari, Firefox, and assistive-technology screen readers were not tested. The accessibility features were checked through semantics, keyboard interactions, focus behavior, and reduced-motion browser emulation; this is not a formal accessibility audit. No audio is included.
