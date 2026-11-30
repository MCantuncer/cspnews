import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import {
  bitsApart,
  fingerprint,
  knownGraphicCheck,
  matchKnownGraphic,
  SAME_PICTURE_BITS,
  type KnownGraphic,
} from './fingerprint.js';

/** A small picture: a bright left half and a dark right half, or the other way round. */
async function halves(brightLeft: boolean, width = 120): Promise<Uint8Array> {
  const pixels = Buffer.alloc(width * 60 * 3);
  for (let y = 0; y < 60; y++) {
    for (let x = 0; x < width; x++) {
      const bright = x < width / 2 === brightLeft;
      pixels.fill(
        bright ? 230 : 20 + ((x * 7 + y * 3) % 40),
        (y * width + x) * 3,
        (y * width + x) * 3 + 3,
      );
    }
  }
  return sharp(pixels, { raw: { width, height: 60, channels: 3 } })
    .jpeg()
    .toBuffer();
}

describe('fingerprint', () => {
  it('finds the same picture after it is resized and recompressed', async () => {
    const a = await fingerprint(await halves(true));
    const b = await fingerprint(await halves(true, 240));
    expect(bitsApart(a, b)).toBeLessThanOrEqual(SAME_PICTURE_BITS);
  });

  it('tells different pictures apart', async () => {
    const a = await fingerprint(await halves(true));
    const b = await fingerprint(await halves(false));
    expect(bitsApart(a, b)).toBeGreaterThan(SAME_PICTURE_BITS);
  });

  it('counts differing bits', () => {
    expect(bitsApart('0000000000000000', '000000000000000f')).toBe(4);
    expect(bitsApart('ffffffffffffffff', 'ffffffffffffffff')).toBe(0);
  });
});

describe('known graphics', () => {
  const known: KnownGraphic[] = [{ hash: '00000000000000ff', note: 'Stock drawing' }];

  it('matches a fingerprint a few bits away', () => {
    expect(matchKnownGraphic('00000000000000fe', known)?.note).toBe('Stock drawing');
    expect(matchKnownGraphic('ffff0000000000ff', known)).toBeUndefined();
  });

  it('lets a picture it cannot read through', async () => {
    expect(await knownGraphicCheck(known)(new Uint8Array([1, 2, 3]))).toBeUndefined();
  });

  it('keeps a valid list in data/not-photos.json', () => {
    const list = JSON.parse(
      readFileSync(join(import.meta.dirname, '../../../data/not-photos.json'), 'utf8'),
    ) as KnownGraphic[];
    expect(list.length).toBeGreaterThan(0);
    for (const graphic of list) {
      expect(graphic.hash).toMatch(/^[0-9a-f]{16}$/);
      expect(graphic.note.length).toBeGreaterThan(0);
    }
  });
});
