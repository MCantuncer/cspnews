import { describe, expect, it } from 'vitest';

import { findTerm, markTerms, type Term } from './terms.js';

const FEZLEKE: Term = {
  term: 'fezleke',
  note: 'Dokunulmazlığın kaldırılması için hazırlanan dosya.',
};

describe('findTerm', () => {
  it('takes the Turkish suffix with the word and stops at an apostrophe', () => {
    const text = 'Dosya fezlekesiyle gönderildi.';
    const [start, end] = findTerm(text, 'fezleke', 'tr') ?? [0, 0];
    expect(text.slice(start, end)).toBe('fezlekesiyle');
    const quoted = 'Savcılık fezleke’yi hazırladı.';
    const [a, b] = findTerm(quoted, 'fezleke', 'tr') ?? [0, 0];
    expect(quoted.slice(a, b)).toBe('fezleke');
  });

  it('matches only at the start of a word, ignoring case the Turkish way', () => {
    expect(findTerm('Tezleke', 'ezleke', 'tr')).toBeNull();
    expect(findTerm('İSTİNAF kararı', 'istinaf', 'tr')).toEqual([0, 7]);
    expect(findTerm('The Quantitative easing plan', 'quantitative easing', 'en')).toEqual([4, 23]);
  });
});

describe('markTerms', () => {
  it('marks a term once, where the reader first meets it', () => {
    const seen = new Set<string>();
    expect(markTerms('Ankara’ya fezleke için gönderildi.', [FEZLEKE], 'tr', seen)).toEqual([
      { text: 'Ankara’ya ' },
      { text: 'fezleke', term: FEZLEKE },
      { text: ' için gönderildi.' },
    ]);
    expect(markTerms('Fezleke Meclis’e gider.', [FEZLEKE], 'tr', seen)).toEqual([
      { text: 'Fezleke Meclis’e gider.' },
    ]);
  });

  it('leaves text without terms whole', () => {
    expect(markTerms('Sade bir cümle.', [FEZLEKE], 'tr', new Set())).toEqual([
      { text: 'Sade bir cümle.' },
    ]);
  });
});
