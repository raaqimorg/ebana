import { createHash } from 'node:crypto';
import { EMBLEM } from './emblem';
import { allNodes, countLeaves, leaves, trail, type OutlineNode } from './outline';
import { lessonCount, lessonPosition, SITE } from './site';

const TEMPLATE = 3;

export const CARD_SIZE = { width: 2400, height: 1260 } as const;

export const CARD_COLORS = {
  page: '#fbfaf7',
  ink: '#1c1b19',
  inkSoft: '#6b6862',
  actionFill: '#1d7356',
  onAction: '#ffffff',
} as const;

export type Card = {
  readonly name: string;
  readonly eyebrow: string;
  readonly title: string;
};

export const homeCard = (): Card => ({ name: 'home', eyebrow: '', title: SITE.tagline });

export const pageCard = (outline: readonly OutlineNode[], node: OutlineNode): Card => {
  const above = trail(outline, node.id)
    .slice(0, -1)
    .map(({ title }) => title);
  const lessons = leaves(outline);
  const position = lessons.findIndex((lesson) => lesson.id === node.id) + 1;
  const count =
    node.children.length === 0
      ? lessonPosition(position, lessons.length)
      : lessonCount(countLeaves(node.children));
  return {
    name: node.href.slice(1, -1),
    eyebrow: [...above, count].join(' · '),
    title: node.title,
  };
};

export const allCards = (outline: readonly OutlineNode[]): Card[] => [
  homeCard(),
  ...allNodes(outline).map((node) => pageCard(outline, node)),
];

export const cardFile = (card: Card): string => {
  const print = createHash('sha256')
    .update(JSON.stringify([TEMPLATE, card, SITE.name, SITE.url, EMBLEM, CARD_COLORS, CARD_SIZE]))
    .digest('hex')
    .slice(0, 8);
  return `/opengraph/${card.name}-${print}.png`;
};
