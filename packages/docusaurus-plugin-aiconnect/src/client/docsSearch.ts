// Searches the index in the browser: full-text search over every section, with a page's title, a section's
// heading and the page's breadcrumbs weighing more than its body. Typos and word beginnings still match, and
// Chinese, Japanese and Korean text, written without spaces, is searched by pairs of characters.
import MiniSearch from 'minisearch';
import { stemmer } from 'stemmer';
import type { DocsIndex, IndexedChunk, IndexedPage } from '../indexer/types.js';

export interface SearchHit {
  /** Address of the section on the site, with its anchor: what the answer links to. */
  url: string;
  title: string;
  section: string;
  breadcrumbs: string[];
  text: string;
}

export interface PageContent {
  url: string;
  title: string;
  breadcrumbs: string[];
  text: string;
  /** True when sections were left out to fit the model's context. */
  truncated: boolean;
  /** How many sections were left out, 0 when the page is whole. */
  omittedSections: number;
}

/** Longest page text get_page returns, in characters: about 5,000 tokens. */
export const MAX_PAGE_LENGTH = 20_000;

const FIELDS = ['title', 'heading', 'breadcrumbs', 'text'] as const;
type Field = (typeof FIELDS)[number];
type Document = IndexedChunk & { id: number };

export class DocsSearch {
  private readonly engine: MiniSearch<Document>;

  private constructor(private readonly index: DocsIndex) {
    this.engine = new MiniSearch<Document>({
      fields: [...FIELDS],
      extractField: (chunk, field) => this.fieldOf(chunk, field as Field | 'id'),
      tokenize,
      processTerm,
      searchOptions: {
        boost: { title: 3, heading: 2, breadcrumbs: 1.5 },
        // Word beginnings match from three letters ("config" finds "configuration"), and typos are forgiven.
        prefix: (term) => term.length >= 3,
        fuzzy: 0.2,
        combineWith: 'OR',
      },
    });
  }

  /** Indexes the sections in batches that yield to the browser, so a large site does not freeze the page. */
  static async create(index: DocsIndex): Promise<DocsSearch> {
    const search = new DocsSearch(index);
    await search.engine.addAllAsync(index.chunks.map((chunk, id) => ({ ...chunk, id })));
    return search;
  }

  search(query: string, limit: number): SearchHit[] {
    return this.engine
      .search(query)
      .slice(0, limit)
      .flatMap((result) => {
        const chunk = this.index.chunks[result.id as number];
        const page = chunk ? this.index.pages[chunk.page] : undefined;
        return chunk && page ? [hitOf(chunk, page)] : [];
      });
  }

  /** The whole page at `address`, which may carry the site's origin, an anchor or a trailing slash. */
  page(address: string): PageContent | null {
    const wanted = normalizedPath(address);
    const position = this.index.pages.findIndex((page) => normalizedPath(page.url) === wanted);
    const page = this.index.pages[position];
    if (!page) {
      return null;
    }
    const sections = this.index.chunks
      .filter((chunk) => chunk.page === position)
      .map((chunk) => (chunk.heading === '' ? chunk.text : `## ${chunk.heading}\n${chunk.text}`));
    // Cut between whole sections, never inside one: a section cut in two can leave a code fence open.
    const kept: string[] = [];
    let length = 0;
    for (const section of sections) {
      const added = (kept.length > 0 ? 2 : 0) + section.length;
      if (length + added > MAX_PAGE_LENGTH) {
        break;
      }
      kept.push(section);
      length += added;
    }
    const omittedSections = sections.length - kept.length;
    return {
      url: page.url,
      title: page.title,
      breadcrumbs: page.breadcrumbs,
      text: kept.join('\n\n'),
      truncated: omittedSections > 0,
      omittedSections,
    };
  }

  private fieldOf(chunk: Document, field: Field | 'id'): string | number {
    const page = this.index.pages[chunk.page];
    switch (field) {
      case 'id':
        return chunk.id;
      case 'title':
        return page?.title ?? '';
      case 'breadcrumbs':
        return page?.breadcrumbs.join(' ') ?? '';
      default:
        return chunk[field];
    }
  }
}

/** Han, kana, hangul: scripts a page may write without spaces between words. */
const CJK_RUN = /[぀-ヿ㐀-䶿一-鿿가-힯豈-﫿]+/g;
const defaultTokenize = MiniSearch.getDefault('tokenize') as (text: string) => string[];

/**
 * MiniSearch's words, with each run of CJK characters cut into overlapping pairs: 侧边栏 gives 侧边 and 边栏, so a
 * question that shares a two-character word with a section finds it. Queries are cut the same way.
 */
export function tokenize(text: string): string[] {
  return defaultTokenize(text).flatMap((word) => {
    const runs = word.match(CJK_RUN);
    if (!runs) {
      return [word];
    }
    const rest = word
      .replace(CJK_RUN, ' ')
      .split(' ')
      .filter((part) => part !== '');
    return [...rest, ...runs.flatMap(pairsOf)];
  });
}

/** Words too common to tell sections apart: left in, they rank every section that says "how" or "the". */
const STOP_WORDS = new Set(
  'a an and are as at be by can do does for from how i if in is it its my of on or so that the this to was what when where which who why will with you your'.split(
    ' ',
  ),
);

/**
 * Lowercases a word, drops the common ones, and reduces plain English words to their stem, so a question about
 * theming finds a section about themes. Indexed text and questions go through the same steps.
 */
export function processTerm(term: string): string | null {
  const word = term.toLowerCase();
  if (STOP_WORDS.has(word)) {
    return null;
  }
  return /^[a-z]{3,}$/.test(word) ? stemmer(word) : word;
}

function pairsOf(run: string): string[] {
  // Code points, not UTF-16 units: a rare Han character outside the basic plane stays one character.
  const characters = Array.from(run);
  if (characters.length < 2) {
    return characters;
  }
  return characters.slice(1).map((character, position) => `${characters[position] ?? ''}${character}`);
}

function hitOf(chunk: IndexedChunk, page: IndexedPage): SearchHit {
  return {
    url: chunk.anchor === '' ? page.url : `${page.url}#${chunk.anchor}`,
    title: page.title,
    section: chunk.heading,
    breadcrumbs: page.breadcrumbs,
    text: chunk.text,
  };
}

/** /docs/a, /docs/a/, https://site/docs/a#x and /docs/a?q all name the same page. */
function normalizedPath(address: string): string {
  let path = address.trim();
  try {
    path = new URL(path, 'http://site.invalid').pathname;
  } catch {
    path = path.replace(/[?#].*$/, '');
  }
  return path.replace(/\/+$/, '') || '/';
}
