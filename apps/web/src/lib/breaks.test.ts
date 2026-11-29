import { describe, expect, it } from 'vitest';

import {
  breakWords,
  countToday,
  fill,
  finish,
  freshState,
  holdLeft,
  isDue,
  LEVEL,
  localDay,
  moveLength,
  parseState,
  placeIn,
  poseAt,
  routineById,
  routineLength,
  ROUTINES,
  suggest,
} from './breaks';

const neck = routineById('neck');
const [nod] = neck.moves;
if (!nod) throw new Error('The neck routine has no moves');

describe('routines', () => {
  it('keeps every routine near one minute', () => {
    for (const routine of ROUTINES) {
      expect(routineLength(routine)).toBeGreaterThanOrEqual(30);
      expect(routineLength(routine)).toBeLessThanOrEqual(90);
    }
  });

  it('starts and ends every move level, with poses in time order', () => {
    for (const routine of ROUTINES) {
      for (const move of routine.moves) {
        expect(poseAt(move, 0)).toEqual(LEVEL);
        expect(poseAt(move, moveLength(move))).toEqual(LEVEL);
        const times = move.keys.map(([at]) => at);
        expect([...times].sort((a, b) => a - b)).toEqual(times);
      }
    }
  });

  it('never tips the head back or turns it further than is easy', () => {
    for (const routine of ROUTINES) {
      for (const move of routine.moves) {
        for (const [, pose] of move.keys) {
          expect(pose.pitch ?? 0).toBeGreaterThanOrEqual(0);
          expect(Math.abs(pose.yaw ?? 0)).toBeLessThanOrEqual(70);
          expect(Math.abs(pose.roll ?? 0)).toBeLessThanOrEqual(35);
        }
      }
    }
  });

  it('has words in both languages for every move', () => {
    for (const routine of ROUTINES) {
      for (const move of routine.moves) {
        expect(move.words.en.cue).not.toBe('');
        expect(move.words.tr.cue).not.toBe('');
      }
    }
  });
});

describe('poseAt', () => {
  it('eases between poses', () => {
    const half = poseAt(nod, 1.5);
    expect(half.pitch).toBeCloseTo(19, 0);
    expect(poseAt(nod, 5).pitch).toBe(38);
  });

  it('jumps between poses under reduced motion', () => {
    expect(poseAt(nod, 1).pitch).toBeGreaterThan(0);
    expect(poseAt(nod, 1, true).pitch).toBe(0);
    expect(poseAt(nod, 2, true).pitch).toBe(38);
  });
});

describe('holdLeft', () => {
  it('counts down a held pose and nothing else', () => {
    expect(holdLeft(nod, 1)).toBeNull();
    expect(holdLeft(nod, 3.2)).toBe(4);
    expect(holdLeft(nod, 6.5)).toBe(1);
    expect(holdLeft(nod, 8)).toBeNull();
  });
});

describe('placeIn', () => {
  it('finds the move and the time inside it', () => {
    expect(placeIn(neck, 0)).toEqual({ index: 0, within: 0 });
    expect(placeIn(neck, 12)).toEqual({ index: 1, within: 2 });
    expect(placeIn(neck, routineLength(neck))).toBeNull();
  });
});

describe('the reminder', () => {
  it('fills with reading time and is due when full', () => {
    const state = { ...freshState(), every: 30 as const, read: 15 * 60 };
    expect(fill(state)).toBe(0.5);
    expect(isDue(state)).toBe(false);
    expect(isDue({ ...state, read: 40 * 60 })).toBe(true);
    expect(fill({ ...state, read: 40 * 60 })).toBe(1);
  });

  it('stays empty when turned off', () => {
    const state = { ...freshState(), every: 0 as const, read: 99 * 60 };
    expect(fill(state)).toBe(0);
    expect(isDue(state)).toBe(false);
  });

  it('empties on a finished break and counts today only', () => {
    const now = new Date(2026, 10, 29, 15, 0);
    const day = localDay(now);
    const first = finish({ ...freshState(), read: 3000 }, 'neck', now, day);
    expect(first.read).toBe(0);
    expect(countToday(first, day)).toBe(1);
    const second = finish(first, 'eyes', now, day);
    expect(countToday(second, day)).toBe(2);
    expect(countToday(second, '2026-11-30')).toBe(0);
    expect(finish(second, 'neck', now, '2026-11-30').count).toBe(1);
  });

  it('reads stored state safely', () => {
    expect(parseState(null)).toEqual(freshState());
    expect(parseState('not json')).toEqual(freshState());
    const state = parseState(
      '{"every":30,"read":120,"day":"2026-11-29","count":2,"done":{"neck":"x","bad":"y"},"every2":1}',
    );
    expect(state).toEqual({
      every: 30,
      read: 120,
      day: '2026-11-29',
      count: 2,
      done: { neck: 'x' },
    });
    expect(parseState('{"every":17,"read":-5}')).toEqual(freshState());
  });
});

describe('suggest', () => {
  it('offers neck first, then a routine not yet done, then the oldest', () => {
    const state = freshState();
    expect(suggest(state)).toBe('neck');
    expect(suggest(state, 'neck')).toBe('shoulders');
    const all = {
      ...state,
      done: {
        neck: '2026-11-29T10:00Z',
        shoulders: '2026-11-29T08:00Z',
        eyes: '2026-11-29T09:00Z',
        breathe: '2026-11-29T11:00Z',
      },
    };
    expect(suggest(all)).toBe('shoulders');
    expect(suggest(all, 'shoulders')).toBe('eyes');
  });
});

describe('words', () => {
  it('counts the day’s breaks without pressure', () => {
    expect(breakWords('en').doneCount(1)).toBe('Your first break today.');
    expect(breakWords('en').doneCount(2)).toBe('Your second break today.');
    expect(breakWords('en').doneCount(7)).toBe('Break 7 today.');
    expect(breakWords('tr').doneCount(2)).toBe('Bugünkü 2. molan.');
  });
});
