import { markdownToHtml } from 'satteri';
import { describe, expect, it } from 'vitest';
import { markedPieces, marks } from './marks';
import { tables } from './tables';

const render = (markdown: string): string =>
  markdownToHtml(markdown, { hastPlugins: [tables, marks], features: { rawHtml: true } }).html;

const MARKED = '<span class="marked">';

describe('markedPieces', () => {
  it('splits a sentence into its marked words and the rest', () => {
    expect(markedPieces('ظل المطرُ غزيرًا.')).toEqual([
      { text: 'ظل ', marked: false },
      { text: 'المطرُ', marked: true },
      { text: ' ', marked: false },
      { text: 'غزيرًا', marked: true },
      { text: '.', marked: false },
    ]);
  });

  it('returns an unmarked sentence as one piece', () => {
    expect(markedPieces('جاء زيد.')).toEqual([{ text: 'جاء زيد.', marked: false }]);
  });

  it.each([
    ['fatha', 'كتبَ'],
    ['damma', 'المطرُ'],
    ['kasra', 'الماءِ'],
    ['sukun', 'اكتبْ'],
    ['tanween with fatha', 'غزيرًا'],
    ['tanween with damma', 'باردٌ'],
    ['tanween with kasra', 'كتابٍ'],
  ])('counts a %s as a mark', (_name, word) => {
    expect(markedPieces(word)).toEqual([{ text: word, marked: true }]);
  });

  it('does not count a lone shadda', () => {
    expect(markedPieces('تدرّب')).toEqual([{ text: 'تدرّب', marked: false }]);
  });
});

describe('marks', () => {
  it('wraps a word with a damma', () => {
    expect(render('نزل المطرُ اليوم.')).toBe(`<p>نزل ${MARKED}المطرُ</span> اليوم.</p>\n`);
  });

  it('leaves a word with only a shadda', () => {
    expect(render('تدرّب ثم تعلّم.')).toBe('<p>تدرّب ثم تعلّم.</p>\n');
  });

  it('keeps punctuation and brackets outside the span', () => {
    expect(render('قل: (كتبُوا)، و«فهمَ».')).toBe(
      `<p>قل: (${MARKED}كتبُوا</span>)، و«${MARKED}فهمَ</span>».</p>\n`
    );
  });

  it('leaves an unmarked sentence unchanged', () => {
    expect(render('جاء زيد راكبا.')).toBe('<p>جاء زيد راكبا.</p>\n');
  });

  it('wraps a marked word inside bold text once', () => {
    expect(render('**ذُو** علم')).toBe(`<p><strong>${MARKED}ذُو</span></strong> علم</p>\n`);
  });

  it('wraps a marked word inside a table cell once', () => {
    const html = render('| الحال | المثال |\n| --- | --- |\n| الضم | كتبُوا |\n');
    expect(html).toContain(`<td data-label="المثال" class="short">${MARKED}كتبُوا</span></td>`);
    expect(html.split(MARKED)).toHaveLength(2);
  });

  it('wraps a marked word inside a question', () => {
    expect(
      render('<details>\n<summary>أدخل «أصبح» على «الجوُّ».</summary>\n\nجواب.\n\n</details>\n')
    ).toContain(`<summary>أدخل «أصبح» على «${MARKED}الجوُّ</span>».</summary>`);
  });
});
