/**
 * The clock Worker: on each of its cron lines it starts the matching workflow on GitHub
 * (clock.ts). It has no address; its runs and any failure show in the Worker's logs.
 */
import { SCHEDULE, dispatch } from './clock.js';

export interface Env {
  /** `owner/name` of the repository whose workflows it starts. */
  readonly REPOSITORY: string;
  /** Secret: a GitHub token with Actions read and write on that repository only. */
  readonly GITHUB_TOKEN: string;
}

interface ScheduledController {
  readonly cron: string;
}

export default {
  async scheduled(controller: ScheduledController, env: Env): Promise<void> {
    const workflow = SCHEDULE[controller.cron];
    if (!workflow) throw new Error(`No workflow for the cron line "${controller.cron}".`);
    await dispatch({ repository: env.REPOSITORY, token: env.GITHUB_TOKEN, workflow });
    console.log(`Started ${workflow} (${controller.cron}).`);
  },
};
