import { describe, expect, it } from 'vitest';

import { ILLUSTRATION_TOPICS, ILLUSTRATIONS } from './illustrations.js';

describe('ILLUSTRATIONS', () => {
  it('draws every topic with one filled station and a thumbnail inside the frame', () => {
    for (const topic of ILLUSTRATION_TOPICS) {
      const { svg, thumb } = ILLUSTRATIONS[topic];
      expect(svg.match(/class="s"/g)?.length ?? 0, topic).toBeGreaterThanOrEqual(1);
      expect(svg).not.toMatch(/NaN|undefined/);
      const [x, y, side] = thumb;
      expect(x >= 0 && y >= 0 && x + side <= 640 && y + side <= 360, topic).toBe(true);
    }
  });
});
