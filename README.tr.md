[🇬🇧 English](./README.md) | 🇹🇷 Türkçe

# Psychologist Website Template — Psikologlar ve Terapistler İçin Açık Kaynaklı Web Sitesi, Blog ve Randevu Şablonu

Bu şablon; klinik psikologlar, psikoterapistler, psikolojik danışmanlar ve yazarlar için özel olarak tasarlanmış; sakin, dikkat dağıtmayan ve tamamen **yapılandırma dosyalarıyla (`YAML` + `Markdown`) yönetilen** açık kaynaklı bir kişisel web sitesi, makale/deneme blogu ve online randevu şablonudur.

**Astro 5**, **Tailwind CSS**, **Zod** ve **Decap CMS** üzerine inşa edilmiştir. Tek bir satır kod değiştirmeden; menüleri, sayfa başlıklarını, buton metinlerini ve görünürlüklerini, uzmanlık alanlarını, sosyal medya bağlantılarını, randevu takvimini ve dil ayarlarını yalnızca `src/data/*.yaml` dosyalarını düzenleyerek (veya tarayıcı üzerinden `/admin` görsel yönetim paneliyle) dakikalar içinde kendi kliniğinize uyarlayabilirsiniz.

---

## Öne Çıkan Özellikler

- **%100 YAML Tabanlı Özelleştirme (`src/data/*.yaml`):** Site başlığı, üst ve alt menüler, butonlar, akademik/mesleki özgeçmiş, ana sayfa bölüm sırası, sosyal medya ikonları ve tüm arayüz metinleri 7 okunaklı YAML dosyasından yönetilir ve derleme aşamasında **Zod** şemalarıyla doğrulanır.
- **Markdown Blog ve Dinamik Sayfa Sistemi (`src/content/`):**
  - `src/content/blog/` klasörüne eklediğiniz her `.md` dosyası otomatik okuma süresi hesaplaması, kategori filtreleme çipleri, paylaşım butonları, yazar kartı ve `/rss.xml` beslemesiyle yayınlanır.
  - `src/content/pages/` klasörüne eklediğiniz her `.md` dosyası (`/faq`, `/online-therapy`, `/privacy-policy` veya `/supervizyon`, `/ucretler` gibi) kod yazmadan anında bağımsız bir sayfaya dönüşür.
- **Esnek 3 Adımlı Randevu ve Ödeme Sistemi (`/booking`):**
  - **Dahili Etkileşimli Takvim (`mode: "built_in"`):** Seans türü seçimi (`?session=initial` doğrudan bağlantı desteğiyle), açık günler / tatil günleri / erken rezervasyon kurallarına duyarlı dinamik ay takvimi, saat dilimi seçimi ve özet onay ekranı (Demo modu, Netlify Forms, Formspree veya **Stripe Ödeme Bağlantıları** ile uyumlu).
  - **Harici Takvim Entegrasyonu (`external_embed` / `external_link`):** Dilerseniz **Calendly** veya **Cal.com** takviminizi sayfa içine gömebilir ya da doğrudan yönlendirebilirsiniz.
- **Kodsuz Görsel Yönetim Paneli (`/admin`):** Dahili **Decap CMS (Netlify CMS)** yapılandırması sayesinde tüm blog yazılarını, sayfaları ve 7 YAML ayar dosyasını tarayıcıdan form doldurarak düzenleyebilirsiniz (`npm run cms:local` ile yerelde hesap açmadan da çalışır).
- **Sade Editoryal Tasarım Sistemi ([`DESIGN.md`](./DESIGN.md)):** Göz yormayan sıcak kağıt beyazı (`#FAFAF9`) ve sıcak taş koyu tema (`#161412`), editoryal `Libre Baskerville` başlıklar, `Inter` okuma metinleri, `680px` ideal okuma genişliği, `0px` keskin geometrik köşeler ve gölgesiz dingin mimari.
- **Tam Türkçe Yerelleştirme Desteği:** `site.yaml` içinde `locale: "tr-TR"` seçip hazır Türkçe `ui.yaml` şablonunu yapıştırarak tarih formatlarını, randevu takvimindeki ay/gün adlarını ve tüm buton/form etiketlerini anında Türkçeleştirebilirsiniz.
- **Teknik SEO, GEO (Yapay Zeka Görünürlüğü) ve 95–100 Lighthouse Performansı:** Schema.org E-E-A-T JSON-LD Bilgi Grafiği (`Psychologist`, `Person`, `BlogPosting`, `FAQPage`), yapay zeka arama motorları için otomatik `/llms.txt` ve `/llms-full.txt` uç noktaları, `robots.txt` yapay zeka bot yönetimi, satır içi (inline) CSS/SVG mimarisi ve WCAG 2.1 AA erişilebilirlik standartları yerleşik gelir.

