# Configuration Reference (`src/data/*.yaml`)

Every page title, menu link, button variant, clinician credential, social profile, booking calendar slot, and UI microcopy string in this template is driven declaratively by seven YAML files inside `src/data/`.

At build time (and during `npm run dev`), Astro loads and validates all seven files through strict **Zod schemas** (`src/lib/config/schema.ts`). If a field is mistyped or given an invalid enum value, the build fails immediately with an actionable field-level error message.

---

## Configuration Files Overview

| File | Schema | Responsibility |
|------|--------|----------------|
| [`src/data/site.yaml`](../src/data/site.yaml) | `SiteConfigSchema` | Practice identity, SEO metadata, locale, light/dark theme defaults, crisis disclaimer, and optional color token overrides. |
| [`src/data/navigation.yaml`](../src/data/navigation.yaml) | `NavigationConfigSchema` | Top header navigation links, primary header CTA button, and footer links. |
| [`src/data/social.yaml`](../src/data/social.yaml) | `SocialConfigSchema` | Contact email, phone, office location, social/academic profile links, and essay share buttons. |
| [`src/data/profile.yaml`](../src/data/profile.yaml) | `ProfileConfigSchema` | Psychologist portrait, license numbers, availability status badge, and full `/about` page sections (narrative, modalities, degrees, credentials, publications). |
| [`src/data/home.yaml`](../src/data/home.yaml) | `HomeConfigSchema` | Homepage section order (`hero`, `portfolio`, `essays`, `contact`), visibility toggles, buttons, specialties, and contact form provider. |
| [`src/data/booking.yaml`](../src/data/booking.yaml) | `BookingConfigSchema` | Appointment booking mode (`built_in`, `external_embed`, `external_link`), session offerings & pricing, weekly availability calendar rules, and checkout settings. |
| [`src/data/ui.yaml`](../src/data/ui.yaml) | `UiConfigSchema` | All 37 interface microcopy strings for 1-file localization (English, Turkish, German, Spanish, etc.). |

---

## Shared Object: `ButtonConfig`

Wherever a button appears in `navigation.yaml`, `profile.yaml`, or `home.yaml`, it uses the shared `ButtonConfig` shape:

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `label` | `string` | *(required)* | Visible text inside the button. |
| `href` | `string` | *(required)* | Target URL or internal path (e.g., `"/booking?session=initial"` or `"mailto:..."`). |
| `variant` | `"primary" \| "secondary" \| "ghost" \| "destructive"` | `"primary"` | Visual button treatment defined in `DESIGN.md`. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Button padding & font scale (`sm`: 8×16px, `md`: 12×24px, `lg`: 16×36px). |
| `icon` | `string` | `undefined` | Optional built-in inline SVG icon name rendered by `Icon.astro` (e.g., `"calendar_today"`, `"arrow_forward"`, `"mail"`, `"videocam"`). |
| `external` | `boolean` | `false` | Opens in a new tab with `target="_blank" rel="noopener noreferrer"` when `true`. |
| `enabled` | `boolean` | `true` | Set to `false` to hide the button completely without deleting its YAML block. |

---

## 1. `src/data/site.yaml`

