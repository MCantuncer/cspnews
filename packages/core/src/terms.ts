import { z } from 'zod';

import type { Language } from './language.js';

/**
 * Words a reader has probably heard but couldn't explain exactly (docs/publishing.md,
 * "Words worth explaining"): legal and political terms like _fezleke_, finance and technical
 * jargon, acronyms of institutions. The Write run picks them per language, because a word that
 * is hard in Turkish may be plain in English and the other way round, and writes one short,
 * plain explanation for each. The story page lets the reader open it on the word itself
 * (docs/design/decisions/term-notes.md).
 */

/** At most this many per story and language: more would turn the text into a glossary. */
export const TERMS_MAX = 4;

export const TermSchema = z
  .object({
    /** The word as it is written in the text, without a suffix: `fezleke`, `quantitative easing`. */
    term: z.string().trim().min(2).max(48),
    /** One or two short sentences in plain words, as a friend would explain it. */
    note: z.string().trim().min(10).max(180),
  })
  .strict();

export type Term = z.infer<typeof TermSchema>;

/** A stretch of text, with the term it starts when it is the first mention of one. */
export interface TermSegment {
  text: string;
  term?: Term;
}

const isLetter = (char: string | undefined) => char !== undefined && /[\p{L}\p{N}]/u.test(char);

/** Lower case one character at a time, so offsets in the folded text match the original. */
function fold(text: string, language: Language): string {
  return Array.from(text, (char) => char.toLocaleLowerCase(language).charAt(0) || char).join('');
}

/**
 * Where `term` is first mentioned in `text`, as [start, end): it must start a word, and the
 * mention runs on to the end of that word, so Turkish suffixes come with it (`fezlekesi`,
 * `fezlekeler`) and an apostrophe ends it (`fezleke'yi` marks `fezleke`).
 */
export function findTerm(text: string, term: string, language: Language): [number, number] | null {
  const haystack = fold(text, language);
  const needle = fold(term, language);
  for (let at = haystack.indexOf(needle); at !== -1; at = haystack.indexOf(needle, at + 1)) {
    if (isLetter(text[at - 1])) continue;
    let end = at + needle.length;
    while (isLetter(text[end])) end += 1;
    return [at, end];
  }
  return null;
}

/**
 * Marks the first mention of each term across texts in reading order. `seen` carries over
 * between calls, so a term is marked once on the page, where the reader first meets it.
 */
export function markTerms(
  text: string,
  terms: readonly Term[],
  language: Language,
  seen: Set<string>,
): TermSegment[] {
  const found = terms
    .filter((term) => !seen.has(term.term))
    .map((term) => ({ term, at: findTerm(text, term.term, language) }))
    .filter((hit): hit is { term: Term; at: [number, number] } => hit.at !== null)
    .sort((a, b) => a.at[0] - b.at[0]);

  const segments: TermSegment[] = [];
  let cursor = 0;
  for (const { term, at } of found) {
    const [start, end] = at;
    if (start < cursor) continue;
    if (start > cursor) segments.push({ text: text.slice(cursor, start) });
    segments.push({ text: text.slice(start, end), term });
    seen.add(term.term);
    cursor = end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor) });
  return segments;
}
