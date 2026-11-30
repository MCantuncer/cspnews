import { existsSync, readFileSync, writeFileSync } from 'node:fs';

import sharp from 'sharp';

/**
 * Pictures we already know are not news photos: stock drawings, an outlet's banner graphic, a
 * TV studio frame. Outlets reuse them (the same seismograph drawing turns up on every
 * earthquake story), so each one is kept as a fingerprint in `data/not-photos.json`, and a
 * photo that matches one is never saved (docs/publishing.md, step 3).
 *
 * The fingerprint is a difference hash: the picture shrunk to 9 x 8 grey pixels, one bit per
 * pair of neighbours (is the left one brighter?). Resizing, recompressing and small crops
 * change only a few of its 64 bits, so two copies of a picture are a few bits apart, and two
 * different photos are usually more than twenty.
 */
export interface KnownGraphic {
  /** 16 hex digits. */
  readonly hash: string;
  /** What the picture is, for whoever reads the list. */
  readonly note: string;
}

/** Fingerprints this many bits apart or closer are the same picture. */
export const SAME_PICTURE_BITS = 6;

export async function fingerprint(bytes: Uint8Array): Promise<string> {
  const pixels = await sharp(bytes).greyscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer();
  let hash = 0n;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const left = pixels[y * 9 + x] ?? 0;
      const right = pixels[y * 9 + x + 1] ?? 0;
      hash = (hash << 1n) | (left > right ? 1n : 0n);
    }
  }
  return hash.toString(16).padStart(16, '0');
}

/** How many of the 64 bits differ. */
export function bitsApart(a: string, b: string): number {
  let rest = BigInt(`0x${a}`) ^ BigInt(`0x${b}`);
  let bits = 0;
  while (rest > 0n) {
    bits += Number(rest & 1n);
    rest >>= 1n;
  }
  return bits;
}

/** The known graphic a fingerprint matches, if any. */
export function matchKnownGraphic(
  hash: string,
  known: readonly KnownGraphic[],
): KnownGraphic | undefined {
  return known.find((graphic) => bitsApart(hash, graphic.hash) <= SAME_PICTURE_BITS);
}

export function readKnownGraphics(path: string): KnownGraphic[] {
  if (!existsSync(path)) return [];
  return JSON.parse(readFileSync(path, 'utf8')) as KnownGraphic[];
}

export function writeKnownGraphics(path: string, known: readonly KnownGraphic[]): void {
  writeFileSync(path, `${JSON.stringify(known, null, 2)}\n`);
}

/**
 * A check for savePhotos: the note of the known graphic the picture matches, or undefined for
 * a picture that is not on the list (or that sharp cannot read).
 */
export function knownGraphicCheck(
  known: readonly KnownGraphic[],
): (bytes: Uint8Array) => Promise<string | undefined> {
  return async (bytes) => {
    try {
      return matchKnownGraphic(await fingerprint(bytes), known)?.note;
    } catch {
      return undefined;
    }
  };
}
