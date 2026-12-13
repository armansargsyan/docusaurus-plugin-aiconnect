// Fetches ask-ai-index.json once per page view, when the visitor's AI first searches, not when the page loads.
import type { DocsIndex } from '../indexer/types.js';
import { INDEX_VERSION } from '../indexer/types.js';

export type FetchIndex = (url: string) => Promise<Response>;

/** Why the tools cannot search: said to the model, which tells the visitor. */
export class IndexUnavailableError extends Error {
  override name = 'IndexUnavailableError';
}

const loads = new Map<string, Promise<DocsIndex>>();

export function loadDocsIndex(url: string, fetchIndex: FetchIndex = (address) => fetch(address)): Promise<DocsIndex> {
  let load = loads.get(url);
  if (!load) {
    load = fetchDocsIndex(url, fetchIndex);
    // A failed load is forgotten, so the next question tries again (a dropped connection, a redeploy).
    load.catch(() => loads.delete(url));
    loads.set(url, load);
  }
  return load;
}

/** For tests: forget every index fetched so far. */
export function forgetLoadedIndexes(): void {
  loads.clear();
}

async function fetchDocsIndex(url: string, fetchIndex: FetchIndex): Promise<DocsIndex> {
  let response: Response;
  try {
    response = await fetchIndex(url);
  } catch {
    throw new IndexUnavailableError('The documentation index could not be downloaded: the connection failed.');
  }
  // A host that answers every unknown path with an HTML page (a single-page-app rewrite) means missing, too.
  const isHtml = response.headers.get('content-type')?.includes('text/html') ?? false;
  if (response.status === 404 || (response.ok && isHtml)) {
    throw new IndexUnavailableError(
      `The documentation index is missing at ${url}. It is written by "docusaurus build", so it does not exist ` +
        'under "docusaurus start": build and serve the site to search its documentation.',
    );
  }
  if (!response.ok) {
    throw new IndexUnavailableError(
      `The documentation index could not be downloaded (HTTP ${String(response.status)}).`,
    );
  }
  const index: unknown = await response.json().catch(() => null);
  if (!isDocsIndex(index)) {
    throw new IndexUnavailableError('The documentation index is not in a format this version of Ask AI reads.');
  }
  return index;
}

function isDocsIndex(value: unknown): value is DocsIndex {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<DocsIndex>;
  return candidate.version === INDEX_VERSION && Array.isArray(candidate.pages) && Array.isArray(candidate.chunks);
}
