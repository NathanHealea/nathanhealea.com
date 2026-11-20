import { mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import ResumeLink from '../../src/components/ResumeLink.astro';

async function render(props: { href: string; publicDir?: string }): Promise<string> {
  const container = await AstroContainer.create();
  return container.renderToString(ResumeLink, { props });
}

function text(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

describe('ResumeLink', () => {
  let publicDir: string;

  beforeEach(() => {
    publicDir = mkdtempSync(join(tmpdir(), 'resume-link-'));
  });

  afterEach(() => {
    rmSync(publicDir, { recursive: true, force: true });
  });

  it('links to the resume and states its format and size', async () => {
    writeFileSync(join(publicDir, 'resume.pdf'), Buffer.alloc(92 * 1024));
    const html = await render({ href: '/resume.pdf', publicDir });

    expect(html).toMatch(/<a\b[^>]*\bhref="\/resume\.pdf"/);
    expect(text(html)).toBe('Download résumé (PDF, 92 KB)');
  });

  it('fails naming the path when the file is missing', async () => {
    await expect(render({ href: '/missing.pdf', publicDir })).rejects.toThrow('/missing.pdf');
  });

  it('reads the project public directory by default', async () => {
    const path = '/fonts/Geist-OFL.txt';
    const kb = Math.ceil(statSync(join(process.cwd(), 'public', path)).size / 1024);
    const html = await render({ href: path });

    expect(text(html)).toBe(`Download résumé (TXT, ${kb} KB)`);
  });
});