---

## 3 Adımda Hızlı Kurulum

> **Gereksinimler:** Bilgisayarınızda **Node.js `20+`** ve `npm` kurulu olmalıdır.

```bash
# 1. Depoyu bilgisayarınıza klonlayın
git clone https://github.com/kullanici-adiniz/psychologist-website-template.git
cd psychologist-website-template

# 2. Bağımlılıkları yükleyin
npm install

# 3. Yerel geliştirme sunucusunu başlatın (http://localhost:4321)
npm run dev
```

### Temel Komutlar

| Komut | Açıklama |
|-------|----------|
| `npm run dev` | `http://localhost:4321` adresinde canlı yenilemeli geliştirme sunucusunu başlatır. |
| `npm run cms:local` | Yerel Decap CMS sunucusunu başlatır; `http://localhost:4321/admin/` üzerinden dosyalarınızı görsel olarak düzenlemenizi sağlar. |
| `npm run check` | Astro ve TypeScript tip kontrollerini çalıştırır (`0` hata doğrulaması). |
| `npm test` | YAML yapılandırmalarını, CMS dosya yollarını ve Markdown içeriklerini Vitest ile test eder. |
| `npm run build` | Yayınlanmaya hazır statik siteyi `dist/` klasörüne derler. |
| `npm run preview` | Derlenen `dist/` çıktısını yayın öncesi yerelde önizlemenizi sağlar. |
| `npm run deploy:cf` | Siteyi derler ve **Cloudflare Workers Static Assets** (`wrangler.jsonc`) üzerine yayınlar. |
| `npm run deploy:cf:dry-run` | Yayınlama yapmadan Cloudflare Workers paketlemesini doğrular. |

---

## Proje Dizin Yapısı

```text
.
├── DESIGN.md                       # Görsel ve tipografik tasarım kuralları
├── wrangler.jsonc                  # Cloudflare Workers Static Assets yayınlama yapılandırması
├── docs/                           # Detaylı teknik yapılandırma, içerik, CMS ve mimari rehberleri
├── public/
│   ├── _headers                    # Cloudflare güvenlik, önbellek ve llms.txt HTTP üstbilgileri
│   ├── admin/                      # Decap CMS görsel yönetim paneli (index.html + config.yml)
│   └── images/                     # Minimalist SVG portre yer tutucusu, OG görseli ve yüklemeler
├── src/
│   ├── data/                       # Tüm siteyi yöneten 7 YAML yapılandırma dosyası
│   │   ├── site.yaml               # Site adı, SEO, dil (tr-TR / en-US), açık/koyu tema, acil durum notu
│   │   ├── navigation.yaml         # Üst menü linkleri, sağ üst randevu butonu ve alt menü (footer)
│   │   ├── social.yaml             # E-posta, telefon, konum, sosyal/akademik profiller ve paylaşım butonları
│   │   ├── profile.yaml            # Uzman portresi, lisans bilgileri ve /about (Hakkımda) sayfası bölümleri
│   │   ├── home.yaml               # Ana sayfa bölüm sırası, karşılama alanı, uzmanlıklar ve iletişim formu
│   │   ├── booking.yaml            # Seans türleri, ücretler, para birimi (₺/$), uygun gün/saatler ve ödeme modu
│   │   └── ui.yaml                 # Sitedeki tüm arayüz, takvim ve form metinleri (tek dosyada çeviri)
│   ├── content/
│   │   ├── blog/                   # Klinik deneme ve blog yazıları (.md) -> /blog/<slug>
│   │   └── pages/                  # Dinamik bağımsız sayfalar (.md) -> /<slug> (örn. /faq, /online-therapy)
│   ├── components/                 # Yeniden kullanılabilir arayüz bileşenleri ve bölümler
│   ├── layouts/                    # BaseLayout.astro ve 680px okuma odaklı ProseLayout.astro
│   ├── lib/                        # Zod doğrulama şemaları, YAML okuyucular ve tarih/okuma süresi araçları
│   └── pages/                      # Astro sayfa rotaları (/, /about, /booking, /blog, /[...slug], /rss.xml)
└── tests/                          # Otomatik Vitest birim ve şema doğrulama testleri
```

