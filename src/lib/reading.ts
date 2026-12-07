export const LESSON_KEY = 'sibawayh:lesson';
export const FINISHED_KEY = 'sibawayh:finished';

export const rememberLesson = (open: () => Storage, href: string): void => {
  try {
    open().setItem(LESSON_KEY, href);
  } catch {}
};

export const lastLesson = (open: () => Storage): string | undefined => {
  try {
    return open().getItem(LESSON_KEY) ?? undefined;
  } catch {
    return undefined;
  }
};

const parseFinished = (raw: string | null): string[] => {
  if (raw === null) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
};

export const finishedLessons = (open: () => Storage): readonly string[] | undefined => {
  try {
    return parseFinished(open().getItem(FINISHED_KEY));
  } catch {
    return undefined;
  }
};

export const setFinished = (open: () => Storage, href: string, finished: boolean): boolean => {
  try {
    const storage = open();
    const others = parseFinished(storage.getItem(FINISHED_KEY)).filter((item) => item !== href);
    storage.setItem(FINISHED_KEY, JSON.stringify(finished ? [...others, href] : others));
    return true;
  } catch {
    return false;
  }
};

export const finishedEvery = (finished: readonly string[], lessons: readonly string[]): boolean =>
  lessons.length > 0 && lessons.every((lesson) => finished.includes(lesson));

export type Resume = {
  readonly state: 'start' | 'continue' | 'next' | 'done';
  readonly href: string;
};

export const resumeLesson = (
  lessons: readonly string[],
  last: string | undefined,
  finished: readonly string[]
): Resume | undefined => {
  const first = lessons[0];
  if (first === undefined) return undefined;
  const done = new Set(finished);
  const open = lessons.filter((href) => !done.has(href));
  const firstOpen = open[0];
  if (firstOpen === undefined) return { state: 'done', href: first };
  const position = last === undefined ? -1 : lessons.indexOf(last);
  if (last !== undefined && position !== -1 && !done.has(last)) {
    return { state: 'continue', href: last };
  }
  if (open.length === lessons.length && position === -1) return { state: 'start', href: first };
  const after = lessons.slice(position + 1).find((href) => !done.has(href));
  return { state: 'next', href: after ?? firstOpen };
};

export const PRACTICE_KEY = 'sibawayh:practice';

export type Mark = 'r' | 'v' | '-';

const parsePractice = (raw: string | null): Record<string, string> => {
  if (raw === null) return {};
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};
    const marks: Record<string, string> = {};
    for (const [lesson, stored] of Object.entries(value)) {
      if (typeof stored === 'string') marks[lesson] = stored;
    }
    return marks;
  } catch {
    return {};
  }
};

const fitMarks = (stored: string | undefined, total: number): Mark[] =>
  Array.from({ length: total }, (_item, index) => {
    const mark = stored?.[index];
    return mark === 'r' || mark === 'v' ? mark : '-';
  });

export const practiceMarks = (
  open: () => Storage,
  lesson: string,
  total: number
): readonly Mark[] | undefined => {
  try {
    return fitMarks(parsePractice(open().getItem(PRACTICE_KEY))[lesson], total);
  } catch {
    return undefined;
  }
};

export const setPracticeMark = (
  open: () => Storage,
  lesson: string,
  total: number,
  index: number,
  mark: Mark
): boolean => {
  if (index < 0 || index >= total) return false;
  try {
    const storage = open();
    const all = parsePractice(storage.getItem(PRACTICE_KEY));
    const marks = fitMarks(all[lesson], total);
    marks[index] = mark;
    storage.setItem(PRACTICE_KEY, JSON.stringify({ ...all, [lesson]: marks.join('') }));
    return true;
  } catch {
    return false;
  }
};

export const reviewLessons = (open: () => Storage): readonly string[] => {
  try {
    return Object.entries(parsePractice(open().getItem(PRACTICE_KEY)))
      .filter(([, marks]) => marks.includes('v'))
      .map(([lesson]) => lesson);
  } catch {
    return [];
  }
};

export const THEME_KEY = 'sibawayh:theme';

export type Theme = 'light' | 'dark';

export const storedTheme = (open: () => Storage): Theme | undefined => {
  try {
    const value = open().getItem(THEME_KEY);
    return value === 'light' || value === 'dark' ? value : undefined;
  } catch {
    return undefined;
  }
};

export const storeTheme = (open: () => Storage, theme?: Theme): boolean => {
  try {
    const storage = open();
    if (theme === undefined) storage.removeItem(THEME_KEY);
    else storage.setItem(THEME_KEY, theme);
    return true;
  } catch {
    return false;
  }
};
