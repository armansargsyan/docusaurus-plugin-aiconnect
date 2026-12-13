// Builds ask-ai-index.json from the pages Docusaurus wrote to the build folder, one route at a time.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { extractPage } from './extractPage.js';
import { splitText } from './splitText.js';
import { INDEX_VERSION, type DocsIndex } from './types.js';

/** Longest chunk text, in characters: about 500 tokens, so several results fit in one tool answer. */
export const MAX_CHUNK_LENGTH = 2000;

export interface BuildIndexInput {
  outDir: string;
  baseUrl: string;
  routesPaths: readonly string[];
}

export async function buildIndex({ outDir, baseUrl, routesPaths }: BuildIndexInput): Promise<DocsIndex> {
  const index: DocsIndex = { version: INDEX_VERSION, pages: [], chunks: [] };
  for (const url of [...new Set(routesPaths)].sort()) {
    const html = await readRouteHtml(outDir, baseUrl, url);
    const page = html === null ? null : extractPage(html);
    if (!page || page.sections.length === 0) {
      continue;
    }
    const pageNumber = index.pages.push({ url, title: page.title, breadcrumbs: page.breadcrumbs }) - 1;
    for (const { anchor, heading, text } of page.sections) {
      for (const piece of splitText(text, MAX_CHUNK_LENGTH)) {
        index.chunks.push({ page: pageNumber, anchor, heading, text: piece });
      }
    }
  }
  return index;
}

/** A route with a literal % (a file named 100%.md) is not valid percent-encoding: read it as it is. */
function decodedPath(route: string): string {
  try {
    return decodeURIComponent(route);
  } catch {
    return route;
  }
}

/** Finds the file a route was written to: dir/index.html, or dir.html when the site sets trailingSlash: false. */
async function readRouteHtml(outDir: string, baseUrl: string, url: string): Promise<string | null> {
  if (!url.startsWith(baseUrl)) {
    return null;
  }
  const relative = decodedPath(url.slice(baseUrl.length)).replace(/\/$/, '');
  const candidates = relative.endsWith('.html') ? [relative] : [path.join(relative, 'index.html'), `${relative}.html`];
  for (const candidate of candidates) {
    const file = path.resolve(outDir, candidate);
    // A route can never point outside the build folder; refuse one that tries.
    if (!file.startsWith(path.resolve(outDir) + path.sep)) {
      return null;
    }
    try {
      return await readFile(file, 'utf8');
    } catch {
      // Not this layout: try the next candidate.
    }
  }
  return null;
}
