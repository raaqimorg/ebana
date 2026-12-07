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
