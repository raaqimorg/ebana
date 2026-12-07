import { markdownToHtml } from 'satteri';
import { describe, expect, it } from 'vitest';
import { blockKind, blocks } from './blocks';

const render = (markdown: string): string =>
  markdownToHtml(markdown, { hastPlugins: [blocks] }).html;

describe('blocks', () => {
  it('wraps the recap heading and its list in a card with a badge', () => {
    const html = render('## خلاصة\n\n- واحد\n- اثنان\n');
    expect(html).toContain(
      '<section class="block recap"><h2 class="block-head recap"><span class="badge"><svg class="icon"'
    );
    expect(html).toContain('</span>خلاصة</h2><ul>');
    expect(html).toContain('</ul></section>');
  });

  it('wraps the sources heading and its list', () => {
    expect(render('## المصادر\n\n- مصدر\n')).toContain('<section class="block sources">');
  });

  it('marks the practice heading and leaves its questions in place', () => {
    const html = render('## تدرّب\n\n<details>\n<summary>سؤال؟</summary>\n\nجواب.\n\n</details>\n');
    expect(html).toContain('<h2 class="block-head practice">');
    expect(html).not.toContain('<section');
  });

  it('marks a worked إعراب heading at either level', () => {
    expect(render('## إعراب مثال\n')).toContain('<h2 class="block-head worked">');
    expect(render('### إعراب مثالين\n')).toContain('<h3 class="block-head worked">');
  });

  it.each(['## الإعراب\n', '## إعرابها\n'])('leaves %j unmarked', (markdown) => {
    expect(render(markdown)).not.toContain('block-head');
  });

  it('leaves a recap heading at level 3 unmarked', () => {
    const html = render('### خلاصة\n\n- واحد\n');
    expect(html).not.toContain('block-head');
    expect(html).not.toContain('<section');
  });

  it('marks a recap heading with no list after it, and wraps nothing', () => {
    const html = render('## خلاصة\n\nفقرة.\n');
    expect(html).toContain('block-head recap');
    expect(html).not.toContain('<section');
  });

  it('marks a paragraph that opens with the example lead-in', () => {
    expect(render('**نحو:** جاء زيد.\n')).toContain('<p class="example">');
  });

  it.each(['قال **نحو:** كذا.\n', '**علامته:** كذا.\n'])('leaves %j as running text', (markdown) => {
    const html = render(markdown);
    expect(html).toContain('<p>');
    expect(html).not.toContain('class="example"');
  });
});

describe('blockKind', () => {
  it.each([
    [' خلاصة ', 'recap'],
    ['إعراب أمثلة', 'worked'],
    ['الاسم', undefined],
  ])('reads %j as %s', (heading, kind) => {
    expect(blockKind(heading)).toBe(kind);
  });
});
