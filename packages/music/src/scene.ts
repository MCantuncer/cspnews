import { z } from 'zod';

/**
 * The Indie Dance scene (data/indie-scene.json): the artists and labels that make Indie Dance as
 * the scene and Beatport use the word in 2026. Can, 29 November 2026: the picks were "dance" or
 * "disco", not Indie Dance. A list of the week's best-selling Indie Dance on Bandcamp also brings
 * in disco edits, melodic house and Latin remixes, so a new Indie Dance pick needs an artist or a
 * label from this list as well (docs/music.md, "Indie Dance").
 */

const text = (max: number) => z.string().trim().min(1).max(max);

export const SceneSchema = z
  .object({
    about: text(600),
    sources: z.array(z.object({ name: text(160), url: z.url() }).strict()).min(1),
    artists: z.array(text(80)).min(1),
    labels: z.array(text(80)).min(1),
  })
  .strict();
export type Scene = z.infer<typeof SceneSchema>;

export function parseScene(input: unknown): Scene {
  return SceneSchema.parse(input);
}

/** "Iñigo Vontier" and "inigo vontier", "Ran$om Note" and "ransom note" are the same name. */
export const foldName = (name: string) =>
  name
    .normalize('NFKD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/ø/gi, 'o')
    .toLowerCase()
    .replace(/\$/g, 's')
    .replace(/[^a-z0-9&]+/g, ' ')
    .trim();

/** "Borusiade, Moderna", "Echo & Red Axes", "X feat. Y": every name in a credit. */
export function creditNames(credit: string): string[] {
  return credit
    .split(/\s*(?:,|\bfeat\.?|\bfeaturing\b|\bft\.?|\bx\b|\bvs\.?)\s*/i)
    .map((name) => name.trim())
    .filter(Boolean);
}

/** The scene name the song's artists or label match, or undefined when none does. */
export function sceneMatch(
  scene: Scene,
  song: { artists: readonly string[]; label?: string | undefined },
): string | undefined {
  const artists = new Map(scene.artists.map((name) => [foldName(name), name]));
  for (const credit of song.artists) {
    for (const name of [credit, ...creditNames(credit), ...credit.split(/\s+&\s+/)]) {
      const found = artists.get(foldName(name));
      if (found) return found;
    }
  }
  if (song.label) {
    const label = foldName(song.label);
    const found = scene.labels.find((name) => foldName(name) === label);
    if (found) return found;
  }
  return undefined;
}
