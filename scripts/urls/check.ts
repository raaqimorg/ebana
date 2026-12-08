import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE } from '../../src/lib/site.ts';

const DIST = join(import.meta.dirname, '..', '..', 'dist');

export const pathsIn = (sitemap: string): string[] =>
  [...sitemap.matchAll(/<loc>(.*?)<\/loc>/gu)].map((match) => new URL(match[1] ?? '').pathname);

export const imagesIn = (html: string): string[] =>
  [...html.matchAll(/<meta property="og:image" content="(.*?)"/gu)].map(
    (match) => new URL(match[1] ?? '').pathname
  );

const expected = (base: string): Map<string, number> => {
  const pages = pathsIn(readFileSync(join(DIST, 'sitemap.xml'), 'utf8'));
  const images = readdirSync(DIST, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.html'))
    .flatMap((file) => imagesIn(readFileSync(join(DIST, file), 'utf8')));
  return new Map([
    ...[...pages, ...images, '/robots.txt', '/sitemap.xml', '/service-worker.js'].map(
      (path): [string, number] => [new URL(path, base).href, 200]
    ),
    [new URL('/no-such-page/', base).href, 404],
  ]);
};

if (import.meta.main) {
  const base = process.argv[2] ?? SITE.url;
  const answers = await Promise.all(
    [...expected(base)].map(async ([url, status]) => {
      const response = await fetch(url, { redirect: 'manual' });
      return { url, status, got: response.status };
    })
  );
  const wrong = answers.filter(({ status, got }) => status !== got);
  for (const { url, status, got } of wrong) console.error(`${url} answers ${got}, not ${status}`);
  console.log(`${String(answers.length - wrong.length)} of ${String(answers.length)} URLs answer`);
  if (wrong.length > 0) process.exit(1);
}
