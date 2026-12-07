export const SCROLL_SLACK = 8;
export const END_SLACK = 24;

export const dockAway = (last: number, now: number, end: number): boolean | undefined => {
  if (Math.abs(now - last) < SCROLL_SLACK) return undefined;
  return now > last && now > 0 && now < end - END_SLACK;
};
