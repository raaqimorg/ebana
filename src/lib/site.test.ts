import { describe, expect, it } from 'vitest';
import { pageCount } from './site';

describe('pageCount', () => {
  it.each([
    [1, 'صفحة واحدة'],
    [2, 'صفحتان'],
    [3, '٣ صفحات'],
    [10, '١٠ صفحات'],
    [11, '١١ صفحة'],
    [16, '١٦ صفحة'],
    [100, '١٠٠ صفحة'],
  ])('counts %i as %s', (count, label) => {
    expect(pageCount(count)).toBe(label);
  });
});
