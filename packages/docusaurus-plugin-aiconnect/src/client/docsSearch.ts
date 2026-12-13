// Searches the index in the browser: full-text search over every section, with a page's title, a section's
// heading and the page's breadcrumbs weighing more than its body. Typos and word beginnings still match.
import MiniSearch from 'minisearch';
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
  /** True when the page was cut to fit in the model's context. */
  truncated: boolean;
}

/** Longest page text get_page returns, in characters: about 5,000 tokens. */
export const MAX_PAGE_LENGTH = 20_000;

const FIELDS = ['title', 'heading', 'breadcrumbs', 'text'] as const;
type Field = (typeof FIELDS)[number];

export class DocsSearch {
  private readonly engine: MiniSearch<IndexedChunk & { id: number }>;

  constructor(private readonly index: DocsIndex) {
    this.engine = new MiniSearch({
      fields: [...FIELDS],
      extractField: (chunk, field) => this.fieldOf(chunk, field as Field | 'id'),
      searchOptions: {
        boost: { title: 3, heading: 2, breadcrumbs: 1.5 },
        // Word beginnings match from three letters ("config" finds "configuration"), and typos are forgiven.
        prefix: (term) => term.length >= 3,
        fuzzy: 0.2,
        combineWith: 'OR',
      },
    });
    this.engine.addAll(index.chunks.map((chunk, id) => ({ ...chunk, id })));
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
    const text = this.index.chunks
      .filter((chunk) => chunk.page === position)
      .map((chunk) => (chunk.heading === '' ? chunk.text : `## ${chunk.heading}\n${chunk.text}`))
      .join('\n\n');
    const truncated = text.length > MAX_PAGE_LENGTH;
    return {
      url: page.url,
      title: page.title,
      breadcrumbs: page.breadcrumbs,
      text: truncated ? text.slice(0, MAX_PAGE_LENGTH) : text,
      truncated,
    };
  }

  private fieldOf(chunk: IndexedChunk & { id: number }, field: Field | 'id'): string | number {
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
