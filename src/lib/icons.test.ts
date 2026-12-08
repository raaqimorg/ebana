import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ICONS, iconElement, iconPath, phosphorPath } from './icons';

describe('ICONS', () => {
  it.each(Object.keys(ICONS) as (keyof typeof ICONS)[])('draws %s from a Phosphor path', (name) => {
    expect(iconPath(name)).toMatch(/^[Mm]\d/u);
  });

  it('holds the nine icons the site uses, all in the Bold weight', () => {
    expect(Object.keys(ICONS)).toEqual([
      'forward',
      'back',
      'up',
      'index',
      'check',
      'review',
      'recap',
      'practice',
      'sources',
    ]);
    expect(Object.values(ICONS).every((name) => name.endsWith('-bold'))).toBe(true);
  });

  it('refuses a name Phosphor lacks', () => {
    expect(() => phosphorPath('no-such-icon')).toThrow('no-such-icon');
  });
});

describe('iconElement', () => {
  it('prints an icon as a filled svg element', () => {
    const element = iconElement('check');
    expect(element).toMatchObject({
      type: 'element',
      tagName: 'svg',
      properties: { viewBox: '0 0 256 256', fill: 'currentColor' },
    });
    expect(element.children).toEqual([
      expect.objectContaining({ tagName: 'path', properties: { d: iconPath('check') } }),
    ]);
  });
});

describe('the icons in the stylesheet', () => {
  const css = readFileSync(new URL('../styles/tokens.css', import.meta.url), 'utf8');

  it.each([
    ['check', 'check-bold'],
    ['plus', 'plus-bold'],
    ['minus', 'minus-bold'],
  ])('draws the %s as Phosphor does', (token, name) => {
    expect(css).toMatch(new RegExp(`--icon-${token}: url\\("[^"]*d='${phosphorPath(name)}'`, 'u'));
  });
});
