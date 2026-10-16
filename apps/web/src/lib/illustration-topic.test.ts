import { readdirSync, readFileSync } from 'node:fs';

import { parseBulletin, type WrittenStory } from '@cspnews/core';
import { describe, expect, it } from 'vitest';

import { illustrationTopic } from './illustration-topic.js';

/** A story with the same short title, title and first summary line in both languages. */
function story(
  section: WrittenStory['section'],
  en: string,
  tr = en,
): Pick<WrittenStory, 'section' | 'versions'> {
  const version = (text: string) => ({
    shortTitle: text,
    title: text,
    summary: { what: text, why: '-', next: '-' },
  });
  return { section, versions: { en: version(en), tr: version(tr) } } as unknown as Pick<
    WrittenStory,
    'section' | 'versions'
  >;
}

describe('illustrationTopic', () => {
  it('picks the topic from either version', () => {
    expect(illustrationTopic(story('world', '7.4 quake shakes Aleutian Islands'))).toBe(
      'earthquake',
    );
    expect(
      illustrationTopic(
        story('turkey', 'Probe into İmamoğlu’s degree', 'İmamoğlu’nun diplomasına soruşturma'),
      ),
    ).toBe('court');
    expect(illustrationTopic(story('turkey', 'Kılıçdaroğlu against lifting Özel’s immunity'))).toBe(
      'parliament',
    );
    expect(
      illustrationTopic(
        story('turkey', 'beIN keeps Süper Lig TV rights', 'Süper Lig’in yayıncısı belli oldu'),
      ),
    ).toBe('broadcast');
  });

  it('matches Turkish words with their endings', () => {
    expect(illustrationTopic(story('turkey', 'x', 'Anayasa Mahkemesi kararı'))).toBe('court');
    expect(illustrationTopic(story('turkey', 'x', 'Meclis’te yeni dönem'))).toBe('parliament');
  });

  it('matches short words only as whole words', () => {
    expect(illustrationTopic(story('tech', 'Amazon launches AI-first Docs'))).toBe('chip');
    expect(illustrationTopic(story('world', 'UN raises aid to Sudan'))).toBeUndefined();
    expect(illustrationTopic(story('world', 'Stockholm hosts a design fair'))).toBeUndefined();
  });

  it('puts chips and AI first in the tech section', () => {
    const startup = 'Ex-Apple engineers’ CPU startup valued at $2.2bn';
    expect(illustrationTopic(story('tech', startup))).toBe('chip');
    expect(illustrationTopic(story('turkey', startup))).toBe('markets');
  });

  it('leaves a story with no clear topic without an illustration', () => {
    expect(illustrationTopic(story('world', 'Gérard Depardieu drops his appeal'))).toBeUndefined();
  });

  it('handles every published story', () => {
    const directory = new URL('../../../../data/bulletins/', import.meta.url);
    const files = readdirSync(directory).filter((name) =>
      /^\d{4}-\d{2}-\d{2}-[a-z]+\.json$/.test(name),
    );
    for (const file of files) {
      const { stories } = parseBulletin(JSON.parse(readFileSync(new URL(file, directory), 'utf8')));
      for (const written of stories) expect(() => illustrationTopic(written)).not.toThrow();
    }
  });
});
