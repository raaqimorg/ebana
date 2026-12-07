import { defineHastPlugin, type HastContent } from 'satteri';

export const WORKED_HEADER = 'إعرابها';
export const COLUMN_CAP = 22;
export const COLUMN_GAP = 2;
export const GRID_DEMAND = 36;

type Element = Extract<HastContent, { type: 'element' }>;
type Properties = Element['properties'];
type Children = Element['children'];
type Form = 'grid' | 'stack' | 'worked';

const isElement = (node: HastContent): node is Element => node.type === 'element';

const text = (node: HastContent): string => {
  if (node.type === 'text') return node.value;
  if (node.type === 'element') return node.children.map(text).join('');
  return '';
};

const label = (node: HastContent): string => text(node).trim();

const element = (tagName: string, properties: Properties, children: Children): Element => ({
  type: 'element',
  tagName,
  properties,
  children,
});

const amend = (
  node: Element,
  properties: Properties,
  children: Children = node.children
): Element => ({ ...node, properties: { ...node.properties, ...properties }, children });

const within = (node: Element, ...tagNames: string[]): Element[] =>
  node.children.filter(isElement).filter((child) => tagNames.includes(child.tagName));

const rowsOf = (table: Element, section: string): Element[] =>
  within(table, section).flatMap((group) => within(group, 'tr'));

const cellsOf = (row: Element): Element[] => within(row, 'th', 'td');

const role = (name: string, roles: boolean): Properties => (roles ? { role: name } : {});

export const tableDemand = (rows: readonly (readonly string[])[]): number => {
  const columns = Math.max(0, ...rows.map((row) => row.length));
  let demand = 0;
  for (let column = 0; column < columns; column += 1) {
    const longest = Math.max(...rows.map((row) => row[column]?.length ?? 0));
    demand += Math.min(longest, COLUMN_CAP) + COLUMN_GAP;
  }
  return demand;
};

const sizeClass = (length: number): Properties => (length === 0 ? { className: ['empty'] } : {});

const valueCell = (cell: Element, header: string | undefined, roles: boolean): Element =>
  amend(
    cell,
    {
      ...(header === undefined || header === '' ? {} : { dataLabel: header }),
      ...sizeClass(label(cell).length),
      ...role('cell', roles),
    },
    [element('span', { className: ['value'] }, cell.children)]
  );

const titleCell = (cell: Element, roles: boolean, className?: string): Element => {
  if (label(cell) === '') return amend(cell, role('cell', roles));
  return {
    ...amend(cell, {
      scope: 'row',
      ...(className === undefined ? {} : { className: [className] }),
      ...role('rowheader', roles),
    }),
    tagName: 'th',
  };
};

const labelledRows = (body: Element[], headers: readonly string[], roles: boolean): Element[] => {
  let titled = false;
  return body.map((row) => {
    const [first, ...rest] = cellsOf(row);
    if (first === undefined) return row;
    const continues = label(first) === '' && titled;
    titled ||= label(first) !== '';
    return amend(
      row,
      { ...(continues ? { className: ['continues'] } : {}), ...role('row', roles) },
      [
        titleCell(first, roles),
        ...rest.map((cell, index) => valueCell(cell, headers[index + 1], roles)),
      ]
    );
  });
};

const headSection = (table: Element, drop: number, roles: boolean): Element[] =>
  within(table, 'thead').map((head) =>
    amend(
      head,
      role('rowgroup', roles),
      within(head, 'tr').map((row) =>
        amend(
          row,
          role('row', roles),
          cellsOf(row)
            .slice(drop)
            .map((cell) => amend(cell, role('columnheader', roles)))
        )
      )
    )
  );

const labelled = (table: Element, headers: readonly string[], roles: boolean): Element =>
  amend(table, role('table', roles), [
    ...headSection(table, 0, roles),
    element('tbody', role('rowgroup', roles), labelledRows(rowsOf(table, 'tbody'), headers, roles)),
  ]);

const wordRow = (row: Element, cells: Element[]): Element => {
  const [word, ...rest] = cells;
  if (word === undefined) return row;
  return { ...row, children: [titleCell(word, false, 'word'), ...rest] };
};

const sentenceRow = (sentence: Element, header: string): Element =>
  element('tr', { className: ['sentence'] }, [
    element('th', { colSpan: 2, scope: 'rowgroup' }, [
      element('span', { className: ['visually-hidden'] }, [{ type: 'text', value: `${header}: ` }]),
      ...sentence.children,
    ]),
  ]);

const sentenceGroups = (body: Element[], header: string): Element[] => {
  const groups: Element[][] = [];
  for (const row of body) {
    const [sentence, ...rest] = cellsOf(row);
    if (sentence !== undefined) {
      const named = label(sentence) !== '';
      if (named || groups.length === 0) groups.push(named ? [sentenceRow(sentence, header)] : []);
      groups.at(-1)?.push(wordRow(row, rest));
    }
  }
  return groups.map((rows) => element('tbody', {}, rows));
};

const worked = (table: Element, headers: readonly string[]): Element => {
  const body = rowsOf(table, 'tbody');
  const [sentence] = headers;
  if (headers.length !== 3 || sentence === undefined) {
    return {
      ...table,
      children: [
        ...headSection(table, 0, false),
        element(
          'tbody',
          {},
          body.map((row) => wordRow(row, cellsOf(row)))
        ),
      ],
    };
  }
  return {
    ...table,
    children: [...headSection(table, 1, false), ...sentenceGroups(body, sentence)],
  };
};

const formOf = (table: Element, headers: readonly string[]): Form => {
  if (headers.at(-1) === WORKED_HEADER) return 'worked';
  if (headers.length <= 2) return 'grid';
  const rows = [...rowsOf(table, 'thead'), ...rowsOf(table, 'tbody')].map((row) =>
    cellsOf(row).map((cell) => label(cell))
  );
  return tableDemand(rows) <= GRID_DEMAND ? 'grid' : 'stack';
};

const frame = (table: Element): Element => {
  const headers = rowsOf(table, 'thead').flatMap((row) => cellsOf(row).map((cell) => label(cell)));
  const form = formOf(table, headers);
  return element('div', { className: ['table-frame', form] }, [
    form === 'worked' ? worked(table, headers) : labelled(table, headers, form === 'stack'),
  ]);
};

export const tables = defineHastPlugin({
  name: 'tables',
  element: [
    {
      filter: ['table'],
      visit(node, ctx) {
        ctx.replaceNode(node, frame(node));
      },
    },
  ],
});