Controls global site metadata, language/date formatting locale, theme behavior, and optional CSS variable overrides.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `title` | `string` | *(required)* | Default `<title>` suffix and browser tab title (e.g., `"Dr. Elena Rostova, Psy.D."`). |
| `brandName` | `string` | *(required)* | Concise name rendered in the sticky header and footer copyright. |
| `tagline` | `string` | *(required)* | Short professional subtitle (e.g., `"Clinical Psychologist · Contemplative Psychotherapy"`). |
| `description` | `string` | *(required)* | Default SEO `<meta name="description">` and Open Graph summary. |
| `siteUrl` | `string` | *(required)* | Canonical production origin used for sitemap, canonical URLs, and `/rss.xml`. |
| `locale` | `string` | `"en-US"` | BCP 47 locale tag (`"en-US"`, `"tr-TR"`, `"de-DE"`). Controls `<html lang>`, essay date formatting, and booking calendar month/weekday names. |
| `defaultTheme` | `"light" \| "dark" \| "system"` | `"light"` | Initial theme when a visitor has no saved `localStorage` preference. |
| `enableThemeToggle` | `boolean` | `true` | Shows or hides the light/dark switcher icon in the header. |
| `enableRss` | `boolean` | `true` | Advertises `<link rel="alternate" type="application/rss+xml" href="/rss.xml">`. |
| `ogImage` | `string` | `"/images/og-default.svg"` | Fallback social preview image path under `public/`. |
| `copyrightNotice` | `string` | *(required)* | Confidentiality note shown beside the copyright year in the footer. |
| `crisisDisclaimer.enabled` | `boolean` | `true` | Toggles the emergency helpline notice in the footer. |
| `crisisDisclaimer.text` | `string` | *(required)* | Emergency helpline guidance (e.g., `988` in the US, `112` in Turkey/EU). |
| `themeOverrides.light` | `Record<string, string>` | `{}` | Optional hex overrides mapped to `--ts-light-<token>` CSS custom properties (e.g., `primary: "#5C6B63"`). |
| `themeOverrides.dark` | `Record<string, string>` | `{}` | Optional hex overrides mapped to `--ts-dark-<token>` CSS custom properties. |
| `seo.enableLlmsTxt` | `boolean` | `true` | Publishes `/llms.txt` & `/llms-full.txt` and `<link rel="alternate" title="LLM Context">` for AI citation engines. |
| `seo.allowAiCrawlers` | `boolean` | `true` | Controls whether `/robots.txt` allows or disallows AI bots (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`). |
| `seo.robotsDisallow` | `string[]` | `["/admin/"]` | URL prefixes disallowed in `/robots.txt`. |
| `seo.practiceType` | `"Psychologist" \| "MedicalBusiness" \| "ProfessionalService" \| "Physician"` | `"Psychologist"` | Schema.org `@type` used in the practice JSON-LD Knowledge Graph. |
| `seo.twitterHandle` | `string` | `undefined` | Optional X/Twitter handle (`@username`) for `twitter:site` card metadata. |
| `seo.priceRange` | `string` | `undefined` | Optional Schema.org price indicator (e.g., `"$$"`). |
| `seo.geoRegion` | `string` | `undefined` | Optional ISO 3166-2 region code (e.g., `"US-CA"`, `"TR-34"`). |
| `seo.knowsLanguage` | `string[]` | `["en"]` | BCP 47 language codes advertised in Schema.org `Person.knowsLanguage` (e.g., `["tr", "en"]`). |

---

## 2. `src/data/navigation.yaml`

Controls top header navigation, mobile menu links, and footer links.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `header.links[]` | `Array<{ label, href, external, enabled }>` | *(required)* | Links displayed in the sticky header and mobile drawer. Set `enabled: false` to hide any link. |
| `header.ctaButton` | `ButtonConfig` | *(required)* | Primary action button on the right side of the header (typically `"Book a Session"` -> `"/booking"`). |
| `footer.links[]` | `Array<{ label, href, external, enabled }>` | *(required)* | Links rendered in the site footer (including standalone pages like `/faq`, `/online-therapy`, `/privacy-policy`, and `/rss.xml`). |
| `footer.showSocialLinks` | `boolean` | `true` | Renders social icons in the footer using profiles where `showInFooter: true`. |

---

## 3. `src/data/social.yaml`

Centralizes direct contact coordinates, professional/academic profiles, and essay sharing options.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `email` | `string` | *(required)* | Practice inquiry email address displayed in the contact section. |
| `phone` | `string` | `undefined` | Optional office telephone number. |
| `location` | `string` | `undefined` | Office city/address and telehealth licensing states/regions. |
| `profiles[]` | `Array<ProfileLink>` | `[]` | Social and academic links. Supported `platform` values: `linkedin`, `instagram`, `x`, `youtube`, `substack`, `spotify`, `researchgate`, `orcid`, `whatsapp`, `email`, `website`. |
| `profiles[].label` | `string` | *(required)* | Accessible label and pill text (e.g., `"LinkedIn"`, `"ORCID"`). |
| `profiles[].url` | `string` | *(required)* | Full profile URL. |
| `profiles[].enabled` | `boolean` | `true` | Master toggle for this profile. |
| `profiles[].showInFooter` | `boolean` | `true` | Show in site footer. |
| `profiles[].showInContact` | `boolean` | `true` | Show in homepage `#contact` section. |
| `profiles[].showInAbout` | `boolean` | `true` | Show on `/about` credentials page. |
| `shareButtons.enabled` | `boolean` | `true` | Toggles the share bar at the bottom of every blog essay. |
| `shareButtons.title` | `string` | *(required)* | Heading label next to the share buttons. |
| `shareButtons.platforms` | `Array<"copy" \| "linkedin" \| "x" \| "whatsapp" \| "email">` | *(required)* | Ordered list of share actions to render. |

---

## 4. `src/data/profile.yaml`

Powers clinician identity across the homepage hero, blog author bio card, and the full `/about` page.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `name` | `string` | *(required)* | Clinician's full name (`"Dr. Elena Rostova"`). |
| `credentialsSuffix` | `string` | *(required)* | Degree suffix (`"Psy.D."`, `"Ph.D."`, `"Uzman Klinik Psikolog"`). |
| `role` | `string` | *(required)* | Primary professional title. |
| `licenseInfo` | `string` | *(required)* | Licensing board identifiers (`"California PSY31842 · New York 024918"`). |
| `availabilityStatus` | `{ enabled, label, tone }` | `tone: "success"` | Status chip shown beside the portrait (`tone`: `"success"`, `"warning"`, or `"error"`). Useful for `"Accepting New Clients"` vs. `"Waitlist Only"`. |
| `avatar` | `string` | *(required)* | Path to portrait image under `public/` (rendered as a circular avatar). |
| `shortBio` | `string` | *(required)* | Concise 1–2 sentence bio displayed at the bottom of every blog essay. |
| `aboutPage.overline` | `string` | *(required)* | Small uppercase category label above the `/about` H1. |
| `aboutPage.headline` | `string` | *(required)* | Main `Libre Baskerville` H1 on `/about`. |
| `aboutPage.lead` | `string` | *(required)* | Featured `20px` introductory paragraph. |
| `aboutPage.narrative` | `string[]` | *(required)* | Array of paragraphs forming the clinician's philosophy and background narrative. |
| `aboutPage.ctaButtons` | `ButtonConfig[]` | `[]` | Action buttons below the narrative. |
| `aboutPage.approachesSection` | `{ enabled, title, description?, items[] }` | `enabled: true` | 2-column grid of therapeutic modalities (`title`, `description`, `tags[]`). |
| `aboutPage.educationSection` | `{ enabled, title, items[] }` | `enabled: true` | Academic degrees (`degree`, `institution`, `period`, `details?`). |
| `aboutPage.credentialsSection` | `{ enabled, title, items[] }` | `enabled: true` | Licensure & clinical affiliations (`title`, `organization`, `identifier?`, `status?`). |
| `aboutPage.publicationsSection` | `{ enabled, title, items[] }` | `enabled: true` | Selected papers, books, or lectures (`title`, `venue`, `year`, `url?`, `buttonLabel?`). |

---

## 5. `src/data/home.yaml`

Controls homepage composition, section order, and contact inquiry handling.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `sectionOrder` | `Array<"hero" \| "portfolio" \| "essays" \| "contact">` | `["hero", "portfolio", "essays", "contact"]` | Reorder or omit sections on `/` simply by changing array order. |
| `hero` | `{ enabled, overline, headline, description, buttons[], highlights[] }` | `enabled: true` | Top hero introduction with portrait, availability chip, CTA buttons, and trust highlights (`{ icon, text }`). |
| `portfolio` | `{ enabled, overline, headline, description?, specialties[], showSessionCards, featuredWorks }` | `enabled: true` | Clinical focus areas (`specialties`), 3-column session cards pulled from `booking.yaml` (`showSessionCards: true`), and `featuredWorks` cards. |
| `essays` | `{ enabled, overline, headline, description?, maxItems, viewAllButton }` | `maxItems: 3` | Displays the latest `maxItems` non-draft essays from `src/content/blog/`. |
| `contact` | `{ enabled, overline, headline, description?, officeHours?, buttons[], contactForm }` | `enabled: true` | Office details and general inquiry form. |
| `contact.contactForm.provider` | `"demo" \| "netlify" \| "formspree" \| "mailto"` | `"demo"` | Form submission backend (`demo`: instant client confirmation; `netlify`: Netlify Forms; `formspree`: POSTs to `actionUrl`; `mailto`: opens email client). |

---

## 6. `src/data/booking.yaml`

Powers `/booking` and session cards on the homepage.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `enabled` | `boolean` | `true` | Enables appointment booking features. |
| `mode` | `"built_in" \| "external_embed" \| "external_link"` | `"built_in"` | `built_in`: interactive 3-step calendar & checkout; `external_embed`: embeds Calendly/Cal.com `externalUrl` in a clean bordered frame; `external_link`: session cards link directly to `session.paymentUrl` or `externalUrl`. |
| `externalUrl` | `string` | `undefined` | External scheduling URL when using `external_embed` or `external_link`. |
| `pageTitle` / `pageDescription` | `string` | *(required)* | `/booking` page heading and introductory description. |
| `timezoneLabel` | `string` | *(required)* | Displayed in Step 2 header (e.g., `"Pacific Time (PT)"`, `"Türkiye Saati (TRT / GMT+3)"`). |
| `formatBadge` | `string` | *(required)* | Displayed in Step 1 header (e.g., `"Video or In-Person"`). |
| `currencySymbol` / `currencyCode` | `string` | `"$"` / `"USD"` | Currency prefix and ISO code (`"$"`/`"USD"`, `"₺"`/`"TRY"`, `"€"`/`"EUR"`). |
| `defaultSessionId` | `string` | *(required)* | ID of the session pre-selected when `/booking` opens without `?session=<id>`. |
| `sessions[]` | `Array<SessionConfig>` | *(min 1)* | Session offerings: `id`, `title`, `shortTitle`, `duration`, `shortDuration`, `price` (number), `format`, `description`, `buttonLabel`, and optional `paymentUrl` (e.g., Stripe Payment Link). |
| `availability.availableWeekdays` | `number[]` | *(required)* | Days of the week open for booking (`0` = Sunday, `1` = Monday ... `6` = Saturday). Example: `[2, 3, 4, 5]` for Tuesday–Friday. |
| `availability.leadTimeDays` | `number` | `1` | Minimum days in advance required to book (`1` = earliest slot is tomorrow). |
| `availability.bookingWindowMonths` | `number` | `3` | How many months ahead clients may browse on the calendar. |
| `availability.blockedDates` | `string[]` | `[]` | Holidays or vacation dates in `YYYY-MM-DD` format (`["2026-12-24", "2026-12-25"]`). |
| `availability.timeSlots` | `string[]` | *(min 1)* | Selectable daily appointment times (`["9:00 AM", "10:30 AM", "1:00 PM"]` or `["10:00", "11:30", "14:00", "16:00"]`). |
| `checkout.requirePaymentCard` | `boolean` | `true` | When `true`, displays encrypted card fields; when `false`, displays optional scheduling notes field instead (pay-at-session workflow). |
| `checkout.formProvider` | `"demo" \| "netlify" \| "formspree" \| "stripe_link"` | `"demo"` | Submission handler (`stripe_link` redirects to `session.paymentUrl` upon slot confirmation). |

---

## 7. Turkish Localization Preset (`tr-TR`)

To localize your entire website into **Turkish**:

1. Set `locale: "tr-TR"` in `src/data/site.yaml` (automatically switches all essay dates and booking calendar month/weekday grids to Turkish).
2. Set `currencySymbol: "₺"` and `currencyCode: "TRY"` in `src/data/booking.yaml`.
3. Replace `src/data/ui.yaml` with the ready-to-copy preset below:

```yaml
# src/data/ui.yaml — Complete Turkish (tr-TR) Preset
backToHome: "Ana Sayfaya Dön"
readEssay: "Yazıyı oku"
minRead: "dk okuma"
allCategories: "Tüm Yazılar"
noPostsFound: "Bu kategoride henüz bir yazı bulunmuyor."
shareThisEssay: "Bu yazıyı paylaş"
copyLink: "Bağlantıyı kopyala"
linkCopied: "Bağlantı kopyalandı"
authorBylinePrefix: "Yazar:"
previousEssay: "Önceki Yazı"
nextEssay: "Sonraki Yazı"
tableOfContents: "Bu sayfada"
lastUpdated: "Son güncelleme"

availableTimesFor: "Uygun saatler:"
previousMonth: "Önceki ay"
nextMonth: "Sonraki ay"

fullNameLabel: "Ad Soyad"
fullNamePlaceholder: "Ayşe Yılmaz"
emailLabel: "E-posta Adresi"
emailPlaceholder: "ayse@ornek.com"
notesLabel: "Kısa Not (İsteğe Bağlı)"
notesPlaceholder: "Randevu tercihiniz veya belirtmek istediğiniz kısa bir not..."
paymentCardLabel: "Ödeme Kartı"
encryptedLabel: "256-bit SSL Şifreli"
cardNumberPlaceholder: "4242 •••• •••• 4242"
expiryPlaceholder: "AA / YY"
cvcPlaceholder: "CVC"

messageLabel: "Mesajınız"
messagePlaceholder: "Size nasıl yardımcı olabilirim?"
subjectLabel: "Konu"
subjectPlaceholder: "Ön görüşme talebi"

toggleThemeLabel: "Renk temasını değiştir"
openMenuLabel: "Gezinme menüsünü aç"
closeMenuLabel: "Gezinme menüsünü kapat"

notFoundOverline: "Hata 404"
notFoundTitle: "Aradığınız sayfa bulunamadı"
notFoundDescription: "Aradığınız sayfa veya yazı taşınmış ya da adres hatalı yazılmış olabilir."
notFoundButtonLabel: "Ana Sayfaya Dön"
```
