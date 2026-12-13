// Reads one page that Docusaurus built and returns its readable content as sections, one per h2 or h3.
// It reads the built HTML rather than the Markdown so that MDX, versions and other plugins have already been
// applied: the index holds what a reader of the site sees.
import { HTMLElement, parse, type Node } from 'node-html-parser';

export interface PageSection {
  anchor: string;
  heading: string;
  text: string;
}

export interface ExtractedPage {
  title: string;
  breadcrumbs: string[];
  sections: PageSection[];
}

/** Where each kind of readable page keeps its content, keyed by the class Docusaurus puts on <html>. */
const CONTENT_SELECTORS: readonly (readonly [pageClass: string, selector: string])[] = [
  ['docs-doc-page', '.theme-doc-markdown'],
  ['blog-post-page', '#__blog-post-container'],
  ['mdx-page', 'main article'],
];

/** Parts of the content that are interface, not text: heading links, copy buttons, icons. */
const NOISE_SELECTOR = '.hash-link, button, svg, script, style, noscript';

const SECTION_HEADINGS = new Set(['h2', 'h3']);

/**
 * Returns null for a page with nothing to index: a blog list, a tag page, a category card list or 404, a page
 * the site keeps out of search engines (unlisted, noindex), or a docs version other than the latest.
 */
export function extractPage(html: string): ExtractedPage | null {
  // Most skipped pages (lists, tags, 404) show it on <html> already: no need to parse them.
  if (!isContentPage(html)) {
    return null;
  }
  // Parse <pre> as markup, since Docusaurus draws each line of a code block as its own element.
  const root = parse(html, { blockTextElements: { script: false, style: false, noscript: false } });
  const content = contentOf(root);
  if (!content || isHiddenFromSearch(root) || isOlderOrNewerVersion(root)) {
    return null;
  }
  const title = cleanText(root.querySelector('main h1')?.text ?? titleTagOf(root));
  content.querySelectorAll(NOISE_SELECTOR).forEach((node) => node.remove());
  content.querySelector('header')?.remove();
  // Code and tables lose their layout in the text extraction: they are rendered on their own and put back.
  const verbatim: string[] = [];
  content.querySelectorAll('pre').forEach((pre) => {
    setAside(pre, codeOf(pre), verbatim);
  });
  content.querySelectorAll('table').forEach((table) => {
    setAside(table, tableOf(table), verbatim);
  });
  const sections = sectionsOf(content)
    .map((section) => ({ ...section, text: restoreVerbatim(section.text, verbatim) }))
    .filter((section) => section.text !== '' || section.heading !== '');
  return { title, breadcrumbs: breadcrumbsOf(root), sections };
}

/** Whether <html> carries the class of a page kind that has content to index. */
function isContentPage(html: string): boolean {
  // Any quoting a minifier may leave: class="a b", class='a b' or class=a.
  const match = /<html\b[^>]*?\sclass=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i.exec(html);
  const classes = (match?.[1] ?? match?.[2] ?? match?.[3] ?? '').split(/\s+/);
  return CONTENT_SELECTORS.some(([pageClass]) => classes.includes(pageClass));
}

/** Unlisted docs and posts are built but marked noindex: the site keeps them out of search, and so do we. */
function isHiddenFromSearch(root: HTMLElement): boolean {
  return root
    .querySelectorAll('meta[name="robots"]')
    .some((meta) => /\bnoindex\b/i.test(meta.getAttribute('content') ?? ''));
}

/**
 * Docusaurus draws a version banner on every docs version except the latest one ("unreleased" or "no longer
 * maintained"). Indexing those would let the chat answer from an outdated or unreleased API.
 */
function isOlderOrNewerVersion(root: HTMLElement): boolean {
  return root.querySelector('.theme-doc-version-banner') !== null;
}

function contentOf(root: HTMLElement): HTMLElement | null {
  const pageClasses = root.querySelector('html')?.classList;
  for (const [pageClass, selector] of CONTENT_SELECTORS) {
    if (pageClasses?.contains(pageClass)) {
      return root.querySelector(selector);
    }
  }
  return null;
}

