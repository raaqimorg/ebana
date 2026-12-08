import { SITE } from './site';

type Crumb = { readonly title: string; readonly href: string };

const absolute = (href: string): string => new URL(href, SITE.url).href;

const website = { '@type': 'WebSite', name: SITE.name, url: absolute('/') } as const;

export const siteData = (description: string): object => ({
  '@context': 'https://schema.org',
  ...website,
  description,
  inLanguage: 'ar',
});

export const articleData = (
  title: string,
  href: string,
  description: string,
  image: string
): object => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: title,
  description,
  inLanguage: 'ar',
  url: absolute(href),
  image: absolute(image),
  isPartOf: website,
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
