import { describe, expect, it } from 'vitest';
import { DocsSearch, MAX_PAGE_LENGTH } from './docsSearch.js';
import { SAMPLE_INDEX } from './fixtures.js';
import type { DocsIndex } from '../indexer/types.js';

const search = new DocsSearch(SAMPLE_INDEX);

describe('DocsSearch.search', () => {
  it('returns matching sections with their address, page and text', () => {
    expect(search.search('timeout', 1)).toEqual([
      {
        url: '/docs/retries#timeout',
        title: 'Retries',
        section: 'Timeout',
        breadcrumbs: ['Guides', 'Retries'],
        text: 'Pass timeout in milliseconds to give up early.',
      },
    ]);
  });

  it('ranks a page whose title matches above one that only mentions the word', () => {
    const urls = search.search('configuration', 5).map((hit) => hit.url);
    expect(urls[0]).toMatch(/^\/docs\/configuration/);
    expect(urls).toContain('/blog/launch');
    expect(urls.indexOf('/blog/launch')).toBeGreaterThan(0);
  });

  it('matches the beginning of a word and forgives a typo', () => {
    expect(search.search('config', 1)[0]?.title).toBe('Configuration');
    expect(search.search('loging', 1)[0]?.url).toBe('/docs/configuration#logging');
  });

  it('returns at most the number of sections asked for, and nothing for unknown words', () => {
    expect(search.search('retries configuration timeout logging', 2)).toHaveLength(2);
    expect(search.search('kubernetes', 5)).toEqual([]);
  });
});

describe('DocsSearch.page', () => {
  it('returns the whole page, each section under its heading', () => {
    expect(search.page('/docs/retries')).toEqual({
      url: '/docs/retries',
      title: 'Retries',
      breadcrumbs: ['Guides', 'Retries'],
      text: 'Failed requests can be retried automatically.\n\n## Timeout\nPass timeout in milliseconds to give up early.',
      truncated: false,
    });
  });

  it.each([
    '/docs/retries/',
    '/docs/retries#timeout',
    'https://docs.example.com/docs/retries?ref=x',
    ' /docs/retries ',
  ])('finds the page from %s', (address) => {
    expect(search.page(address)?.url).toBe('/docs/retries');
  });

  it('returns null for an address that is not an indexed page', () => {
    expect(search.page('/docs/missing')).toBeNull();
  });

  it('cuts a page too long for the model and says so', () => {
    const long: DocsIndex = {
      version: 1,
      pages: [{ url: '/docs/long', title: 'Long', breadcrumbs: [] }],
      chunks: Array.from({ length: 15 }, (_, i) => ({
        page: 0,
        anchor: `s${String(i)}`,
        heading: 'S',
        text: 'x'.repeat(2000),
      })),
    };
    const page = new DocsSearch(long).page('/docs/long');
    expect(page?.truncated).toBe(true);
    expect(page?.text).toHaveLength(MAX_PAGE_LENGTH);
  });
});
