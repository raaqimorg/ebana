import { defineHastPlugin, type HastContent } from 'satteri';

const WORD = /[\p{L}\p{M}]+/gu;
const MARK = /[ً-ِْ]/u;

export type Piece = { readonly text: string; readonly marked: boolean };

export const markedPieces = (value: string): Piece[] => {
  const pieces: Piece[] = [];
  let plain = '';
  let end = 0;
  for (const match of value.matchAll(WORD)) {
    const [word] = match;
    plain += value.slice(end, match.index);
    end = match.index + word.length;
    if (MARK.test(word)) {
      if (plain !== '') pieces.push({ text: plain, marked: false });
      pieces.push({ text: word, marked: true });
      plain = '';
    } else {
      plain += word;
    }
  }
  plain += value.slice(end);
  if (plain !== '') pieces.push({ text: plain, marked: false });
  return pieces;
};

const node = ({ text, marked }: Piece): HastContent =>
  marked
    ? {
        type: 'element',
        tagName: 'span',
        properties: { className: ['marked'] },
        children: [{ type: 'text', value: text }],
      }
    : { type: 'text', value: text };

export const marks = defineHastPlugin({
  name: 'marks',
  text(text, ctx) {
    if (!MARK.test(text.value)) return;
    ctx.replaceNode(
      text,
      markedPieces(text.value).map((piece) => node(piece))
    );
  },
});
