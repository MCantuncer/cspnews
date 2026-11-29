import { describe, expect, it } from 'vitest';

import { drawFigure, headCentre } from './break-figure';
import { LEVEL } from './breaks';

describe('drawFigure', () => {
  it('puts the face in the middle of a level head, a little below centre', () => {
    const figure = drawFigure(LEVEL);
    expect(figure.face.visible).toBe(true);
    expect(figure.face.x).toBeCloseTo(figure.head.x, 5);
    expect(figure.face.y).toBeGreaterThan(figure.head.y);
  });

  it('moves the face with a turn and a nod', () => {
    const level = drawFigure(LEVEL);
    expect(drawFigure({ ...LEVEL, yaw: 60 }).face.x).toBeGreaterThan(level.face.x + 20);
    expect(drawFigure({ ...LEVEL, yaw: -60 }).face.x).toBeLessThan(level.face.x - 20);
    expect(drawFigure({ ...LEVEL, pitch: 38 }).face.y).toBeGreaterThan(level.face.y + 10);
  });

  it('swings the head around the neck on a tilt', () => {
    expect(headCentre({ ...LEVEL, roll: 30 }).x).toBeGreaterThan(headCentre(LEVEL).x + 20);
    expect(headCentre({ ...LEVEL, roll: -30 }).x).toBeLessThan(headCentre(LEVEL).x - 20);
  });

  it('raises the shoulders and grows the breath ring', () => {
    const level = drawFigure(LEVEL);
    expect(drawFigure({ ...LEVEL, lift: 1 }).shoulders).not.toBe(level.shoulders);
    expect(drawFigure({ ...LEVEL, breath: 1 }).breath).toBeGreaterThan(level.breath);
  });

  it('draws path data only', () => {
    const figure = drawFigure({ ...LEVEL, yaw: 40, pitch: 20, roll: -10 });
    for (const path of [figure.meridian, figure.equator, figure.neck, figure.shoulders]) {
      expect(path).toMatch(/^M[\d.\s MLC-]+$/);
    }
  });
});
