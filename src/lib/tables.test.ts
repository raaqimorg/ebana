import { markdownToHtml } from 'satteri';
import { describe, expect, it } from 'vitest';
import { SHORT_CELL, tables } from './tables';

const render = (markdown: string): string =>
  markdownToHtml(markdown, { hastPlugins: [tables] }).html;

const table = (cell: string): string => `| العنوان |\n| --- |\n| ${cell} |\n`;

describe('tables', () => {
  it('wraps a table in a scroll frame a keyboard can reach', () => {
    expect(render(table('اسم'))).toContain(
      '<div class="table-frame" tabindex="0" role="group" aria-label="جدول"><table>'
    );
  });

  it('marks a cell of 16 characters as short', () => {
    expect(render(table('ا'.repeat(SHORT_CELL)))).toContain('<td class="short">');
  });

  it('leaves a longer cell to wrap', () => {
    expect(render(table('ا'.repeat(SHORT_CELL + 1)))).not.toContain('class="short"');
  });

  it('leaves an empty cell unmarked', () => {
    expect(render('| أ | ب |\n| --- | --- |\n| | ب |\n')).toMatch(/<td><\/td>/u);
  });

  it('leaves a header cell unmarked', () => {
    expect(render(table('ا'.repeat(SHORT_CELL + 1)))).toContain('<th>العنوان</th>');
  });
});
