import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONTENT_DIR } from '../e2e/content-root';

const projectRoot = resolve(import.meta.dirname, '../..');

describe('e2e reads the fixture content', () => {
  it('resolves the content root to tests/fixtures/content, which holds both placeholder projects', () => {
    const fixtureRoot = join(projectRoot, 'tests', 'fixtures', 'content');

    expect(CONTENT_DIR).toBe(fixtureRoot);
    expect(existsSync(join(fixtureRoot, 'projects', 'placeholder-alpha.md'))).toBe(true);
    expect(existsSync(join(fixtureRoot, 'projects', 'placeholder-beta.md'))).toBe(true);
  });
});
