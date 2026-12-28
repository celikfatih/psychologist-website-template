import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  BookingConfigSchema,
  ButtonConfigSchema,
  HomeConfigSchema,
  NavigationConfigSchema,
  ProfileConfigSchema,
  SiteConfigSchema,
  SocialConfigSchema,
  UiConfigSchema,
} from '@lib/config/schema';
import {
  getBookingConfig,
  getHomeConfig,
  getNavigationConfig,
  getProfileConfig,
  getSiteConfig,
  getSocialConfig,
  getUiConfig,
  loadAllConfig,
  validateConfigData,
} from '@lib/config';

const DATA_DIR = path.resolve(process.cwd(), 'src/data');
const EXPECTED_YAML_FILES = [
  'site.yaml',
  'navigation.yaml',
  'social.yaml',
  'profile.yaml',
  'home.yaml',
  'booking.yaml',
  'ui.yaml',
] as const;

describe('YAML configuration files & loadAllConfig()', () => {
  it('has all 7 declarative YAML configuration files in src/data/', () => {
    for (const filename of EXPECTED_YAML_FILES) {
      const fullPath = path.join(DATA_DIR, filename);
      expect(fs.existsSync(fullPath), `Expected ${fullPath} to exist`).toBe(true);
    }
  });

  it('loads and validates all 7 YAML configs cleanly via loadAllConfig()', () => {
    const all = loadAllConfig();

    expect(all.site).toEqual(getSiteConfig());
    expect(all.navigation).toEqual(getNavigationConfig());
    expect(all.social).toEqual(getSocialConfig());
    expect(all.profile).toEqual(getProfileConfig());
    expect(all.home).toEqual(getHomeConfig());
    expect(all.booking).toEqual(getBookingConfig());
    expect(all.ui).toEqual(getUiConfig());

    // Cross-check key semantic invariants across loaded configs
    expect(all.site.title.length).toBeGreaterThan(0);
    expect(['light', 'dark', 'system']).toContain(all.site.defaultTheme);
    expect(all.navigation.header.links.length).toBeGreaterThan(0);
    expect(all.navigation.footer.links.length).toBeGreaterThan(0);
    expect(all.social.email).toContain('@');
    expect(all.profile.name.length).toBeGreaterThan(0);
    expect(all.profile.aboutPage.narrative.length).toBeGreaterThan(0);
    expect(all.home.sectionOrder.length).toBeGreaterThan(0);

    // Booking defaultSessionId must reference an existing session
    const sessionIds = all.booking.sessions.map((s) => s.id);
    expect(sessionIds.length).toBeGreaterThan(0);
    expect(sessionIds).toContain(all.booking.defaultSessionId);
  });
});

describe('Zod configuration schemas — defaults & validation', () => {
  it('applies sensible defaults on minimal valid objects', () => {
    const button = ButtonConfigSchema.parse({
      label: 'Book a Session',
      href: '/booking',
    });
    expect(button.variant).toBe('primary');
    expect(button.size).toBe('md');
    expect(button.external).toBe(false);
    expect(button.enabled).toBe(true);

    const site = SiteConfigSchema.parse({
      title: 'Dr. Test, Psy.D.',
      brandName: 'Dr. Test',
      tagline: 'Clinical Psychologist',
      description: 'Calm psychotherapy practice.',
      siteUrl: 'https://example-psychology.com',
      copyrightNotice: 'All sessions confidential.',
      crisisDisclaimer: {
        text: 'Call or text 988 in an emergency.',
      },
    });
    expect(site.locale).toBe('en-US');
    expect(site.defaultTheme).toBe('light');
    expect(site.enableThemeToggle).toBe(true);
    expect(site.enableRss).toBe(true);
    expect(site.ogImage).toBe('/images/og-default.svg');
    expect(site.crisisDisclaimer.enabled).toBe(true);

    const ui = UiConfigSchema.parse({});
    expect(ui.backToHome.length).toBeGreaterThan(0);
    expect(ui.readEssay.length).toBeGreaterThan(0);
    expect(ui.minRead.length).toBeGreaterThan(0);
    expect(ui.allCategories.length).toBeGreaterThan(0);
    expect(ui.notFoundTitle.length).toBeGreaterThan(0);
  });

  it('accepts valid full objects across Navigation, Social, Profile, and Home schemas', () => {
    const all = loadAllConfig();
    expect(NavigationConfigSchema.safeParse(all.navigation).success).toBe(true);
    expect(SocialConfigSchema.safeParse(all.social).success).toBe(true);
    expect(ProfileConfigSchema.safeParse(all.profile).success).toBe(true);
    expect(HomeConfigSchema.safeParse(all.home).success).toBe(true);
    expect(BookingConfigSchema.safeParse(all.booking).success).toBe(true);
  });

  it('rejects invalid theme enum values with clear validation errors', () => {
    const baseSite = getSiteConfig();
    const invalidSite = {
      ...baseSite,
      defaultTheme: 'neon-cyberpunk',
    };

    const parsed = SiteConfigSchema.safeParse(invalidSite);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const paths = parsed.error.issues.map((issue) => issue.path.join('.'));
      expect(paths).toContain('defaultTheme');
    }

    expect(() => validateConfigData('site', invalidSite)).toThrow();
  });

  it('rejects empty booking sessions list, empty timeSlots, and out-of-range weekdays', () => {
    const baseBooking = getBookingConfig();

    const emptySessions = BookingConfigSchema.safeParse({
      ...baseBooking,
      sessions: [],
    });
    expect(emptySessions.success).toBe(false);
    if (!emptySessions.success) {
      expect(emptySessions.error.issues.some((i) => i.path.includes('sessions'))).toBe(true);
    }

    const emptySlots = BookingConfigSchema.safeParse({
      ...baseBooking,
      availability: {
        ...baseBooking.availability,
        timeSlots: [],
      },
    });
    expect(emptySlots.success).toBe(false);

    const invalidWeekday = BookingConfigSchema.safeParse({
      ...baseBooking,
      availability: {
        ...baseBooking.availability,
        availableWeekdays: [1, 7],
      },
    });
    expect(invalidWeekday.success).toBe(false);

    expect(() =>
      validateConfigData('booking', {
        ...baseBooking,
        sessions: [],
      })
    ).toThrow();
  });

  it('rejects unsupported button variants, social platforms, and home section names', () => {
    expect(
      ButtonConfigSchema.safeParse({
        label: 'Invalid',
        href: '/',
        variant: 'rainbow',
      }).success
    ).toBe(false);

    const baseSocial = getSocialConfig();
    expect(
      SocialConfigSchema.safeParse({
        ...baseSocial,
        profiles: [
          {
            platform: 'myspace',
            label: 'MySpace',
            url: 'https://myspace.com',
          },
        ],
      }).success
    ).toBe(false);

    const baseHome = getHomeConfig();
    expect(
      HomeConfigSchema.safeParse({
        ...baseHome,
        sectionOrder: ['hero', 'nonexistent_section'],
      }).success
    ).toBe(false);
  });
});
