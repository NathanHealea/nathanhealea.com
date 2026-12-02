import { describe, expect, it } from 'vitest';
import { buildDescription, buildPerson, buildTitle } from '../../src/lib/seo';

describe('buildTitle', () => {
  it('buildTitle formats page and home titles', () => {
    const about = { name: 'Ada Example', headline: 'Placeholder Engineer' };

    const page = buildTitle(about, 'About');
    const home = buildTitle(about);

    expect(page).toBe('About | Ada Example');
    expect(home).toBe('Ada Example | Placeholder Engineer');
    expect(page).not.toContain('—');
    expect(home).not.toContain('—');
  });
});

describe('buildDescription', () => {
  it('buildDescription truncates at word boundary', () => {
    const long =
      'Sample project notes describe a placeholder build pipeline that renders static pages, checks links, ' +
      'and publishes artifacts for review before each release window opens. Extra words follow here. Thanks';
    expect(long).toHaveLength(200);

    const result = buildDescription(long);

    expect(result.length).toBeLessThanOrEqual(160);
    expect(long.startsWith(result)).toBe(true);
    expect(long[result.length]).toBe(' ');
    expect(result).toBe(
      'Sample project notes describe a placeholder build pipeline that renders static pages, checks links, ' +
        'and publishes artifacts for review before each release',
    );

    const short = 'A short placeholder description that already fits.';
    expect(buildDescription(short)).toBe(short);
  });
});

describe('buildPerson', () => {
  it('buildPerson drops mailto from sameAs', () => {
    const about = {
      name: 'Ada Example',
      headline: 'Placeholder Engineer',
      social: [
        { label: 'GitHub', url: 'https://github.example/ada-example' },
        { label: 'Email', url: 'mailto:ada@example.com' },
      ],
    };

    expect(buildPerson(about, 'https://site.example/')).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Ada Example',
      jobTitle: 'Placeholder Engineer',
      url: 'https://site.example/',
      sameAs: ['https://github.example/ada-example'],
    });
  });
});
