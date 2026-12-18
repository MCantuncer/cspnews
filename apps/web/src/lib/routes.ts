import { allBulletins } from './bulletins.js';

/**
 * Static paths shared by the English pages and their Turkish copies under `/tr`, so both
 * languages always build the same set of bulletins and stories.
 */
export function bulletinRoutes() {
  return allBulletins().map((published) => ({
    params: { date: published.date, slot: published.slot },
    props: { published },
  }));
}

export function storyRoutes() {
  return allBulletins().flatMap((published) =>
    published.bulletin.stories.map((story, index) => ({
      params: { date: published.date, slot: published.slot, story: story.id },
      props: { published, story, index },
    })),
  );
}

export function transferRoutes() {
  return allBulletins().flatMap((published) =>
    (published.bulletin.transfers ?? []).map((move) => ({
      params: { date: published.date, slot: published.slot, move: move.id },
      props: { published, move },
    })),
  );
}

export function spotlightRoutes() {
  return allBulletins().flatMap((published) =>
    (published.bulletin.andFinally?.light ?? []).map((story) => ({
      params: { date: published.date, slot: published.slot, light: story.id },
      props: { published, story },
    })),
  );
}

export function abroadRoutes() {
  return allBulletins().flatMap((published) =>
    (published.bulletin.abroad ?? []).map((item) => ({
      params: { date: published.date, slot: published.slot, person: item.id },
      props: { published, item },
    })),
  );
}
