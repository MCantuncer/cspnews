import { describe, expect, it } from 'vitest';

import { dayStations } from './day-stations';

describe('dayStations', () => {
  it('gives a weekday its four bulletins in running order', () => {
    const stations = dayStations('2026-11-27', 'midday', ['morning', 'midday']);
    expect(stations.map((s) => s.time)).toEqual(['07:30', '12:30', '18:30', '22:30']);
    expect(stations.map((s) => s.out)).toEqual([true, true, false, false]);
    expect(stations.filter((s) => s.here).map((s) => s.slot)).toEqual(['midday']);
  });

  it('gives a weekend its two main bulletins', () => {
    const stations = dayStations('2026-11-28', 'evening', ['morning', 'evening']);
    expect(stations.map((s) => s.slot)).toEqual(['morning', 'evening']);
  });

  it('keeps a side bulletin that did run on a weekend', () => {
    const stations = dayStations('2026-11-29', 'late', ['morning', 'evening', 'late']);
    expect(stations.map((s) => s.slot)).toEqual(['morning', 'evening', 'late']);
  });
});
