import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { describe, expect, it } from 'vitest';

const ROOT_DIR = process.cwd();
const CMS_CONFIG_PATH = path.resolve(ROOT_DIR, 'public/admin/config.yml');
const CMS_INDEX_PATH = path.resolve(ROOT_DIR, 'public/admin/index.html');

const EXPECTED_SETTINGS_FILES = [
  'src/data/site.yaml',
  'src/data/navigation.yaml',
  'src/data/social.yaml',
  'src/data/profile.yaml',
  'src/data/home.yaml',
  'src/data/booking.yaml',
  'src/data/ui.yaml',
];

const EXPECTED_FOLDER_PATHS = ['src/content/blog', 'src/content/pages'];

interface CmsField {
  name: string;
  label?: string;
  widget?: string;
  fields?: CmsField[];
}

interface CmsFileEntry {
  name: string;
  label: string;
  file: string;
  fields: CmsField[];
}

interface CmsCollection {
  name: string;
  label: string;
  folder?: string;
  files?: CmsFileEntry[];
  fields?: CmsField[];
}

interface CmsConfig {
  backend: {
    name: string;
    branch?: string;
  };
  local_backend?: boolean;
  media_folder: string;
  public_folder: string;
  collections: CmsCollection[];
}

function normalizeRelPath(p: string): string {
  return p.replace(/^\.?\//, '');
}

describe('Decap CMS configuration (public/admin/config.yml)', () => {
  it('includes public/admin/index.html entrypoint loading Decap CMS', () => {
    expect(fs.existsSync(CMS_INDEX_PATH), 'public/admin/index.html must exist').toBe(true);
    const html = fs.readFileSync(CMS_INDEX_PATH, 'utf-8');
    expect(html.toLowerCase()).toContain('decap-cms');
  });

  it('parses public/admin/config.yml as valid YAML with required Decap CMS top-level structure', () => {
    expect(fs.existsSync(CMS_CONFIG_PATH), 'public/admin/config.yml must exist').toBe(true);
    const raw = fs.readFileSync(CMS_CONFIG_PATH, 'utf-8');
    const parsed = YAML.parse(raw) as CmsConfig;

    expect(parsed).toBeTruthy();
    expect(parsed.backend).toBeDefined();
    expect(typeof parsed.backend.name).toBe('string');
    expect(parsed.backend.name.length).toBeGreaterThan(0);

    expect(typeof parsed.media_folder).toBe('string');
    expect(parsed.media_folder.length).toBeGreaterThan(0);
    expect(typeof parsed.public_folder).toBe('string');
    expect(parsed.public_folder.startsWith('/')).toBe(true);

    expect(Array.isArray(parsed.collections)).toBe(true);
    expect(parsed.collections.length).toBeGreaterThanOrEqual(3);
  });

  it('verifies every folder: collection path exists on disk and covers blog and pages', () => {
    const parsed = YAML.parse(fs.readFileSync(CMS_CONFIG_PATH, 'utf-8')) as CmsConfig;
    const folderCollections = parsed.collections.filter(
      (col): col is CmsCollection & { folder: string } => typeof col.folder === 'string'
    );

    const configuredFolders = folderCollections.map((col) => normalizeRelPath(col.folder));
    for (const expectedFolder of EXPECTED_FOLDER_PATHS) {
      expect(
        configuredFolders,
        `Expected folder collection for ${expectedFolder}`
      ).toContain(expectedFolder);
    }

    for (const col of folderCollections) {
      const absFolder = path.resolve(ROOT_DIR, normalizeRelPath(col.folder));
      expect(
        fs.existsSync(absFolder) && fs.statSync(absFolder).isDirectory(),
        `CMS folder "${col.folder}" in collection "${col.name}" must exist on disk`
      ).toBe(true);
      expect(Array.isArray(col.fields) && col.fields.length > 0).toBe(true);
    }
  });

  it('verifies every file: path in the settings collection exists on disk and covers all 7 YAML configs', () => {
    const parsed = YAML.parse(fs.readFileSync(CMS_CONFIG_PATH, 'utf-8')) as CmsConfig;
    const settingsCollection = parsed.collections.find(
      (col) => col.name === 'settings' || Array.isArray(col.files)
    );

    expect(settingsCollection, 'Expected a settings files collection in config.yml').toBeDefined();
    const files = settingsCollection!.files ?? [];
    expect(files.length).toBeGreaterThanOrEqual(EXPECTED_SETTINGS_FILES.length);

    const configuredFiles = files.map((entry) => normalizeRelPath(entry.file));
    for (const expectedFile of EXPECTED_SETTINGS_FILES) {
      expect(
        configuredFiles,
        `Expected ${expectedFile} to be editable in CMS settings collection`
      ).toContain(expectedFile);
    }

    for (const fileEntry of files) {
      const absFile = path.resolve(ROOT_DIR, normalizeRelPath(fileEntry.file));
      expect(
        fs.existsSync(absFile) && fs.statSync(absFile).isFile(),
        `CMS settings file "${fileEntry.file}" (${fileEntry.name}) must exist on disk`
      ).toBe(true);
      expect(Array.isArray(fileEntry.fields) && fileEntry.fields.length > 0).toBe(true);

      // Ensure referenced file itself parses cleanly as valid YAML
      const targetContent = fs.readFileSync(absFile, 'utf-8');
      expect(() => YAML.parse(targetContent)).not.toThrow();
    }
  });
});
