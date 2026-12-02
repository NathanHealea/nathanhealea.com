import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseFrontmatter } from '@astrojs/internal-helpers/frontmatter';
import { chromium } from '@playwright/test';

const root = resolve(import.meta.dirname, '..');
const source = resolve(root, 'design/og-default.html');
const output = resolve(root, 'public/og-default.png');
const about = parseFrontmatter(readFileSync(resolve(root, 'src/content/about/about.md'), 'utf8')).frontmatter;

for (const field of ['name', 'headline']) {
	if (typeof about[field] !== 'string' || about[field].trim() === '') {
		throw new Error(`src/content/about/about.md has no ${field}; the share image needs it.`);
	}
}

const browser = await chromium.launch();
try {
	const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
	const external = [];
	page.on('request', (request) => {
		if (!request.url().startsWith('file:')) external.push(request.url());
	});
	await page.goto(pathToFileURL(source).href);
	await page.evaluate(
		(values) => {
			for (const [field, value] of Object.entries(values)) {
				document.querySelector(`[data-field="${field}"]`).textContent = value;
			}
		},
		{ name: about.name, headline: about.headline },
	);
	await page.evaluate(() => document.fonts.ready);
	const geist = await page.evaluate(() => document.fonts.check('600 84px Geist'));
	if (!geist) throw new Error('Geist did not load from public/fonts/.');
	if (external.length > 0) throw new Error(`The share image made external requests: ${external.join(', ')}`);
	await page.screenshot({ path: output });
	console.log(`Wrote ${output}`);
} finally {
	await browser.close();
}
