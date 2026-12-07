import { defineHastPlugin } from 'satteri';

export const SHORT_CELL = 16;

export const tables = defineHastPlugin({
  name: 'tables',
  element: [
    {
      filter: ['table'],
      visit(node, ctx) {
        ctx.wrapNode(node, {
          type: 'element',
          tagName: 'div',
          properties: {
            className: ['table-frame'],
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
