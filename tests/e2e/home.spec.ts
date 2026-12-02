import { readdirSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { parseFrontmatter } from '@astrojs/internal-helpers/frontmatter';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { aboutFacts, initials } from '../../src/lib/about';
import { homeCopy, homeSections } from '../../src/lib/home';
import { expectNoA11yViolations } from './helpers/a11y';

const ROUTE = '/';
const ABOUT_FILE = resolve(import.meta.dirname, '../../src/content/about/about.md');
const EXPERIENCE_DIR = resolve(import.meta.dirname, '../../src/content/experience');
const PROJECTS_DIR = resolve(import.meta.dirname, '../../src/content/projects');

interface About {
  name: string;
  headline: string;
  tagline: string;
  location: string;
  social: { label: string; url: string }[];
  education: { school: string; credential: string; year?: number }[];
  resume?: string;
  body: string;
}

interface Role {
  company: string;
  title: string;
  start: string;
  end?: string;
}

interface Project {
  slug: string;
  title: string;
  featured?: boolean;
  order?: number;
}

function readAbout(): About {
  const { frontmatter, content } = parseFrontmatter(readFileSync(ABOUT_FILE, 'utf8'));
  return { ...(frontmatter as Omit<About, 'body'>), body: content.trim() };
}

function readRoles(): Role[] {
  return readdirSync(EXPERIENCE_DIR)
    .filter((file) => file.endsWith('.md'))
    .map((file) => parseFrontmatter(readFileSync(resolve(EXPERIENCE_DIR, file), 'utf8')).frontmatter as Role);
}

function readProjects(): Project[] {
  return readdirSync(PROJECTS_DIR)
    .filter((file) => file.endsWith('.md'))
    .map((file) => ({
      ...(parseFrontmatter(readFileSync(resolve(PROJECTS_DIR, file), 'utf8')).frontmatter as Omit<Project, 'slug'>),
      slug: basename(file, '.md'),
    }));
}

// Mirrors sortExperience: start descending, then open roles first, then end descending.
function newestFirst(roles: Role[]): Role[] {
  const desc = (a: string, b: string) => (a < b ? 1 : a > b ? -1 : 0);
  return [...roles].sort((a, b) => {
    if (a.start !== b.start) return desc(a.start, b.start);
    if (a.end === b.end) return 0;
    if (a.end === undefined) return -1;
    if (b.end === undefined) return 1;
    return desc(a.end, b.end);
  });
}

// Mirrors getFeaturedProjects: list order (order ascending, unset last, then title), featured only.
function featuredInOrder(projects: Project[]): Project[] {
  return [...projects]
    .sort((a, b) => {
      const aOrder = a.order ?? Number.POSITIVE_INFINITY;
      const bOrder = b.order ?? Number.POSITIVE_INFINITY;
      if (aOrder !== bOrder) return aOrder - bOrder;
      return a.title.localeCompare(b.title, 'en', { sensitivity: 'base' });
    })
    .filter((project) => project.featured === true);
}

function hero(page: Page): Locator {
  return page.locator('main .hero');
}

async function motionDurations(locator: Locator): Promise<string[]> {
  return locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return [...style.transitionDuration.split(','), ...style.animationDuration.split(',')].map((value) =>
      value.trim(),
    );
  });
}

async function settleAnimations(page: Page): Promise<void> {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity)
        .map((animation) => animation.finished),
    ),
  );
}

test('home shows the hero', async ({ page }) => {
  const about = readAbout();
  expect(about.resume, 'this test covers the unset-résumé case').toBeUndefined();
  expect(featuredInOrder(readProjects()).length, 'a featured placeholder project').toBeGreaterThan(0);

  await page.goto(ROUTE);
  const main = page.locator('main');

  await expect(page.locator('h1')).toHaveCount(1);
  await expect(hero(page)).toHaveCount(1);
  await expect(hero(page).locator('h1')).toHaveText(about.name);
  await expect(hero(page).getByText(about.headline)).toBeVisible();
  await expect(hero(page).getByText(about.location)).toBeVisible();
  await expect(hero(page).getByText(about.tagline, { exact: true })).toBeVisible();

  const viewWork = hero(page).getByRole('link', { name: homeCopy.viewWork, exact: true });
  await expect(viewWork).toHaveCount(1);
  await expect(viewWork).toHaveAttribute('href', '#work');

  await expect(main.getByRole('link', { name: /résumé|resume/i })).toHaveCount(0);
});

