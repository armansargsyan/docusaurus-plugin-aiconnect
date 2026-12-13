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

/** Returns null for a page with nothing to index, such as a blog list, a tag page, a category card list or 404. */
export function extractPage(html: string): ExtractedPage | null {
  // Parse <pre> as markup, since Docusaurus draws each line of a code block as its own element.
  const root = parse(html, { blockTextElements: { script: false, style: false, noscript: false } });
  const content = contentOf(root);
  if (!content) {
    return null;
  }
  const title = cleanText(root.querySelector('main h1')?.text ?? titleTagOf(root));
  content.querySelectorAll(NOISE_SELECTOR).forEach((node) => node.remove());
  content.querySelector('header')?.remove();
  const codeBlocks = content.querySelectorAll('pre').map(takeCodeBlock);
  const sections = sectionsOf(content)
    .map((section) => ({ ...section, text: restoreCodeBlocks(section.text, codeBlocks) }))
    .filter((section) => section.text !== '' || section.heading !== '');
  return { title, breadcrumbs: breadcrumbsOf(root), sections };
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
 * Takes a highlighted code block out of the page and leaves a marker in its place. The text extraction
 * collapses whitespace, which would join the code's lines and drop its indentation, so the code comes back
 * verbatim afterwards.
 */
function takeCodeBlock(pre: HTMLElement, position: number): string {
  const lines = pre.querySelectorAll('.token-line');
  const code = lines.length > 0 ? lines.map((line) => line.text.replace(/\r?\n$/, '')).join('\n') : pre.text;
  pre.replaceWith(parse(`<p>${codeMarker(position)}</p>`));
  return code.replace(/\n+$/, '');
}

function restoreCodeBlocks(text: string, codeBlocks: readonly string[]): string {
  return text.replace(
    CODE_MARKER,
    (_marker, position: string) => `\`\`\`\n${codeBlocks[Number(position)] ?? ''}\n\`\`\``,
  );
}

function codeMarker(position: number): string {
  return `\u2063code${String(position)}\u2063`;
}

/** An invisible separator around the block's position: it cannot occur in the visible text of a page. */
const CODE_MARKER = /\u2063code(\d+)\u2063/g;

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
