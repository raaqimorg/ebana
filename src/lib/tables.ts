import { defineHastPlugin, type HastContent, type HastVisitorContext } from 'satteri';

export const SHORT_CELL = 16;
export const WORKED_HEADER = 'إعرابها';

const headerCells = (node: HastContent, ctx: HastVisitorContext): string[] => {
  if (node.type !== 'element') return [];
  if (node.tagName === 'th') return [ctx.textContent(node).trim()];
  return node.children.flatMap((child) => headerCells(child, ctx));
};

export const tables = defineHastPlugin({
  name: 'tables',
  element: [
    {
      filter: ['table'],
      visit(node, ctx) {
        const worked = headerCells(node, ctx).at(-1) === WORKED_HEADER;
        ctx.wrapNode(node, {
          type: 'element',
          tagName: 'div',
          properties: {
            className: worked ? ['table-frame', 'worked'] : ['table-frame'],
            tabIndex: 0,
            role: 'group',
            ariaLabel: 'جدول',
          },
          children: [],
        });
      },
    },
    {
      filter: ['td'],
      visit(node, ctx) {
        const length = ctx.textContent(node).trim().length;
        if (length > 0 && length <= SHORT_CELL) ctx.setProperty(node, 'className', ['short']);
      },
    },
  ],
});
