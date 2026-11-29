import { drawFigure } from './break-figure.js';
import {
  BREAKS_KEY,
  breakWords,
  countToday,
  fill,
  finish,
  holdLeft,
  isDue,
  LEVEL,
  localDay,
  moveLength,
  parseState,
  placeIn,
  poseAt,
  REMIND_EVERY,
  routineById,
  routineLength,
  ROUTINE_IDS,
  suggest,
  type BreakState,
  type Pose,
  type RemindEvery,
  type RoutineId,
} from './breaks.js';
import type { InterfaceLanguage } from './evidence.js';

/**
 * The break circle and sheet in the browser (components/breaks/BreakCorner.astro): counts
 * reading time while the page is in view, fills the ring, and runs a routine's figure. The
 * animation runs only while a routine plays, and stops at its end.
 */

/** Reading time is counted in steps of this many seconds. */
const TICK = 15;

function load(): BreakState {
  try {
    return parseState(localStorage.getItem(BREAKS_KEY));
  } catch {
    return parseState(null);
  }
}

function save(state: BreakState): void {
  try {
    localStorage.setItem(BREAKS_KEY, JSON.stringify(state));
  } catch {
    // Without storage the circle still works for this page.
  }
}

function isRoutine(value: string | undefined): value is RoutineId {
  return ROUTINE_IDS.some((id) => id === value);
}

