import { readdirSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { parseFrontmatter } from '@astrojs/internal-helpers/frontmatter';
import { expect, test, type Page } from '@playwright/test';

const SITE = 'https://nathanhealea.com';
const PROJECTS_DIR = resolve(import.meta.dirname, '../../src/content/projects');
const ABOUT_FILE = resolve(import.meta.dirname, '../../src/content/about/about.md');

interface About {
  name: string;
  headline: string;
  social: { label: string; url: string }[];
}

function readAbout(): About {
  return parseFrontmatter(readFileSync(ABOUT_FILE, 'utf8')).frontmatter as About;
}

function readProjects(): { route: string; title: string }[] {
  return readdirSync(PROJECTS_DIR)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const { title } = parseFrontmatter(readFileSync(resolve(PROJECTS_DIR, file), 'utf8')).frontmatter as {
        title: string;
      };
      return { route: `/projects/${basename(file, '.md')}/`, title };
    });
}

// Built from content files, not the sitemap; T4 checks the sitemap lists these same routes.
function expectedTitles(): Map<string, string> {
  const { name, headline } = readAbout();
  return new Map([
    ['/', `${name} | ${headline}`],
    ['/experience/', `Experience | ${name}`],
    ['/projects/', `Projects | ${name}`],
    ...readProjects().map(({ route, title }) => [route, `${title} | ${name}`] as [string, string]),
    ['/about/', `About | ${name}`],
    ['/404', `Page not found | ${name}`],
  ]);
}

function canonicalFor(route: string): string {
  return `${SITE}${route.endsWith('/') ? route : `${route}/`}`;
}

async function metaContent(page: Page, selector: string): Promise<string | null> {
  const locator = page.locator(selector);
  await expect(locator, selector).toHaveCount(1);
  return locator.getAttribute('content');
}

test('titles are unique', async ({ page }) => {
  const titles: string[] = [];

  for (const [route, expected] of expectedTitles()) {
    await page.goto(route);
    const title = await page.title();

    expect(title, route).toBe(expected);
    expect(title, route).not.toContain('—');
    titles.push(title);
  }

  expect(new Set(titles).size).toBe(titles.length);
});

test('every page has full meta', async ({ page }) => {
  const { name, headline } = readAbout();

  for (const route of expectedTitles().keys()) {
    await page.goto(route);
    const title = await page.title();

    const description = await metaContent(page, 'meta[name="description"]');
    expect(description, route).not.toBeNull();
    expect(description!.length, `${route} description length`).toBeGreaterThanOrEqual(50);
    expect(description!.length, `${route} description length`).toBeLessThanOrEqual(160);

    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical, route).toHaveCount(1);
    const canonicalHref = await canonical.getAttribute('href');
    expect(canonicalHref, route).toBe(canonicalFor(route));

    expect(await metaContent(page, 'meta[property="og:title"]'), route).toBe(title);
    expect(await metaContent(page, 'meta[property="og:description"]'), route).toBe(description);
    expect(await metaContent(page, 'meta[property="og:url"]'), route).toBe(canonicalHref);
    expect(await metaContent(page, 'meta[property="og:type"]'), route).toBe('website');
    const image = await metaContent(page, 'meta[property="og:image"]');
    expect(image, route).toBe(`${SITE}/og-default.png`);
    expect(new URL(image!).protocol, route).toBe('https:');
    expect(await metaContent(page, 'meta[property="og:image:alt"]'), route).toBe(`${name}, ${headline}`);
    expect(await metaContent(page, 'meta[name="twitter:card"]'), route).toBe('summary_large_image');
  }
});

test('home has Person JSON-LD', async ({ page }) => {
  const { name, headline, social } = readAbout();

  await page.goto('/');
  const blocks = page.locator('script[type="application/ld+json"]');
  await expect(blocks).toHaveCount(1);
  const person = JSON.parse((await blocks.textContent()) ?? '');

  expect(person['@context']).toBe('https://schema.org');
  expect(person['@type']).toBe('Person');
  expect(person.name).toBe(name);
  expect(person.jobTitle).toBe(headline);
  expect(person.url).toBe(`${SITE}/`);
  expect(person.sameAs).toEqual(social.map(({ url }) => url).filter((url) => url.startsWith('https:')));

  for (const route of expectedTitles().keys()) {
    if (route === '/') continue;
    await page.goto(route);
    await expect(page.locator('script[type="application/ld+json"]'), route).toHaveCount(0);
  }
});

test('404 is noindex', async ({ page }) => {
  await page.goto('/404');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');

  for (const route of expectedTitles().keys()) {
    if (route === '/404') continue;
    await page.goto(route);
    await expect(page.locator('meta[name="robots"]'), route).toHaveCount(0);
  }
});

function sitemapLocs(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc);
}

test('sitemap and robots are emitted', async ({ request }) => {
  const index = await request.get('/sitemap-index.xml');
  expect(index.status(), '/sitemap-index.xml').toBe(200);
  const childSitemaps = sitemapLocs(await index.text());
  expect(childSitemaps.length).toBeGreaterThan(0);

  const pageUrls: string[] = [];
  for (const child of childSitemaps) {
    expect(child.startsWith(`${SITE}/`), child).toBe(true);
    const response = await request.get(new URL(child).pathname);
    expect(response.status(), child).toBe(200);
    pageUrls.push(...sitemapLocs(await response.text()));
  }

  const expectedUrls = [...expectedTitles().keys()].filter((route) => route !== '/404').map((route) => `${SITE}${route}`);
  expect([...pageUrls].sort()).toEqual([...expectedUrls].sort());
  for (const url of pageUrls) expect(url).not.toContain('404');

  const robots = await request.get('/robots.txt');
  expect(robots.status(), '/robots.txt').toBe(200);
  const lines = (await robots.text()).split(/\r?\n/).map((line) => line.trim());
  expect(lines).toContain('User-agent: *');
  expect(lines).toContain('Allow: /');
  expect(lines.filter((line) => /^Disallow:\s*\/$/i.test(line))).toEqual([]);
  expect(lines).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
});
