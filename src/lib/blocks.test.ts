import { markdownToHtml } from 'satteri';
import { describe, expect, it } from 'vitest';
import { PRACTICE_NOTE, blockKind, blocks } from './blocks';

const render = (markdown: string): string =>
  markdownToHtml(markdown, { hastPlugins: [blocks], features: { rawHtml: true } }).html;

const QUESTION = '<details>\n<summary>سؤال؟</summary>\n\nجواب.\n\n</details>\n';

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

  it('marks the practice heading and puts the note and an empty count after it', () => {
    const html = render(`## تدرّب\n\n${QUESTION}`);
    expect(html).toContain(`<h2 data-block="practice">${CHIP}`);
    expect(html).toContain(
      `</h2><p class="practice-note">${PRACTICE_NOTE} <span data-tally="" aria-live="polite"></span></p>`
    );
    expect(html).not.toContain('<section');
  });

  it('marks each question under the practice heading and wraps its answer', () => {
    const html = render(`## تدرّب\n\n${QUESTION}\n${QUESTION}`);
    expect(
      html.split('<details class="question"><summary>سؤال؟</summary><div class="answer">')
    ).toHaveLength(3);
    expect(html.split('<p>جواب.</p>\n</div></details>')).toHaveLength(3);
  });

  it('keeps an example inside an answer marked', () => {
    const html = render(
      '## تدرّب\n\n<details>\n<summary>سؤال؟</summary>\n\n**نحو:** جاء زيد.\n\n</details>\n'
    );
    expect(html).toContain(
      '<div class="answer">\n<p class="example"><strong class="lead">نحو:</strong>'
    );
  });

  it('leaves a details element outside the practice block alone', () => {
    const html = render(`${QUESTION}\n## تدرّب\n\n${QUESTION}\n## بعده\n\n${QUESTION}`);
    expect(html.split('class="question"')).toHaveLength(2);
    expect(html.split('<details>\n<summary>')).toHaveLength(3);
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
