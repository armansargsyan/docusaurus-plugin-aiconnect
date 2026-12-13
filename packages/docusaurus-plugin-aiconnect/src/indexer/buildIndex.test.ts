import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildIndex, MAX_CHUNK_LENGTH } from './buildIndex.js';
import { writeIndex } from './writeIndex.js';
import { docsPage, heading, page } from './fixtures/pages.js';
import { INDEX_FILE_NAME, type DocsIndex } from './types.js';

vi.mock('@docusaurus/logger', () => ({ default: { info: vi.fn(), warn: vi.fn() } }));

let outDir: string;

async function writePage(file: string, html: string): Promise<void> {
  await mkdir(path.dirname(path.join(outDir, file)), { recursive: true });
  await writeFile(path.join(outDir, file), html);
}

beforeEach(async () => {
  outDir = await mkdtemp(path.join(tmpdir(), 'aiconnect-index-'));
});

afterEach(async () => {
  await rm(outDir, { recursive: true, force: true });
});

describe('buildIndex', () => {
  it('indexes the readable routes of both build layouts and skips the rest', async () => {
    await writePage('docs/a/index.html', docsPage('<p>Page A'));
    await writePage('docs/b.html', docsPage('<p>Page B'));
    await writePage('blog/index.html', page('blog-list-page', '<main>List</main>'));
    const index = await buildIndex({ outDir, baseUrl: '/', routesPaths: ['/docs/b', '/docs/a', '/blog', '/missing'] });
    expect(index.pages.map((p) => p.url)).toEqual(['/docs/a', '/docs/b']);
    expect(index.chunks).toEqual([
      { page: 0, anchor: '', heading: '', text: 'Page A' },
      { page: 1, anchor: '', heading: '', text: 'Page B' },
    ]);
  });

  it('reads routes under the base URL and keeps the base URL in the page address', async () => {
    await writePage('docs/a/index.html', docsPage('<p>Page A'));
    const index = await buildIndex({ outDir, baseUrl: '/site/', routesPaths: ['/site/docs/a/', '/elsewhere/docs/a'] });
    expect(index.pages.map((p) => p.url)).toEqual(['/site/docs/a/']);
  });

  it('indexes a route listed twice once', async () => {
    await writePage('docs/a/index.html', docsPage('<p>Page A'));
    const index = await buildIndex({ outDir, baseUrl: '/', routesPaths: ['/docs/a', '/docs/a'] });
    expect(index.pages).toHaveLength(1);
  });

  it('refuses a route that points outside the build folder', async () => {
    await writeFile(path.join(path.dirname(outDir), 'secret.html'), docsPage('<p>Secret'));
    // From the build folder, ../secret is the file above: the route must not reach it.
    const index = await buildIndex({ outDir, baseUrl: '/', routesPaths: ['/../secret'] });
    expect(index.pages).toEqual([]);
    await rm(path.join(path.dirname(outDir), 'secret.html'));
  });

  it('reads a route with a literal % in its path', async () => {
    await writePage('docs/100%-done/index.html', docsPage('<p>Done'));
    const index = await buildIndex({ outDir, baseUrl: '/', routesPaths: ['/docs/100%-done'] });
    expect(index.pages.map((p) => p.url)).toEqual(['/docs/100%-done']);
  });

  it('keeps no chunk with empty text for a heading followed by another heading', async () => {
    await writePage('docs/a/index.html', docsPage(heading(2, 'empty', 'Empty') + heading(2, 'next', 'Next') + '<p>x'));
    const index = await buildIndex({ outDir, baseUrl: '/', routesPaths: ['/docs/a'] });
    expect(index.chunks).toEqual([{ page: 0, anchor: 'next', heading: 'Next', text: 'x' }]);
  });

  it('splits a long section into chunks that share its anchor and heading', async () => {
    const paragraphs = Array.from({ length: 30 }, (_, i) => `<p>${String(i).padStart(3, '0')} ${'word '.repeat(30)}`);
    await writePage('docs/long/index.html', docsPage(heading(2, 'long', 'Long') + paragraphs.join('')));
    const index = await buildIndex({ outDir, baseUrl: '/', routesPaths: ['/docs/long'] });
    expect(index.chunks.length).toBeGreaterThan(1);
    expect(index.chunks.every((c) => c.anchor === 'long' && c.text.length <= MAX_CHUNK_LENGTH)).toBe(true);
  });
});

describe('writeIndex', () => {
  it('warns when the build has nothing to index, and not otherwise', async () => {
    const { default: logger } = await import('@docusaurus/logger');
    vi.mocked(logger.warn).mockClear();
    await writeIndex({ outDir, baseUrl: '/', routesPaths: [] });
    expect(logger.warn).toHaveBeenCalledTimes(1);
    vi.mocked(logger.warn).mockClear();
    await writePage('docs/a/index.html', docsPage('<p>Page A'));
    await writeIndex({ outDir, baseUrl: '/', routesPaths: ['/docs/a'] });
    expect(logger.warn).not.toHaveBeenCalled();
  });

  it('writes the index beside the pages', async () => {
    await writePage('docs/a/index.html', docsPage('<p>Page A'));
    await writeIndex({ outDir, baseUrl: '/', routesPaths: ['/docs/a'] });
    const written = JSON.parse(await readFile(path.join(outDir, INDEX_FILE_NAME), 'utf8')) as DocsIndex;
    expect(written.version).toBe(1);
    expect(written.pages[0]?.title).toBe('Retries');
  });
});
