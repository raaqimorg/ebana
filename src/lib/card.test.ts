import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { allCards, CARD_COLORS, cardFile, homeCard } from './card';
import { buildOutline, type Page } from './outline';

const page = (id: string, title: string, isFolder = false): Page => ({ id, title, isFolder });

const OUTLINE = buildOutline([
  page('1-kalimah', 'الكلمة', true),
  page('1-kalimah/1-anwa', 'أنواع الكلمة'),
  page('2-kalam', 'الكلام', true),
  page('2-kalam/1-ismiyyah', 'الجملة الاسمية', true),
  page('2-kalam/1-ismiyyah/1-mubtada', 'المبتدأ والخبر'),
]);

const cardNamed = (name: string) => {
  const found = allCards(OUTLINE).find((card) => card.name === name);
  if (found === undefined) throw new Error(`no card for ${name}`);
  return found;
};

describe('pageCard', () => {
  it('names a lesson by its place in the book, under its part and chapter', () => {
    expect(cardNamed('kalam/ismiyyah/mubtada')).toEqual({
      name: 'kalam/ismiyyah/mubtada',
      eyebrow: 'الكلام · الجملة الاسمية · الدرس ٢ من ٢',
      title: 'المبتدأ والخبر',
    });
  });

  it('counts the lessons of a part', () => {
    expect(cardNamed('kalimah').eyebrow).toBe('درس واحد');
  });

  it('gives every page and the book a card', () => {
    expect(allCards(OUTLINE).map(({ name }) => name)).toEqual([
      'home',
      'kalimah',
      'kalimah/anwa',
      'kalam',
      'kalam/ismiyyah',
      'kalam/ismiyyah/mubtada',
    ]);
  });
});

describe('cardFile', () => {
  it('puts the card under its page path with a fingerprint', () => {
    expect(cardFile(cardNamed('kalam/ismiyyah/mubtada'))).toMatch(
      /^\/opengraph\/kalam\/ismiyyah\/mubtada-[0-9a-f]{8}\.png$/u
    );
  });

  it('changes the file when what the card shows changes', () => {
    const card = cardNamed('kalimah/anwa');
    expect(cardFile({ ...card, title: 'الاسم' })).not.toBe(cardFile(card));
  });

  it('gives the book its own card', () => {
    expect(cardFile(homeCard())).toMatch(/^\/opengraph\/home-[0-9a-f]{8}\.png$/u);
  });
});

describe('CARD_COLORS', () => {
  it('takes every color from the light theme in tokens.css', () => {
    const tokens = readFileSync(join(import.meta.dirname, '..', 'styles', 'tokens.css'), 'utf8');
    const light = (token: string) =>
      new RegExp(`--${token}: (?:light-dark\\()?(#[0-9a-f]{6})`, 'u').exec(tokens)?.[1];
    expect(CARD_COLORS).toEqual({
      page: light('color-page'),
      ink: light('color-ink'),
      inkSoft: light('color-ink-soft'),
      actionFill: light('color-action-fill'),
      onAction: light('color-on-action'),
    });
  });
});