---

## YAML Dosyaları ile Siteyi Özelleştirme Rehberi

Hiçbir `.astro` bileşen dosyasına dokunmadan tüm kliniğinizi `src/data/` altındaki 7 dosya üzerinden özelleştirebilirsiniz:

### 1. Site Kimliği ve Tema (`src/data/site.yaml`)
- `title`, `brandName` ve `tagline` alanlarına adınızı ve unvanınızı (örneğin `"Uzm. Kl. Psk. Deniz Kaya"`) yazın.
- `locale: "tr-TR"` yaparak tüm tarihleri ve randevu takvimini Türkçe formata geçirin.
- `defaultTheme` alanını `"light"`, `"dark"` veya `"system"` olarak belirleyin; renk paletini değiştirmek isterseniz `themeOverrides` altındaki hex kodlarını açın.
- `crisisDisclaimer` alanına yerel acil yardım bilgisini (örneğin `"Acil bir kriz durumunda lütfen 112 Acil Çağrı Merkezi'ni arayın veya en yakın sağlık kuruluşuna başvurun."`) ekleyin.

### 2. Menüler ve Butonlar (`src/data/navigation.yaml`)
- `header.links` ve `footer.links` listelerinden istediğiniz menü öğesini ekleyebilir, sıralamasını değiştirebilir veya silmeden gizlemek için `enabled: false` yapabilirsiniz.
- Sağ üstteki ana aksiyon butonunu `header.ctaButton` (`label: "Randevu Al"`, `href: "/booking"`) üzerinden güncelleyin.

### 3. Sosyal Medya ve İletişim Bilgileri (`src/data/social.yaml`)
- `email`, `phone` ve `location` bilgilerinizi girin.
- `profiles` listesinde `linkedin`, `instagram`, `x`, `youtube`, `substack`, `spotify`, `researchgate`, `orcid`, `whatsapp`, `email`, `website` platformlarından dilediklerinizi aktif edin ve nerede görüneceklerini (`showInFooter`, `showInContact`, `showInAbout`) ayrı ayrı seçin.

### 4. Hakkımda, Eğitim ve Uzmanlık Bilgileri (`src/data/profile.yaml`)
- Portre fotoğrafınızı `public/images/` altına koyup `avatar` yolunu güncelleyin.
- `"Yeni Danışan Kabul Ediyor"` veya `"Bekleme Listesi Açık"` rozetini `availabilityStatus` (`tone: "success" | "warning" | "error"`) ile ayarlayın.
- `/about` sayfasındaki özgeçmiş metinlerini (`narrative`), terapi ekollerini (`approachesSection`), akademik geçmişi (`educationSection`), mesleki üyelikleri (`credentialsSection`) ve yayınları (`publicationsSection`) düzenleyin veya kullanmadığınız bölümü `enabled: false` ile kapatın.

### 5. Ana Sayfa Düzeni ve İletişim Formu (`src/data/home.yaml`)
- `sectionOrder: ["hero", "portfolio", "essays", "contact"]` dizisindeki sırayı değiştirerek ana sayfa akışını yeniden kurgulayın.
- `contact.contactForm.provider` değerini Netlify üzerinde ücretsiz form toplamak için `"netlify"`, Formspree kullanmak için `"formspree"` (ve `actionUrl` adresiniz), doğrudan e-posta uygulaması açmak için `"mailto"` yapın.

