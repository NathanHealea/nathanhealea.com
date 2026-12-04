import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseFrontmatter } from '@astrojs/internal-helpers/frontmatter';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { CONTENT_DIR } from './content-root';

const ROUTE = '/about/';
const ABOUT_FILE = resolve(CONTENT_DIR, 'about/about.md');

interface About {
  name: string;
  headline: string;
  location: string;
  social: { label: string; url: string }[];
  skills: { group: string; items: string[] }[];
  education: { school: string; credential: string; year?: number }[];
  resume?: string;
  body: string;
}

function readAbout(): About {
  const { frontmatter, content } = parseFrontmatter(readFileSync(ABOUT_FILE, 'utf8'));
  return { ...(frontmatter as Omit<About, 'body'>), body: content.trim() };
}

// The outermost ancestor holding only this h2 is its section, whatever element wraps it.
function sectionOf(page: Page, name: string): Locator {
  return page
    .locator('main')
    .getByRole('heading', { level: 2, name, exact: true })
    .locator('xpath=ancestor::*[count(.//h2)=1][last()]');
}

test('about page renders sections', async ({ page }) => {
  const about = readAbout();
  expect(about.resume, 'this test covers the unset-résumé case').toBeUndefined();
  await page.goto(ROUTE);
  const main = page.locator('main');

  await expect(page.locator('h1')).toHaveCount(1);
  await expect(main.locator('h1')).toHaveText(about.name);
  const lede = main.locator('h1 + p');
  await expect(lede, 'one lede paragraph after the h1').toHaveCount(1);
  await expect(lede).toHaveText(about.headline);
  await expect(main.getByText(about.body, { exact: true })).toBeVisible();

  const facts = await main.locator('dl').evaluateAll((lists) =>
    lists.flatMap((list) =>
      [...list.querySelectorAll('dt')].map((term) => [
        term.textContent?.trim(),
        term.nextElementSibling?.tagName === 'DD' ? term.nextElementSibling.textContent?.trim() : undefined,
      ]),
    ),
  );
  const [firstSchool] = about.education;
  expect(facts).toEqual([
    ['Based in', about.location],
    ['Studied', `${firstSchool.credential}, ${firstSchool.school}`],
  ]);

  const headings = await main
    .locator('h2, h3')
    .evaluateAll((elements) => elements.map((element) => [element.tagName, element.textContent?.trim()]));
  const skillsAt = headings.findIndex(([tag, text]) => tag === 'H2' && text === 'Skills');
  expect(skillsAt, 'an h2 "Skills"').toBeGreaterThanOrEqual(0);
  const afterSkills = headings.slice(skillsAt + 1);
  const nextH2At = afterSkills.findIndex(([tag]) => tag === 'H2');
  const groupHeadings = nextH2At === -1 ? afterSkills : afterSkills.slice(0, nextH2At);
  expect(groupHeadings).toEqual(about.skills.map(({ group }) => ['H3', group]));
  for (const { group, items } of about.skills) {
    const list = main
      .getByRole('heading', { level: 3, name: group, exact: true })
      .locator('xpath=following-sibling::*[1]');
    await expect(list, group).toHaveRole('list');
    await expect(list.getByRole('listitem'), group).toHaveText(items);
  }

  const education = sectionOf(page, 'Education');
  await expect(education).toHaveCount(1);
  for (const { school, credential, year } of about.education) {
    await expect(education).toContainText(school);
    await expect(education).toContainText(credential);
    if (year !== undefined) await expect(education).toContainText(String(year));
  }

  const elsewhere = sectionOf(page, 'Elsewhere');
  await expect(elsewhere).toHaveCount(1);
  await expect(elsewhere.getByRole('link')).toHaveCount(about.social.length);
  for (const { label, url } of about.social) {
    await expect(elsewhere.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', url);
  }

  await expect(main.getByRole('link', { name: /résumé/i })).toHaveCount(0);
});

test('portrait sits beside then above', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(ROUTE);
  const portrait = page.locator('main .portrait');
  const heading = page.locator('main h1');

  await expect(portrait).toHaveCount(1);
  await expect(portrait).toHaveText('PN');
  const textHiddenFromAT = await portrait.evaluate((element) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const texts: Text[] = [];
    while (walker.nextNode()) {
      if (walker.currentNode.textContent?.trim()) texts.push(walker.currentNode as Text);
    }
    return texts.length > 0 && texts.every((text) => text.parentElement?.closest('[aria-hidden="true"]') !== null);
  });
  expect(textHiddenFromAT, 'initials sit inside aria-hidden="true"').toBe(true);

  const wide = { portrait: (await portrait.boundingBox())!, heading: (await heading.boundingBox())! };
  expect(wide.portrait.x + wide.portrait.width, 'portrait right edge vs h1 left at 1280px').toBeLessThanOrEqual(
    wide.heading.x,
  );

  await page.setViewportSize({ width: 390, height: 844 });
  const narrow = { portrait: (await portrait.boundingBox())!, heading: (await heading.boundingBox())! };
  expect(narrow.portrait.y + narrow.portrait.height, 'portrait bottom vs h1 top at 390px').toBeLessThanOrEqual(
    narrow.heading.y,
  );

  await page.setViewportSize({ width: 1000, height: 800 });
  const edgeWide = { portrait: (await portrait.boundingBox())!, heading: (await heading.boundingBox())! };
  expect(edgeWide.portrait.x + edgeWide.portrait.width, 'portrait beside h1 at 1000px').toBeLessThanOrEqual(
    edgeWide.heading.x,
  );

  await page.setViewportSize({ width: 999, height: 800 });
  const edgeNarrow = { portrait: (await portrait.boundingBox())!, heading: (await heading.boundingBox())! };
  expect(edgeNarrow.portrait.y + edgeNarrow.portrait.height, 'portrait above h1 at 999px').toBeLessThanOrEqual(
    edgeNarrow.heading.y,
  );
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('about content is visible without JS', async ({ page }) => {
    const response = await page.goto(ROUTE);
    expect(response?.status(), 'the 404 page also has reveals, so require the real page').toBe(200);
    const reveals = await page.locator('[data-reveal]').all();
    expect(reveals.length).toBeGreaterThan(0);
    for (const reveal of reveals) {
      const opacity = await reveal.evaluate((element) => getComputedStyle(element).opacity);
      expect(opacity).toBe('1');
    }
  });
});
