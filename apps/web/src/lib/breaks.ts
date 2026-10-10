import type { InterfaceLanguage } from './evidence.js';

/**
 * Movement breaks: short guided routines (neck, shoulders, eyes, breathing) and a quiet
 * reminder that fills the break circle in the header as reading time adds up. Everything is
 * kept in this browser (localStorage); nothing is sent anywhere. The figure that shows each
 * move is drawn by lib/break-figure.ts (docs/design/decisions/breaks.md).
 */

/** Where the figure is at one moment. Angles are in degrees; the rest run from 0 to 1. */
export interface Pose {
  /** Turn to the side: positive turns the face to the reader's right of the screen. */
  yaw: number;
  /** Nod: positive looks down. Never far back: the routines stay at or above -10. */
  pitch: number;
  /** Ear towards the shoulder: positive tips the head to the right of the screen. */
  roll: number;
  /** Shoulders raised towards the ears. */
  lift: number;
  /** Shoulder blades drawn back together. */
  back: number;
  /** The breath ring: 0 out, 1 full. */
  breath: number;
  /** Eyes on a far point: the far line shows. */
  far: number;
  /** Eyes closed: the face fades. */
  rest: number;
}

export const LEVEL: Pose = {
  yaw: 0,
  pitch: 0,
  roll: 0,
  lift: 0,
  back: 0,
  breath: 0,
  far: 0,
  rest: 0,
};

type Words = Record<InterfaceLanguage, { cue: string; how: string }>;

/** One move: what to do, and the figure's poses over time (seconds from the move's start). */
export interface Move {
  id: string;
  words: Words;
  keys: readonly (readonly [number, Partial<Pose>])[];
}

export interface Routine {
  id: RoutineId;
  name: Record<InterfaceLanguage, string>;
  moves: readonly Move[];
}

export const ROUTINE_IDS = ['neck', 'shoulders', 'eyes', 'breathe'] as const;
export type RoutineId = (typeof ROUTINE_IDS)[number];

/** Repeat a pose sequence `times` times, `every` seconds apart. */
function repeat(
  times: number,
  every: number,
  keys: readonly (readonly [number, Partial<Pose>])[],
): (readonly [number, Partial<Pose>])[] {
  return Array.from({ length: times }, (_, round) =>
    keys.map(([at, pose]) => [at + round * every, pose] as const),
  ).flat();
}

const ENDING: Move = {
  id: 'level',
  words: {
    en: { cue: 'Back to level', how: 'Let your shoulders drop. Breathe out slowly.' },
    tr: { cue: 'Başını ortala', how: 'Omuzlarını bırak. Yavaşça nefes ver.' },
  },
  keys: [
    [0, {}],
    [4, {}],
  ],
};

