import { describe, expect, it } from 'vitest';
import { excerpt, opening, questionTotal, readingMinutes, wordCount } from './markdown';

describe('excerpt', () => {
  it('takes the opening paragraph and drops its Markdown', () => {
    expect(excerpt('الكلمة **اسم** و[فعل](https://example.com).\n\n## الاسم\n\nنص')).toBe(
      'الكلمة اسم وفعل.'
    );
  });

  it('drops the emphasis that marks a word', () => {
    expect(excerpt('ثلاثة أنواع: *اسم*، و*فعل*، و*حرف*.')).toBe('ثلاثة أنواع: اسم، وفعل، وحرف.');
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

describe('opening', () => {
  it('takes the first paragraph in full, as plain text', () => {
    expect(opening('# عنوان\n\nالفقرة **الأولى**.\n\nالثانية.')).toBe('الفقرة الأولى.');
  });

  it('returns nothing when the page has no paragraph', () => {
    expect(opening('| أ |\n| --- |\n')).toBeUndefined();
  });
});

describe('wordCount', () => {
  it('counts the words in a table, not its rules', () => {
    expect(wordCount('| أ | ب |\n| --- | --- |\n')).toBe(2);
  });

  it('counts the words in a question, not its tags', () => {
    expect(wordCount('<details>\n<summary>ما هو؟</summary>\n\nجواب.\n\n</details>')).toBe(3);
  });

  it('counts a link by its text', () => {
    expect(wordCount('**نحو:** جاء [زيد](https://example.com)')).toBe(3);
  });

  it('counts nothing in an empty body', () => {
    expect(wordCount('')).toBe(0);
  });
});

describe('readingMinutes', () => {
  it.each([
    ['', 1],
    ['كلمة '.repeat(150), 1],
    ['كلمة '.repeat(225), 2],
    ['كلمة '.repeat(1529), 10],
  ])('reads %# in %i minutes', (markdown, minutes) => {
    expect(readingMinutes(markdown)).toBe(minutes);
  });
});

describe('questionTotal', () => {
  const question = '<details>\n<summary>ما هو؟</summary>\n\nجواب.\n\n</details>\n';

  it('counts the questions on a page', () => {
    expect(questionTotal(`## تدرب\n\n${question}\n${question}`)).toBe(2);
  });

  it('counts a question whose tag carries an attribute', () => {
    expect(questionTotal('<details open>\n<summary>ما هو؟</summary>\n\nجواب.\n\n</details>')).toBe(
      1
    );
  });

  it('counts nothing on a page with no questions', () => {
    expect(questionTotal('## خلاصة\n\n- بند عن details\n')).toBe(0);
  });
});
