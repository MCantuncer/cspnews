import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { SCHEDULE, dispatch } from './clock.js';

function answer(status: number, body = ''): Response {
  return new Response(status === 204 ? null : body, { status });
}

function recorder(...answers: (Response | Error)[]) {
  const calls: { url: string; init: RequestInit }[] = [];
  const send = ((url: string, init: RequestInit) => {
    calls.push({ url, init });
    const next = answers.shift();
    if (!next || next instanceof Error) return Promise.reject(next ?? new Error('no answer left'));
    return Promise.resolve(next);
  }) as unknown as typeof fetch;
  return { calls, send };
}

const base = {
  repository: 'owner/repo',
  token: 'token',
  workflow: 'collect.yml',
  wait: () => Promise.resolve(),
};

describe('the schedule', () => {
  it('has a workflow for every cron line in wrangler.jsonc, and no other', () => {
    const config = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
    const crons = /"crons":\s*\[([^\]]*)\]/.exec(config)?.[1] ?? '';
    const lines = [...crons.matchAll(/"([^"]+)"/g)].map((match) => match[1]);
    expect(lines.sort()).toEqual(Object.keys(SCHEDULE).sort());
  });

  it('starts Collect 45 minutes before each bulletin, Istanbul time', () => {
    const collect = Object.entries(SCHEDULE)
      .filter(([, workflow]) => workflow === 'collect.yml')
      .map(([cron]) => cron);
    expect(collect).toEqual(['45 3,14 * * *', '45 8,18 * * MON-FRI']);
  });
});

describe('dispatch', () => {
  it('asks GitHub to run the workflow on main', async () => {
    const { calls, send } = recorder(answer(204));
    await dispatch({ ...base, fetch: send });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe(
      'https://api.github.com/repos/owner/repo/actions/workflows/collect.yml/dispatches',
    );
    expect(calls[0]?.init.method).toBe('POST');
    expect(JSON.parse(calls[0]?.init.body as string)).toEqual({ ref: 'main' });
    expect((calls[0]?.init.headers as Record<string, string>).authorization).toBe('Bearer token');
  });

  it('tries again after a server error or a dropped connection', async () => {
    const { calls, send } = recorder(answer(502), new Error('reset'), answer(204));
    await dispatch({ ...base, fetch: send });
    expect(calls).toHaveLength(3);
  });

  it('gives up on a refusal at once and says why', async () => {
    const { calls, send } = recorder(answer(401, 'Bad credentials'), answer(204));
    await expect(dispatch({ ...base, fetch: send })).rejects.toThrow(
      'Could not start collect.yml. GitHub answered 401: Bad credentials',
    );
    expect(calls).toHaveLength(1);
  });

  it('fails after the last attempt', async () => {
    const { calls, send } = recorder(answer(500), answer(500), answer(503, 'down'));
    await expect(dispatch({ ...base, fetch: send })).rejects.toThrow('GitHub answered 503: down');
    expect(calls).toHaveLength(3);
  });
});
