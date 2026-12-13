// The shape of ask-ai-index.json: the site's readable pages, cut into sections the visitor's AI can search.
// The browser reads this file, so it is kept compact: a chunk points at its page by position.

export const INDEX_VERSION = 1;
export const INDEX_FILE_NAME = 'ask-ai-index.json';

export interface DocsIndex {
  version: typeof INDEX_VERSION;
  pages: IndexedPage[];
  chunks: IndexedChunk[];
}

export interface IndexedPage {
  /** Path of the page on the site, base URL included, such as /docs/intro. */
  url: string;
  title: string;
  /** Where the page sits in the docs, such as ["Tutorial - Basics"]. Empty outside the docs. */
  breadcrumbs: string[];
}

export interface IndexedChunk {
  /** Position of the chunk's page in DocsIndex.pages. */
  page: number;
  /** Id of the heading the chunk starts under, empty for the text before the first heading. */
  anchor: string;
  heading: string;
  text: string;
}
