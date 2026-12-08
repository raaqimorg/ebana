import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { allCards, CARD_COLORS, CARD_SIZE, cardFile, type Card } from '../../src/lib/card.ts';
import { EMBLEM } from '../../src/lib/emblem.ts';
import { buildOutline, type Page } from '../../src/lib/outline.ts';
import { SITE } from '../../src/lib/site.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const CONTENT = join(ROOT, 'content');
const PUBLIC = join(ROOT, 'public');
const SCALE = 2;
const WIDTH = CARD_SIZE.width / SCALE;
const HEIGHT = CARD_SIZE.height / SCALE;

const BROWSERS = [
  process.env['CHROME'],
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];

const FRONTMATTER = /^---\n([\s\S]*?)\n---/u;

const readPages = (): Page[] =>
  [...new Bun.Glob('**/*.md').scanSync(CONTENT)]
    .filter((file) => file !== 'index.md')
    .map((file) => {
      const yaml = FRONTMATTER.exec(readFileSync(join(CONTENT, file), 'utf8'))?.[1];
      const data: unknown = yaml === undefined ? undefined : Bun.YAML.parse(yaml);
      const title =
        typeof data === 'object' && data !== null && 'title' in data ? data.title : undefined;
      if (typeof title !== 'string') throw new TypeError(`content/${file} has no title`);
      return {
        id: file.replace(/\/index\.md$/u, '').replace(/\.md$/u, ''),
        title,
        isFolder: file.endsWith('/index.md'),
      };
    });

const font = (subset: string, weight: number, range = '') => {
  const file = join(
    ROOT,
    'node_modules/@fontsource/ibm-plex-sans-arabic/files',
    `ibm-plex-sans-arabic-${subset}-${String(weight)}-normal.woff2`
  );
  return `@font-face{font-family:"Plex";font-weight:${String(weight)};${range}src:url("${pathToFileURL(file).href}") format("woff2")}`;
};

const html = ({ eyebrow, title }: Card) => `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>
${font('arabic', 600)}
${font('arabic', 700)}
${font('latin', 600, 'unicode-range:U+0000-00FF;')}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${String(WIDTH)}px;height:${String(HEIGHT)}px;overflow:hidden}
body{display:flex;flex-direction:column;padding:72px 80px 64px;background:${CARD_COLORS.page};color:${CARD_COLORS.ink};font-family:"Plex",sans-serif;border-top:12px solid ${CARD_COLORS.actionFill}}
header{display:flex;align-items:center;justify-content:space-between}
.brand{display:flex;align-items:center;gap:20px;font-size:44px;font-weight:700;line-height:1}
.brand svg{width:72px;height:72px}
.domain{direction:ltr;font-size:26px;font-weight:600;color:${CARD_COLORS.inkSoft}}
main{margin-top:auto}
.eyebrow{font-size:30px;font-weight:600;line-height:1.4;color:${CARD_COLORS.inkSoft};margin-bottom:16px}
h1{font-size:${title.length > 24 ? '76' : '92'}px;font-weight:700;line-height:1.25;text-wrap:balance}
</style></head><body>
<header><span class="brand"><svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${CARD_COLORS.actionFill}"/><path fill="${CARD_COLORS.onAction}" transform="${EMBLEM.transform}" d="${EMBLEM.path}"/></svg>${SITE.name}</span><span class="domain">${new URL(SITE.url).host}</span></header>
<main>${eyebrow === '' ? '' : `<p class="eyebrow">${eyebrow}</p>`}<h1>${title}</h1></main>
</body></html>`;

const browser = BROWSERS.find((path) => path !== undefined && existsSync(path));
if (browser === undefined) throw new Error('no Chromium-based browser found: set CHROME to one');

const cards = allCards(buildOutline(readPages()));
const wanted = new Set(cards.map((card) => join(PUBLIC, cardFile(card))));
const folder = join(PUBLIC, 'opengraph');
mkdirSync(folder, { recursive: true });
for (const file of readdirSync(folder, { recursive: true, encoding: 'utf8' })) {
  const path = join(folder, file);
  if (file.endsWith('.png') && !wanted.has(path)) {
    rmSync(path);
    console.log(`removed ${relative(ROOT, path)}`);
  }
}

const scratch = mkdtempSync(join(tmpdir(), 'ebana-card-'));
for (const card of cards) {
  const out = join(PUBLIC, cardFile(card));
  if (existsSync(out)) continue;
  mkdirSync(dirname(out), { recursive: true });
  const page = join(scratch, 'card.html');
  writeFileSync(page, html(card));
  const run = Bun.spawnSync([
    browser,
    '--headless',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-sandbox',
    `--window-size=${String(WIDTH)},${String(HEIGHT)}`,
    `--force-device-scale-factor=${String(SCALE)}`,
    `--screenshot=${out}`,
    pathToFileURL(page).href,
  ]);
  if (run.exitCode !== 0) throw new Error(`${browser} exited with ${String(run.exitCode)}`);
  console.log(`drew ${relative(ROOT, out)}`);
}
rmSync(scratch, { recursive: true });
for (const file of readdirSync(folder, { recursive: true, encoding: 'utf8' }).toReversed()) {
  const path = join(folder, file);
  if (statSync(path).isDirectory() && readdirSync(path).length === 0)
    rmSync(path, { recursive: true });
}
