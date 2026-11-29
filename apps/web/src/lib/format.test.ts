import { describe, expect, it } from 'vitest';

import { formatShortWeekday } from './format';

describe('formatShortWeekday', () => {
  const week = [23, 24, 25, 26, 27, 28, 29].map((day) => `2026-11-${String(day)}T12:00:00+03:00`);

  it('gives every day of a Turkish week its own short name', () => {
    const names = week.map((iso) => formatShortWeekday(iso, 'tr'));
    expect(names).toEqual(['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']);
    expect(new Set(names).size).toBe(7);
  });

  it('keeps the English short names', () => {
    expect(week.map((iso) => formatShortWeekday(iso, 'en'))).toEqual([
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
      'Sun',
    ]);
  });

  it('reads the day in Istanbul, not in UTC', () => {
    expect(formatShortWeekday('2026-11-28T22:30:00Z', 'tr')).toBe('Paz');
  });
});
