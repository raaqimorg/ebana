import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  THEME,
  arabicNumber,
  lessonCount,
  lessonPosition,
  minuteCount,
  questionCount,
  sectionCount,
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

describe('sectionCount', () => {
  it.each([
    [1, 'قسم واحد'],
    [2, 'قسمان'],
    [3, '٣ أقسام'],
    [11, '١١ قسما'],
    [100, '١٠٠ قسم'],
  ])('counts %i as %s', (count, label) => {
    expect(sectionCount(count)).toBe(label);
  });
});

describe('questionCount', () => {
  it.each([
    [1, 'سؤال واحد'],
    [2, 'سؤالان'],
    [3, '٣ أسئلة'],
    [11, '١١ سؤالا'],
    [100, '١٠٠ سؤال'],
  ])('counts %i as %s', (count, label) => {
    expect(questionCount(count)).toBe(label);
  });
});

describe('THEME', () => {
  it('matches the page color in the stylesheet', () => {
    const css = readFileSync(new URL('../styles/global.css', import.meta.url), 'utf8');
    expect(css).toContain(`--color-page: light-dark(${THEME.light}, ${THEME.dark});`);
  });
});
