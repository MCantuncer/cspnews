/**
 * What the clock starts, and when. The keys are the Worker's cron lines in wrangler.jsonc (UTC;
 * Istanbul is UTC+3 all year). Each workflow keeps its own GitHub timer as a backup.
 */
export const SCHEDULE: Readonly<Record<string, string>> = {
  // Collect for the morning and evening bulletins: 06:45 and 17:45 Istanbul, every day.
  '45 3,14 * * *': 'collect.yml',
  // Collect for the midday and late bulletins: 11:45 and 21:45 Istanbul, weekdays.
  '45 8,18 * * MON-FRI': 'collect.yml',
  // Music Collect for the day's music edition: 16:30 Istanbul, every day.
  '30 13 * * *': 'music-collect.yml',
};

export interface DispatchOptions {
  /** `owner/name` of the repository. */
  readonly repository: string;
  /** A GitHub token that may start the repository's workflows (Actions: read and write). */
  readonly token: string;
  readonly workflow: string;
  readonly ref?: string;
  readonly attempts?: number;
  readonly fetch?: typeof fetch;
  readonly wait?: (ms: number) => Promise<void>;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Starts a workflow on GitHub (`workflow_dispatch`). GitHub answers 204 when the run is queued.
 * A server error or a dropped connection is tried again, after 15 and then 30 seconds; a refusal
 * (a bad token, an unknown workflow) is not, because it would only be refused again.
 */
export async function dispatch(options: DispatchOptions): Promise<void> {
  const send = options.fetch ?? fetch;
  const pause = options.wait ?? wait;
  const attempts = options.attempts ?? 3;
  const url = `https://api.github.com/repos/${options.repository}/actions/workflows/${options.workflow}/dispatches`;
  let problem = '';
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    if (attempt > 1) await pause(15_000 * 2 ** (attempt - 2));
    try {
      const response = await send(url, {
        method: 'POST',
        headers: {
          accept: 'application/vnd.github+json',
          authorization: `Bearer ${options.token}`,
          'content-type': 'application/json',
          'user-agent': 'cspnews-clock',
          'x-github-api-version': '2022-11-28',
        },
        body: JSON.stringify({ ref: options.ref ?? 'main' }),
      });
      if (response.ok) return;
      problem = `GitHub answered ${String(response.status)}: ${(await response.text()).slice(0, 300)}`;
      if (response.status < 500 && response.status !== 429) break;
    } catch (error) {
      problem = `GitHub could not be reached: ${String(error)}`;
    }
  }
  throw new Error(`Could not start ${options.workflow}. ${problem}`);
}
