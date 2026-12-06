export const SITE = {
  name: 'سيبويه',
  tagline: 'النحو العربي مشجرًا',
  url: 'https://sibawayh.raaqim.org',
  repository: 'https://github.com/raaqimorg/sibawayh',
  locale: 'ar_SA',
} as const;

const ARABIC_DIGITS = new Intl.NumberFormat('ar-u-nu-arab');

const arabicNumber = (value: number): string => ARABIC_DIGITS.format(value);

export const pageCount = (count: number): string => {
  if (count === 1) return 'صفحة واحدة';
  if (count === 2) return 'صفحتان';
  if (count >= 3 && count <= 10) return `${arabicNumber(count)} صفحات`;
  return `${arabicNumber(count)} صفحة`;
};
