import { describe, expect, it } from 'vitest';
import { DocsSearch, MAX_PAGE_LENGTH, processTerm, tokenize } from './docsSearch.js';
import { SAMPLE_INDEX } from './fixtures.js';
import type { DocsIndex } from '../indexer/types.js';

const search = await DocsSearch.create(SAMPLE_INDEX);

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
      omittedSections: 0,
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

  it('leaves out whole sections of a page too long for the model, and says how many', async () => {
    const long: DocsIndex = {
      version: 1,
      pages: [{ url: '/docs/long', title: 'Long', breadcrumbs: [] }],
      chunks: Array.from({ length: 15 }, (_, i) => ({
        page: 0,
        anchor: `s${String(i)}`,
        heading: `S${String(i)}`,
        text: `\`\`\`\n${'x'.repeat(1990)}\n\`\`\``,
      })),
    };
    const page = (await DocsSearch.create(long)).page('/docs/long');
    expect(page?.truncated).toBe(true);
    expect(page?.omittedSections).toBeGreaterThan(0);
    expect(page?.text.length).toBeLessThanOrEqual(MAX_PAGE_LENGTH);
    // Every kept section is whole, so every fence it opens is closed.
    expect((page?.text.match(/^```$/gm) ?? []).length % 2).toBe(0);
  });
});

describe('search in scripts written without spaces', () => {
  it('cuts CJK runs into overlapping pairs and keeps other words', () => {
    expect(tokenize('配置侧边栏 sidebar')).toEqual(['配置', '置侧', '侧边', '边栏', 'sidebar']);
    expect(tokenize('使用docusaurus构建')).toEqual(['docusaurus', '使用', '构建']);
  });

  it('finds a Chinese section from a question that shares words with it', async () => {
    const zh: DocsIndex = {
      version: 1,
      pages: [
        { url: '/zh/docs/sidebar', title: '侧边栏', breadcrumbs: [] },
        { url: '/zh/docs/deploy', title: '部署', breadcrumbs: [] },
      ],
      chunks: [
        { page: 0, anchor: '', heading: '', text: '你可以在 sidebars.js 中配置侧边栏的顺序。' },
        { page: 1, anchor: '', heading: '', text: '运行构建命令,然后把站点部署到服务器。' },
      ],
    };
    const hits = (await DocsSearch.create(zh)).search('如何配置侧边栏', 2);
    expect(hits[0]?.url).toBe('/zh/docs/sidebar');
  });
});

describe('processTerm', () => {
  it('reduces English words to a shared stem', () => {
    expect(processTerm('Theming')).toBe(processTerm('theme'));
    expect(processTerm('configuration')).toBe(processTerm('configured'));
  });

  it('drops words too common to rank by', () => {
    expect(['How', 'do', 'I', 'the'].map(processTerm)).toEqual([null, null, null, null]);
  });

  it('leaves code and CJK pairs as they are', () => {
    expect(processTerm('useAiChat')).toBe('useaichat');
    expect(processTerm('aic-accent')).toBe('aic-accent');
    expect(processTerm('侧边')).toBe('侧边');
  });
});
