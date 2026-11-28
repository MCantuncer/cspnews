/**
 * The song game's row on the Contents screen: before the reader plays it describes the game, then
 * it says where each level stands today, read from what the game keeps in the browser.
 */
import {
  GENRES,
  LEVELS,
  MAX_POINTS,
  isRoundOver,
  totalPoints,
  type Level,
  type Round,
} from '@cspnews/songgame';
import { gameDayAt } from '@cspnews/wordgame';

import type { InterfaceLanguage } from './evidence';
import { songKeys, songWordsFor } from './song';

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as unknown;
  } catch {
    return null;
  }
}

type LevelState =
  { kind: 'new' } | { kind: 'playing'; played: number } | { kind: 'done'; points: number };

const isDay = (value: unknown, day: string): value is { day: string; rounds: Round[] } =>
  typeof value === 'object' &&
  value !== null &&
  (value as { day?: unknown }).day === day &&
  Array.isArray((value as { rounds?: unknown }).rounds);

function stateOf(level: Level, day: string): LevelState {
  const keys = songKeys(level);
  const results = read(keys.results);
  const done = Array.isArray(results) ? results.find((entry) => isDay(entry, day)) : undefined;
  if (isDay(done, day)) return { kind: 'done', points: totalPoints(done.rounds) };
  const saved = read(keys.game);
  if (!isDay(saved, day)) return { kind: 'new' };
  const played = saved.rounds.filter((round) => isRoundOver(round)).length;
  const started = saved.rounds.some((round) => round.guesses.length > 0);
  return started ? { kind: 'playing', played } : { kind: 'new' };
}

/** "Easy 320 of 400. Spicy is waiting." and the like. */
export function songTodayLine(
  states: Readonly<Record<Level, LevelState>>,
  lang: InterfaceLanguage,
): string | undefined {
  const words = songWordsFor(lang);
  if (LEVELS.every((level) => states[level].kind === 'new')) return undefined;
  const parts = LEVELS.flatMap((level) => {
    const state = states[level];
    const name = words.levels[level];
    if (state.kind === 'done') return [words.entryDone(name, state.points, MAX_POINTS)];
    if (state.kind === 'playing') return [words.entryPlaying(name, state.played, GENRES.length)];
    return LEVELS.some((other) => states[other].kind === 'done') ? [words.entryWaiting(name)] : [];
  });
  return parts.join(' ');
}

export function showSongToday(root: ParentNode): void {
  const link = root.querySelector<HTMLElement>('[data-song-today]');
  const line = link?.querySelector('[data-song-line]');
  if (!link || !line) return;
  const lang: InterfaceLanguage = link.dataset.songToday === 'tr' ? 'tr' : 'en';
  const day = gameDayAt(new Date());
  const states = { easy: stateOf('easy', day), hard: stateOf('hard', day) };
  const text = songTodayLine(states, lang);
  if (text) line.textContent = text;
  if (LEVELS.every((level) => states[level].kind === 'done')) link.dataset.state = 'done';
}
