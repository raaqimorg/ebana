import { defineHastPlugin, type HastContent } from 'satteri';
import { iconElement } from './icons';

type Kind = 'recap' | 'practice' | 'sources' | 'worked';

export const WORKED_PREFIX = 'إعراب ';
export const EXAMPLE_LEAD = 'نحو:';

const NAMED: ReadonlyMap<string, Kind> = new Map([
  ['خلاصة', 'recap'],
  ['تدرّب', 'practice'],
  ['المصادر', 'sources'],
]);

const WRAPPED: ReadonlySet<Kind> = new Set(['recap', 'sources']);

export const blockKind = (heading: string): Kind | undefined => {
  const text = heading.trim();
  return NAMED.get(text) ?? (text.startsWith(WORKED_PREFIX) ? 'worked' : undefined);
};

const badge = (kind: Kind): HastContent => ({
  type: 'element',
  tagName: 'span',
  properties: { className: ['badge'] },
  children: [iconElement(kind)],
});

export const blocks = defineHastPlugin({
  name: 'blocks',
  element: [
    {
      filter: ['h2', 'h3'],
      visit(node, ctx) {
        const kind = blockKind(ctx.textContent(node));
        if (kind === undefined) return;
        if (node.tagName === 'h3' && kind !== 'worked') return;
        ctx.setProperty(node, 'className', ['block-head', kind]);
        ctx.prependChild(node, badge(kind));
        if (!WRAPPED.has(kind)) return;
        const index = ctx.indexOf(node);
        if (index === undefined) return;
        const list = ctx
          .parent(node)
          .children.slice(index + 1)
          .find((child) => child.type === 'element');
        if (list?.type !== 'element' || list.tagName !== 'ul') return;
        ctx.removeNode(list);
        ctx.wrapNode(node, {
          type: 'element',
          tagName: 'section',
          properties: { className: ['block', kind] },
          children: [list],
        });
      },
    },
    {
      filter: ['p'],
      visit(node, ctx) {
        const first = node.children[0];
        if (
          first?.type === 'element' &&
          first.tagName === 'strong' &&
          ctx.textContent(first).trim() === EXAMPLE_LEAD
        ) {
          ctx.setProperty(node, 'className', ['example']);
        }
      },
    },
  ],
});
