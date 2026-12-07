import { defineHastPlugin, type HastContent } from 'satteri';
import { iconElement } from './icons';
import { arabicNumber } from './site';

type Kind = 'recap' | 'practice' | 'sources';
type Element = Extract<HastContent, { type: 'element' }>;

export const EXAMPLE_LEAD = 'نحو:';
export const PRACTICE_NOTE = 'أجب في نفسك أولا، ثم اكشف الجواب.';

const NAMED: ReadonlyMap<string, Kind> = new Map([
  ['خلاصة', 'recap'],
  ['تدرّب', 'practice'],
  ['المصادر', 'sources'],
]);

export const blockKind = (heading: string): Kind | undefined => NAMED.get(heading.trim());

const chip = (kind: Kind): Element => ({
  type: 'element',
  tagName: 'span',
  properties: { className: ['chip'] },
  children: [iconElement(kind)],
});

const isElement = (node: HastContent, tagName: string): node is Element =>
  node.type === 'element' && node.tagName === tagName;

const practiceNote = (): Element => ({
  type: 'element',
  tagName: 'p',
  properties: { className: ['practice-note'] },
  children: [
    { type: 'text', value: `${PRACTICE_NOTE} ` },
    {
      type: 'element',
      tagName: 'span',
      properties: { dataTally: '', ariaLive: 'polite' },
      children: [],
    },
  ],
});

const question = (details: Element): Element['children'] => {
  const at = details.children.findIndex((child) => isElement(child, 'summary'));
  const summary = details.children[at];
  if (summary === undefined) return details.children;
  return [
    summary,
    {
      type: 'element',
      tagName: 'div',
      properties: { className: ['answer'] },
      children: details.children.slice(at + 1),
    },
  ];
};

export const blocks = defineHastPlugin({
  name: 'blocks',
  element: [
    {
      filter: ['h2'],
      visit(node, ctx) {
        const kind = blockKind(ctx.textContent(node));
        if (kind === undefined) return;
        const index = ctx.indexOf(node);
        const after = index === undefined ? [] : ctx.parent(node).children.slice(index + 1);
        const list = after.find((child) => child.type === 'element');
        const hasList = list?.type === 'element' && list.tagName === 'ul';

        if (kind === 'practice') {
          ctx.setProperty(node, 'dataBlock', kind);
          ctx.prependChild(node, chip(kind));
          ctx.insertAfter(node, practiceNote());
          const end = after.findIndex((child) => isElement(child, 'h2'));
          for (const child of end === -1 ? after : after.slice(0, end)) {
            if (isElement(child, 'details')) {
              ctx.setProperty(child, 'className', ['question']);
              ctx.setField(child, 'children', question(child));
            }
          }
          return;
        }
        if (!hasList) {
          ctx.setProperty(node, 'dataBlock', kind);
          ctx.prependChild(node, chip(kind));
          return;
        }
        ctx.removeNode(list);
        if (kind === 'recap') {
          ctx.setProperty(node, 'dataBlock', kind);
          ctx.prependChild(node, chip(kind));
          ctx.wrapNode(node, {
            type: 'element',
            tagName: 'section',
            properties: { className: ['block', kind] },
            children: [list],
          });
          return;
        }
        const count = list.children.filter((child) => isElement(child, 'li')).length;
        ctx.replaceNode(node, {
          type: 'element',
          tagName: 'details',
          properties: { className: ['block', kind] },
          children: [
            {
              type: 'element',
              tagName: 'summary',
              properties: {},
              children: [
                {
                  type: 'element',
                  tagName: 'h2',
                  properties: { ...node.properties, dataBlock: kind },
                  children: [chip(kind), ...node.children],
                },
                {
                  type: 'element',
                  tagName: 'span',
                  properties: { className: ['count'] },
                  children: [{ type: 'text', value: arabicNumber(count) }],
                },
              ],
            },
            list,
          ],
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
    {
      filter: ['strong'],
      visit(node, ctx) {
        if (ctx.textContent(node).trim() === EXAMPLE_LEAD) {
          ctx.setProperty(node, 'className', ['lead']);
        }
      },
    },
  ],
});
