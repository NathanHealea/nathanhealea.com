import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it, vi } from 'vitest';
import Seo from '../../src/components/Seo.astro';

vi.mock('../../src/lib/collections', () => ({
  getAbout: async () => ({ data: { name: 'Ada Example', headline: 'Placeholder Engineer', social: [] } }),
}));

describe('rendered seo head', () => {
  it('truncates a long description in the emitted meta tags', async () => {
    const long =
      'Sample project notes describe a placeholder build pipeline that renders static pages, checks links, ' +
      'and publishes artifacts for review before each release window opens. Extra words follow here. Thanks';
    const container = await AstroContainer.create({ astroConfig: { site: 'https://nathanhealea.com' } });

    const html = await container.renderToString(Seo, {
      props: { title: 'Sample', description: long },
      request: new Request('https://nathanhealea.com/projects/sample/'),
    });

    const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    const og = html.match(/<meta property="og:description" content="([^"]*)"/)?.[1];
    expect(description).toBeDefined();
    expect(description!.length).toBeLessThanOrEqual(160);
    expect(long.startsWith(description!)).toBe(true);
    expect(long[description!.length]).toBe(' ');
    expect(og).toBe(description);
  });
});
