import { icons as phosphor } from '@iconify-json/ph';
import type { HastContent } from 'satteri';

export const ICONS = {
  forward: 'arrow-left-bold',
  back: 'arrow-right-bold',
  up: 'caret-right-bold',
  index: 'list-bold',
  check: 'check-bold',
  review: 'arrow-counter-clockwise-bold',
  recap: 'bookmark-simple-bold',
  practice: 'pencil-simple-line-bold',
  sources: 'books-bold',
} as const;

export type IconName = keyof typeof ICONS;

export const ICON_VIEWBOX = `0 0 ${String(phosphor.width ?? 256)} ${String(phosphor.height ?? 256)}`;

const PATH = /^<path fill="currentColor" d="([^"]+)"\/>$/u;

export const phosphorPath = (name: string): string => {
  const body = phosphor.icons[name]?.body;
  const path = body === undefined ? undefined : PATH.exec(body)?.[1];
  if (path === undefined) throw new Error(`Phosphor has no single-path icon named ${name}`);
  return path;
};

export const iconPath = (name: IconName): string => phosphorPath(ICONS[name]);

type IconElement = Extract<HastContent, { type: 'element' }>;

export const iconElement = (name: IconName): IconElement => ({
  type: 'element',
  tagName: 'svg',
  properties: {
    className: ['icon'],
    viewBox: ICON_VIEWBOX,
    fill: 'currentColor',
    ariaHidden: 'true',
  },
  children: [{ type: 'element', tagName: 'path', properties: { d: iconPath(name) }, children: [] }],
});
