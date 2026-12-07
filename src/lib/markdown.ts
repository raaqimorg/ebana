const NOT_PROSE = /^(?:#|\||-\s|\*\s|<|>|\d+\.\s)/u;
const LINK = /\[([^\]]+)\]\([^)]*\)/gu;

export const plain = (markdown: string): string =>
  markdown.replaceAll('**', '').replaceAll(LINK, '$1').replaceAll(/\s+/gu, ' ').trim();

export const excerpt = (markdown: string, limit = 160): string | undefined => {
  const paragraph = markdown
    .split(/\n\s*\n/u)
    .map((block) => block.trim())
    .find((block) => block.length > 0 && !NOT_PROSE.test(block));
  if (paragraph === undefined) return undefined;
  const text = plain(paragraph);
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
};
