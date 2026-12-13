import { isToolError } from '@tensorpass/aiconnect';
import { describe, expect, it, vi } from 'vitest';
import { IndexUnavailableError } from './docsIndex.js';
import { createDocsTools, GET_PAGE, SEARCH_DOCS } from './docsTools.js';
import { SAMPLE_INDEX } from './fixtures.js';

const tools = () => createDocsTools(() => Promise.resolve(SAMPLE_INDEX));

async function call(name: string, args: Record<string, unknown>, source = tools()): Promise<string> {
  const result = await source.callTool(name, args);
  if (typeof result !== 'string') {
    throw new Error('the docs tools answer with text');
  }
  return result;
}

describe('createDocsTools', () => {
  it('lists search_docs and get_page without downloading the index', async () => {
    const loadIndex = vi.fn(() => Promise.resolve(SAMPLE_INDEX));
    const listed = await createDocsTools(loadIndex).listTools();
    expect(listed.map((tool) => tool.name)).toEqual([SEARCH_DOCS, GET_PAGE]);
    expect(listed.every((tool) => tool.inputSchema.type === 'object')).toBe(true);
    expect(loadIndex).not.toHaveBeenCalled();
  });

  it('loads the index once for every call, the parallel ones included', async () => {
    const loadIndex = vi.fn(() => Promise.resolve(SAMPLE_INDEX));
    const source = createDocsTools(loadIndex);
    await Promise.all([
      call(SEARCH_DOCS, { query: 'retries' }, source),
      call(GET_PAGE, { url: '/docs/intro' }, source),
    ]);
    await call(SEARCH_DOCS, { query: 'timeout' }, source);
    expect(loadIndex).toHaveBeenCalledTimes(1);
  });

  it('searches the docs and answers with sections the model can link', async () => {
    const { results } = JSON.parse(await call(SEARCH_DOCS, { query: 'timeout' })) as { results: { url: string }[] };
    expect(results[0]?.url).toBe('/docs/retries#timeout');
  });

  it('caps the number of results and tells the model when nothing matches', async () => {
    const many = JSON.parse(await call(SEARCH_DOCS, { query: 'retries configuration', limit: 50 })) as {
      results: unknown[];
    };
    expect(many.results.length).toBeLessThanOrEqual(10);
    expect(JSON.parse(await call(SEARCH_DOCS, { query: 'kubernetes' }))).toEqual({
      results: [],
      note: 'No section matches. Search again with other words.',
    });
  });

  it.each([
    ['3', 3],
    [3.0, 3],
    [0, 1],
    [50, 10],
  ])('reads a limit of %j as %i', async (limit, expected) => {
    const { results } = JSON.parse(
      await call(SEARCH_DOCS, { query: 'retries configuration timeout logging', limit }),
    ) as {
      results: unknown[];
    };
    expect(results).toHaveLength(Math.min(expected, 5));
  });

  it.each([
    [SEARCH_DOCS, {}],
    [SEARCH_DOCS, { query: '  ' }],
    [SEARCH_DOCS, { query: 'x', limit: 2.5 }],
    [SEARCH_DOCS, { query: 'x', limit: 'three' }],
    [GET_PAGE, { url: 7 }],
    [GET_PAGE, { url: '/docs/missing' }],
  ])('answers %s with %j with an error the model can read', async (name, args) => {
    expect(isToolError(await call(name, args))).toBe(true);
  });

  it('reads a whole page', async () => {
    const page = JSON.parse(await call(GET_PAGE, { url: '/docs/configuration#logging' })) as { title: string };
    expect(page.title).toBe('Configuration');
  });

  it('tells the model why it cannot search, and loads the index again on the next call', async () => {
    const loadIndex = vi
      .fn<() => Promise<typeof SAMPLE_INDEX>>()
      .mockRejectedValueOnce(new IndexUnavailableError('The documentation index is missing.'))
      .mockResolvedValue(SAMPLE_INDEX);
    const source = createDocsTools(loadIndex);
    const failed = await call(SEARCH_DOCS, { query: 'timeout' }, source);
    expect(isToolError(failed)).toBe(true);
    expect(failed).toContain('missing');
    expect(isToolError(await call(SEARCH_DOCS, { query: 'timeout' }, source))).toBe(false);
  });

  it('refuses a tool it does not have', async () => {
    await expect(tools().callTool('delete_docs', {})).rejects.toThrow(/Unknown tool/);
  });
});