test('hero window says sample data at every width', async ({ page }) => {
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(ROUTE);
    const sampleWindow = hero(page).locator('.window');
    await expect(sampleWindow, `${width}px`).toHaveCount(1);
    await expect(sampleWindow.getByText(homeCopy.sampleData, { exact: true }), `${width}px`).toBeVisible();
    const float = hero(page).locator('[data-float]');
    if (width < 720) await expect(float, `${width}px float card`).toBeHidden();
    else await expect(float, `${width}px float card`).toBeVisible();
  }

  const lastHeroLink = hero(page).locator('a, button').last();
  await expect(lastHeroLink, 'with no résumé, the accent link is the last hero control').toHaveAccessibleName(
    homeCopy.viewWork,
  );
  await lastHeroLink.focus();
  await expect(lastHeroLink).toBeFocused();
  await page.keyboard.press('Tab');

  const landing = await page.evaluate(() => {
    const active = document.activeElement;
    return {
      tag: active?.tagName,
      inWindow: active?.closest('.window') !== null,
      inWork: active?.closest('#work') !== null,
    };
  });
  expect(landing.inWindow, 'focus skipped the window').toBe(false);
  expect(landing, 'focus lands on a link in the next section').toEqual({ tag: 'A', inWindow: false, inWork: true });
});

test('home shows selected work', async ({ page }) => {
  const featured = featuredInOrder(readProjects());
  expect(featured.length, 'a featured placeholder project').toBeGreaterThan(0);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(ROUTE);
  const work = page.locator('#work');

  await expect(work).toHaveCount(1);
  await expect(work.getByRole('heading', { level: 2, name: homeCopy.workHeading, exact: true })).toHaveCount(1);
  const cards = work.locator('article');
  await expect(cards).toHaveCount(featured.length);
  await expect(cards.locator('h3')).toHaveText(featured.map((project) => project.title));

  const allProjects = work.getByRole('link', { name: homeCopy.allProjects, exact: true });
  await expect(allProjects).toHaveCount(1);
  await expect(allProjects).toHaveAttribute('href', '/projects/');

  // The cards' parent is the grid; its resolved track list gives the column count even with one card.
  const grid = cards.first().locator('xpath=..');
  const columns = () =>
    grid.evaluate((element) => {
      const style = getComputedStyle(element);
      return style.display === 'grid' ? style.gridTemplateColumns.split(' ').filter(Boolean).length : 0;
    });
  expect(await columns(), 'columns at 1440px').toBe(2);

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await columns(), 'columns at 390px').toBe(1);
});

test('home heading outline nests project titles', async ({ page }) => {
  const titles = featuredInOrder(readProjects()).map((project) => project.title);
  expect(titles.length, 'a featured placeholder project').toBeGreaterThan(0);

  await page.goto(ROUTE);
  const outline = await page
    .locator('main')
    .locator('h1, h2, h3')
    .evaluateAll((headings) =>
      headings.map((heading) => ({ tag: heading.tagName, text: heading.textContent?.replace(/\s+/g, ' ').trim() })),
    );

  const workIndex = outline.findIndex((heading) => heading.tag === 'H2' && heading.text === homeCopy.workHeading);
  expect(workIndex, 'the "Selected work" h2').toBeGreaterThanOrEqual(0);
  const nextH2 = outline.findIndex((heading, index) => index > workIndex && heading.tag === 'H2');
  const workEnd = nextH2 === -1 ? outline.length : nextH2;
  const underWork = outline.slice(workIndex + 1, workEnd);
  for (const title of titles) {
    expect(underWork, title).toContainEqual({ tag: 'H3', text: title });
  }

  const workH2s = await page.locator('#work h2').allTextContents();
  for (const title of titles) {
    expect(workH2s.map((text) => text.trim()), title).not.toContain(title);
  }
});

test('home shows recent experience', async ({ page }) => {
  const expected = newestFirst(readRoles())
    .slice(0, 3)
    .map((role) => `${role.title} at ${role.company}`);
  expect(expected.length).toBeGreaterThan(0);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(ROUTE);
  const experience = page.locator('#experience');

  await expect(experience).toHaveCount(1);
  const heading = experience.getByRole('heading', { level: 2, name: homeCopy.experienceHeading, exact: true });
  await expect(heading).toHaveCount(1);
  await expect(experience.locator('article')).toHaveCount(expected.length);
  await expect(experience.locator('article h3')).toHaveText(expected);
  await expect(experience.locator('details')).toHaveCount(0);

  const allExperience = experience.getByRole('link', { name: homeCopy.allExperience, exact: true });
  await expect(allExperience).toHaveCount(1);
  await expect(allExperience).toHaveAttribute('href', '/experience/');

  // The heading column is the nearest ancestor of the h2 that also holds the "All experience" link.
  const headingColumn = heading.locator(
    `xpath=ancestor::*[.//a[normalize-space()="${homeCopy.allExperience}"]][1]`,
  );
  await expect(headingColumn).toHaveCount(1);
  const position = await headingColumn.evaluate((element) => getComputedStyle(element).position);
  expect(position, 'heading column at 1440px').toBe('sticky');
});