export const ROUTINES: readonly Routine[] = [
  {
    id: 'neck',
    name: { en: 'Neck', tr: 'Boyun' },
    moves: [
      {
        id: 'nod',
        words: {
          en: { cue: 'Look down slowly', how: 'Chin towards your chest. Hold, then come back up.' },
          tr: { cue: 'Yavaşça aşağı bak', how: 'Çeneni göğsüne yaklaştır. Bekle, sonra kaldır.' },
        },
        keys: [
          [0, {}],
          [3, { pitch: 38 }],
          [7, { pitch: 38 }],
          [10, {}],
        ],
      },
      {
        id: 'turn',
        words: {
          en: {
            cue: 'Turn to one side',
            how: 'Only as far as is easy. Hold, then the other side.',
          },
          tr: { cue: 'Bir yana dön', how: 'Rahat olduğu kadar. Bekle, sonra öbür yana.' },
        },
        keys: [
          [0, {}],
          [3, { yaw: 62 }],
          [7, { yaw: 62 }],
          [10, {}],
          [13, { yaw: -62 }],
          [17, { yaw: -62 }],
          [20, {}],
        ],
      },
      {
        id: 'tilt',
        words: {
          en: {
            cue: 'Ear towards your shoulder',
            how: 'Keep the shoulder down. Hold, then the other side.',
          },
          tr: {
            cue: 'Kulağını omzuna yaklaştır',
            how: 'Omzun aşağıda kalsın. Bekle, sonra öbür yana.',
          },
        },
        keys: [
          [0, {}],
          [3, { roll: 30 }],
          [7, { roll: 30 }],
          [10, {}],
          [13, { roll: -30 }],
          [17, { roll: -30 }],
          [20, {}],
        ],
      },
      {
        id: 'half-circle',
        words: {
          en: {
            cue: 'Half circles, in front',
            how: 'Shoulder to chest to shoulder. Never roll back.',
          },
          tr: {
            cue: 'Önden yarım daireler',
            how: 'Omuzdan göğse, göğüsten omza. Asla arkaya değil.',
          },
        },
        keys: [
          [0, {}],
          [3, { roll: 28, pitch: 12 }],
          [6.5, { pitch: 38 }],
          [10, { roll: -28, pitch: 12 }],
          [13.5, { pitch: 38 }],
          [17, { roll: 28, pitch: 12 }],
          [20, {}],
        ],
      },
      ENDING,
    ],
  },
  {
    id: 'shoulders',
    name: { en: 'Shoulders', tr: 'Omuz' },
    moves: [
      {
        id: 'shrug',
        words: {
          en: { cue: 'Shoulders up to your ears', how: 'Hold for a moment, then let them fall.' },
          tr: { cue: 'Omuzlarını kulaklarına kaldır', how: 'Bir an bekle, sonra bırak.' },
        },
        keys: [
          [0, {}],
          ...repeat(3, 5, [
            [2, { lift: 1 }],
            [3.5, { lift: 1 }],
            [5, {}],
          ]),
        ],
      },
      {
        id: 'roll',
        words: {
          en: { cue: 'Roll your shoulders back', how: 'Up, back and down. Five slow circles.' },
          tr: { cue: 'Omuzlarını geriye çevir', how: 'Yukarı, geri ve aşağı. Beş yavaş tur.' },
        },
        keys: [
          [0, {}],
          ...repeat(5, 3, [
            [1, { lift: 1 }],
            [2, { lift: 0.5, back: 1 }],
            [3, {}],
          ]),
        ],
      },
      {
        id: 'squeeze',
        words: {
          en: { cue: 'Draw your shoulder blades together', how: 'Chest open. Hold, then relax.' },
          tr: { cue: 'Kürek kemiklerini birleştir', how: 'Göğsün açık. Bekle, sonra gevşe.' },
        },
        keys: [
          [0, {}],
          ...repeat(2, 7, [
            [2, { back: 1 }],
            [5, { back: 1 }],
            [7, {}],
          ]),
        ],
      },
      ENDING,
    ],
  },
  {
    id: 'eyes',
    name: { en: 'Eyes', tr: 'Göz' },
    moves: [
      {
        id: 'far',
        words: {
          en: {
            cue: 'Look at something far away',
            how: 'Six metres or more. Let your eyes rest on it.',
          },
          tr: {
            cue: 'Uzakta bir noktaya bak',
            how: 'Altı metre ya da daha uzağa. Gözlerin orada dinlensin.',
          },
        },
        keys: [
          [0, {}],
          [2, { far: 1 }],
          [20, { far: 1 }],
          [22, {}],
        ],
      },
      {
        id: 'close',
        words: {
          en: { cue: 'Close your eyes', how: 'Relax your face and jaw.' },
          tr: { cue: 'Gözlerini kapat', how: 'Yüzünü ve çeneni gevşet.' },
        },
        keys: [
          [0, {}],
          [1.5, { rest: 1 }],
          [10, { rest: 1 }],
          [11.5, {}],
        ],
      },
      ENDING,
    ],
  },
  {
    id: 'breathe',
    name: { en: 'Breathe', tr: 'Nefes' },
    moves: [
      {
        id: 'slow',
        words: {
          en: {
            cue: 'In for four, out for six',
            how: 'Through the nose. Let the out-breath be longer.',
          },
          tr: { cue: 'Dörtte al, altıda ver', how: 'Burundan. Verişin daha uzun olsun.' },
        },
        keys: [
          [0, {}],
          ...repeat(6, 10, [
            [4, { breath: 1 }],
            [10, {}],
          ]),
        ],
      },
      ENDING,
    ],
  },
];

export function routineById(id: RoutineId): Routine {
  const found = ROUTINES.find((routine) => routine.id === id);
  if (!found) throw new Error(`No routine ${id}`);
  return found;
}

