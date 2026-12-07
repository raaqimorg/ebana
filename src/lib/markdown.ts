const NOT_PROSE = /^(?:#|\||-\s|\*\s|<|>|\d+\.\s)/u;
const LINK = /\[([^\]]+)\]\([^)]*\)/gu;
const TAG = /<[^>]+>/gu;
const LETTER = /\p{L}/u;
const QUESTION = /<details[\s>]/gu;

export const WORDS_PER_MINUTE = 150;

export const plain = (markdown: string): string =>
  markdown.replaceAll('**', '').replaceAll(LINK, '$1').replaceAll(/\s+/gu, ' ').trim();

export const opening = (markdown: string): string | undefined => {
  const paragraph = markdown
    .split(/\n\s*\n/u)
    .map((block) => block.trim())
    .find((block) => block.length > 0 && !NOT_PROSE.test(block));
  return paragraph === undefined ? undefined : plain(paragraph);
};

export const excerpt = (markdown: string, limit = 160): string | undefined => {
  const text = opening(markdown);
  if (text === undefined || text.length <= limit) return text;
  const cut = text.slice(0, limit);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
};

export const wordCount = (markdown: string): number =>
  plain(markdown.replaceAll(TAG, ' '))
    .split(' ')
    .filter((word) => LETTER.test(word)).length;

export const readingMinutes = (markdown: string): number =>
  Math.max(1, Math.round(wordCount(markdown) / WORDS_PER_MINUTE));

export const questionTotal = (markdown: string): number => [...markdown.matchAll(QUESTION)].length;
