import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChevronRight,
  Library,
  List,
  Moon,
  PencilLine,
  RotateCcw,
  Sun,
  SunMoon,
} from 'lucide';
import type { HastContent } from 'satteri';

export const ICONS = {
  forward: ArrowLeft,
  back: ArrowRight,
  up: ChevronRight,
  index: List,
  check: Check,
  review: RotateCcw,
  recap: Bookmark,
  practice: PencilLine,
  sources: Library,
  themeAuto: SunMoon,
  themeLight: Sun,
  themeDark: Moon,
} as const;

export type IconName = keyof typeof ICONS;

type IconElement = Extract<HastContent, { type: 'element' }>;

export const iconElement = (name: IconName): IconElement => ({
  type: 'element',
  tagName: 'svg',
  properties: {
    className: ['icon'],
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    ariaHidden: 'true',
  },
  children: ICONS[name].map(([tagName, properties]) => ({
    type: 'element',
    tagName,
    properties: { ...properties },
    children: [],
  })),
});
