import { describe, expect, it } from 'vitest';
import { LESSON_KEY, rememberLesson } from './reading';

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
