import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { resumeLinkInfo } from '../../src/lib/resume';

describe('resumeLinkInfo', () => {
  let publicDir: string;

  beforeEach(() => {
    publicDir = mkdtempSync(join(tmpdir(), 'resume-'));
  });

  afterEach(() => {
    rmSync(publicDir, { recursive: true, force: true });
  });

  it('resumeLinkInfo returns null when resume is unset', () => {
    expect(resumeLinkInfo(undefined, publicDir)).toBeNull();
  });

  it('resumeLinkInfo throws naming the site path when the file is missing', () => {
    expect(() => resumeLinkInfo('/missing.pdf', publicDir)).toThrow('/missing.pdf');
  });

  it('resumeLinkInfo reports the format and size of a present file', () => {
    writeFileSync(join(publicDir, 'resume.pdf'), Buffer.alloc(92 * 1024));

    expect(resumeLinkInfo('/resume.pdf', publicDir)).toEqual({ format: 'PDF', sizeKb: 92 });
  });

  it('resumeLinkInfo rounds the size up to the next kilobyte', () => {
    writeFileSync(join(publicDir, 'one-byte.pdf'), Buffer.alloc(1));
    writeFileSync(join(publicDir, 'exact.pdf'), Buffer.alloc(1024));
    writeFileSync(join(publicDir, 'over.pdf'), Buffer.alloc(1025));

    expect(resumeLinkInfo('/one-byte.pdf', publicDir)?.sizeKb).toBe(1);
    expect(resumeLinkInfo('/exact.pdf', publicDir)?.sizeKb).toBe(1);
    expect(resumeLinkInfo('/over.pdf', publicDir)?.sizeKb).toBe(2);
  });

  it('resumeLinkInfo throws when the path leaves the public directory', () => {
    const outside = mkdtempSync(join(tmpdir(), 'resume-outside-'));
    try {
      writeFileSync(join(outside, 'secret.pdf'), Buffer.alloc(10));
      const escape = `/../${basename(outside)}/secret.pdf`;
      expect(() => resumeLinkInfo(escape, publicDir)).toThrow(escape);
    } finally {
      rmSync(outside, { recursive: true, force: true });
    }
  });

  it('resumeLinkInfo throws when the path is a directory', () => {
    mkdirSync(join(publicDir, 'docs'));
    expect(() => resumeLinkInfo('/docs', publicDir)).toThrow('/docs');
    expect(() => resumeLinkInfo('/', publicDir)).toThrow('/');
  });

  it('resumeLinkInfo throws when a directory is named like a file', () => {
    mkdirSync(join(publicDir, 'dir.pdf'));
    expect(() => resumeLinkInfo('/dir.pdf', publicDir)).toThrow('/dir.pdf');
  });

  it('resumeLinkInfo throws when the file has no extension', () => {
    writeFileSync(join(publicDir, 'resume'), Buffer.alloc(10));
    expect(() => resumeLinkInfo('/resume', publicDir)).toThrow('/resume');
  });
});
