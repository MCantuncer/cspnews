/**
 * House illustrations (docs/design/decisions/illustrations.md): a small set of line drawings,
 * one per topic, for a story that has no photo, chart, map or logo. They are drawn in the
 * language of the Stations icons: the day line runs across the frame and one filled station, in
 * the section's colour, marks the point of the story.
 *
 * Each drawing is inner SVG markup on a 640 x 360 frame. Classes, styled in Visual.astro:
 * `d` the drawing, `q` its quiet parts, `h` hairlines, `o` an open station, `s` the filled
 * station, `seat` and `seat-on` small marks, `planet` a shape that hides what is behind it. `thumb` is the square the 64px thumbnail shows.
 */

export const ILLUSTRATION_TOPICS = [
  'earthquake',
  'storm',
  'space',
  'health',
  'election',
  'court',
  'parliament',
  'broadcast',
  'football',
  'diplomacy',
  'energy',
  'transport',
  'markets',
  'chip',
] as const;

export type IllustrationTopic = (typeof ILLUSTRATION_TOPICS)[number];

export interface Illustration {
  readonly svg: string;
  /** The square of the frame the thumbnail shows: x, y and side. */
  readonly thumb: readonly [number, number, number];
}

/** Where the day line runs across the frame. */
const LINE = 292;

const path = (cls: string, d: string): string => `<path class="${cls}" d="${d}"/>`;
const circle = (cls: string, cx: number, cy: number, r: number): string =>
  `<circle class="${cls}" cx="${String(cx)}" cy="${String(cy)}" r="${String(r)}"/>`;
const round = (n: number): string => String(Math.round(n * 10) / 10);

/** The day line, left out where the drawing stands on it. */
function dayLine(...gaps: readonly [number, number][]): string {
  let d = 'M0 ' + String(LINE);
  for (const [from, to] of gaps) d += `H${String(from)}M${String(to)} ${String(LINE)}`;
  return path('q', d + 'H640');
}

/** A seismogram: the line jolts, then settles. */
function earthquake(): string {
  const y = 190;
  const swings = [
    0, 0, 4, 8, 6, 14, 30, 62, 96, 120, 88, 70, 52, 40, 30, 22, 16, 12, 8, 6, 4, 3, 2, 0,
  ];
  let x = 150;
  let d = `M0 ${String(y)}H${String(x)}`;
  swings.forEach((swing, i) => {
    x += 11;
    d += `L${String(x)} ${round(i % 2 === 0 ? y - swing * 0.9 : y + swing * 0.7)}`;
  });
  d += `L${String(x + 10)} ${String(y)}H640`;
  let grid = '';
  for (let gy = 30; gy < 360; gy += 40) grid += path('h', `M0 ${String(gy)}H640`);
  for (let gx = 40; gx < 640; gx += 80) grid += path('h', `M${String(gx)} 0V360`);
  return grid + path('d', d) + circle('o', 150, y, 9) + circle('s', x + 80, y, 11);
}

/** A cloud and rain falling onto the day line. */
function storm(): string {
  const cloud = 'M196 168a46 46 0 0 1 20-88a70 70 0 0 1 132-18a56 56 0 0 1 96 30a42 42 0 0 1 4 76z';
  let rain = '';
  for (let i = 0; i < 9; i++) {
    const x = 222 + i * 26;
    const top = 196 + (i % 3) * 14;
    rain += path(i % 2 ? 'q' : 'd', `M${String(x)} ${String(top)}l-10 ${String(34 - (i % 3) * 8)}`);
  }
  return path('d', cloud) + rain + dayLine() + circle('s', 340, LINE, 11);
}

/** A planet and its orbit; the craft on the near side is the station. */
function space(): string {
  const orbit = 'a214 52 -12 0 1';
  return (
    path('q', `M110 222${orbit} 420 -88`) +
    `<circle class="planet" cx="320" cy="178" r="64"/>` +
    circle('h', 320, 178, 34) +
    path('d', `M530 134${orbit} -420 88`) +
    dayLine() +
    circle('s', 434, 200, 11)
  );
}

