export const SITE = {
  name: 'سيبويه',
  url: 'https://sibawayh.raaqim.org',
  repository: 'https://github.com/raaqimorg/sibawayh',
  locale: 'ar_SA',
} as const;

const ARABIC_DIGITS = new Intl.NumberFormat('ar-u-nu-arab');

const arabicNumber = (value: number): string => ARABIC_DIGITS.format(value);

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

export const pageCount = counted({
  one: 'صفحة واحدة',
  two: 'صفحتان',
  few: 'صفحات',
  many: 'صفحة',
  hundreds: 'صفحة',
});

export const lessonCount = counted({
  one: 'درس واحد',
  two: 'درسان',
  few: 'دروس',
  many: 'درسا',
  hundreds: 'درس',
});

export const lessonPosition = (position: number, total: number): string =>
  `الدرس ${arabicNumber(position)} من ${arabicNumber(total)}`;
