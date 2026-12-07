import { describe, expect, it } from 'vitest';
import { dockAway } from './scroll';

describe('dockAway', () => {
  it('changes nothing on a small move', () => {
    expect(dockAway(0, 4, 1000)).toBeUndefined();
  });

  it('hides the dock on a scroll down', () => {
    expect(dockAway(0, 100, 1000)).toBe(true);
  });

  it('shows the dock on a scroll up', () => {
    expect(dockAway(100, 40, 1000)).toBe(false);
  });

  it('shows the dock at the page end', () => {
    expect(dockAway(900, 990, 1000)).toBe(false);
  });

  it.each([
    [10, -10],
    [-30, -10],
  ])('shows the dock above the top, from %i to %i', (last, now) => {
    expect(dockAway(last, now, 1000)).toBe(false);
  });
});