/** A cross in a frame, with a pulse running into the day line. */
function health(): string {
  return (
    path('d', 'M250 92h140v140h-140z') +
    path('d', 'M302 122h36v32h32v36h-32v32h-36v-32h-32v-36h32z') +
    path('d', `M320 232V${String(LINE)}`) +
    path('q', `M0 ${String(LINE)}H200l18 -26l22 46l18 -20h62M320 ${String(LINE)}H640`) +
    circle('s', 320, LINE, 11)
  );
}

/** A ballot box with a slip going in. */
function election(): string {
  return (
    path('d', `M220 150h200v${String(LINE - 150)}h-200z M220 150l22 -26h156l22 26`) +
    path('d', 'M290 137h60') +
    path('d', 'M296 128V52h48v76') +
    path('q', 'M306 70h28M306 86h20') +
    dayLine([220, 420]) +
    circle('s', 320, 222, 11)
  );
}

/** Scales on the day line; the pivot is the station. */
function court(): string {
  return (
    path('d', `M320 70V${String(LINE)}M280 ${String(LINE)}h80M190 100H450`) +
    path('d', 'M190 100 150 190M190 100 230 190M140 190h100a50 22 0 0 1-100 0z') +
    path('d', 'M450 100 410 182M450 100 490 182M400 182h100a50 22 0 0 1-100 0z') +
    dayLine([280, 360]) +
    circle('s', 320, 78, 11)
  );
}

/** A chamber of seats in a half circle; the speaker's seat is the station. */
function parliament(): string {
  let seats = '';
  const rows: readonly [number, number][] = [
    [70, 9],
    [105, 13],
    [140, 17],
    [175, 21],
    [210, 25],
  ];
  rows.forEach(([radius, count], row) => {
    for (let k = 0; k < count; k++) {
      const angle = (Math.PI * k) / (count - 1);
      const x = 320 - radius * Math.cos(angle);
      const y = LINE - 14 - radius * Math.sin(angle);
      seats += `<circle class="${(k + row) % 3 ? 'seat' : 'seat-on'}" cx="${round(x)}" cy="${round(y)}" r="6"/>`;
    }
  });
  return seats + dayLine() + circle('s', 320, LINE - 14, 11);
}

/** A screen showing a pitch, on a stand, sending. */
function broadcast(): string {
  let waves = '';
  for (let i = 0; i < 3; i++) {
    const cls = i === 2 ? 'q' : 'd';
    const top = 105 - i * 16;
    const height = 52 + i * 32;
    const bend = 18 + i * 6;
    waves += path(
      cls,
      `M${String(464 + i * 22)} ${String(top)}q${String(bend)} ${String(height / 2)} 0 ${String(height)}`,
    );
    waves += path(
      cls,
      `M${String(176 - i * 22)} ${String(top)}q-${String(bend)} ${String(height / 2)} 0 ${String(height)}`,
    );
  }
  return (
    path('d', `M200 56h240v150h-240z M320 206V${String(LINE)}M270 ${String(LINE)}h100`) +
    path('q', 'M230 81h180v100h-180z M320 81v100') +
    circle('q', 320, 131, 18) +
    waves +
    dayLine([270, 370]) +
    circle('s', 320, 131, 9)
  );
}

/** A pitch from above; the ball on the centre spot is the station. */
function football(): string {
  const [left, top, right] = [110, 52, 530];
  const middle = (top + LINE) / 2;
  return (
    path(
      'd',
      `M${String(left)} ${String(top)}H${String(right)}V${String(LINE)}H${String(left)}z M320 ${String(top)}V${String(LINE)}`,
    ) +
    circle('d', 320, middle, 46) +
    path(
      'd',
      `M${String(left)} ${String(middle - 70)}h62v140h-62M${String(right)} ${String(middle - 70)}h-62v140h62` +
        `M${String(left)} ${String(middle - 32)}h22v64h-22M${String(right)} ${String(middle - 32)}h-22v64h22`,
    ) +
    dayLine([left, right]) +
    circle('s', 320, middle, 11)
  );
}

/** A round table from above, with two delegations facing each other. */
function diplomacy(): string {
  let chairs = '';
  for (const [side, cls] of [
    [-1, 'o'],
    [1, 'o'],
  ] as const) {
    for (let k = -1; k <= 1; k++) {
      const angle = (k * Math.PI) / 7;
      const x = 320 + side * 128 * Math.cos(angle);
      const y = 160 + 128 * Math.sin(angle);
      chairs += `<circle class="${cls}" cx="${round(x)}" cy="${round(y)}" r="13"/>`;
    }
  }
  return (
    circle('d', 320, 160, 92) +
    circle('h', 320, 160, 64) +
    chairs +
    path('q', 'M244 160H396') +
    dayLine() +
    circle('s', 320, 160, 11)
  );
}

