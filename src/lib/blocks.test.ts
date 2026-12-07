import { markdownToHtml } from 'satteri';
import { describe, expect, it } from 'vitest';
import { blockKind, blocks } from './blocks';

const render = (markdown: string): string =>
  markdownToHtml(markdown, { hastPlugins: [blocks] }).html;

const CHIP = '<span class="chip"><svg class="icon"';

describe('blocks', () => {
  it('wraps the recap heading and its list in a card, with a chip on the heading', () => {
    const html = render('## خلاصة\n\n- واحد\n- اثنان\n');
    expect(html).toContain(`<section class="block recap"><h2 data-block="recap">${CHIP}`);
    expect(html).toContain('</span>خلاصة</h2><ul>');
    expect(html).toContain('</ul></section>');
  });

  it('draws the sources closed, with the heading and the count in the summary', () => {
    const html = render('## المصادر\n\n- مصدر\n- مصدر ثان\n');
    expect(html).toContain(
      `<details class="block sources"><summary><h2 data-block="sources">${CHIP}`
    );
    expect(html).toContain('</span>المصادر</h2><span class="count">٢</span></summary><ul>');
    expect(html).toContain('</ul></details>');
    expect(html).not.toContain(' open');
  });

  it('marks the practice heading and leaves its questions in place', () => {
    const html = render('## تدرّب\n\n<details>\n<summary>سؤال؟</summary>\n\nجواب.\n\n</details>\n');
    expect(html).toContain(`<h2 data-block="practice">${CHIP}`);
    expect(html).toContain('<details>\n<summary>سؤال؟</summary>');
    expect(html).not.toContain('<section');
  });

  it.each(['## إعراب مثال\n', '### إعراب مثالين\n', '## الإعراب\n'])(
    'leaves the heading %j unmarked',
    (markdown) => {
      const html = render(markdown);
      expect(html).not.toContain('data-block');
      expect(html).not.toContain('chip');
    }
  );

  it('leaves a recap heading at level 3 unmarked', () => {
    const html = render('### خلاصة\n\n- واحد\n');
    expect(html).not.toContain('data-block');
    expect(html).not.toContain('<section');
  });

  it('marks a recap heading with no list after it, and wraps nothing', () => {
    const html = render('## خلاصة\n\nفقرة.\n');
    expect(html).toContain('<h2 data-block="recap">');
    expect(html).not.toContain('<section');
  });

  it('marks a sources heading with no list after it, and wraps nothing', () => {
    const html = render('## المصادر\n\nفقرة.\n');
    expect(html).toContain('<h2 data-block="sources">');
    expect(html).not.toContain('<details');
  });

  it('marks a paragraph that opens with the example lead-in, and the lead-in itself', () => {
    expect(render('**نحو:** جاء زيد.\n')).toContain(
      '<p class="example"><strong class="lead">نحو:</strong> جاء زيد.</p>'
    );
  });

  it('marks the lead-in later in a paragraph, and leaves the paragraph as running text', () => {
    const html = render('قال **نحو:** كذا.\n');
    expect(html).toContain('<p>قال <strong class="lead">نحو:</strong> كذا.</p>');
  });

  it('marks the lead-in in a list item', () => {
    expect(render('- بند. **نحو:** كذا.\n')).toContain('<strong class="lead">نحو:</strong>');
  });

  it('leaves other bold text unmarked', () => {
    const html = render('**علامته:** كذا.\n');
    expect(html).toContain('<p><strong>علامته:</strong> كذا.</p>');
  });
});

describe('blockKind', () => {
  it.each([
    [' خلاصة ', 'recap'],
    ['تدرّب', 'practice'],
    ['المصادر', 'sources'],
    ['إعراب أمثلة', undefined],
    ['الاسم', undefined],
  ])('reads %j as %s', (heading, kind) => {
    expect(blockKind(heading)).toBe(kind);
  });
});
