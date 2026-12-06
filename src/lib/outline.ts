export type Page = {
  readonly id: string;
  readonly title: string;
  readonly isFolder: boolean;
};

export type OutlineNode = {
  readonly id: string;
  readonly title: string;
  readonly href: string;
  readonly children: readonly OutlineNode[];
};

export type Neighbours = {
  readonly previous: OutlineNode | undefined;
  readonly next: OutlineNode | undefined;
};

const SEGMENT = /^(\d+)-([a-z0-9]+(?:-[a-z0-9]+)*)$/u;

const parentOf = (id: string): string => id.slice(0, Math.max(0, id.lastIndexOf('/')));

const folderName = (id: string): string => (id === '' ? 'content/' : `content/${id}/`);

const lastSegment = (id: string): string => id.slice(id.lastIndexOf('/') + 1);

export const parseSegment = (segment: string): { order: number; slug: string } => {
  const match = SEGMENT.exec(segment);
  if (match?.[1] === undefined || match[2] === undefined) {
    throw new Error(
      `"${segment}" must be a number, a dash, then lowercase Latin words joined by dashes, like "2-al-kalam"`
    );
  }
  return { order: Number(match[1]), slug: match[2] };
};

const buildChildren = (
  parentId: string,
  parentHref: string,
  pages: readonly Page[]
): OutlineNode[] => {
  const siblings = pages
    .filter((page) => parentOf(page.id) === parentId)
    .map((page) => {
      const { order, slug } = parseSegment(lastSegment(page.id));
      return { page, order, slug };
    })
    .toSorted((a, b) => a.order - b.order);

  for (const [index, sibling] of siblings.entries()) {
    const earlier = siblings.slice(0, index);
    if (earlier.some((other) => other.order === sibling.order)) {
      throw new Error(`${folderName(parentId)} has two entries numbered ${String(sibling.order)}`);
    }
    if (earlier.some((other) => other.slug === sibling.slug)) {
      throw new Error(`${folderName(parentId)} has two entries named "${sibling.slug}"`);
    }
  }

  return siblings.map(({ page, slug }) => {
    const href = `${parentHref}${slug}/`;
    const children = buildChildren(page.id, href, pages);
    if (page.isFolder && children.length === 0) {
      throw new Error(`${folderName(page.id)} is a folder with no pages in it`);
    }
    return { id: page.id, title: page.title, href, children };
  });
};

export const buildOutline = (pages: readonly Page[]): OutlineNode[] => {
  const ids = new Set(pages.map((page) => page.id));
  for (const page of pages) {
    const parent = parentOf(page.id);
    if (parent !== '' && !ids.has(parent)) {
      throw new Error(`${parent} has no title: add content/${parent}/index.md`);
    }
  }

  const outline = buildChildren('', '/', pages);
  if (outline.length === 0) {
    throw new Error('the book has no pages: add a folder or a file to content/');
  }
  return outline;
};

export const allNodes = (nodes: readonly OutlineNode[]): OutlineNode[] =>
  nodes.flatMap((node) => [node, ...allNodes(node.children)]);

export const leaves = (nodes: readonly OutlineNode[]): OutlineNode[] =>
  allNodes(nodes).filter((node) => node.children.length === 0);

export const countLeaves = (nodes: readonly OutlineNode[]): number => leaves(nodes).length;

export const trail = (nodes: readonly OutlineNode[], id: string): OutlineNode[] => {
  for (const node of nodes) {
    if (node.id === id) return [node];
    const below = trail(node.children, id);
    if (below.length > 0) return [node, ...below];
  }
  return [];
};

export const neighbours = (nodes: readonly OutlineNode[], id: string): Neighbours => {
  const reading = leaves(nodes);
  const index = reading.findIndex((node) => node.id === id);
  if (index === -1) return { previous: undefined, next: undefined };
  return { previous: reading[index - 1], next: reading[index + 1] };
};

export const asciiTree = (nodes: readonly OutlineNode[], indent = ''): string =>
  nodes
    .map((node, index) => {
      const isLast = index === nodes.length - 1;
      const line = `${indent}${isLast ? '┘── ' : '┤── '}${node.title}\n`;
      return line + asciiTree(node.children, `${indent}${isLast ? '    ' : '│   '}`);
    })
    .join('');
