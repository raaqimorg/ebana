import { describe, expect, it } from 'vitest';
import {
  FINISHED_KEY,
  LESSON_KEY,
  PRACTICE_KEY,
  THEME_KEY,
  finishedEvery,
  finishedLessons,
  lastLesson,
  practiceMarks,
  rememberLesson,
  resumeLesson,
  reviewLessons,
  setFinished,
  setPracticeMark,
  storeTheme,
  storedTheme,
} from './reading';

class MemoryStorage implements Storage {
  readonly #items = new Map<string, string>();

  get length(): number {
    return this.#items.size;
  }

  clear(): void {
    this.#items.clear();
  }

  getItem(key: string): string | null {
    return this.#items.get(key) ?? null;
  }

  key(index: number): string | null {
    return [...this.#items.keys()][index] ?? null;
  }

  removeItem(key: string): void {
    this.#items.delete(key);
  }

  setItem(key: string, value: string): void {
    this.#items.set(key, value);
  }
}

const blocked = (): Storage => {
  throw new Error('The operation is insecure.');
};

describe('rememberLesson', () => {
  it('keeps the last lesson opened', () => {
    const storage = new MemoryStorage();
    rememberLesson(() => storage, '/al-kalimah/anwa-al-kalimah/');
    rememberLesson(() => storage, '/al-kalam/irab-al-mudari/');
    expect(storage.getItem(LESSON_KEY)).toBe('/al-kalam/irab-al-mudari/');
    expect(storage.length).toBe(1);
  });

  it('leaves an empty store empty until a lesson opens', () => {
    expect(new MemoryStorage().getItem(LESSON_KEY)).toBeNull();
  });

  it('does nothing when the store is blocked', () => {
    expect(() => {
      rememberLesson(blocked, '/al-kalimah/anwa-al-kalimah/');
    }).not.toThrow();
  });
});

describe('lastLesson', () => {
  it('reads the last lesson opened', () => {
    const storage = new MemoryStorage();
    rememberLesson(() => storage, '/al-kalimah/anwa-al-kalimah/');
    expect(lastLesson(() => storage)).toBe('/al-kalimah/anwa-al-kalimah/');
  });

  it('reads nothing from an empty store', () => {
    expect(lastLesson(() => new MemoryStorage())).toBeUndefined();
  });

  it('reads nothing when the store is blocked', () => {
    expect(lastLesson(blocked)).toBeUndefined();
  });
});

const stored = (value: string): Storage => {
  const storage = new MemoryStorage();
  storage.setItem(FINISHED_KEY, value);
  return storage;
};

describe('finishedLessons', () => {
  it('reads an empty list from an empty store', () => {
    expect(finishedLessons(() => new MemoryStorage())).toEqual([]);
  });

  it('reads the stored list', () => {
    const storage = stored('["/a/","/b/"]');
    expect(finishedLessons(() => storage)).toEqual(['/a/', '/b/']);
  });

  it.each(['x', '{}'])('reads an empty list from %s', (value) => {
    const storage = stored(value);
    expect(finishedLessons(() => storage)).toEqual([]);
  });

  it('drops what is not an address', () => {
    const storage = stored('["/a/",1,null]');
    expect(finishedLessons(() => storage)).toEqual(['/a/']);
  });

  it('reads nothing when the store is blocked', () => {
    expect(finishedLessons(blocked)).toBeUndefined();
  });
});

describe('setFinished', () => {
  it('stores a lesson once', () => {
    const storage = new MemoryStorage();
    expect(setFinished(() => storage, '/a/', true)).toBe(true);
    expect(setFinished(() => storage, '/a/', true)).toBe(true);
    expect(storage.getItem(FINISHED_KEY)).toBe('["/a/"]');
  });

  it('removes a lesson that is no longer finished', () => {
    const storage = new MemoryStorage();
    setFinished(() => storage, '/a/', true);
    setFinished(() => storage, '/b/', true);
    setFinished(() => storage, '/a/', false);
    expect(finishedLessons(() => storage)).toEqual(['/b/']);
  });

  it('reports failure when the store is blocked', () => {
    expect(setFinished(blocked, '/a/', true)).toBe(false);
  });

  it('keeps no keys but its own two', () => {
    const storage = new MemoryStorage();
    rememberLesson(() => storage, '/a/');
    setFinished(() => storage, '/a/', true);
    setFinished(() => storage, '/b/', true);
    setFinished(() => storage, '/a/', false);
    lastLesson(() => storage);
    finishedLessons(() => storage);
    const keys = new Set(Array.from({ length: storage.length }, (_, index) => storage.key(index)));
    expect(keys).toEqual(new Set([FINISHED_KEY, LESSON_KEY]));
  });
});

describe('finishedEvery', () => {
  it('holds when every lesson is finished', () => {
    expect(finishedEvery(['/a/', '/b/', '/c/'], ['/a/', '/b/'])).toBe(true);
  });

  it('fails when one lesson is not finished', () => {
    expect(finishedEvery(['/a/'], ['/a/', '/b/'])).toBe(false);
  });

  it('fails for an empty list of lessons', () => {
    expect(finishedEvery(['/a/'], [])).toBe(false);
  });
});

describe('resumeLesson', () => {
  const lessons = ['/a/', '/b/', '/c/'];

  it('starts at the first lesson when nothing is stored', () => {
    expect(resumeLesson(lessons, undefined, [])).toEqual({ state: 'start', href: '/a/' });
  });

  it('continues the last lesson opened while it is unfinished', () => {
    expect(resumeLesson(lessons, '/b/', ['/a/'])).toEqual({ state: 'continue', href: '/b/' });
  });

  it('offers the first unfinished lesson after a finished last lesson', () => {
    expect(resumeLesson(lessons, '/a/', ['/a/'])).toEqual({ state: 'next', href: '/b/' });
  });

  it('goes back to an earlier unfinished lesson when none is left after the last', () => {
    expect(resumeLesson(lessons, '/c/', ['/b/', '/c/'])).toEqual({ state: 'next', href: '/a/' });
  });

  it('offers a review from the start when every lesson is finished', () => {
    expect(resumeLesson(lessons, '/c/', ['/c/', '/a/', '/b/'])).toEqual({
      state: 'done',
      href: '/a/',
    });
  });

  it('ignores finished paths it does not know', () => {
    expect(resumeLesson(lessons, undefined, ['/x/', '/y/', '/z/'])).toEqual({
      state: 'start',
      href: '/a/',
    });
  });

  it('starts at the first lesson when the last one opened is elsewhere', () => {
    expect(resumeLesson(lessons, '/x/', [])).toEqual({ state: 'start', href: '/a/' });
  });

  it('offers the first unfinished lesson when the last one opened is elsewhere', () => {
    expect(resumeLesson(lessons, '/x/', ['/a/'])).toEqual({ state: 'next', href: '/b/' });
  });

  it('has nothing to offer in a book with no lessons', () => {
    expect(resumeLesson([], '/a/', ['/a/'])).toBeUndefined();
  });
});

describe('practiceMarks', () => {
  it('reads every question as unmarked from an empty store', () => {
    expect(practiceMarks(() => new MemoryStorage(), '/a/', 3)).toEqual(['-', '-', '-']);
  });

  it('reads the stored marks of a lesson', () => {
    const storage = new MemoryStorage();
    storage.setItem(PRACTICE_KEY, '{"/a/":"rv-r","/b/":"v"}');
    expect(practiceMarks(() => storage, '/a/', 4)).toEqual(['r', 'v', '-', 'r']);
  });

  it('fills a string shorter than the question count', () => {
    const storage = new MemoryStorage();
    storage.setItem(PRACTICE_KEY, '{"/a/":"r"}');
    expect(practiceMarks(() => storage, '/a/', 3)).toEqual(['r', '-', '-']);
  });

  it('cuts a string longer than the question count', () => {
    const storage = new MemoryStorage();
    storage.setItem(PRACTICE_KEY, '{"/a/":"rvrv"}');
    expect(practiceMarks(() => storage, '/a/', 2)).toEqual(['r', 'v']);
  });

  it('reads an unknown character as unmarked', () => {
    const storage = new MemoryStorage();
    storage.setItem(PRACTICE_KEY, '{"/a/":"rx"}');
    expect(practiceMarks(() => storage, '/a/', 2)).toEqual(['r', '-']);
  });

  it.each(['not json', '[]', '"rv"', 'null', '{"/a/":4}'])(
    'reads the malformed value %j as unmarked',
    (raw) => {
      const storage = new MemoryStorage();
      storage.setItem(PRACTICE_KEY, raw);
      expect(practiceMarks(() => storage, '/a/', 2)).toEqual(['-', '-']);
    }
  );

  it('reads nothing when the store is blocked', () => {
    expect(practiceMarks(blocked, '/a/', 2)).toBeUndefined();
  });
});

describe('setPracticeMark', () => {
  it('stores one character for each question', () => {
    const storage = new MemoryStorage();
    expect(setPracticeMark(() => storage, '/a/', 4, 1, 'v')).toBe(true);
    expect(setPracticeMark(() => storage, '/a/', 4, 3, 'r')).toBe(true);
    expect(storage.getItem(PRACTICE_KEY)).toBe('{"/a/":"-v-r"}');
  });

  it('clears a mark and keeps the other lessons', () => {
    const storage = new MemoryStorage();
    storage.setItem(PRACTICE_KEY, '{"/a/":"rv","/b/":"v"}');
    setPracticeMark(() => storage, '/a/', 2, 1, '-');
    expect(storage.getItem(PRACTICE_KEY)).toBe('{"/a/":"r-","/b/":"v"}');
  });

  it('writes over a malformed value', () => {
    const storage = new MemoryStorage();
    storage.setItem(PRACTICE_KEY, 'not json');
    setPracticeMark(() => storage, '/a/', 2, 0, 'r');
    expect(storage.getItem(PRACTICE_KEY)).toBe('{"/a/":"r-"}');
  });

  it('refuses a question the lesson does not have', () => {
    const storage = new MemoryStorage();
    expect(setPracticeMark(() => storage, '/a/', 2, 2, 'r')).toBe(false);
    expect(setPracticeMark(() => storage, '/a/', 2, -1, 'r')).toBe(false);
    expect(storage.getItem(PRACTICE_KEY)).toBeNull();
  });

  it('reports failure when the store is blocked', () => {
    expect(setPracticeMark(blocked, '/a/', 2, 0, 'r')).toBe(false);
  });
});

describe('reviewLessons', () => {
  it('lists the lessons with a question marked for review', () => {
    const storage = new MemoryStorage();
    storage.setItem(PRACTICE_KEY, '{"/a/":"rr","/b/":"-v","/c/":"--"}');
    expect(reviewLessons(() => storage)).toEqual(['/b/']);
  });

  it('lists nothing from an empty store, a malformed value, or a blocked store', () => {
    const storage = new MemoryStorage();
    expect(reviewLessons(() => storage)).toEqual([]);
    storage.setItem(PRACTICE_KEY, '{');
    expect(reviewLessons(() => storage)).toEqual([]);
    expect(reviewLessons(blocked)).toEqual([]);
  });
});

describe('storedTheme', () => {
  it('returns nothing when no theme is stored', () => {
    const storage = new MemoryStorage();
    expect(storedTheme(() => storage)).toBeUndefined();
  });

  it.each(['light', 'dark'] as const)('returns the stored %s theme', (theme) => {
    const storage = new MemoryStorage();
    storage.setItem(THEME_KEY, theme);
    expect(storedTheme(() => storage)).toBe(theme);
  });

  it('treats an unknown value as no theme', () => {
    const storage = new MemoryStorage();
    storage.setItem(THEME_KEY, 'sepia');
    expect(storedTheme(() => storage)).toBeUndefined();
  });

  it('returns nothing when storage throws', () => {
    expect(storedTheme(blocked)).toBeUndefined();
  });
});

describe('storeTheme', () => {
  it.each(['light', 'dark'] as const)('stores the %s theme', (theme) => {
    const storage = new MemoryStorage();
    expect(storeTheme(() => storage, theme)).toBe(true);
    expect(storage.getItem(THEME_KEY)).toBe(theme);
  });

  it('removes the value when the theme follows the system', () => {
    const storage = new MemoryStorage();
    storage.setItem(THEME_KEY, 'dark');
    expect(storeTheme(() => storage)).toBe(true);
    expect(storage.getItem(THEME_KEY)).toBeNull();
  });

  it('reports a failure when storage throws', () => {
    expect(storeTheme(blocked, 'dark')).toBe(false);
  });
});
