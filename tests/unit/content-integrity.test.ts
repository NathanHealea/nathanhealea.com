import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseFrontmatter } from '@astrojs/internal-helpers/frontmatter';
import { describe, expect, it } from 'vitest';
import { CONTENT_DIR } from '../e2e/content-root';

const projectRoot = resolve(import.meta.dirname, '../..');
const contentRoot = join(projectRoot, 'src', 'content');
const publicRoot = join(projectRoot, 'public');

// From the BANNED line in design/VOICE.md. Its global blacklist (copy-system §3) is not in the repo, so it is not checked;
// "solutions" is banned in every sense, though VOICE bans only the noun for work.
const bannedWords = [
  'passionate',
  'journey',
  'rockstar',
  'ninja',
  'guru',
  'crafting',
  'solutions',
  'innovative',
  'synergy',
  'I love',
  'leverage',
  'utilize',
  'robust',
  'seamless',
  'delve',
  'landscape',
];

function listFiles(root: string): string[] {
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(projectRoot.length + 1));
}

function collectStrings(value: unknown, path: string): { field: string; text: string }[] {
  if (typeof value === 'string') return [{ field: path, text: value }];
  if (Array.isArray(value)) return value.flatMap((item, index) => collectStrings(item, `${path}[${index}]`));
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) => collectStrings(item, path ? `${path}.${key}` : key));
  }
  return [];
}

function stripCodeAndUrls(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`\n]*`/g, '')
    .replace(/(?:https?:\/\/|mailto:)[^\s)\]>"']+/g, '');
}

function voiceViolations(text: string): string[] {
  const found: string[] = [];
  if (text.includes('—')) found.push('em dash');
  if (stripCodeAndUrls(text).includes('!')) found.push('exclamation mark');
  for (const word of bannedWords) {
    if (new RegExp(`\\b${word}\\b`, 'i').test(text)) found.push(`banned word "${word}"`);
  }
  return found;
}

describe('e2e reads the fixture content', () => {
  it('resolves the content root to tests/fixtures/content, which holds both placeholder projects', () => {
    const fixtureRoot = join(projectRoot, 'tests', 'fixtures', 'content');

    expect(CONTENT_DIR).toBe(fixtureRoot);
    expect(existsSync(join(fixtureRoot, 'projects', 'placeholder-alpha.md'))).toBe(true);
    expect(existsSync(join(fixtureRoot, 'projects', 'placeholder-beta.md'))).toBe(true);
  });
});

describe('no placeholder content ships', () => {
  it('has no file under src/content or public whose path contains "placeholder"', () => {
    const shipped = [...listFiles(contentRoot), ...listFiles(publicRoot)];

    expect(shipped.filter((file) => /placeholder/i.test(file))).toEqual([]);
  });
});

describe('content follows voice mechanics', () => {
  it('has no em dash, exclamation mark or banned word in any frontmatter string or body under src/content', () => {
    const markdownFiles = listFiles(contentRoot).filter((file) => file.endsWith('.md'));
    const violations: string[] = [];

    for (const file of markdownFiles) {
      const { frontmatter, content } = parseFrontmatter(readFileSync(join(projectRoot, file), 'utf8'));
      const fields = [...collectStrings(frontmatter, ''), { field: 'body', text: content }];
      for (const { field, text } of fields) {
        const found = voiceViolations(text);
        if (found.length > 0) violations.push(`${file} ${field}: ${found.join(', ')}`);
      }
    }

    expect(markdownFiles.length).toBeGreaterThan(0);
    expect(violations).toEqual([]);
  });
});
