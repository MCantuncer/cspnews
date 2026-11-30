import type { LocalStory, WrittenStory } from '@cspnews/core';

import { allBulletins } from './bulletins.js';
import { illustrationTopic } from './illustration-topic.js';
import type { IllustrationTopic } from './illustrations.js';
import { logoUrl, photoUrl } from './media.js';
import { visualFor, withoutRepeats, type Visual } from './visual.js';

let written: Map<string, WrittenStory> | undefined;

/** The illustration topic of a published story, read from both of its versions. */
function topicOf(storyId: string): IllustrationTopic | undefined {
  written ??= new Map(
    allBulletins().flatMap(({ bulletin }) => bulletin.stories.map((story) => [story.id, story])),
  );
  const story = written.get(storyId);
  return story && illustrationTopic(story);
}

/** The visual a published story shows, using the media saved next to the bulletins. */
export function storyVisual(story: LocalStory): Visual {
  return visualFor(story, { photo: photoUrl, logo: logoUrl, illustration: topicOf });
}

/**
 * The visuals of a list of stories, for Contents and the one-minute page: an illustration
 * shows the first time its topic comes up, and the later stories show none, so a list never
 * repeats the same drawing (docs/design/decisions/illustrations.md).
 */
export function listVisuals(stories: readonly LocalStory[]): Visual[] {
  return withoutRepeats(stories.map(storyVisual));
}
