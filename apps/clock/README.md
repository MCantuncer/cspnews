# @cspnews/clock

The clock: a small Cloudflare Worker that starts the collecting workflows on GitHub on time. GitHub's own timer runs one to four hours late on busy days, or not at all (the 11:45 Collect on 30 November never ran, and the midday bulletin was missed), so the Worker's timer starts them instead. Each workflow keeps its GitHub timer as a backup.

| Istanbul time            | Workflow            | For                               |
| ------------------------ | ------------------- | --------------------------------- |
| 06:45 and 17:45 daily    | `collect.yml`       | The morning and evening bulletins |
| 11:45 and 21:45 weekdays | `collect.yml`       | The midday and late bulletins     |
| 16:30 daily              | `music-collect.yml` | The day's music edition           |

The times are the cron lines in `wrangler.jsonc` (UTC; Istanbul is UTC+3 all year) and the `SCHEDULE` in `src/clock.ts`; a test keeps the two in step. A failed start is tried again twice (after 15 and 30 seconds) and then shows as an error in the Worker's logs.

It has no address and costs nothing on Cloudflare's free plan.

## Setup (once)

1. On GitHub, create a fine-grained personal access token (Settings → Developer settings → Fine-grained tokens): repository access **Only select repositories** → `cspnews`, permission **Actions: Read and write**, and the longest expiry you are comfortable with.
2. From the repository root: `pnpm install`, then `pnpm --filter @cspnews/clock exec wrangler login` (once per machine).
3. `pnpm --filter @cspnews/clock exec wrangler secret put GITHUB_TOKEN` and paste the token.
4. `pnpm --filter @cspnews/clock run deploy`.

To check it, open the Worker in the Cloudflare dashboard: **Settings → Trigger events** lists the three cron lines, and **Logs** shows "Started collect.yml" after each run. The Actions tab on GitHub shows the runs as started by `workflow_dispatch`. When the token expires, repeat steps 1 and 3.
