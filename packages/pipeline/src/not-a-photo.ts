/**
 * Adds a picture to the list of known graphics (fingerprint.ts), so it is never saved as a
 * story photo again:
 *
 *   pnpm --filter @cspnews/pipeline not-a-photo "$PWD/data/bulletins/media/<story id>.jpg" "<what it is>"
 *
 * Run it whenever a photo is dropped by hand because it is a drawing, a banner, a stock image
 * or a TV frame, before deleting the file.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import {
  fingerprint,
  matchKnownGraphic,
  readKnownGraphics,
  writeKnownGraphics,
} from './fingerprint.js';

const [file, note, list = resolve(process.cwd(), '../../data/not-photos.json')] =
  process.argv.slice(2);
if (!file || !note) {
  console.error('Usage: not-a-photo <absolute path to the picture> "<what it is>"');
  process.exit(1);
}

const known = readKnownGraphics(list);
const hash = await fingerprint(readFileSync(resolve(file)));
const match = matchKnownGraphic(hash, known);
if (match) {
  console.log(`Already on the list as "${match.note}".`);
} else {
  writeKnownGraphics(list, [...known, { hash, note }]);
  console.log(`Added ${hash}: ${note}`);
}
