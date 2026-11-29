import { describe, expect, it } from 'vitest';

import { isRoomy, sectionWeight } from './balance';

describe('even columns', () => {
  it('weighs a photo lead above a plain one', () => {
    expect(sectionWeight(['photo', 'photo', 'none'])).toBe(13);
    expect(sectionWeight(['none'])).toBe(4);
    expect(sectionWeight([])).toBe(0);
  });

  it('calls a section roomy only when it is clearly lighter than the heaviest', () => {
    const weights = [13, 4, 11];
    expect(weights.map((w) => isRoomy(w, weights))).toEqual([false, true, false]);
  });

  it('leaves even sections alone', () => {
    expect(isRoomy(11, [11, 11, 13])).toBe(false);
  });
});
