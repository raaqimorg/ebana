import type { Book } from './book';
import { SITE } from './site';

type Crumb = { readonly title: string; readonly href: string };

const absolute = (href: string): string => new URL(href, SITE.url).href;

export const bookData = (book: Book): object => ({
  '@context': 'https://schema.org',
  '@type': 'Book',
  name: book.entry.data.title,
  description: book.entry.data.description,
  author: { '@type': 'Person', name: book.entry.data.author },
  about: book.entry.data.subject,
  inLanguage: 'ar',
  url: absolute('/'),
});

export const articleData = (book: Book, title: string, href: string): object => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: title,
  inLanguage: 'ar',
  url: absolute(href),
  isPartOf: { '@type': 'Book', name: book.entry.data.title, url: absolute('/') },
});

export const breadcrumbData = (crumbs: readonly Crumb[]): object => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((crumb, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: crumb.title,
    item: absolute(crumb.href),
  })),
});
