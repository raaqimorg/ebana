export const LESSON_KEY = 'sibawayh:lesson';

export const rememberLesson = (open: () => Storage, href: string): void => {
  try {
    open().setItem(LESSON_KEY, href);
  } catch {}
};
