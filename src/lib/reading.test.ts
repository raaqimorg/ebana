import { describe, expect, it } from 'vitest';
import {
  FINISHED_KEY,
  LESSON_KEY,
  finishedLessons,
  lastLesson,
  rememberLesson,
  resumeLesson,
  setFinished,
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
