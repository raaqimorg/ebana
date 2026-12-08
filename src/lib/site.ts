export const SITE = {
  name: 'إبانة',
  tagline: 'تعلم النحو العربي',
  url: 'https://ebana.raaqim.org',
  repository: 'https://github.com/raaqimorg/ebana',
  locale: 'ar_SA',
} as const;

export const THEME_COLOR = '#fbfaf7';

const ARABIC_DIGITS = new Intl.NumberFormat('ar-u-nu-arab');

export const arabicNumber = (value: number): string => ARABIC_DIGITS.format(value);

type CountForms = {
  readonly one: string;
  readonly two: string;
  readonly few: string;
  readonly many: string;
  readonly hundreds: string;
};

const counted =
  (forms: CountForms) =>
  (count: number): string => {
    if (count === 1) return forms.one;
    if (count === 2) return forms.two;
    if (count >= 3 && count <= 10) return `${arabicNumber(count)} ${forms.few}`;
    if (count >= 11 && count <= 99) return `${arabicNumber(count)} ${forms.many}`;
    return `${arabicNumber(count)} ${forms.hundreds}`;
  };

export const lessonCount = counted({
  one: 'درس واحد',
  two: 'درسان',
  few: 'دروس',
  many: 'درسا',
  hundreds: 'درس',
});

export const minuteCount = counted({
  one: 'دقيقة واحدة',
  two: 'دقيقتان',
  few: 'دقائق',
  many: 'دقيقة',
  hundreds: 'دقيقة',
});

export const lessonPosition = (position: number, total: number): string =>
  `الدرس ${arabicNumber(position)} من ${arabicNumber(total)}`;

export const partCount = counted({
  one: 'جزء واحد',
  two: 'جزءان',
  few: 'أجزاء',
  many: 'جزءا',
  hundreds: 'جزء',
});

const ORDINALS = [
  'الأول',
  'الثاني',
  'الثالث',
  'الرابع',
  'الخامس',
  'السادس',
  'السابع',
  'الثامن',
  'التاسع',
  'العاشر',
] as const;

export const partLabel = (position: number): string =>
  `الجزء ${ORDINALS[position - 1] ?? arabicNumber(position)}`;
