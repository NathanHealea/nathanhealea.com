import { describe, expect, it } from 'vitest';
import { aboutFacts, initials } from '../../src/lib/about';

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

describe('aboutFacts', () => {
  it('lists where the person is based and what they studied first', () => {
    expect(
      aboutFacts('Placeholder City', [
        { school: 'Placeholder University', credential: 'Placeholder Degree', year: 2014 },
        { school: 'Second School', credential: 'Second Credential' },
      ]),
    ).toEqual([
      { term: 'Based in', value: 'Placeholder City' },
      { term: 'Studied', value: 'Placeholder Degree, Placeholder University' },
    ]);
  });

  it('omits Studied when there is no education', () => {
    expect(aboutFacts('Placeholder City', [])).toEqual([{ term: 'Based in', value: 'Placeholder City' }]);
  });

  it('omits Based in when the location is blank', () => {
    expect(aboutFacts('', [])).toEqual([]);
  });
});
