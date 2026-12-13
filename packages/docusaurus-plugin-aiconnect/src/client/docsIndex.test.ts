import { beforeEach, describe, expect, it, vi } from 'vitest';
import { forgetLoadedIndexes, IndexUnavailableError, loadDocsIndex } from './docsIndex.js';
import { SAMPLE_INDEX } from './fixtures.js';

const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));

beforeEach(() => {
  forgetLoadedIndexes();
});

describe('loadDocsIndex', () => {
  it('fetches the index once for every caller', async () => {
    const fetchIndex = vi.fn(() => json(SAMPLE_INDEX));
    const [first, second] = await Promise.all([
      loadDocsIndex('/ask-ai-index.json', fetchIndex),
      loadDocsIndex('/ask-ai-index.json', fetchIndex),
    ]);
    expect(first).toEqual(SAMPLE_INDEX);
    expect(second).toBe(first);
    expect(fetchIndex).toHaveBeenCalledTimes(1);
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

  it('reports a failed connection and tries again on the next call', async () => {
    const fetchIndex = vi
      .fn<(url: string) => Promise<Response>>()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockImplementation(() => json(SAMPLE_INDEX));
    await expect(loadDocsIndex('/ask-ai-index.json', fetchIndex)).rejects.toThrow(/connection failed/);
    await expect(loadDocsIndex('/ask-ai-index.json', fetchIndex)).resolves.toEqual(SAMPLE_INDEX);
  });
});
