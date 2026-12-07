import { readFileSync } from 'node:fs';
import { Check, ChevronDown, ChevronLeft } from 'lucide';
import { describe, expect, it } from 'vitest';
import { ICONS, iconElement } from './icons';

const pathOf = (icon: typeof Check): unknown => icon[0]?.[1]['d'];

describe('ICONS', () => {
  it.each(Object.entries(ICONS))('draws %s with at least one shape', (_, icon) => {
    expect(icon.length).toBeGreaterThan(0);
  });
});

describe('iconElement', () => {
  it('prints an icon as an svg element', () => {
    const element = iconElement('finished');
    expect(element).toMatchObject({ type: 'element', tagName: 'svg' });
    expect(element.children).toEqual([
      expect.objectContaining({ tagName: 'path', properties: { d: 'M20 6 9 17l-5-5' } }),
    ]);
  });
});

describe('the icons in the stylesheet', () => {
  const css = readFileSync(new URL('../styles/global.css', import.meta.url), 'utf8');

  it.each([
    ['check', Check],
    ['chevron down', ChevronDown],
    ['chevron left', ChevronLeft],
  ])('draws the %s as Lucide does', (_, icon) => {
    const path = pathOf(icon);
    expect(typeof path).toBe('string');
    expect(css).toContain(`d='${String(path)}'`);
  });

  it('holds the paths it should', () => {
    expect(pathOf(Check)).toBe('M20 6 9 17l-5-5');
    expect(pathOf(ChevronDown)).toBe('m6 9 6 6 6-6');
    expect(pathOf(ChevronLeft)).toBe('m15 18-6-6 6-6');
  });
});
