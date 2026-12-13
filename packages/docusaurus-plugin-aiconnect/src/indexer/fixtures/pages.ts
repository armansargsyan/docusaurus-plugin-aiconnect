// Pages shaped like the ones Docusaurus 3 builds, minified as it writes them (unclosed <p> and <li> included),
// small enough to read in a test.

export function page(htmlClass: string, main: string, title = 'Page | Site'): string {
  return (
    `<!doctype html><html lang=en dir=ltr class="${htmlClass}"><head><title>${title}</title>` +
    `<body><nav class=navbar>Site nav</nav><div class=main-wrapper>${main}</div>` +
    `<footer class=footer>Footer links</footer>`
  );
}

export function heading(level: 2 | 3, id: string, text: string): string {
  const tag = `h${String(level)}`;
  return (
    `<${tag} class="anchor anchorTargetStickyNavbar_x" id=${id}>${text}` +
    `<a href=#${id} class=hash-link aria-label="Direct link to ${text}">\u200b</a></${tag}>`
  );
}

export function codeBlock(lines: string[]): string {
  const rendered = lines
    .map((line) => `<div class=token-line><span class="token plain">${line}</span><br/></div>`)
    .join('');
  return (
    `<div class="language-js theme-code-block"><div class=codeBlockContent_x>` +
    `<pre tabindex=0 class="prism-code language-js"><code class=codeBlockLines_x>${rendered}</code></pre>` +
    `<button type=button aria-label="Copy code to clipboard">Copy</button></div></div>`
  );
}

export function docsPage(body: string, breadcrumbs: string[] = ['Guides', 'Retries']): string {
  const crumbs = breadcrumbs
    .map((crumb) => `<li class=breadcrumbs__item><a class=breadcrumbs__link href=#><span>${crumb}</span></a>`)
    .join('');
  return page(
    'docs-wrapper plugin-docs docs-doc-page',
    `<main><article><nav class=theme-doc-breadcrumbs><ul class=breadcrumbs>` +
      `<li class=breadcrumbs__item><a aria-label="Home page" class=breadcrumbs__link href=/><svg></svg></a>` +
      `${crumbs}</ul></nav><div class="theme-doc-markdown markdown"><header><h1>Retries</h1></header>` +
      `${body}</div><footer class=theme-doc-footer>Edit this page</footer></article></main>`,
  );
}
