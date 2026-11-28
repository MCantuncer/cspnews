/**
 * The song game's row on the Contents screen: before the reader plays it describes the game, then
 * it says where each level stands today, read from what the game keeps in the browser.
 */
import {
  GENRES,
  LEVELS,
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
  | { kind: 'new' }
  | { kind: 'playing'; rounds: readonly Round[] }
  | { kind: 'done'; points: number; rounds: readonly Round[] };

const isDay = (value: unknown, day: string): value is { day: string; rounds: Round[] } =>
  typeof value === 'object' &&
  value !== null &&
  (value as { day?: unknown }).day === day &&
  Array.isArray((value as { rounds?: unknown }).rounds);

export function stateOf(level: Level, day: string): LevelState {
  const keys = songKeys(level);
  const results = read(keys.results);
  const done = Array.isArray(results) ? results.find((entry) => isDay(entry, day)) : undefined;
  if (isDay(done, day)) {
    return { kind: 'done', points: totalPoints(done.rounds), rounds: done.rounds };
  }
  const saved = read(keys.game);
  if (!isDay(saved, day)) return { kind: 'new' };
  const started = saved.rounds.some((round) => round.guesses.length > 0);
  return started ? { kind: 'playing', rounds: saved.rounds } : { kind: 'new' };
}

const songsLeft = (rounds: readonly Round[]) =>
  GENRES.length - rounds.filter((round) => isRoundOver(round)).length;

/** One plain sentence on where today stands, or undefined before the first guess. */
export function songTodayLine(
  states: Readonly<Record<Level, LevelState>>,
  lang: InterfaceLanguage,
): string | undefined {
  const words = songWordsFor(lang);
  const { easy, hard } = states;
  const name = words.levels;
  if (easy.kind === 'done' && hard.kind === 'done')
    return words.entryBoth(easy.points, hard.points);
  for (const [level, other] of [
    ['easy', 'hard'],
    ['hard', 'easy'],
  ] as const) {
    const one = states[level];
    const two = states[other];
    if (one.kind !== 'done') continue;
    return two.kind === 'playing'
      ? words.entryDoneLeft(name[level], one.points)
      : words.entryDoneNext(name[level], one.points, name[other]);
  }
  const playing = LEVELS.filter((level) => states[level].kind === 'playing');
  if (playing.length === 0) return undefined;
  return playing
    .map((level) => {
      const state = states[level];
      return words.entryLeft(name[level], state.kind === 'playing' ? songsLeft(state.rounds) : 0);
    })
    .join(' ');
}

/** Per level started today, four small bars: filled in the genre colour when named, dim when missed. */
function marksOf(
  states: Readonly<Record<Level, LevelState>>,
  lang: InterfaceLanguage,
): HTMLElement[] {
  const words = songWordsFor(lang);
  return LEVELS.flatMap((level) => {
    const state = states[level];
    if (state.kind === 'new') return [];
    const group = document.createElement('span');
    group.className = 'song-level';
    const named = state.rounds.filter((round) => round.solvedOn !== undefined).length;
    group.setAttribute('aria-label', words.entryMarks(words.levels[level], named, GENRES.length));
    group.append(
      Object.assign(document.createElement('small'), { textContent: words.levels[level] }),
    );
    const bars = document.createElement('span');
    bars.className = 'song-bars';
    GENRES.forEach((genre, index) => {
      const round = state.rounds[index];
      const bar = document.createElement('i');
      bar.className = `g-${genre}`;
      if (round && isRoundOver(round))
        bar.classList.add(round.solvedOn === undefined ? 'missed' : 'named');
      bars.append(bar);
    });
    group.append(bars);
    return [group];
  });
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
  const marks = link.querySelector('[data-song-marks]');
  const groups = marksOf(states, lang);
  if (marks && groups.length > 0) {
    marks.replaceChildren(...groups);
    marks.removeAttribute('hidden');
  }
  if (LEVELS.every((level) => states[level].kind === 'done')) link.dataset.state = 'done';
}

/**
 * The Games page's level rows: four bars for each level started today, and the points once it
 * is done ("340"), beside the level's own line.
 */
export function showSongLevels(root: ParentNode): void {
  const day = gameDayAt(new Date());
  for (const row of root.querySelectorAll<HTMLElement>('[data-level-row]')) {
    const level: Level = row.dataset.levelRow === 'hard' ? 'hard' : 'easy';
    const lang: InterfaceLanguage = row.dataset.lang === 'tr' ? 'tr' : 'en';
    const state = stateOf(level, day);
    const holder = row.querySelector('[data-level-status]');
    if (!holder || state.kind === 'new') continue;
    const [group] = marksOf({ easy: { kind: 'new' }, hard: { kind: 'new' }, [level]: state }, lang);
    group?.querySelector('small')?.remove();
    if (state.kind === 'done' && group) {
      group.append(
        Object.assign(document.createElement('b'), { textContent: String(state.points) }),
      );
    }
    if (group) holder.replaceChildren(group);
    holder.removeAttribute('hidden');
    row.dataset.state = state.kind;
  }
}
