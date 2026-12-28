# Software Architecture & Design Token Overview

This template is architected around **strict separation of concerns**, **build-time schema safety**, and **zero unnecessary runtime JavaScript**. Clinicians edit declarative data (`src/data/*.yaml`) and prose (`src/content/**/*.md`), while Astro compiles everything ahead of time into fast, accessible static HTML.

---

## 1. End-to-End Data Flow

```mermaid
flowchart LR
  YAML["src/data/*.yaml<br/>(7 Config Files)"] --> ZOD["src/lib/config/schema.ts<br/>(Zod Validation & Defaults)"]
  ZOD --> GETTERS["src/lib/config/index.ts<br/>(Typed Config Getters)"]
  MD["src/content/{blog,pages}/*.md<br/>(Markdown Content)"] --> CONTENT["src/content.config.ts<br/>(Astro 5 Content Layer)"]
  CONTENT --> UTILS["src/lib/utils/{content,date}.ts<br/>(Slugs, Reading Time, Locale Dates)"]
  GETTERS --> SECTIONS["src/components/sections/*.astro<br/>(Domain Sections & Booking)"]
  UTILS --> PAGES["src/pages/**/*.astro<br/>(Static Route Generators)"]
  UI["src/components/ui/*.astro<br/>(Reusable UI Primitives)"] --> SECTIONS
  SECTIONS --> PAGES
  PAGES --> DIST["dist/<br/>(Zero-Backend Static HTML + RSS + Sitemap)"]
```

### Architectural Invariants

1. **Single source of configuration truth:** Components never parse raw YAML files directly and never contain hardcoded English UI copy. They call typed getters (`getSiteConfig()`, `getNavigationConfig()`, `getSocialConfig()`, `getProfileConfig()`, `getHomeConfig()`, `getBookingConfig()`, `getUiConfig()`) from `src/lib/config/index.ts`.
2. **Fail-fast validation:** `validateConfigData(key, raw)` validates raw YAML objects against Zod schemas at build time. Invalid enum choices, missing required strings, or empty booking session lists fail immediately during `npm test` and `npm run build`.
3. **CMS parity:** `tests/cms.test.ts` ensures that every file and folder declared in `public/admin/config.yml` matches actual paths on disk so Decap CMS never drifts out of sync with the codebase.

---

## 2. Directory & Layer Responsibilities

```text
.
├── DESIGN.md                       # Canonical design system specification
├── wrangler.jsonc                  # Cloudflare Workers Static Assets configuration (./dist + 404-page)
├── astro.config.mjs                # Static Astro config, Tailwind + Sitemap integrations, dynamic siteUrl
├── tailwind.config.mjs             # Semantic color tokens, typography scale, 12px spacing, 0px radius
├── public/
│   ├── _headers                    # Cloudflare security, immutable /_astro/* cache & llms.txt headers
│   ├── admin/                      # Decap CMS SPA (index.html + config.yml)
│   └── images/                     # Minimalist SVG portrait placeholder, OG social card, CMS media uploads
├── src/
│   ├── content.config.ts           # Astro 5 Content Collections (blog & pages schemas)
│   ├── content/
│   │   ├── blog/                   # Clinical & contemplative Markdown essays (/blog/[slug])
│   │   └── pages/                  # Dynamic standalone Markdown pages (/[...slug])
│   ├── data/                       # 7 declarative YAML configuration files
│   ├── lib/
│   │   ├── config/                 # schema.ts (Zod types) & index.ts (cached YAML loaders)
│   │   ├── seo/                    # jsonld.ts (Schema.org E-E-A-T @graph & FAQPage builders)
│   │   └── utils/                  # content.ts (slugs, reading time, reserved routes) & date.ts (Intl dates)
│   ├── styles/
│   │   └── global.css              # CSS custom properties (--ts-*), WCAG AA tokens, .ts-prose typography
│   ├── components/
│   │   ├── ui/                     # Stateless primitives (Button, Card, Chip, InputField, inline SVG Icon, etc.)
│   │   ├── layout/                 # BaseHead, Header, MobileMenu, ThemeToggle, Footer
│   │   └── sections/               # Domain sections (Hero, Portfolio, ServiceCard, Essays, Contact, BookingWidget)
│   ├── layouts/
│   │   ├── BaseLayout.astro        # Persistent outer page shell (skip-link + max-w-5xl grid)
│   │   └── ProseLayout.astro       # Long-form 680px reading layout with optional TOC & back link
│   └── pages/                      # Static routes (index, about, booking, blog/*, [...slug], rss.xml, robots.txt, llms*.txt, site.webmanifest, 404)
└── tests/                          # Vitest test suites (config.test.ts, cms.test.ts, content.test.ts, seo-geo.test.ts)
```

