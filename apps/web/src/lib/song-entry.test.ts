import { describe, expect, it } from 'vitest';

import { songTodayLine } from './song-entry';

const named = { guesses: ['x'], solvedOn: 0 };
const open = { guesses: [] };

describe('the song game row in Contents', () => {
  it('keeps its first words before any guess', () => {
    expect(songTodayLine({ easy: { kind: 'new' }, hard: { kind: 'new' } }, 'en')).toBeUndefined();
  });

  it('says what is left, the score once a level is done, and both scores at the end', () => {
    const playing = { kind: 'playing', rounds: [named, open, open, open] } as const;
    const done = (points: number) => ({ kind: 'done', points, rounds: [named] }) as const;
    expect(songTodayLine({ easy: playing, hard: { kind: 'new' } }, 'en')).toBe(
      '3 songs left in Rookie.',
    );
    expect(songTodayLine({ easy: done(340), hard: { kind: 'new' } }, 'tr')).toBe(
      'Çaylak: 340 puan. Sırada Usta.',
    );
    expect(songTodayLine({ easy: done(340), hard: playing }, 'en')).toBe('Rookie: 340 points.');
    expect(songTodayLine({ easy: done(340), hard: done(180) }, 'tr')).toBe('Bugün 340 + 180 puan.');
  });
});
