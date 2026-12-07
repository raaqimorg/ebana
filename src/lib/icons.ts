import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CircleCheck,
  Clock,
  Library,
  List,
  ListTree,
  MapPin,
  PencilLine,
  RotateCcw,
  ScanText,
  X,
} from 'lucide';
import type { HastContent } from 'satteri';

export const ICONS = {
  outline: ListTree,
  sections: List,
  forward: ArrowLeft,
  back: ArrowRight,
  finished: Check,
  finish: CircleCheck,
  recap: Bookmark,
  practice: PencilLine,
  sources: Library,
  worked: ScanText,
  minutes: Clock,
  here: MapPin,
  close: X,
  review: RotateCcw,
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
