/**
 * The masthead's day line (docs/design/decisions/masthead.md): one station for each bulletin a
 * day is due to have, in the order they run. Weekends have the two main bulletins only.
 */
import { BULLETIN_SLOTS } from '@cspnews/core';

export interface DayStation {
  slot: string;
  /** "18:30", Istanbul time. */
  time: string;
  /** The bulletin on screen. */
  here: boolean;
  /** Published already, so it can be opened. */
  out: boolean;
}

export function dayStations(
  date: string,
  here: string,
  published: readonly string[],
): DayStation[] {
  const weekday = new Date(`${date}T12:00:00+03:00`).getUTCDay();
  const weekend = weekday === 0 || weekday === 6;
  return BULLETIN_SLOTS.filter(
    // A side bulletin that did run on a weekend still gets its station.
    (slot) => slot.days === 'every-day' || !weekend || published.includes(slot.id),
  ).map((slot) => ({
    slot: slot.id,
    time: slot.time,
    here: slot.id === here,
    out: published.includes(slot.id),
  }));
}
