import { markdownToHtml } from 'satteri';
import { describe, expect, it } from 'vitest';
import { COLUMN_CAP, GRID_DEMAND, tableDemand, tables } from './tables';

const render = (markdown: string): string =>
  markdownToHtml(markdown, { hastPlugins: [tables] }).html;

const pair = (first: number, second: number): string =>
  `| أ | ب |\n| --- | --- |\n| ${'ا'.repeat(first)} | ${'ب'.repeat(second)} |\n`;

const triple = (first: number, second: number, third: number): string =>
  `| أ | ب | ج |\n| --- | --- | --- |\n| ${'ا'.repeat(first)} | ${'ب'.repeat(second)} | ${'ج'.repeat(third)} |\n`;

const WIDE = `| الباب | الرفع | النصب |\n| --- | --- | --- |\n| ${'ا'.repeat(30)} | الضمة | ${'ب'.repeat(17)} |\n| | | الألف |\n| | الواو | |\n`;

describe('tableDemand', () => {
  it('adds the longest cell of each column and two for each column', () => {
    expect(
      tableDemand([
        ['اسم', 'ا'],
        ['ا', 'خمسة٥'],
      ])
    ).toBe(3 + 2 + 5 + 2);
  });

  it('caps a column at 22 characters', () => {
    expect(tableDemand([['ا'.repeat(COLUMN_CAP + 30)]])).toBe(COLUMN_CAP + 2);
  });

  it('counts a missing cell as empty', () => {
    expect(tableDemand([['ا'], ['ا', 'اب']])).toBe(1 + 2 + 2 + 2);
  });
});

describe('tables', () => {
  it('draws a table with a demand of 36 as a grid', () => {
    const html = render(triple(10, 10, 10));
    expect(GRID_DEMAND).toBe(36);
    expect(html).toContain('<div class="table-frame grid"><table><thead><tr><th>أ</th>');
  });

  it('draws a table with three columns and a demand of 37 as a stack', () => {
    expect(render(triple(10, 10, 11))).toContain(
      '<div class="table-frame stack"><table role="table">'
    );
  });

  it('draws a table with two columns as a grid, whatever its demand', () => {
    expect(render(pair(COLUMN_CAP, COLUMN_CAP))).toContain('<div class="table-frame grid">');
  });

  it('gives the frame no tab stop, role, or label', () => {
    expect(render(pair(1, 1))).not.toMatch(/tabindex|role=|aria-label/u);
  });

  it('turns the first cell of a row into its header', () => {
    expect(render(pair(3, 3))).toContain('<tr><th scope="row">ااا</th>');
  });

  it('labels every other cell with its column header', () => {
    expect(render(pair(3, 3))).toContain('<td data-label="ب"><span class="value">ببب</span></td>');
  });

  it('gives a stack the roles of a table', () => {
    const html = render(WIDE);
    expect(html).toContain('<thead role="rowgroup"><tr role="row"><th role="columnheader">الباب');
    expect(html).toContain(
      '<tbody role="rowgroup"><tr role="row"><th scope="row" role="rowheader">'
    );
    expect(html).toContain(
      '<td data-label="الرفع" role="cell"><span class="value">الضمة</span></td>'
    );
  });

  it('gives a grid no roles', () => {
    expect(render(pair(3, 3))).not.toContain('role=');
  });

  it('wraps the children of each value cell in one span', () => {
    expect(render('| أ | ب |\n| --- | --- |\n| ا | ب **ج** |\n')).toContain(
      '<td data-label="ب"><span class="value">ب <strong>ج</strong></span></td>'
    );
  });

  it('marks an empty cell', () => {
    expect(render(WIDE)).toContain(
      '<td data-label="النصب" class="empty" role="cell"><span class="value"></span></td>'
    );
  });

  it('marks every row that continues the group above it', () => {
    const html = render(WIDE);
    expect(html.match(/<tr class="continues" role="row"><td role="cell"><\/td>/gu)).toHaveLength(2);
  });

  it('does not mark a first row with an empty first cell as a continuation', () => {
    const html = render('| أ | ب |\n| --- | --- |\n| | ب |\n| | ج |\n');
    expect(html).not.toContain('continues');
    expect(html).toContain(
      '<tr><td></td><td data-label="ب"><span class="value">ب</span></td></tr>'
    );
  });

  it('draws a table whose last header cell is إعرابها as a worked table', () => {
    expect(render('| الكلمة | إعرابها |\n| --- | --- |\n| جاء | فعل ماض |\n')).toBe(
      '<div class="table-frame worked"><table><thead><tr><th>الكلمة</th><th>إعرابها</th></tr></thead>' +
        '<tbody><tr><th scope="row" class="word">جاء</th><td>فعل ماض</td></tr></tbody></table></div>\n'
    );
  });

  it('groups a three-column worked table by sentence', () => {
    const html = render(
      '| الجملة | الكلمة | إعرابها |\n| --- | --- | --- |\n| جاء زيد | جاء | فعل ماض |\n| | زيد | فاعل |\n| ذهب عمرو | ذهب | فعل ماض |\n'
    );
    expect(html).toBe(
      '<div class="table-frame worked"><table><thead><tr><th>الكلمة</th><th>إعرابها</th></tr></thead>' +
        '<tbody><tr class="sentence"><th colspan="2" scope="rowgroup"><span class="visually-hidden">الجملة: </span>جاء زيد</th></tr>' +
        '<tr><th scope="row" class="word">جاء</th><td>فعل ماض</td></tr>' +
        '<tr><th scope="row" class="word">زيد</th><td>فاعل</td></tr></tbody>' +
        '<tbody><tr class="sentence"><th colspan="2" scope="rowgroup"><span class="visually-hidden">الجملة: </span>ذهب عمرو</th></tr>' +
        '<tr><th scope="row" class="word">ذهب</th><td>فعل ماض</td></tr></tbody></table></div>\n'
    );
  });

  it('keeps the marks inside a sentence and a word', () => {
    const html = render(
      '| الجملة | الكلمة | إعرابها |\n| --- | --- | --- |\n| جاء **زيد** | **زيد** | فاعل |\n'
    );
    expect(html).toContain('</span>جاء <strong>زيد</strong></th>');
    expect(html).toContain('<th scope="row" class="word"><strong>زيد</strong></th>');
  });

  it('does not draw a table as worked when إعرابها is not its last header cell', () => {
    const html = render('| إعرابها | الكلمة |\n| --- | --- |\n| فعل | جاء |\n');
    expect(html).toContain('class="table-frame grid"');
    expect(html).not.toContain('worked');
  });
});
