import { describe, expect, it } from 'vitest';

import { readCanon, readScene } from './files.js';
import { creditNames, foldName, sceneMatch } from './scene.js';
import { canonKey, pickable } from './canon.js';

describe('Indie Dance scene', () => {
  const scene = readScene();

  it('folds accents, the dollar sign and case', () => {
    expect(foldName('Iñigo Vontier')).toBe(foldName('inigo vontier'));
    expect(foldName('Ran$om Note')).toBe('ransom note');
    expect(foldName('Yør Kultura')).toBe('yor kultura');
  });

  it('splits a credit into names', () => {
    expect(creditNames('Borusiade, Moderna feat. Someone')).toEqual([
      'Borusiade',
      'Moderna',
      'Someone',
    ]);
  });

  it('matches a scene artist anywhere in the credit, or the label', () => {
    expect(sceneMatch(scene, { artists: ['Echo & Red Axes'] })).toBe('Red Axes');
    expect(sceneMatch(scene, { artists: ['Dan Solo', 'Inigo Vontier'] })).toBe('Iñigo Vontier');
    expect(sceneMatch(scene, { artists: ['New Name'], label: 'Disco Halal' })).toBe('Disco Halal');
    expect(sceneMatch(scene, { artists: ['Psychemagik'], label: 'Psychemagik' })).toBeUndefined();
  });

  it('keeps at least 12 Indie Dance favourites that can still be picked', () => {
    const open = readCanon().filter(
      (entry) => entry.genre === 'indiedance' && pickable(entry, '2026-11-30'),
    );
    expect(open.length, open.map(canonKey).join(', ')).toBeGreaterThanOrEqual(12);
    for (const entry of open) {
      if (entry.bpm !== undefined) {
        expect(entry.bpm, canonKey(entry)).toBeGreaterThanOrEqual(108);
        expect(entry.bpm, canonKey(entry)).toBeLessThanOrEqual(130);
      }
    }
  });
});
