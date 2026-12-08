import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  THEME_COLOR,
  arabicNumber,
  lessonCount,
  lessonPosition,
  minuteCount,
  partCount,
  partLabel,
} from './site';

describe('arabicNumber', () => {
  it('writes a number in Arabic-Indic digits', () => {
    expect(arabicNumber(16)).toBe('١٦');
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

describe('minuteCount', () => {
  it.each([
    [1, 'دقيقة واحدة'],
    [2, 'دقيقتان'],
    [4, '٤ دقائق'],
    [10, '١٠ دقائق'],
    [11, '١١ دقيقة'],
  ])('counts %i as %s', (count, label) => {
    expect(minuteCount(count)).toBe(label);
  });
});

describe('THEME_COLOR', () => {
  it('matches the page color in the stylesheet', () => {
    const css = readFileSync(new URL('../styles/tokens.css', import.meta.url), 'utf8');
    expect(css).toContain(`--color-page: ${THEME_COLOR};`);
  });
});

describe('partLabel', () => {
  it('names a part by its Arabic ordinal', () => {
    expect(partLabel(1)).toBe('الجزء الأول');
    expect(partLabel(2)).toBe('الجزء الثاني');
    expect(partLabel(10)).toBe('الجزء العاشر');
  });

  it('falls back to the number past the tenth part', () => {
    expect(partLabel(11)).toBe('الجزء ١١');
  });
});

describe('partCount', () => {
  it('counts parts in Arabic', () => {
    expect(partCount(1)).toBe('جزء واحد');
    expect(partCount(2)).toBe('جزءان');
    expect(partCount(3)).toBe('٣ أجزاء');
    expect(partCount(11)).toBe('١١ جزءا');
  });
});
