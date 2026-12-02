import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '../..');

describe('default share image', () => {
  it('share image matches the design', () => {
    const png = readFileSync(resolve(root, 'public/og-default.png'));
    expect(png.subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    expect(png.toString('ascii', 12, 16)).toBe('IHDR');
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);

    const html = readFileSync(resolve(root, 'design/og-default.html'), 'utf8');
    expect(html).not.toMatch(/gradient/i);
    expect(html).not.toMatch(/#154733|#fee123/i);
    expect(html).not.toMatch(/https?:\/\//);
    expect(html).toContain('public/fonts/Geist-Variable.woff2');
    expect(html).toContain('data-field="name"');
    expect(html).toContain('data-field="headline"');
  });
});