test('home shows the about block', async ({ page }) => {
  const about = readAbout();
  const facts = aboutFacts(about.location, about.education);
  const basedIn = facts.find((fact) => fact.term === 'Based in');
  expect(basedIn, 'a "Based in" fact').toBeDefined();

  await page.goto(ROUTE);
  const section = page.locator('#about');

  await expect(section).toHaveCount(1);
  await expect(section.getByRole('heading', { level: 2, name: homeCopy.aboutHeading, exact: true })).toHaveCount(1);

  const portrait = section.getByText(initials(about.name), { exact: true });
  await expect(portrait).toBeVisible();
  const hiddenFromAT = await portrait.evaluate((element) => element.closest('[aria-hidden="true"]') !== null);
  expect(hiddenFromAT, 'initials sit inside aria-hidden="true"').toBe(true);

  await expect(section.getByText(about.body, { exact: true })).toBeVisible();

  const renderedFacts = await section.locator('dl dt').evaluateAll((terms) =>
    terms.map((term) => [
      term.textContent?.trim(),
      term.nextElementSibling?.tagName === 'DD' ? term.nextElementSibling.textContent?.trim() : undefined,
    ]),
  );
  expect(renderedFacts).toContainEqual([basedIn!.term, basedIn!.value]);

  const more = section.getByRole('link', { name: homeCopy.moreAboutMe, exact: true });
  await expect(more).toHaveCount(1);
  await expect(more).toHaveAttribute('href', '/about/');
});

test('home shows contact links', async ({ page }) => {
  const { social } = readAbout();
  expect(social.length, 'a placeholder social entry').toBeGreaterThan(0);

  await page.goto(ROUTE);
  const contact = page.locator('#contact');

  await expect(contact).toHaveCount(1);
  await expect(contact.getByRole('heading', { level: 2, name: homeCopy.contactHeading, exact: true })).toHaveCount(1);
  await expect(contact.getByRole('link')).toHaveCount(social.length);
  for (const { label, url } of social) {
    const link = contact.getByRole('link', { name: label, exact: true });
    await expect(link, label).toHaveText(label);
    await expect(link, label).toHaveAttribute('href', url);
    const primary = url.startsWith('mailto:');
    await expect(link, label).toHaveClass(primary ? /\bprimary\b/ : /\bghost\b/);
    await expect(link, label).not.toHaveClass(primary ? /\bghost\b/ : /\bprimary\b/);
  }
});

test('home is accessible and reflows', async ({ page }) => {
  await page.goto(ROUTE);
  await expect(hero(page)).toHaveCount(1);
  await expectNoA11yViolations(page);

  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(ROUTE);
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('home is accessible and reflows: section headings visible', async ({ page }) => {
    const about = readAbout();
    const { sections } = homeSections(featuredInOrder(readProjects()), about.social);
    const headingFor = {
      work: homeCopy.workHeading,
      experience: homeCopy.experienceHeading,
      about: homeCopy.aboutHeading,
      contact: homeCopy.contactHeading,
    } as const;

    const response = await page.goto(ROUTE);
    expect(response?.status()).toBe(200);
    await settleAnimations(page);

    for (const section of sections) {
      const heading = page
        .locator(`#${section}`)
        .getByRole('heading', { level: 2, name: headingFor[section], exact: true });
      await expect(heading, section).toBeVisible();
      const opacity = await heading.evaluate((element) => {
        let product = 1;
        for (let node: Element | null = element; node; node = node.parentElement) {
          product *= Number(getComputedStyle(node).opacity);
        }
        return product;
      });
      expect(opacity, section).toBe(1);
    }
  });
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('home is accessible and reflows: nothing animates', async ({ page }) => {
    await page.goto(ROUTE);
    await expect(hero(page)).toHaveCount(1);

    const reveals = await page.locator('main [data-reveal]').all();
    expect(reveals.length).toBeGreaterThan(0);
    const targets = [hero(page), hero(page).locator('h1'), hero(page).locator('.window'), ...reveals];
    for (const target of targets) {
      for (const duration of await motionDurations(target)) {
        expect(duration).toBe('0s');
      }
    }

    const running = await page.evaluate(
      () => document.getAnimations().filter((animation) => animation.playState === 'running').length,
    );
    expect(running).toBe(0);
  });
});