### 6. Randevu Takvimi ve Seans Ücretleri (`src/data/booking.yaml`)
- `currencySymbol: "₺"` ve `currencyCode: "TRY"` olarak ayarlayın.
- `sessions` altında seans türlerinizi (`initial` ön görüşme, `individual` bireysel terapi, `couples` çift terapisi vb.), sürelerini ve ücretlerini tanımlayın.
- `availability.availableWeekdays` ile çalıştığınız günleri (`1` = Pazartesi ... `5` = Cuma, `6` = Cumartesi, `0` = Pazar), `blockedDates` ile resmi tatil/izin günlerinizi (`"2026-12-31"`) ve `timeSlots` ile günlük randevu saatlerinizi (`["10:00", "11:30", "14:00", "16:00"]`) belirleyin.
- Ön ödeme kartı alanı istemiyorsanız `checkout.requirePaymentCard: false` yapmanız yeterlidir; form otomatik olarak isteğe bağlı randevu notu alanına dönüşür.
- Calendly veya Cal.com kullanmayı tercih ediyorsanız `mode: "external_embed"` seçip `externalUrl` alanına takvim bağlantınızı yapıştırın.

### 7. Tek Adımda Türkçe Arayüz Çevirisi (`src/data/ui.yaml`)
Sitedeki tüm arayüz metinlerinin hazır Türkçe karşılığını **[`docs/CONFIGURATION.md`](./docs/CONFIGURATION.md#7-turkish-localization-preset-tr-tr)** dosyasının sonundaki **Turkish (`tr-TR`) Preset** bölümünden kopyalayıp doğrudan `src/data/ui.yaml` içine yapıştırabilirsiniz.

---

## Yeni Sayfa ve Blog Yazısı Ekleme

### Yeni Bir Blog Yazısı Eklemek (`src/content/blog/yeni-yazi.md`)

`src/content/blog/` klasöründe yeni bir `.md` dosyası oluşturun:

```markdown
---
title: "Sessiz Dikkat Üzerine"
description: "İçsel monoloğumuzu yavaşlatmak neden duygusal berraklığa giden ilk adımdır?"
pubDate: 2026-12-12
category: "Farkındalık Pratiği"
tags: ["dikkat", "farkındalık", "terapi"]
featured: true
draft: false
---

Yazınızı standart Markdown başlıkları (##), alıntılar (>) ve listelerle buraya yazabilirsiniz...
```

Dosyayı kaydettiğiniz anda yazınız `/blog/yeni-yazi` adresinde, ana sayfadaki son yazılar listesinde ve `/rss.xml` akışında yayına girer. (`draft: true` yaparsanız taslak olarak gizli kalır.)

### Yeni Bir Sayfa Eklemek (`src/content/pages/supervizyon.md`)

Örneğin `/supervizyon` veya `/sikca-sorulan-sorular` adında yeni bir sayfa açmak için `src/content/pages/supervizyon.md` dosyasını oluşturun:

```markdown
---
title: "Klinik Süpervizyon"
description: "Klinik psikoloji yüksek lisans öğrencileri ve genç uzmanlar için bireysel süpervizyon çerçevesi."
overline: "Meslektaşlar İçin"
updatedDate: 2026-12-15
showBackLink: true
showTableOfContents: true
draft: false
cta:
  enabled: true
  title: "Süpervizyon kontenjanı hakkında bilgi alın"
  description: "Çalıştığınız ekol ve mevcut klinik bağlamınızla birlikte iletişime geçebilirsiniz."
  buttonLabel: "Ön Görüşme Planla"
  buttonHref: "/booking?session=initial"
  buttonVariant: "primary"
---

Sayfa içeriğinizi Markdown formatında buraya yazın...
```

Sayfanız otomatik olarak `/supervizyon` adresinde oluşturulur (`showTableOfContents: true` ise başlıklardan otomatik içindekiler tablosu üretilir). Ardından `src/data/navigation.yaml` dosyasına `{ label: "Süpervizyon", href: "/supervizyon" }` satırını ekleyerek menüde gösterebilirsiniz.

> **Not:** `about`, `booking`, `blog`, `404`, `rss.xml` ve `admin` adresleri sistemin yerleşik sayfaları tarafından kullanıldığı için `src/content/pages/` altında bu isimlerle dosya oluşturulmamalıdır.

---

## Görsel Yönetim Paneli (Netlify / Decap CMS)

Kod editörü kullanmadan tarayıcı üzerinden içerik ve ayar değiştirmek için:

1. **Bilgisayarınızda (Yerel Mod):** Bir terminalde `npm run dev`, ikinci bir terminalde `npm run cms:local` çalıştırın ve `http://localhost:4321/admin/` adresine gidin.
2. **Canlı Sitede (Netlify Identity + Git Gateway):**
   - Sitenizi Netlify'a bağladıktan sonra **Site configuration → Identity → Enable Identity** butonuna tıklayın.
   - Kayıt tercihini **Invite only** (Yalnızca davetliler) yapın ve kendi e-posta adresinizi davet edin.
   - **Identity → Services → Git Gateway** bölümünden Git Gateway'i etkinleştirin.
   - Artık `https://alanadiniz.com/admin/` adresinden giriş yaparak tüm yazılarınızı ve site ayarlarınızı görsel formlarla güncelleyebilirsiniz.

---

## Ücretsiz Yayınlama (Deployment)

Proje %100 statik HTML/CSS çıktısı ürettiği için sunucu maliyeti olmadan saniyeler içinde yayınlanabilir. Tüm platformlarda derleme komutu `npm run build`, çıktı klasörü `dist` olarak ayarlıdır:

- **Netlify:** Depoda hazır `netlify.toml` bulunur. GitHub deponuzu Netlify'a bağlamanız yeterlidir (Decap CMS ve Netlify Forms ile tam uyumludur).
- **Vercel:** Depoda hazır `vercel.json` bulunur. [vercel.com/new](https://vercel.com/new) üzerinden deponuzu seçip tek tıkla yayınlayabilirsiniz.
- **Cloudflare Workers Static Assets (`wrangler.jsonc` + `public/_headers`):**
  - **Git üzerinden otomatik yayınlama:** **Cloudflare Dashboard → Workers & Pages → Create → Workers → Connect to Git** adımlarını izleyin; derleme komutu (Build command) olarak `npm run build`, yayınlama komutu (Deploy command) olarak `npx wrangler deploy` girin.
  - **Terminalden yayınlama:** Doğrudan `npm run deploy:cf` komutunu çalıştırın (veya `npm run deploy:cf:dry-run` ile paketlemeyi test edin).
- **GitHub Pages:** `.github/workflows/deploy-pages.yml` iş akışı hazırdır. GitHub deponuzda **Settings → Pages → Source: GitHub Actions** seçtiğinizde her güncellemede otomatik yayınlanır.

Adım adım kurulum detayları için **[`docs/CMS_AND_DEPLOYMENT.md`](./docs/CMS_AND_DEPLOYMENT.md)** rehberini inceleyebilirsiniz.

---

## Teknik SEO, GEO (Yapay Zeka Arama Optimizasyonu) ve 95–100 Lighthouse Performansı

Bu şablon; sağlık ve psikoloji alanında Google **E-E-A-T** otorite sinyalleri, yeni nesil yapay zeka yanıt motorlarında (**GEO** — ChatGPT Search, Claude, Perplexity, Google AI Overviews) doğru kaynak gösterilme ve dört **Google Lighthouse** kategorisinin tamamında **95–100 puan** hedefiyle mühendislik düzeyinde optimize edilmiştir:

- **Schema.org E-E-A-T JSON-LD Bilgi Grafiği (`src/lib/seo/jsonld.ts`):** `WebSite`, `Psychologist` (seans türleri ve şeffaf ücret kataloğu ile), `Person` (diplomalar, lisans numaraları, terapi ekolleri, ORCID/ResearchGate `sameAs` bağlantıları), `ProfilePage`, `ScholarlyArticle`, `BlogPosting` (kelime sayısı ve ISO okuma süresi), `BreadcrumbList` ve `/faq` sayfasındaki soru-cevap başlıklarından otomatik üretilen `FAQPage` yapısal verileri birbirine `@id` ile bağlanır.
- **Yapay Zeka Kaynak Uç Noktaları (`/llms.txt` ve `/llms-full.txt`):** YAML ayarlarınızdan ve Markdown yazılarınızdan derleme anında otomatik üretilir; yapay zeka asistanlarının uzmanlığınızı, lisans bölgenizi, çalışma ekollerinizi ve seans ücretlerinizi halüsinasyon olmadan doğru aktarmasını sağlar (`site.yaml` içindeki `seo.enableLlmsTxt` ve `seo.allowAiCrawlers` ile yönetilir).
- **Tam Teknik SEO Altyapısı:** Yapılandırılabilir `/robots.txt` (`GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended` izin kontrolü), `/sitemap-index.xml`, `/rss.xml`, `/site.webmanifest`, Open Graph makale etiketleri ve sayfa bazlı `noindex` desteği.
- **95–100 Google Lighthouse Mimarisi:** Render engelleyen harici CSS isteklerini sıfırlayan satır içi kritik CSS (`inlineStylesheets: 'always'`), 3 MB'lık ikon fontu yerine sıfır gecikmeli satır içi SVG ikonlar (`Icon.astro`), engelsiz (non-blocking) Google Fonts yüklemesi, sıfır düzen kayması (`CLS = 0`), klavye erişilebilirliği (`Skip to content`), WCAG 2.1 AA/AAA kontrast oranları ve güvenlik üstbilgileri.

Ayrıntılı teknik rehber için **[`docs/SEO_AND_GEO.md`](./docs/SEO_AND_GEO.md)** dosyasına göz atabilirsiniz.

---

## Detaylı Teknik Dokümantasyon

- **[Yapılandırma Referansı (`docs/CONFIGURATION.md`)](./docs/CONFIGURATION.md)** — Tüm YAML alanlarının detaylı tablosu ve hazır Türkçe `ui.yaml` çeviri paketi.
- **[İçerik Yazarlığı Rehberi (`docs/CONTENT_AUTHORING.md`)](./docs/CONTENT_AUTHORING.md)** — Blog ve sayfa frontmatter alanları, ayrılmış adresler ve CTA blokları.
- **[Teknik SEO, GEO ve Lighthouse (`docs/SEO_AND_GEO.md`)](./docs/SEO_AND_GEO.md)** — Schema.org E-E-A-T JSON-LD yapısı, `/llms.txt` yapay zeka arama optimizasyonu ve 95–100 Lighthouse mimarisi.
- **[Görsel CMS ve Yayınlama (`docs/CMS_AND_DEPLOYMENT.md`)](./docs/CMS_AND_DEPLOYMENT.md)** — Decap CMS, Sveltia CMS, form/ödeme bağlantıları ve bulut kurulum adımları.
- **[Yazılım Mimarisi (`docs/ARCHITECTURE.md`)](./docs/ARCHITECTURE.md)** — Veri akış şeması, tasarım token mimarisi ve yeni bölüm ekleme rehberi.
- **[Tasarım Sistemi (`DESIGN.md`)](./DESIGN.md)** — Renk, tipografi ve bileşen kuralları.
- **[Katkıda Bulunma (`CONTRIBUTING.md`)](./CONTRIBUTING.md)** — Temiz kod ilkeleri ve Pull Request kontrol listesi.

---

## Lisans

Bu proje **[MIT Lisansı](./LICENSE)** ile lisanslanmıştır. Kişisel, klinik, akademik ve ticari projelerde ücretsiz olarak kullanılabilir ve özelleştirilebilir.
