import { describe, expect, it } from 'vitest';
import { IndexUnavailableError, loadDocsIndex } from './docsIndex.js';
import { SAMPLE_INDEX } from './fixtures.js';

const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));

describe('loadDocsIndex', () => {
  it('returns the index it fetched', async () => {
    await expect(loadDocsIndex('/ask-ai-index.json', () => json(SAMPLE_INDEX))).resolves.toEqual(SAMPLE_INDEX);
  });

  it('explains a missing index, which is the case under docusaurus start', async () => {
    const load = loadDocsIndex('/ask-ai-index.json', () => json({}, 404));
    await expect(load).rejects.toBeInstanceOf(IndexUnavailableError);
    await expect(load).rejects.toThrow(/docusaurus start/);
  });

  it('treats an HTML page answered in place of the index as a missing index', async () => {
    const html = () =>
      Promise.resolve(new Response('<!doctype html>', { status: 200, headers: { 'content-type': 'text/html' } }));
    await expect(loadDocsIndex('/ask-ai-index.json', html)).rejects.toThrow(/missing/);
  });

  it('refuses a file that is not an index of this version', async () => {
    await expect(loadDocsIndex('/a.json', () => json({ version: 2, pages: [], chunks: [] }))).rejects.toThrow(/format/);
    await expect(
      loadDocsIndex('/b.json', () => Promise.resolve(new Response('<!doctype html>', { status: 200 }))),
    ).rejects.toThrow(/format/);
  });

  it('reports a failed connection', async () => {
    const offline = () => Promise.reject(new TypeError('Failed to fetch'));
    await expect(loadDocsIndex('/ask-ai-index.json', offline)).rejects.toThrow(/connection failed/);
  });
});
