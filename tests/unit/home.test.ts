import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contactLinks, homeCopy, homeSections, recentRoles, workHref } from '../../src/lib/home';

const voicePath = resolve(import.meta.dirname, '../../design/VOICE.md');

function role(id: string, start: string, end?: string) {
  return { id, data: end === undefined ? { start } : { start, end } };
}

function project(id: string) {
  return { id, data: { title: `Project ${id}`, featured: true } };
}

const email = { label: 'Email', url: 'mailto:placeholder@example.com' };
const github = { label: 'GitHub', url: 'https://github.com/placeholder' };
const linkedin = { label: 'LinkedIn', url: 'https://www.linkedin.com/in/placeholder' };

// Strips VOICE's parenthetical notes and quotes, so `solutions (as a noun for work)` becomes `solutions`.
function bannedWords(): string[] {
  const line = readFileSync(voicePath, 'utf8')
    .split('\n')
    .find((entry) => entry.trim().startsWith('- BANNED:'));
  if (line === undefined) throw new Error('No BANNED line in design/VOICE.md');
  return line
    .replace(/^.*BANNED:/, '')
    .replace(/\([^)]*\)/g, '')
    .split(',')
    .map((word) => word.replace(/"/g, '').trim().toLowerCase())
    .filter((word) => word.length > 0);
}

// A capital is allowed only at the start of a sentence or on the pronoun I and its contractions.
function isSentenceCase(text: string): boolean {
  return text.split(/(?<=[.?])\s+/).every((sentence) => {
    const [first, ...rest] = sentence.split(/\s+/);
    if (!/^[A-Z]/.test(first)) return false;
    return rest.every((word) => !/^[A-Z]/.test(word) || /^I('|$)/.test(word));
  });
}

describe('recentRoles', () => {
  it('recentRoles takes the newest three', () => {
    const five = [
      role('fifth', '2024-01'),
      role('fourth', '2022-01', '2023-12'),
      role('third', '2020-01', '2021-12'),
      role('second', '2018-01', '2019-12'),
      role('first', '2016-01', '2017-12'),
    ];
    const snapshot = five.map((entry) => entry.id);

    expect(recentRoles(five).map((entry) => entry.id)).toEqual(['fifth', 'fourth', 'third']);
    expect(five.map((entry) => entry.id)).toEqual(snapshot);

    const two = [role('newer', '2022-01'), role('older', '2019-01', '2021-12')];
    expect(recentRoles(two).map((entry) => entry.id)).toEqual(['newer', 'older']);
  });
});

describe('homeSections', () => {
  it('homeSections omits empty work and contact', () => {
    expect(homeSections([project('a')], [email])).toEqual({
      sections: ['work', 'experience', 'about', 'contact'],
      showContact: true,
    });

    expect(homeSections([], [email]).sections).not.toContain('work');

    const noContact = homeSections([project('a')], []);
    expect(noContact.sections).not.toContain('contact');
    expect(noContact.showContact).toBe(false);
  });
});

describe('contactLinks', () => {
  it('contactLinks puts email first', () => {
    expect(contactLinks([github, email, linkedin])).toEqual([
      { ...email, primary: true },
      { ...github, primary: false },
      { ...linkedin, primary: false },
    ]);

    expect(contactLinks([linkedin, github])).toEqual([
      { ...linkedin, primary: false },
      { ...github, primary: false },
    ]);
  });
});

describe('workHref', () => {
  it('workHref falls back to projects', () => {
    expect(workHref([project('a')])).toBe('#work');
    expect(workHref([])).toBe('/projects/');
  });
});

describe('homeCopy', () => {
  it('home copy follows voice', () => {
    expect(homeCopy).toEqual({
      viewWork: 'View selected work',
      workHeading: 'Selected work',
      allProjects: 'All projects',
      experienceHeading: 'Experience',
      allExperience: 'All experience',
      aboutHeading: 'About',
      moreAboutMe: 'More about me',
      contactHeading: "Let's talk.",
      contactLede: 'Have a role, a project, or a question about accessibility in your stack? Send me a note.',
      getInTouch: 'Get in touch',
      sampleData: 'Sample data',
    });

    const banned = bannedWords();
    expect(banned).toContain('leverage');
    expect(banned).toContain('i love');

    for (const text of Object.values(homeCopy)) {
      expect(isSentenceCase(text), `sentence case: ${text}`).toBe(true);
      expect(text, 'no exclamation mark').not.toContain('!');
      expect(text, 'no em dash').not.toContain('—');
      for (const word of banned) {
        expect(new RegExp(`\\b${word}\\b`, 'i').test(text), `banned "${word}" in: ${text}`).toBe(false);
      }
    }
  });
});
