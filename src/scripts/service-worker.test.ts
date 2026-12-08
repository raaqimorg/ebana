import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { manifestOf, serviceWorkerOf, type Built } from '../lib/offline';

const ORIGIN = 'https://ebana.raaqim.org';
const TEMPLATE = readFileSync(new URL('service-worker.js', import.meta.url), 'utf8');

type Key = string | { readonly url: string };
type Handler = (event: unknown) => void;
type Answer = (path: string, init: RequestInit | undefined) => string | Response | null;
type Stores = Map<string, Map<string, Response>>;

const absolute = (key: Key): string =>
  new URL(typeof key === 'string' ? key : key.url, ORIGIN).href;

class SiteRequest extends Request {
  constructor(input: string, init?: RequestInit) {
    super(absolute(input), init);
  }
}

const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);
const asBasic = (response: Response): Response => {
  const clone = response.clone.bind(response);
  return Object.defineProperties(response, {
    type: { value: 'basic' },
    clone: { value: () => asBasic(clone()) },
  });
};
const basic = (body: string, status = 200): Response => asBasic(new Response(body, { status }));
const none: Answer = () => null;

const arriving = (head: string): { response: Response; finish: (tail: string) => void } => {
  let stream: ReadableStreamDefaultController<Uint8Array> | undefined;
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      stream = controller;
      controller.enqueue(bytes(head));
    },
  });
  const finish = (tail: string): void => {
    stream?.enqueue(bytes(tail));
    stream?.close();
  };
  return { response: asBasic(new Response(body)), finish };
};

const within = <A>(work: Promise<A>, ms: number): Promise<A | null> =>
  Promise.race([
    work,
    new Promise<null>((resolve) => {
      setTimeout(() => {
        resolve(null);
      }, ms);
    }),
  ]);

const LESSON = '/al-kalimah/anwa-al-kalimah/';

const site = (lesson: string): Built => ({
  pages: [
    ['index.html', bytes('book')],
    ['al-kalimah/index.html', bytes('part')],
    ['al-kalimah/anwa-al-kalimah/index.html', bytes(lesson)],
  ],
  files: ['_astro/site.abcdefgh.css'],
});

const cacheStorage = (stores: Stores) => {
  const storeOf = (name: string) => {
    const store = stores.get(name) ?? new Map<string, Response>();
    stores.set(name, store);
    return {
      match: (key: Key) => Promise.resolve(store.get(absolute(key))?.clone()),
      put: (key: Key, response: Response) => {
        store.set(absolute(key), response);
        return Promise.resolve();
      },
      keys: () => Promise.resolve([...store.keys()].map((url) => ({ url }))),
      delete: (key: Key) => Promise.resolve(store.delete(absolute(key))),
    };
  };
  return {
    open: (name: string) => Promise.resolve(storeOf(name)),
    keys: () => Promise.resolve([...stores.keys()]),
    delete: (name: string) => Promise.resolve(stores.delete(name)),
  };
};

