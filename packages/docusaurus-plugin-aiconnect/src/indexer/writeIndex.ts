// Runs after Docusaurus has written the site: builds the index, writes it beside the pages and reports it.
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import logger from '@docusaurus/logger';
import { buildIndex, type BuildIndexInput } from './buildIndex.js';
import { INDEX_FILE_NAME } from './types.js';

/** Above this size the browser's first question waits noticeably on the download: worth a warning. */
const LARGE_INDEX_BYTES = 5 * 1024 * 1024;

export async function writeIndex(input: BuildIndexInput): Promise<void> {
  const index = await buildIndex(input);
  const json = JSON.stringify(index);
  await writeFile(path.join(input.outDir, INDEX_FILE_NAME), json, 'utf8');

  const size = Buffer.byteLength(json);
  if (index.pages.length === 0) {
    logger.warn(
      '[aiconnect] Found no docs, blog posts or Markdown pages to index: Ask AI will have nothing to search.',
    );
    return;
  }
  logger.info(
    `[aiconnect] Indexed ${String(index.pages.length)} pages into ${String(index.chunks.length)} sections (${formatSize(size)}).`,
  );
  if (size > LARGE_INDEX_BYTES) {
    logger.warn(`[aiconnect] The Ask AI index is ${formatSize(size)}: visitors download it on their first question.`);
  }
}

function formatSize(bytes: number): string {
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
