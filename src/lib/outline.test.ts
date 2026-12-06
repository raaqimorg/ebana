import { describe, expect, it } from 'vitest';
import {
  asciiTree,
  buildOutline,
  countLeaves,
  neighbours,
  parseSegment,
  trail,
  type Page,
} from './outline';

const page = (id: string, title: string, isFolder = false): Page => ({ id, title, isFolder });

const PAGES: Page[] = [
  page('2-kalam', 'الكلام', true),
  page('2-kalam/1-fil', 'الجملة الفعلية'),
  page('2-kalam/2-ism', 'الجملة الاسمية'),
  page('1-kalimah', 'الكلمة', true),
  page('1-kalimah/10-harf', 'الحرف'),
  page('1-kalimah/2-ism', 'الاسم'),
];

describe('parseSegment', () => {
  it('reads the order and the slug', () => {
    expect(parseSegment('12-al-kalam')).toEqual({ order: 12, slug: 'al-kalam' });
  });

  it.each(['al-kalam', '1_al-kalam', '1-Al-Kalam', '١-al-kalam', '1-al--kalam', '1-'])(
    'refuses "%s"',
    (segment) => {
      expect(() => parseSegment(segment)).toThrow(segment);
    }
  );
});

describe('buildOutline', () => {
  it('orders siblings by number, not by text', () => {
    const outline = buildOutline(PAGES);
    expect(outline.map((node) => node.title)).toEqual(['الكلمة', 'الكلام']);
    expect(outline[0]?.children.map((node) => node.title)).toEqual(['الاسم', 'الحرف']);
  });

  it('drops the numbers from the links', () => {
    const outline = buildOutline(PAGES);
    expect(outline[0]?.href).toBe('/kalimah/');
    expect(outline[0]?.children[1]?.href).toBe('/kalimah/harf/');
  });

  it('refuses a folder with no title', () => {
    expect(() => buildOutline([page('1-kalimah/1-ism', 'الاسم')])).toThrow(
      'content/1-kalimah/index.md'
    );
  });

  it('refuses a folder with no pages', () => {
    expect(() => buildOutline([page('1-kalimah', 'الكلمة', true)])).toThrow(
      'content/1-kalimah/ is a folder with no pages in it'
    );
  });

  it('refuses two siblings with one number', () => {
    expect(() => buildOutline([page('1-ism', 'الاسم'), page('1-fil', 'الفعل')])).toThrow(
      'content/ has two entries numbered 1'
    );
  });

  it('refuses two siblings that share a link', () => {
    expect(() =>
      buildOutline([
        page('1-kalimah', 'الكلمة', true),
        page('1-kalimah/1-ism', 'الاسم'),
        page('1-kalimah/2-ism', 'الاسم'),
      ])
    ).toThrow('content/1-kalimah/ has two entries named "ism"');
  });

  it('refuses a book with no pages', () => {
    expect(() => buildOutline([])).toThrow('the book has no pages');
  });
});

describe('reading', () => {
  const outline = buildOutline(PAGES);

  it('counts the pages a reader opens', () => {
    expect(countLeaves(outline)).toBe(4);
  });

  it('walks the pages in reading order, across parts', () => {
    expect(neighbours(outline, '1-kalimah/10-harf')).toEqual({
      previous: expect.objectContaining({ id: '1-kalimah/2-ism' }),
      next: expect.objectContaining({ id: '2-kalam/1-fil' }),
    });
  });

  it('has no previous page at the start', () => {
    expect(neighbours(outline, '1-kalimah/2-ism').previous).toBeUndefined();
  });

  it('gives the trail from the part to the page', () => {
    expect(trail(outline, '2-kalam/2-ism').map((node) => node.title)).toEqual([
      'الكلام',
      'الجملة الاسمية',
    ]);
  });
});

describe('asciiTree', () => {
  it('draws branches that open toward right-to-left text', () => {
    expect(asciiTree(buildOutline(PAGES))).toBe(
      [
        '┤── الكلمة',
        '│   ┤── الاسم',
        '│   ┘── الحرف',
        '┘── الكلام',
        '    ┤── الجملة الفعلية',
        '    ┘── الجملة الاسمية',
        '',
      ].join('\n')
    );
  });
});