const worker = (built: Built, answer: Answer, stores: Stores = new Map()) => {
  const { file, hashes, worker: code } = serviceWorkerOf(manifestOf(built), TEMPLATE);
  const pages = new Map(built.pages.map(([name, body]) => [name, new TextDecoder().decode(body)]));
  const served = (path: string): string | null =>
    path === `/${file}`
      ? hashes
      : (pages.get(path === '/' ? 'index.html' : `${path.slice(1)}index.html`) ?? null);
  const requested: string[] = [];
  let online = true;
  const fetch = (input: Key, init?: RequestInit): Promise<Response> => {
    const path = new URL(absolute(input)).pathname;
    requested.push(path);
    if (!online) return Promise.reject(new TypeError('Failed to fetch'));
    const body = answer(path, init) ?? served(path);
    if (body instanceof Response) return Promise.resolve(body);
    return Promise.resolve(body === null ? basic('', 404) : basic(body));
  };
  const listeners = new Map<string, Handler>();
  const self = {
    location: new URL(`${ORIGIN}/service-worker.js`),
    navigator: {},
    addEventListener: (type: string, listener: Handler) => listeners.set(type, listener),
    skipWaiting: () => Promise.resolve(),
    clients: { claim: () => Promise.resolve() },
  };
  runInContext(
    code,
    createContext({
      self,
      caches: cacheStorage(stores),
      fetch,
      crypto,
      URL,
      Request: SiteRequest,
      Response,
      Uint8Array,
    })
  );
  const pending: Promise<unknown>[] = [];
  const settle = async (): Promise<void> => {
    if (pending.length === 0) return;
    await Promise.allSettled(pending.splice(0));
    await settle();
  };
  const lifecycle = async (type: 'install' | 'activate'): Promise<void> => {
    listeners.get(type)?.({ waitUntil: (work: Promise<unknown>) => pending.push(work) });
    await settle();
  };
  const respond = (path: string): Promise<Response> | undefined => {
    let answered: Promise<Response> | undefined;
    listeners.get('fetch')?.({
      request: { method: 'GET', url: `${ORIGIN}${path}`, mode: 'navigate' },
      respondWith: (response: Promise<Response>) => {
        answered = response;
      },
      waitUntil: (work: Promise<unknown>) => pending.push(work),
    });
    return answered;
  };
  const request = async (path: string): Promise<string | undefined> => {
    const response = await respond(path);
    await settle();
    return response?.text();
  };
  const keptText = (path: string): Promise<string[]> => {
    const store = stores.get('kept') ?? new Map<string, Response>();
    const entries = [...store.entries()].filter(([url]) => new URL(url).pathname === path);
    return Promise.all(entries.map(([, response]) => response.clone().text()));
  };
  return {
    install: () => lifecycle('install'),
    activate: () => lifecycle('activate'),
    respond,
    request,
    settle,
    keptText,
    requested,
    offline: () => {
      online = false;
    },
  };
};

describe('the service worker', () => {
  it('keeps every page when it installs, so a lesson opens with no request', async () => {
    const sw = worker(site('lesson'), none);
    await sw.install();
    sw.requested.length = 0;
    expect(await sw.request(LESSON)).toBe('lesson');
    expect(await sw.request('/')).toBe('book');
    expect(sw.requested).toEqual([]);
  });

  it('shows an old page the browser cache gives, but keeps only the page of its fingerprint', async () => {
    const sw = worker(site('new'), (path, init) =>
      path === LESSON && init?.cache !== 'no-cache' ? 'old' : null
    );
    expect(await sw.request(LESSON)).toBe('old');
    expect(await sw.keptText(LESSON)).toEqual(['new']);
    sw.requested.length = 0;
    expect(await sw.request(LESSON)).toBe('new');
    expect(sw.requested).not.toContain(LESSON);
  });

  it('never keeps a page whose bytes differ from its fingerprint', async () => {
    const sw = worker(site('new'), (path) => (path === LESSON ? 'old' : null));
    expect(await sw.request(LESSON)).toBe('old');
    expect(await sw.keptText(LESSON)).toEqual([]);
  });

  it('answers with a page while it still arrives, and keeps it once whole', async () => {
    const page = arriving('ne');
    const sw = worker(site('new'), (path) => (path === LESSON ? page.response : null));
    const response = await within(sw.respond(LESSON) ?? Promise.resolve(null), 1000);
    expect(response).not.toBeNull();
    page.finish('w');
    expect(await response?.text()).toBe('new');
    await sw.settle();
    expect(await sw.keptText(LESSON)).toEqual(['new']);
  });

  it('drops the pages of the last deploy when the next one takes over', async () => {
    const stores: Stores = new Map();
    const before = worker(site('first'), none, stores);
    await before.install();
    await before.activate();
    expect(await before.keptText(LESSON)).toEqual(['first']);
    const after = worker(site('second'), none, stores);
    await after.install();
    await after.activate();
    expect(await after.keptText(LESSON)).toEqual(['second']);
    expect(await after.request(LESSON)).toBe('second');
  });

  it('opens a kept page offline, and fails for a page it never kept', async () => {
    const sw = worker(site('lesson'), none);
    await sw.install();
    sw.offline();
    expect(await sw.request(LESSON)).toBe('lesson');
    await expect(sw.request('/elsewhere/')).rejects.toThrow('Failed to fetch');
  });
});
