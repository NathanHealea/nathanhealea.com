import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import SampleWindow from '../../src/components/SampleWindow.astro';
import { homeCopy } from '../../src/lib/home';

async function render(): Promise<string> {
  const container = await AstroContainer.create();
  return container.renderToString(SampleWindow);
}

function text(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

describe('sample window is labelled and inert', () => {
  it('shows the Sample data label as visible text', async () => {
    const html = await render();

    expect(homeCopy.sampleData).toBe('Sample data');
    expect(text(html)).toContain('Sample data');
  });

  it('renders the sample rows in a table with header cells', async () => {
    const html = await render();

    const table = html.match(/<table\b[^>]*>([\s\S]*?)<\/table>/);
    expect(table).not.toBeNull();
    expect(table![1]).toMatch(/<th\b/);
  });

  it('contains no link, button or tabindex', async () => {
    const html = await render();

    expect(html).not.toMatch(/<a\b/i);
    expect(html).not.toMatch(/<button\b/i);
    expect(html).not.toMatch(/tabindex/i);
  });

  it('hides the floating CI log card from assistive technology', async () => {
    const html = await render();

    const float = html.match(/<(\w+)\b(?=[^>]*\bdata-float\b)[^>]*>([\s\S]*?)<\/\1>/);
    expect(float).not.toBeNull();
    expect(float![0]).toMatch(/^<\w+\b[^>]*\baria-hidden="true"/);
    expect(text(float![2])).not.toBe('');
  });

  it('holds no UO brand colors or university names', async () => {
    const html = await render();

    expect(html).not.toMatch(/#154733/i);
    expect(html).not.toMatch(/#FEE123/i);
    expect(html).not.toMatch(/University of Oregon/i);
    expect(html).not.toMatch(/\bUO\b/);
    expect(html).not.toMatch(/Duck/i);
  });
});
