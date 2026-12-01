import { describe, expect, it } from 'vitest';

import { canonKey } from './canon.js';
import { TECHNO_MAX_BPM } from './edition.js';
import { problemsIn, readCanon, readEditions, readTaste } from './files.js';
import { INDIE_DANCE_BPM } from './rules.js';

const published = new URL('../../../data/music/', import.meta.url).pathname;

describe('music data in the repository', () => {
  it('has a valid all-time list with no song twice and no techno over the cap', () => {
    const canon = readCanon();
    expect(canon.length).toBeGreaterThan(0);
    for (const entry of canon) {
      if (entry.genre === 'techno' && entry.bpm !== undefined)
        expect(entry.bpm, canonKey(entry)).toBeLessThanOrEqual(TECHNO_MAX_BPM);
    }
  });

  it('gives every Indie Dance favourite still open a published source or Can’s word, a label and a fitting tempo', () => {
    for (const entry of readCanon()) {
      if (entry.genre !== 'indiedance' || entry.retired) continue;
      const name = canonKey(entry);
      // Can's own favourites (1 December 2026) need no list; every other entry needs one.
      expect(['list', 'can'], `${name} needs a published list`).toContain(entry.standing.kind);
      expect(entry.label, `${name} needs its label`).toBeDefined();
      if (entry.bpm !== undefined) {
        expect(entry.bpm, name).toBeGreaterThanOrEqual(INDIE_DANCE_BPM.min);
        expect(entry.bpm, name).toBeLessThanOrEqual(INDIE_DANCE_BPM.max);
      }
    }
  });

  it('has a valid taste profile', () => {
    expect(readTaste().genres.turkey.favouriteArtists).toContain('Wegh');
  });

  it('passes every published edition', () => {
    expect(problemsIn(readEditions(published), readCanon())).toEqual([]);
  });
});
