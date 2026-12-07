export const SITE = {
  name: 'سيبويه',
  url: 'https://sibawayh.raaqim.org',
  repository: 'https://github.com/raaqimorg/sibawayh',
  locale: 'ar_SA',
} as const;

export const THEME = { light: '#faf5ea', dark: '#14130f' } as const;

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

export const sectionCount = counted({
  one: 'قسم واحد',
  two: 'قسمان',
  few: 'أقسام',
  many: 'قسما',
  hundreds: 'قسم',
});

export const questionCount = counted({
  one: 'سؤال واحد',
  two: 'سؤالان',
  few: 'أسئلة',
  many: 'سؤالا',
  hundreds: 'سؤال',
});

export const lessonPosition = (position: number, total: number): string =>
  `الدرس ${arabicNumber(position)} من ${arabicNumber(total)}`;