---

## 3. Design Token Architecture

The visual specification in [`DESIGN.md`](../DESIGN.md) is translated into code through a two-tier token system so light/dark themes and user `themeOverrides` work without rebuilding Tailwind classes:

1. **CSS Custom Properties (`src/styles/global.css` & `BaseHead.astro`):**
   - Base tokens (`--ts-light-primary`, `--ts-light-surface`, `--ts-dark-surface`, etc.) carry the default warm stone palette (`#FAFAF9` paper background, `#78716C` stone accent, `#1C1917` warm ink; `#161412` warm dark charcoal, `#A8A29E` sage dark accent).
   - If a user specifies hex overrides under `themeOverrides.light` or `themeOverrides.dark` in `src/data/site.yaml`, `BaseHead.astro` injects inline `:root` CSS variable overrides cleanly.
   - An inline synchronous script in `<head>` checks `localStorage.getItem('site-theme')` (falling back to `site.defaultTheme`) and toggles `.dark` on `<html>` before first paint—preventing any flash of unstyled theme (FOUC).
2. **Semantic Tailwind Utilities (`tailwind.config.mjs`):**
   - Maps `light-*` and `dark-*` color tokens (`bg-light-surface dark:bg-dark-surface`, `border-light-outline-variant dark:border-dark-outline-variant`).
   - Enforces `borderRadius: { none: '0px', DEFAULT: '0px', full: '9999px' }` so components stay sharp-edged by default.
   - Encodes the `12px` rhythmic spacing scale (`unit-xs`: `8px`, `unit-sm`: `12px`, `unit-md`: `24px`, `unit-lg`: `36px`, `unit-xl`: `48px`, `section-sm`: `60px`, `section-md`: `84px`, `section-lg`: `120px`).

---

## 4. Client-Side Interactivity Islands

All pages render complete, crawlable HTML with zero client framework runtime (no React/Vue bundle overhead). Small, self-contained `<script>` modules enhance five targeted interactions:

1. **`ThemeToggle.astro`** — Switches `.dark` class on `<html>`, updates `aria-pressed` / icon state, and persists `site-theme` in `localStorage`.
2. **`MobileMenu.astro`** — Accessible mobile navigation drawer with `aria-expanded` synchronization and `Escape` key dismissal.
3. **`src/pages/blog/index.astro`** — Instant category filter chips toggling `[data-post-category]` essay cards and displaying an empty-state message if needed.
4. **`ShareButtons.astro`** — Copies the canonical essay URL via `navigator.clipboard` and temporarily updates button text to `ui.linkCopied`.
5. **`BookingWidget.astro`** — Reads `?session=<id>` query parameters, computes valid dates dynamically in the visitor's browser from `booking.availability` (`availableWeekdays`, `leadTimeDays`, `bookingWindowMonths`, `blockedDates`), formats month and date labels with `Intl.DateTimeFormat(site.locale)`, synchronizes live Step 3 summary pricing/duration, and handles `demo`, `netlify`, `formspree`, or `stripe_link` checkout flows.

---

## 5. Extending the Template (Adding a New Homepage Section)

To add a new toggleable homepage section (for example, `testimonials` or `workshops`):

1. **Extend the Schema (`src/lib/config/schema.ts`):**
   - Add `'workshops'` to the `sectionOrder` enum in `HomeConfigSchema`.
   - Define `workshops: z.object({ enabled: z.boolean().default(false), overline: z.string(), headline: z.string(), items: z.array(...) }).optional()`.
2. **Add Sample Data (`src/data/home.yaml`) & CMS Fields (`public/admin/config.yml`):**
   - Populate commented configuration in `src/data/home.yaml` and add matching widgets under the `home` file entry in `public/admin/config.yml`.
3. **Create the Section Component (`src/components/sections/WorkshopsSection.astro`):**
   - Compose `SectionHeader.astro`, `Card.astro`, and `Button.astro` using semantic design tokens (`rounded-none`, `border-light-outline-variant dark:border-dark-outline-variant`).
4. **Register in `src/pages/index.astro`:**
   - Render `<WorkshopsSection />` inside the `sectionOrder` loop when `sectionKey === 'workshops' && home.workshops?.enabled`.
5. **Verify:**
   - Run `npm run check && npm test && npm run build`.