export function startBreaks(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-break-button]');
  const sheet = document.querySelector<HTMLDialogElement>('[data-break-sheet]');
  if (!button || !sheet) return;
  const lang: InterfaceLanguage = sheet.dataset.lang === 'tr' ? 'tr' : 'en';
  const words = breakWords(lang);
  const ring = button.querySelector<SVGCircleElement>('[data-break-fill]');
  const since = sheet.querySelector<HTMLElement>('[data-break-since]');
  const cue = sheet.querySelector<HTMLElement>('[data-break-cue]');
  const how = sheet.querySelector<HTMLElement>('[data-break-how]');
  const hold = sheet.querySelector<HTMLElement>('[data-break-hold]');
  const go = sheet.querySelector<HTMLButtonElement>('[data-break-go]');
  const next = sheet.querySelector<HTMLButtonElement>('[data-break-next]');
  const more = sheet.querySelector<HTMLButtonElement>('[data-break-more]');
  const stations = sheet.querySelector<HTMLElement>('[data-break-stations]');
  const run = sheet.querySelector<HTMLElement>('[data-break-run]');
  const figure = sheet.querySelector<SVGSVGElement>('[data-break-figure]');
  const choices = [...sheet.querySelectorAll<HTMLButtonElement>('[data-routine]')];
  const everyButtons = [...sheet.querySelectorAll<HTMLButtonElement>('[data-every]')];
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  let state = load();
  let routine = routineById(suggest(state));
  /** Seconds into the routine; null before it starts. */
  let at: number | null = null;
  let playing = false;
  let finished = false;
  let last = 0;
  let frame = 0;

  /* The ring ---------------------------------------------------------------------------------- */

  const showRing = () => {
    const share = fill(state);
    ring?.style.setProperty('stroke-dashoffset', String(100 - share * 100));
    button.toggleAttribute('data-due', isDue(state));
    button.toggleAttribute('data-off', state.every === 0);
    button.setAttribute('aria-label', isDue(state) ? words.due : words.open);
    if (since)
      since.textContent =
        state.every === 0 ? words.remindOff : words.readSince(Math.floor(state.read / 60));
  };

  window.setInterval(() => {
    if (document.visibilityState !== 'visible' || playing) return;
    state = load();
    state.read += TICK;
    save(state);
    showRing();
  }, TICK * 1000);
  window.addEventListener('storage', (event) => {
    if (event.key !== BREAKS_KEY) return;
    state = load();
    showRing();
  });

  /* The figure -------------------------------------------------------------------------------- */

  const part = (name: string) => figure?.querySelector<SVGElement>(`[data-part="${name}"]`);
  const drawPose = (pose: Pose) => {
    const drawn = drawFigure(pose);
    part('shoulders')?.setAttribute('d', drawn.shoulders);
    part('neck')?.setAttribute('d', drawn.neck);
    part('head')?.setAttribute('cx', drawn.head.x.toFixed(1));
    part('head')?.setAttribute('cy', drawn.head.y.toFixed(1));
    part('meridian')?.setAttribute('d', drawn.meridian);
    part('equator')?.setAttribute('d', drawn.equator);
    part('meridian-back')?.setAttribute('d', drawn.meridianBack);
    part('equator-back')?.setAttribute('d', drawn.equatorBack);
    part('globe')?.setAttribute('opacity', String(1 - pose.rest * 0.6));
    const face = part('face');
    face?.setAttribute('cx', drawn.face.x.toFixed(1));
    face?.setAttribute('cy', drawn.face.y.toFixed(1));
    face?.setAttribute('opacity', drawn.face.visible ? String(1 - pose.rest) : '0');
    const shut = part('shut');
    shut?.setAttribute('x1', (drawn.face.x - 7).toFixed(1));
    shut?.setAttribute('x2', (drawn.face.x + 7).toFixed(1));
    shut?.setAttribute('y1', drawn.face.y.toFixed(1));
    shut?.setAttribute('y2', drawn.face.y.toFixed(1));
    shut?.setAttribute('opacity', String(pose.rest));
    part('breath')?.setAttribute('r', drawn.breath.toFixed(1));
    part('breath')?.setAttribute('opacity', String(Math.min(1, pose.breath * 1.6)));
    part('far')?.setAttribute('opacity', String(pose.far));
  };

  /* The sheet --------------------------------------------------------------------------------- */

  const buildStations = () => {
    if (!stations) return;
    for (const stop of stations.querySelectorAll('.brk-stop')) stop.remove();
    for (const move of routine.moves) {
      const stop = document.createElement('span');
      stop.className = 'brk-stop';
      stop.dataset.move = move.id;
      stations.append(stop);
    }
  };

  const say = (index: number) => {
    const move = routine.moves[index];
    if (!move) return;
    if (cue) cue.textContent = move.words[lang].cue;
    if (how) how.textContent = move.words[lang].how;
  };

  const show = () => {
    const total = routineLength(routine);
    const place = at === null ? null : placeIn(routine, at);
    const index = finished ? routine.moves.length : (place?.index ?? 0);
    for (const [stopIndex, stop] of [
      ...(stations?.querySelectorAll<HTMLElement>('.brk-stop') ?? []),
    ].entries()) {
      stop.dataset.state =
        stopIndex < index ? 'done' : stopIndex === index && at !== null ? 'now' : '';
    }
    run?.style.setProperty('width', `${String(finished ? 100 : ((at ?? 0) / total) * 100)}%`);
    for (const choice of choices) {
      choice.setAttribute('aria-checked', String(choice.dataset.routine === routine.id));
      choice.disabled = playing;
    }
    if (finished) {
      if (cue) cue.textContent = words.doneTitle;
      if (how) how.textContent = words.doneCount(countToday(state, localDay(new Date())));
      if (hold) hold.textContent = '';
      if (go) go.textContent = words.back;
      if (next) next.hidden = true;
      if (more) {
        const offer = routineById(suggest(state, routine.id));
        more.textContent = words.oneMore(offer.name[lang]);
        more.dataset.routine = offer.id;
        more.hidden = false;
      }
      drawPose(LEVEL);
      return;
    }
    if (more) more.hidden = true;
    if (next) next.hidden = at === null;
    if (go) go.textContent = at === null ? words.start : playing ? words.pause : words.resume;
    if (place) {
      say(place.index);
      const move = routine.moves[place.index];
      const left = move ? holdLeft(move, place.within) : null;
      if (hold) hold.textContent = left === null ? '' : String(left);
      if (move) drawPose(poseAt(move, place.within, still.matches));
    } else {
      say(0);
      if (hold) hold.textContent = '';
      drawPose(LEVEL);
    }
  };

  const stop = () => {
    playing = false;
    cancelAnimationFrame(frame);
  };

  const complete = () => {
    stop();
    finished = true;
    state = finish(load(), routine.id, new Date(), localDay(new Date()));
    save(state);
    showRing();
    show();
  };

  const step = (now: number) => {
    if (!playing || at === null) return;
    at += Math.min(0.1, (now - last) / 1000);
    last = now;
    if (at >= routineLength(routine)) {
      complete();
      return;
    }
    show();
    frame = requestAnimationFrame(step);
  };

  const play = () => {
    playing = true;
    last = performance.now();
    frame = requestAnimationFrame(step);
    show();
  };

  const choose = (id: RoutineId) => {
    stop();
    routine = routineById(id);
    at = null;
    finished = false;
    buildStations();
    show();
  };

  go?.addEventListener('click', () => {
    if (finished) {
      sheet.close();
      return;
    }
    at ??= 0;
    if (playing) {
      stop();
      show();
    } else play();
  });

  next?.addEventListener('click', () => {
    if (at === null) return;
    const place = placeIn(routine, at);
    if (!place) return;
    let start = 0;
    for (const move of routine.moves.slice(0, place.index + 1)) start += moveLength(move);
    at = start;
    if (at >= routineLength(routine)) complete();
    else show();
  });

  more?.addEventListener('click', () => {
    const id = more.dataset.routine;
    if (!isRoutine(id)) return;
    choose(id);
    at = 0;
    play();
  });

  for (const choice of choices) {
    choice.addEventListener('click', () => {
      const id = choice.dataset.routine;
      if (isRoutine(id) && !playing) choose(id);
    });
  }

  const showEvery = () => {
    for (const option of everyButtons) {
      option.setAttribute('aria-checked', String(Number(option.dataset.every) === state.every));
    }
  };
  for (const option of everyButtons) {
    option.addEventListener('click', () => {
      const every = Number(option.dataset.every);
      const valid = REMIND_EVERY.find((value): value is RemindEvery => value === every);
      if (valid === undefined) return;
      state = { ...load(), every: valid };
      save(state);
      showEvery();
      showRing();
    });
  }

  button.addEventListener('click', () => {
    state = load();
    if (!playing && at === null) choose(suggest(state));
    if (finished) choose(suggest(state));
    showRing();
    showEvery();
    sheet.showModal();
    sheet.querySelector<HTMLElement>('.brk-panel')?.focus();
  });
  sheet.addEventListener('click', (event) => {
    if (event.target === sheet) sheet.close();
  });
  sheet.addEventListener('close', () => {
    stop();
    if (at !== null && !finished) show();
  });

  buildStations();
  showRing();
  showEvery();
  show();
}