/** A move's length in seconds: the time of its last pose. */
export function moveLength(move: Move): number {
  return move.keys.at(-1)?.[0] ?? 0;
}

export function routineLength(routine: Routine): number {
  return routine.moves.reduce((total, move) => total + moveLength(move), 0);
}

/** Ease both ways, so every move starts and settles gently. */
function ease(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function full(pose: Partial<Pose>): Pose {
  return { ...LEVEL, ...pose };
}

/** The figure's pose `at` seconds into a move. With `still`, it jumps between poses. */
export function poseAt(move: Move, at: number, still = false): Pose {
  const keys = move.keys;
  const first = keys[0];
  if (!first) return LEVEL;
  if (at <= first[0]) return full(first[1]);
  for (let index = 1; index < keys.length; index += 1) {
    const before = keys[index - 1];
    const after = keys[index];
    if (!before || !after || at > after[0]) continue;
    const from = full(before[1]);
    const to = full(after[1]);
    const share = still
      ? at - before[0] >= (after[0] - before[0]) / 2
        ? 1
        : 0
      : ease((at - before[0]) / (after[0] - before[0]));
    const pose = { ...LEVEL };
    for (const key of Object.keys(pose) as (keyof Pose)[]) {
      pose[key] = from[key] + (to[key] - from[key]) * share;
    }
    return pose;
  }
  return full(keys.at(-1)?.[1] ?? {});
}

/** Seconds left in a held pose (two equal poses at least two seconds apart), else null. */
export function holdLeft(move: Move, at: number): number | null {
  for (let index = 1; index < move.keys.length; index += 1) {
    const before = move.keys[index - 1];
    const after = move.keys[index];
    if (!before || !after || at < before[0] || at >= after[0]) continue;
    if (after[0] - before[0] < 2) return null;
    if (JSON.stringify(full(before[1])) !== JSON.stringify(full(after[1]))) return null;
    if (JSON.stringify(full(before[1])) === JSON.stringify(LEVEL)) return null;
    return Math.ceil(after[0] - at);
  }
  return null;
}

/** Which move is running `at` seconds into the routine, and how far into it. */
export function placeIn(routine: Routine, at: number): { index: number; within: number } | null {
  let start = 0;
  for (const [index, move] of routine.moves.entries()) {
    const length = moveLength(move);
    if (at < start + length) return { index, within: at - start };
    start += length;
  }
  return null;
}

/* The reminder ------------------------------------------------------------------------------ */

export const BREAKS_KEY = 'cspnews:breaks';
export const REMIND_EVERY = [30, 45, 60, 0] as const;
export type RemindEvery = (typeof REMIND_EVERY)[number];
export const DEFAULT_EVERY: RemindEvery = 45;

export interface BreakState {
  /** Minutes of reading between reminders; 0 turns the reminder off. */
  every: RemindEvery;
  /** Seconds of reading (page open and in view) since the last break. */
  read: number;
  /** The local day ('2026-11-29') and how many breaks were finished on it. */
  day: string;
  count: number;
  /** When each routine was last finished (ISO time), to suggest the next one. */
  done: Partial<Record<RoutineId, string>>;
}

export function freshState(): BreakState {
  return { every: DEFAULT_EVERY, read: 0, day: '', count: 0, done: {} };
}

/** Read a stored state, keeping only what is valid. */
export function parseState(raw: string | null): BreakState {
  const state = freshState();
  if (!raw) return state;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return state;
    const data = value as Record<string, unknown>;
    if (REMIND_EVERY.some((every) => every === data.every)) state.every = data.every as RemindEvery;
    if (typeof data.read === 'number' && data.read >= 0) state.read = data.read;
    if (typeof data.day === 'string') state.day = data.day;
    if (typeof data.count === 'number' && data.count >= 0) state.count = Math.floor(data.count);
    if (typeof data.done === 'object' && data.done !== null) {
      for (const id of ROUTINE_IDS) {
        const at = (data.done as Record<string, unknown>)[id];
        if (typeof at === 'string') state.done[id] = at;
      }
    }
  } catch {
    // A broken value starts over.
  }
  return state;
}

