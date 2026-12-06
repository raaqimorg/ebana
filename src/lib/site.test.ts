import { describe, expect, it } from 'vitest';
import { lessonCount, lessonPosition, pageCount } from './site';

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

describe('lessonPosition', () => {
  it('places a page in the book with Arabic-Indic digits', () => {
    expect(lessonPosition(6, 16)).toBe('الدرس ٦ من ١٦');
  });
});

describe('lessonCount', () => {
  it.each([
    [1, 'درس واحد'],
    [2, 'درسان'],
    [3, '٣ دروس'],
    [10, '١٠ دروس'],
    [16, '١٦ درسا'],
    [99, '٩٩ درسا'],
    [100, '١٠٠ درس'],
  ])('counts %i as %s', (count, label) => {
    expect(lessonCount(count)).toBe(label);
  });
});