/** A power pylon with lines running out of the frame. */
function energy(): string {
  return (
    path('d', `M272 ${String(LINE)}L306 60h28l34 ${String(LINE - 60)}`) +
    path(
      'd',
      'M226 110h188M246 162h148M290 118l60 50M350 118l-60 50M282 176l76 66M358 176l-76 66',
    ) +
    path(
      'q',
      'M0 132q113 30 226 -22M414 110q113 52 226 22M0 182q123 26 246 -20M394 162q123 46 246 20',
    ) +
    dayLine([272, 368]) +
    circle('s', 320, 60, 11)
  );
}

/** A flight path from one station to another, the plane on it. */
function transport(): string {
  return (
    path('q', `M110 ${String(LINE)}Q320 10 530 ${String(LINE)}`) +
    path('d', `M110 ${String(LINE)}Q190 140 280 108`) +
    `<path class="d" transform="translate(296 102) rotate(-20)" d="M-14 -11L16 0L-14 11L-8 0z"/>` +
    dayLine() +
    circle('o', 530, LINE, 9) +
    circle('s', 110, LINE, 11)
  );
}

/** A price line that climbs through stations over a quiet grid. */
function markets(): string {
  const points: readonly [number, number][] = [
    [60, 250],
    [130, 232],
    [190, 246],
    [250, 200],
    [310, 214],
    [370, 160],
    [430, 176],
    [500, 110],
    [560, 96],
  ];
  let grid = '';
  for (let y = 72; y < LINE; y += 44) grid += path('h', `M60 ${String(y)}H580`);
  const line = path('d', 'M' + points.map(([x, y]) => `${String(x)} ${String(y)}`).join('L'));
  const stations = points
    .slice(1, -1)
    .filter((_, i) => i % 2 === 0)
    .map(([x, y]) => circle('o', x, y, 7))
    .join('');
  return grid + dayLine() + line + stations + circle('s', 560, 96, 11);
}

/** A chip whose traces run out to stations; one joins the day line. */
function chip(): string {
  let traces = '';
  let ends = '';
  [110, 150, 190].forEach((y, i) => {
    traces += `M390 ${String(y)}H${String(470 + i * 20)}M250 ${String(y)}H${String(150 - i * 20)}`;
    ends += circle('o', 470 + i * 20, y, 7) + circle('o', 150 - i * 20, y, 7);
  });
  return (
    path('d', 'M250 80h140v140h-140z') +
    path('q', 'M280 110h80v80h-80z') +
    path('d', `${traces}M290 80V40M350 80V40M320 220V${String(LINE)}`) +
    ends +
    dayLine() +
    circle('s', 320, LINE, 11) +
    circle('s', 320, 150, 8)
  );
}

const DRAW: Record<IllustrationTopic, () => string> = {
  earthquake,
  storm,
  space,
  health,
  election,
  court,
  parliament,
  broadcast,
  football,
  diplomacy,
  energy,
  transport,
  markets,
  chip,
};

const THUMB: Record<IllustrationTopic, readonly [number, number, number]> = {
  earthquake: [200, 60, 260],
  storm: [170, 40, 300],
  space: [140, 20, 340],
  health: [180, 70, 280],
  election: [170, 40, 300],
  court: [140, 0, 360],
  parliament: [140, 0, 360],
  broadcast: [150, 10, 340],
  football: [190, 72, 260],
  diplomacy: [160, 0, 320],
  energy: [170, 40, 300],
  transport: [90, 30, 300],
  markets: [240, 10, 340],
  chip: [150, 20, 340],
};

/** Every illustration, drawn once. */
export const ILLUSTRATIONS: Readonly<Record<IllustrationTopic, Illustration>> = Object.fromEntries(
  ILLUSTRATION_TOPICS.map((topic) => [topic, { svg: DRAW[topic](), thumb: THUMB[topic] }]),
) as Record<IllustrationTopic, Illustration>;
