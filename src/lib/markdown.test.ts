import { describe, expect, it } from 'vitest';
import { excerpt } from './markdown';

describe('excerpt', () => {
  it('takes the opening paragraph and drops its Markdown', () => {
    expect(excerpt('الكلمة **اسم** و[فعل](https://example.com).\n\n## الاسم\n\nنص')).toBe(
      'الكلمة اسم وفعل.'
    );
  });

  it('skips headings, tables, and lists before the first paragraph', () => {
    expect(excerpt('## عنوان\n\n| أ | ب |\n\n- بند\n\nالفقرة الأولى.')).toBe('الفقرة الأولى.');
  });

  it('cuts a long paragraph at a word boundary', () => {
    expect(excerpt('كلمة '.repeat(50), 18)).toBe('كلمة كلمة كلمة…');
  });

  it('returns nothing for an empty body', () => {
    expect(excerpt('')).toBeUndefined();
  });
});
