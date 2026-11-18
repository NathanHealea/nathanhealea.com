import { describe, expect, it } from 'vitest';
import { initials } from '../../src/lib/about';

describe('initials', () => {
  it('initials takes the first letters of the first and last words', () => {
    expect(initials('Placeholder Name')).toBe('PN');
    expect(initials('Ada Byron Lovelace')).toBe('AL');
  });

  it('initials uppercases the letters', () => {
    expect(initials('jane doe')).toBe('JD');
  });

  it('initials returns one letter for a one-word name', () => {
    expect(initials('Cher')).toBe('C');
  });

  it('initials ignores surrounding and extra whitespace', () => {
    expect(initials('  Placeholder   Name  ')).toBe('PN');
  });
});