/** How full the break circle is, from 0 to 1. Always 0 with the reminder off. */
export function fill(state: BreakState): number {
  if (state.every === 0) return 0;
  return Math.min(1, state.read / (state.every * 60));
}

export function isDue(state: BreakState): boolean {
  return state.every !== 0 && fill(state) >= 1;
}

/** Record a finished routine: the circle empties and today's count goes up. */
export function finish(state: BreakState, id: RoutineId, now: Date, day: string): BreakState {
  return {
    ...state,
    read: 0,
    day,
    count: state.day === day ? state.count + 1 : 1,
    done: { ...state.done, [id]: now.toISOString() },
  };
}

/** Today's finished breaks; yesterday's do not count. */
export function countToday(state: BreakState, day: string): number {
  return state.day === day ? state.count : 0;
}

/** The routine to offer: one never done first, then the one done longest ago. Neck leads. */
export function suggest(state: BreakState, after?: RoutineId): RoutineId {
  const order = ROUTINE_IDS.filter((id) => id !== after);
  const never = order.find((id) => !state.done[id]);
  if (never) return never;
  return (
    [...order].sort((a, b) => (state.done[a] ?? '').localeCompare(state.done[b] ?? ''))[0] ?? 'neck'
  );
}

/** The local calendar day, as stored in `day`. */
export function localDay(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${String(now.getFullYear())}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/* Words --------------------------------------------------------------------------------------- */

const WORDS = {
  en: {
    open: 'Take a break',
    due: 'Time for a short break',
    title: 'Take a break',
    routines: 'Routines',
    minutes: (n: number) => (n <= 1 ? 'about a minute' : `about ${String(n)} minutes`),
    length: (n: number) => `${String(n)} min`,
    start: 'Start',
    pause: 'Pause',
    resume: 'Go on',
    again: 'Start again',
    skip: 'Next move',
    hold: 'Hold',
    doneTitle: 'Done',
    doneCount: (n: number) =>
      n <= 5
        ? `Your ${['first', 'second', 'third', 'fourth', 'fifth'][n - 1] ?? ''} break today.`
        : `Break ${String(n)} today.`,
    oneMore: (name: string) => `One more: ${name}`,
    back: 'Back to reading',
    remind: 'Remind me',
    every: (n: RemindEvery) => (n === 0 ? 'Off' : `${String(n)} min`),
    remindOff: 'Reminders are off. The circle stays here for when you want it.',
    care: 'Move slowly, only as far as is comfortable, and stop if anything hurts.',
    readSince: (minutes: number) =>
      minutes < 1
        ? 'The circle fills as you read, and nothing pops up.'
        : `${String(minutes)} min of reading since your last break. The circle fills as you read.`,
  },
  tr: {
    open: 'Mola ver',
    due: 'Kısa bir mola zamanı',
    title: 'Mola ver',
    routines: 'Hareketler',
    minutes: (n: number) => (n <= 1 ? 'yaklaşık bir dakika' : `yaklaşık ${String(n)} dakika`),
    length: (n: number) => `${String(n)} dk`,
    start: 'Başla',
    pause: 'Durdur',
    resume: 'Devam et',
    again: 'Yeniden başla',
    skip: 'Sonraki hareket',
    hold: 'Bekle',
    doneTitle: 'Tamam',
    doneCount: (n: number) => (n === 1 ? 'Bugünkü ilk molan.' : `Bugünkü ${String(n)}. molan.`),
    oneMore: (name: string) => `Bir tane daha: ${name}`,
    back: 'Okumaya dön',
    remind: 'Hatırlat',
    every: (n: RemindEvery) => (n === 0 ? 'Kapalı' : `${String(n)} dk`),
    remindOff: 'Hatırlatma kapalı. Daire, istediğinde burada.',
    care: 'Yavaş hareket et, yalnızca rahat olduğu kadar; bir yerin ağrırsa dur.',
    readSince: (minutes: number) =>
      minutes < 1
        ? 'Okudukça daire dolar; hiçbir şey açılmaz.'
        : `Son moladan beri ${String(minutes)} dk okudun. Okudukça daire dolar.`,
  },
} as const;

export type BreakWords = (typeof WORDS)[InterfaceLanguage];

export function breakWords(language: InterfaceLanguage): BreakWords {
  return WORDS[language];
}
