import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import {
  BookingConfigSchema,
  HomeConfigSchema,
  NavigationConfigSchema,
  ProfileConfigSchema,
  SiteConfigSchema,
  SocialConfigSchema,
  UiConfigSchema,
  type BookingConfig,
  type HomeConfig,
  type NavigationConfig,
  type ProfileConfig,
  type SiteConfig,
  type SocialConfig,
  type UiConfig,
} from './schema';

export * from './schema';

export const CONFIG_SCHEMAS = {
  site: SiteConfigSchema,
  navigation: NavigationConfigSchema,
  social: SocialConfigSchema,
  profile: ProfileConfigSchema,
  home: HomeConfigSchema,
  booking: BookingConfigSchema,
  ui: UiConfigSchema,
} as const;

export type ConfigKey = keyof typeof CONFIG_SCHEMAS;

export interface AllConfig {
  site: SiteConfig;
  navigation: NavigationConfig;
  social: SocialConfig;
  profile: ProfileConfig;
  home: HomeConfig;
  booking: BookingConfig;
  ui: UiConfig;
}

type ConfigTypeMap = {
  site: SiteConfig;
  navigation: NavigationConfig;
  social: SocialConfig;
  profile: ProfileConfig;
  home: HomeConfig;
  booking: BookingConfig;
  ui: UiConfig;
};

export function validateConfigData<K extends ConfigKey>(key: K, raw: unknown): ConfigTypeMap[K] {
  const schema = CONFIG_SCHEMAS[key];
  if (!schema) {
    throw new Error(`Unknown configuration key "${String(key)}".`);
  }

  const normalized = key === 'ui' && (raw === null || raw === undefined) ? {} : raw;
  const result = schema.safeParse(normalized);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => {
        const fieldPath = issue.path.length > 0 ? issue.path.join('.') : '<root>';
        return `${fieldPath}: ${issue.message}`;
      })
      .join('; ');
    throw new Error(`Invalid configuration in src/data/${key}.yaml — ${details}`, {
      cause: result.error,
    });
  }

  return result.data as ConfigTypeMap[K];
}

function readYamlConfig<K extends ConfigKey>(key: K, dataDir?: string): ConfigTypeMap[K] {
  const baseDir = dataDir ?? path.resolve(process.cwd(), 'src/data');
  const filePath = path.resolve(baseDir, `${key}.yaml`);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing configuration file: ${filePath}`);
  }

  const fileContents = fs.readFileSync(filePath, 'utf-8');
  const parsed = YAML.parse(fileContents);
  return validateConfigData(key, parsed);
}

export function getSiteConfig(dataDir?: string): SiteConfig {
  return readYamlConfig('site', dataDir);
}

export function getNavigationConfig(dataDir?: string): NavigationConfig {
  return readYamlConfig('navigation', dataDir);
}

export function getSocialConfig(dataDir?: string): SocialConfig {
  return readYamlConfig('social', dataDir);
}

export function getProfileConfig(dataDir?: string): ProfileConfig {
  return readYamlConfig('profile', dataDir);
}

export function getHomeConfig(dataDir?: string): HomeConfig {
  return readYamlConfig('home', dataDir);
}

export function getBookingConfig(dataDir?: string): BookingConfig {
  return readYamlConfig('booking', dataDir);
}

export function getUiConfig(dataDir?: string): UiConfig {
  return readYamlConfig('ui', dataDir);
}

export function loadAllConfig(dataDir?: string): AllConfig {
  return {
    site: getSiteConfig(dataDir),
    navigation: getNavigationConfig(dataDir),
    social: getSocialConfig(dataDir),
    profile: getProfileConfig(dataDir),
    home: getHomeConfig(dataDir),
    booking: getBookingConfig(dataDir),
    ui: getUiConfig(dataDir),
  };
}