function titleTagOf(root: HTMLElement): string {
  // "Page | Site" in the default theme: the page's own title is the part before the last separator.
  const title = root.querySelector('title')?.text ?? '';
  const separator = title.lastIndexOf(' | ');
  return separator > 0 ? title.slice(0, separator) : title;
}

function breadcrumbsOf(root: HTMLElement): string[] {
  return root
    .querySelectorAll('.theme-doc-breadcrumbs .breadcrumbs__link')
    .map((link) => cleanText(link.text))
    .filter((text) => text !== '');
}

/**
 * A highlighted code block's lines, as written, fenced. The fence is longer than any run of backticks in the
 * code (as CommonMark requires), so a Markdown example that contains fences of its own stays one block.
 */
function codeOf(pre: HTMLElement): string {
  const lines = pre.querySelectorAll('.token-line');
  const code = (lines.length > 0 ? lines.map((line) => line.text.replace(/\r?\n$/, '')).join('\n') : pre.text).replace(
    /\n+$/,
    '',
  );
  const longestRun = Math.max(0, ...(code.match(/`+/g) ?? []).map((run) => run.length));
  const fence = '`'.repeat(Math.max(3, longestRun + 1));
  return `${fence}\n${code}\n${fence}`;
}

/** A table as Markdown rows, so each value stays beside its column's name. */
function tableOf(table: HTMLElement): string {
  const rows = table
    .querySelectorAll('tr')
    .map((row) => row.querySelectorAll('th, td').map((cell) => cleanText(cell.text).replace(/\|/g, '\\|')))
    .filter((cells) => cells.length > 0);
  const [header, ...body] = rows;
  if (!header) {
    return '';
  }
  const line = (cells: string[]) => `| ${cells.join(' | ')} |`;
  return [line(header), line(header.map(() => '---')), ...body.map(line)].join('\n');
}

/** Swaps an element for a marker and keeps its rendered text aside, to be put back after the text extraction. */
function setAside(element: HTMLElement, text: string, verbatim: string[]): void {
  const position = verbatim.push(text) - 1;
  // parse() wraps what it reads in a root element: insert the paragraph itself, not the root.
  const marker = parse(`<p>\u2063verbatim${String(position)}\u2063</p>`).firstChild;
  if (marker) {
    element.replaceWith(marker);
  }
}

function restoreVerbatim(text: string, verbatim: readonly string[]): string {
  return text.replace(VERBATIM_MARKER, (_marker, position: string) => verbatim[Number(position)] ?? '');
}

/** An invisible separator around the position: it cannot occur in the visible text of a page. */
const VERBATIM_MARKER = /\u2063verbatim(\d+)\u2063/g;

/** Cuts the content at its top level h2 and h3. Headings nested in tabs or details stay text of their section. */
function sectionsOf(content: HTMLElement): PageSection[] {
  const sections: PageSection[] = [];
  let current = { anchor: '', heading: '', nodes: [] as Node[] };
  const close = () => {
    sections.push({ anchor: current.anchor, heading: current.heading, text: textOf(current.nodes) });
  };
  for (const node of content.childNodes) {
    if (isSectionHeading(node)) {
      close();
      current = { anchor: node.id, heading: cleanText(node.text), nodes: [] };
    } else {
      current.nodes.push(node);
    }
  }
  close();
  return sections;
}

function isSectionHeading(node: Node): node is HTMLElement {
  return node instanceof HTMLElement && SECTION_HEADINGS.has(node.tagName.toLowerCase()) && node.id !== '';
}

function textOf(nodes: Node[]): string {
  const wrapper = parse('<div></div>').firstChild as HTMLElement;
  nodes.forEach((node) => wrapper.appendChild(node));
  return wrapper.structuredText
    .replace(/\u200b/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function cleanText(text: string): string {
  return text
    .replace(/\u200b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
