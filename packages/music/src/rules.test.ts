import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { parseMusicEdition, type MusicEdition, type Pick } from './edition.js';
import { readCanon, readScene } from './files.js';
import { SCENE_FROM, STRICT_FROM, checkMusicEdition } from './rules.js';

const sample = (): MusicEdition =>
  parseMusicEdition(
    JSON.parse(readFileSync(new URL('../fixtures/sample-edition.json', import.meta.url), 'utf8')),
  );
const canon = readCanon();
const check = (edition: MusicEdition, history: MusicEdition[] = []) =>
  checkMusicEdition(edition, { history, canon });

function edit(change: (edition: MusicEdition) => void): MusicEdition {
  const edition = sample();
  change(edition);
  return edition;
}

const first = (picks: Pick[]): Pick => {
  const pick = picks[0];
  if (!pick) throw new Error('no pick');
  return pick;
};

describe('music edition check', () => {
  it('passes the sample edition', () => {
    expect(check(sample())).toEqual([]);
  });

  it('needs five songs in every genre', () => {
    const problems = check(edit((e) => e.genres.global.pop()));
    expect(problems).toContain('global has 4 songs; it needs 5.');
  });

  it('refuses techno over 134 BPM', () => {
    const problems = check(
      edit((e) => {
        const pick = first((e.genres.techno ??= []));
        if (pick.bpm) pick.bpm.value = 140;
      }),
    );
    expect(problems.join('\n')).toMatch(/140 BPM is over 134/);
  });

  it('refuses techno without a tempo from a source', () => {
    const problems = check(edit((e) => delete first((e.genres.techno ??= [])).bpm));
    expect(problems.join('\n')).toMatch(/techno needs a BPM/);
  });

  it('drops a tempo two sources disagree on, and a lone half-time reading', () => {
    const problems = check(
      edit((e) => {
        const [a, b] = (e.genres.techno ??= []);
        if (a?.bpm) a.bpm.confirmedBy = { source: 'deezer', value: 140 };
        if (b?.bpm) b.bpm = { source: b.bpm.source, url: b.bpm.url, value: 66 };
      }),
    );
    expect(problems.join('\n')).toMatch(/beatport says 130 BPM but deezer says 140/);
    expect(problems.join('\n')).toMatch(/66 BPM may be a half-time reading/);
  });

  it('holds every stated number against the evidence', () => {
    const problems = check(
      edit((e) => {
        first(e.genres.turkey).reason.en = 'Number 1 on Spotify Türkiye with 3 million plays.';
      }),
    );
    expect(problems).toEqual([
      'turkey "Gece Vardiyası" (Kuzey Ateş): "3 million" in the en reason is not in the evidence.',
    ]);
  });

  it('only calls a song new in its first two weeks', () => {
    const problems = check(edit((e) => (first(e.genres.global).released = '2026-11-01')));
    expect(problems.join('\n')).toMatch(/"new" needs a release in the last 14 days/);
  });

  it('needs a climb on the same chart for climbing', () => {
    const problems = check(
      edit((e) => {
        const pick = e.genres.turkey[2];
        const before = pick?.evidence.find((item) => item.metric === 'rankBefore');
        if (before) before.value = 5;
        if (pick) pick.reason = { en: 'Climbing on Spotify Türkiye.', tr: 'Yükselişte.' };
      }),
    );
    expect(problems.join('\n')).toMatch(/needs a better rank than before/);
  });

  it('needs a top 50 place, a surge or a chart return for an old song', () => {
    const problems = check(
      edit((e) => {
        const pick = e.genres.global[3];
        if (pick) {
          pick.evidence = pick.evidence.filter((item) => item.metric !== 'surge');
          const rank = pick.evidence.find((item) => item.metric === 'rank');
          if (rank) rank.value = 64;
          pick.reason = { en: 'Out in 2017, at number 64 on Spotify US.', tr: '2017, 64. sıra.' };
        }
      }),
    );
    expect(problems.join('\n')).toMatch(/needs a top 50 place today/);
  });

  it('from 25 November, does not count a long-running hit as a comeback', () => {
    const problems = check(
      edit((e) => {
        e.date = STRICT_FROM;
        const pick = e.genres.global[3];
        if (pick) {
          pick.evidence = pick.evidence.filter(
            (item) => item.metric !== 'surge' && item.metric !== 'daysOffChart',
          );
          const rank = pick.evidence.find((item) => item.metric === 'rank');
          if (rank) rank.value = 9;
        }
      }),
    );
    expect(problems.join('\n')).toMatch(/a long-running hit is not a comeback/);
  });

  it('from 25 November, needs a rap chart for a rap pick', () => {
    const strict = check(
      edit((e) => {
        e.date = STRICT_FROM;
        for (const pick of e.genres.turkey) {
          for (const item of pick.evidence) item.chart = item.chart.replace(/rap|hip-hop/gi, 'all');
        }
      }),
    );
    expect(strict.join('\n')).toMatch(/needs a place on a rap chart/);
    const before = check(
      edit((e) => {
        for (const pick of e.genres.turkey) {
          for (const item of pick.evidence) item.chart = item.chart.replace(/rap|hip-hop/gi, 'all');
        }
      }),
    );
    expect(before.join('\n')).not.toMatch(/needs a place on a rap chart/);
  });

  it('only takes all-time picks from the list', () => {
    const problems = check(
      edit((e) => {
        const pick = e.genres.global[4];
        if (pick) pick.title = 'Some Other Song';
      }),
    );
    expect(problems.join('\n')).toMatch(/must come from data\/canon.json/);
  });

  it('keeps one song per lead artist per genre and no song twice on the page', () => {
    const problems = check(
      edit((e) => {
        const [a, b] = e.genres.turkey;
        if (a && b) b.artists = [...a.artists];
        const copy = e.genres.global[0];
        const tempo = (e.genres.techno ??= [])[0]?.bpm;
        if (copy && tempo) (e.genres.techno ??= [])[0] = { ...copy, bpm: tempo };
      }),
    );
    expect(problems.join('\n')).toMatch(/Kuzey Ateş already has "Gece Vardiyası" in turkey/);
    expect(problems.join('\n')).toMatch(/is the same song as global "Glass Ceiling"/);
  });

  it('does not repeat a song within 30 days, or an all-time pick within 180', () => {
    const earlier = edit((e) => (e.date = '2026-06-01'));
    const lastWeek = edit((e) => (e.date = '2026-11-16'));
    const problems = check(sample(), [earlier, lastWeek]);
    expect(problems.filter((p) => p.includes('2026-11-16'))).toHaveLength(15);
    expect(problems.filter((p) => p.includes('2026-06-01'))).toHaveLength(3);
  });

  it('needs something to play', () => {
    const problems = check(edit((e) => (first(e.genres.global).play = {})));
    expect(problems.join('\n')).toMatch(/nothing to play/);
  });

  it('refuses numbers read too long before publishing', () => {
    const problems = check(
      edit((e) => {
        const item = first(e.genres.global).evidence[0];
        if (item) item.at = '2026-11-21T12:00:00Z';
      }),
    );
    expect(problems.join('\n')).toMatch(/more than 36 hours before publishing/);
  });

  it('takes Indie Dance as the third genre from 27 November, measured on an Indie Dance list', () => {
    const stillTechno = edit((e) => (e.date = '2026-11-27'));
    expect(check(stillTechno).join('\n')).toMatch(
      /third genre is Indie Dance; 2026-11-27 needs indiedance/,
    );

    const indie = edit((e) => {
      e.date = '2026-11-27';
      e.genres.indiedance = e.genres.techno ?? [];
      for (const pick of e.genres.indiedance) delete pick.bpm;
      delete e.genres.techno;
    });
    const problems = check(indie).join('\n');
    expect(problems).not.toMatch(/third genre/);
    expect(problems).toMatch(/an Indie Dance pick needs a place on an Indie Dance chart or list/);
  });

  it('refuses an edition with both techno and Indie Dance', () => {
    expect(() =>
      parseMusicEdition({ ...sample(), genres: { ...sample().genres, indiedance: [] } }),
    ).toThrow(/either techno or indiedance/);
  });

  it('never picks an Indie Dance favourite twice', () => {
    const toIndie = (e: MusicEdition) => {
      e.genres.indiedance = e.genres.techno ?? [];
      for (const pick of e.genres.indiedance) delete pick.bpm;
      delete e.genres.techno;
    };
    const today = edit((e) => {
      e.date = '2027-12-31';
      toIndie(e);
    });
    const longAgo = edit((e) => {
      e.date = '2026-11-29';
      toIndie(e);
    });
    const alltime = (today.genres.indiedance ?? []).filter((pick) => pick.kind === 'alltime');
    const repeats = check(today, [longAgo]).filter((p) => p.includes('never picked twice'));
    expect(repeats).toHaveLength(alltime.length);
    expect(alltime.length).toBeGreaterThan(0);
  });

  describe('Indie Dance as the scene means it, from 30 November', () => {
    const scene = readScene();
    const indie = (change: (picks: Pick[]) => void) =>
      edit((e) => {
        e.date = SCENE_FROM;
        e.genres.indiedance = e.genres.techno ?? [];
        for (const pick of e.genres.indiedance) {
          delete pick.bpm;
          pick.evidence = pick.evidence.map((item) => ({
            ...item,
            chart: 'Bandcamp Indie Dance, best-selling',
          }));
        }
        delete e.genres.techno;
        change(e.genres.indiedance);
      });
    const sceneProblems = (edition: MusicEdition) =>
      checkMusicEdition(edition, { history: [], canon, scene })
        .filter((p) => /scene list|outside Indie Dance|retired/.test(p))
        .join('\n');

    it('refuses a new pick with no scene artist or label', () => {
      const edition = indie((picks) => {
        const pick = first(picks.filter((p) => p.kind !== 'alltime'));
        pick.artists = ['Psychemagik'];
      });
      expect(sceneProblems(edition)).toMatch(/"[^"]+" \(Psychemagik\): no artist or label/);
    });

    it('takes a scene artist or a scene label', () => {
      const edition = indie((picks) => {
        const [a, ...rest] = picks.filter((p) => p.kind !== 'alltime');
        if (a) a.artists = ['Echo & Red Axes'];
        for (const pick of rest) {
          pick.artists = ['Someone New'];
          pick.label = 'Disco Halal';
        }
      });
      expect(sceneProblems(edition)).not.toMatch(/no artist or label/);
    });

    it('refuses a tempo outside 108 to 130 BPM', () => {
      const edition = indie((picks) => {
        const pick = first(picks);
        pick.bpm = {
          value: 136,
          source: 'preview',
          url: 'https://audio-ssl.itunes.apple.com/x.m4a',
        };
      });
      expect(sceneProblems(edition)).toMatch(/136 BPM is outside Indie Dance's 108 to 130/);
    });

    it('no longer picks a retired all-time entry', () => {
      const retired = canon.find((entry) => entry.genre === 'indiedance' && entry.retired);
      if (!retired) throw new Error('no retired entry');
      const edition = indie((picks) => {
        const pick = first(picks.filter((p) => p.kind === 'alltime'));
        pick.title = retired.title;
        pick.artists = [...retired.artists];
      });
      expect(sceneProblems(edition)).toMatch(/retired from the all-time list on 2026-11-30/);
    });
  });
});
