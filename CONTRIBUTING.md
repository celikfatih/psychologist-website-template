# Contributing to Psychologist Website Template

Thank you for your interest in improving **Psychologist Website Template**—an open-source, configuration-driven website, essay publication, and appointment booking template built for psychologists, psychotherapists, counselors, and contemplative writers.

Every architectural and visual decision in this repository is guided by two goals:

1. **Zero-code customization for clinicians:** A psychologist or therapist should be able to personalize every menu item, title, button, specialty, social link, UI label, and booking calendar slot purely through YAML (`src/data/*.yaml`) and Markdown (`src/content/**/*.md`)—or visually via Decap CMS (`/admin`).
2. **Calm, distraction-free craftsmanship:** The reading and booking experience adheres strictly to the design system documented in `DESIGN.md`.

---

## Core Engineering Principles

### 1. Configuration Over Hardcoding

- **Never hardcode user-facing copy, links, or labels inside `.astro` components.**
- Site metadata lives in `src/data/site.yaml`; menus in `src/data/navigation.yaml`; social/share links in `src/data/social.yaml`; clinician bio & credentials in `src/data/profile.yaml`; homepage sections in `src/data/home.yaml`; booking rules in `src/data/booking.yaml`; and interface strings in `src/data/ui.yaml`.
- Whenever you introduce a new configurable field:
  1. Add it to the Zod schema in `src/lib/config/schema.ts` with sensible defaults so existing users' YAML files do not break on upgrade.
  2. Document and comment it in the corresponding `src/data/*.yaml` file.
  3. Add the corresponding widget in `public/admin/config.yml` so CMS users can edit it visually.
  4. Document it in `docs/CONFIGURATION.md` and cover it in `tests/config.test.ts`.

### 2. Design System Rules (`DESIGN.md`)

Before modifying any component, layout, or Tailwind class, review [`DESIGN.md`](./DESIGN.md):

- **Sharp `0px` geometric corners (`rounded-none`):** All buttons, cards, inputs, filter chips, modals, callouts, and code blocks use `0px` border radius. **Only** clinician portrait avatars and radio buttons may use `rounded-full`. Never introduce `rounded-sm`, `rounded-md`, `rounded-lg`, or `rounded-xl`.
- **Zero drop shadows (`shadow-none`):** The interface is completely flat. Depth and hierarchy are achieved exclusively through generous 12px-aligned spacing and `1px` hairline borders (`#E7E5E4` in light mode, `#292524` in dark mode). Never add `shadow-sm`, `shadow-md`, or `shadow-lg`.
- **Optimal reading measure (`680px`):** Long-form essays, standalone pages, and section lead paragraphs must maintain a maximum width of `680px` (`max-w-[680px]`) at `17px` body size with `1.8` line-height.
- **Typographic restraint:**
  - `Libre Baskerville` (`font-display` / `font-headline`) is reserved strictly for headings and display titles—never UI buttons, form labels, or navigation pills.
  - `Inter` (`font-body` / `font-label`) powers body copy, metadata, form controls, and navigation.
  - `Source Code Pro` (`font-mono`) powers inline code and technical blocks.
- **Warm stone dark mode:** Dark mode uses warm charcoal and stone surfaces (`#161412`, `#1E1B18`, `#292524`) with soft off-white ink (`#F5F5F4`) and sage/stone accents (`#A8A29E`). Never use pure `#000000` (`bg-black`) or harsh `#FFFFFF` in dark mode.
- **Accessibility by default:** Maintain keyboard focus rings (`focus-visible`), semantic HTML landmarks, `aria-current="page"` on active navigation links, `aria-pressed` on interactive filter/calendar buttons, and text/icon pairing so meaning is never conveyed by color alone.

### 3. Component Conventions

- **UI primitives (`src/components/ui/`):** Stateless, single-responsibility building blocks (`Button.astro`, `Card.astro`, `Chip.astro`, `InputField.astro`, `SectionHeader.astro`, `Icon.astro`, `SocialIcon.astro`, `SocialLinks.astro`, `ShareButtons.astro`). `Button.astro` accepts a `ButtonConfig` object directly and renders nothing when `config.enabled === false`.
- **Layout shell (`src/components/layout/` & `src/layouts/`):** `BaseLayout.astro` owns the persistent outer page grid; `ProseLayout.astro` wraps long-form Markdown content inside the `680px` `.ts-prose` container.
- **Domain sections (`src/components/sections/`):** Compose UI primitives with typed getters from `@lib/config` (`src/lib/config/index.ts`).
- **Minimal client JavaScript:** Ship static HTML by default. Use lightweight, dependency-free `<script>` islands only where genuine client interactivity is required (theme toggle, mobile navigation drawer, blog category filtering, clipboard share feedback, and the 3-step booking calendar).

---

## Local Development Workflow

### Prerequisites

- **Node.js** `20.x` or `22.x` LTS
- **npm** `10+`

### Setup & Verification Commands

```bash
# 1. Install dependencies
npm install

# 2. Start local Astro dev server (http://localhost:4321)
npm run dev

# 3. Run Astro & TypeScript strict type checking
npm run check

# 4. Run Vitest unit & schema validation tests
npm test

# 5. Verify full static production build into dist/
npm run build
```

To test the Decap CMS admin panel locally without Git Gateway authentication:

```bash
# Terminal 1
npm run dev

# Terminal 2
npm run cms:local
# Then visit http://localhost:4321/admin/
```

---

## Pull Request Checklist

Before opening a Pull Request, please verify every item below:

- [ ] `npm run check` completes with **0 errors** and **0 warnings**.
- [ ] `npm test` passes all configuration, CMS integrity, and Markdown content tests.
- [ ] `npm run build` succeeds cleanly and generates static HTML in `dist/`.
- [ ] No hardcoded English copy was introduced in `.astro` templates (all UI labels flow through `src/data/ui.yaml` or section YAML configs).
- [ ] All components respect the `0px` corner radius (`rounded-none`), `shadow-none` flat elevation, `680px` prose measure, and both Light & Dark stone color tokens defined in `DESIGN.md`.
- [ ] If YAML schemas or frontmatter fields changed, `public/admin/config.yml`, `docs/CONFIGURATION.md` / `docs/CONTENT_AUTHORING.md`, and `README.md` + `README.tr.md` have been updated in sync.

---

## Reporting Issues & Ideas

When filing an issue, please include:

1. Steps to reproduce or the specific YAML/Markdown configuration involved.
2. Expected behavior vs. actual output.
3. Browser/OS details (for visual or interactive calendar issues) or terminal stack trace (for build/schema errors).
