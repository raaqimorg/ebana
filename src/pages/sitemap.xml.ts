import type { APIRoute } from 'astro';
import { loadBook } from '../lib/book';
import { allNodes } from '../lib/outline';

export const GET: APIRoute = async ({ site }) => {
  const book = await loadBook();
  const paths = ['/', ...allNodes(book.outline).map((node) => node.href)];
  const urls = paths.map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  );
};
