import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const SERVICE_WORKER = 'service-worker.js';
export const MANIFESTS = 'offline';
const TEMPLATE = join(import.meta.dirname, '..', 'scripts', 'service-worker.js');
const FILES = '_astro/';

export type Manifest = {
  readonly pages: Readonly<Record<string, string>>;
  readonly files: readonly string[];
  readonly prefetch: readonly string[];
};

export type Built = {
  readonly pages: readonly (readonly [file: string, bytes: Uint8Array])[];
  readonly files: readonly string[];
};

export const pathOf = (file: string): string | undefined => {
  if (file === 'index.html') return '/';
  if (!file.endsWith('/index.html')) return undefined;
  return `/${file.slice(0, -'index.html'.length)}`;
};

export const hashOf = (bytes: Uint8Array): string =>
  createHash('sha256').update(bytes).digest('hex').slice(0, 16);

export const manifestOf = ({ pages, files }: Built): Manifest => {
  const hashed = pages
    .flatMap(([file, bytes]): [string, string][] => {
      const path = pathOf(file);
      return path === undefined ? [] : [[path, hashOf(bytes)]];
    })
    .toSorted(([a], [b]) => a.localeCompare(b));
  const assets = files.map((file) => `/${file}`).toSorted();
  return {
    pages: Object.fromEntries(hashed),
    files: assets,
    prefetch: [...hashed.map(([path]) => path), ...assets],
  };
};

export const serviceWorkerOf = (
  { pages, files, prefetch }: Manifest,
  template: string
): { file: string; hashes: string; worker: string } => {
  const hashes = `${JSON.stringify(pages)}\n`;
  const file = `${MANIFESTS}/${hashOf(new TextEncoder().encode(hashes))}.json`;
  const worker = `self.MANIFEST = ${JSON.stringify({ hashes: `/${file}`, files, prefetch })};\n${template}`;
  return { file, hashes, worker };
};

export const readBuilt = (dist: string): Built => {
  const all = readdirSync(dist, { recursive: true, encoding: 'utf8' }).toSorted();
  return {
    pages: all
      .filter((file) => pathOf(file) !== undefined)
      .map((file): [string, Uint8Array] => [file, readFileSync(join(dist, file))]),
    files: all.filter((file) => file.startsWith(FILES) && statSync(join(dist, file)).isFile()),
  };
};

export const writeServiceWorker = (dist: string): Manifest => {
  const manifest = manifestOf(readBuilt(dist));
  const { file, hashes, worker } = serviceWorkerOf(manifest, readFileSync(TEMPLATE, 'utf8'));
  mkdirSync(join(dist, MANIFESTS), { recursive: true });
  writeFileSync(join(dist, file), hashes);
  writeFileSync(join(dist, SERVICE_WORKER), worker);
  return manifest;
};
