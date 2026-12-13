// The two tools the visitor's AI uses to read the site's documentation: search_docs finds the sections that
// answer a question, and get_page reads a whole page when a section is not enough. Both run in the visitor's
// browser over the index the plugin wrote at build time: no server and no key are involved.
import { toolError } from '@tensorpass/aiconnect';
import type { ToolDefinition, ToolSource } from '@tensorpass/aiconnect';
import type { DocsIndex } from '../indexer/types.js';
import { DocsSearch } from './docsSearch.js';
import { IndexUnavailableError } from './docsIndex.js';

export const SEARCH_DOCS = 'search_docs';
export const GET_PAGE = 'get_page';

const DEFAULT_RESULTS = 5;
const MAX_RESULTS = 10;

/** Added to every site's instructions, since the answers are only as good as the model's use of the tools. */
export const TOOL_GUIDANCE =
  `Search this site's documentation with ${SEARCH_DOCS} before you answer, and read a whole page with ${GET_PAGE} ` +
  'when a section is not enough. Base your answer on what the tools return. Link every page or section you use, ' +
  'as a Markdown link to its url. When the documentation does not answer the question, say so.';

const TOOLS: ToolDefinition[] = [
  {
    name: SEARCH_DOCS,
    description:
      "Searches this site's documentation and returns the best matching sections, each with its url, page " +
      'title, section heading and text. Search with the words the documentation would use; search again with ' +
      'other words when the results miss.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Words to search for, such as "retry timeout".' },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: MAX_RESULTS,
          description: `How many sections to return, ${String(DEFAULT_RESULTS)} when left out.`,
        },
      },
      required: ['query'],
    },
  },
  {
    name: GET_PAGE,
    description:
      'Returns the whole text of one documentation page, by the url of the page or of one of its sections, ' +
      `as ${SEARCH_DOCS} gave it.`,
    inputSchema: {
      type: 'object',
      properties: { url: { type: 'string', description: 'The url of the page, such as "/docs/intro".' } },
      required: ['url'],
    },
  },
];

export function createDocsTools(loadIndex: () => Promise<DocsIndex>): ToolSource {
  let search: Promise<DocsSearch> | null = null;
  const docsSearch = (): Promise<DocsSearch> => {
    // Built once, on the first call: listing the tools does not download the index. A failure is forgotten,
    // so the next call tries again.
    if (!search) {
      const building = loadIndex().then((index) => DocsSearch.create(index));
      building.catch(() => {
        search = null;
      });
      search = building;
    }
    return search;
  };
  return {
    listTools: () => Promise.resolve(TOOLS),
    async callTool(name, args) {
      if (name !== SEARCH_DOCS && name !== GET_PAGE) {
        throw new Error(`Unknown tool ${name}`);
      }
      try {
        const engine = await docsSearch();
        return name === SEARCH_DOCS ? searchDocs(engine, args) : getPage(engine, args);
      } catch (error) {
        if (error instanceof IndexUnavailableError) {
          return toolError(error.message);
        }
        throw error;
      }
    },
  };
}

function searchDocs(engine: DocsSearch, args: Record<string, unknown>): string {
  const { query } = args;
  if (typeof query !== 'string' || query.trim() === '') {
    return toolError('query must be a non-empty string.');
  }
  const limit = limitOf(args.limit);
  if (limit === null) {
    return toolError(`limit must be a whole number from 1 to ${String(MAX_RESULTS)}.`);
  }
  const results = engine.search(query, limit);
  if (results.length === 0) {
    return JSON.stringify({ results, note: 'No section matches. Search again with other words.' });
  }
  return JSON.stringify({ results });
}

/**
 * Some models send numbers as strings ("3") or as 3.0 whatever the schema says: read those, and keep the
 * count within 1 to MAX_RESULTS rather than spend a round trip on an error.
 */
function limitOf(value: unknown): number | null {
  if (value === undefined) {
    return DEFAULT_RESULTS;
  }
  const limit = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof limit !== 'number' || !Number.isInteger(limit)) {
    return null;
  }
  return Math.min(Math.max(limit, 1), MAX_RESULTS);
}

function getPage(engine: DocsSearch, args: Record<string, unknown>): string {
  const { url } = args;
  if (typeof url !== 'string' || url.trim() === '') {
    return toolError('url must be a non-empty string.');
  }
  const page = engine.page(url);
  if (!page) {
    return toolError(`No documentation page at ${url}. Use a url that ${SEARCH_DOCS} returned.`);
  }
  return JSON.stringify(page);
}
