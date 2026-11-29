/**
 * Even columns on the three-station layout (docs/design/decisions/type-ladder.md): a rough
 * measure of how tall a section is, so a light one can say more about each story.
 */

/** Rows a section takes: a lead with a photo is the tallest thing, a plain lead about half. */
export function sectionWeight(visuals: readonly string[]): number {
  return visuals.reduce(
    (sum, kind, index) => sum + (index === 0 ? (kind === 'photo' ? 9 : 4) : 2),
    0,
  );
}

/** True when a section is clearly lighter than the heaviest beside it. */
export function isRoomy(weight: number, all: readonly number[]): boolean {
  return Math.max(...all, 0) - weight >= 4;
}
