import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { extractPage } from './extractPage.js';
import { codeBlock, docsPage, heading, page } from './fixtures/pages.js';

describe('extractPage on a docs page', () => {
  const html = docsPage(
    `<p>Requests can be retried.` +
      heading(2, 'with-a-timeout', 'With a timeout') +
      `<p>Pass <code>timeout</code> in milliseconds:` +
      codeBlock(['retry(fetchUser, {', '  timeout: 500,', '', '});']) +
      heading(3, 'limits', 'Limits') +
      `<ul><li>three attempts<li>no retry on 4xx</ul>`,
  );
  const extracted = extractPage(html);

  it('reads the title and the breadcrumbs without the home link', () => {
    expect(extracted?.title).toBe('Retries');
    expect(extracted?.breadcrumbs).toEqual(['Guides', 'Retries']);
  });

  it('cuts one section per h2 and h3, with the text before the first heading as its own section', () => {
    expect(extracted?.sections.map(({ anchor, heading }) => [anchor, heading])).toEqual([
      ['', ''],
      ['with-a-timeout', 'With a timeout'],
      ['limits', 'Limits'],
    ]);
    expect(extracted?.sections[0]?.text).toBe('Requests can be retried.');
  });

  it('keeps a code block verbatim, fenced, with its indentation and blank lines', () => {
    expect(extracted?.sections[1]?.text).toBe(
      'Pass timeout in milliseconds:\n```\nretry(fetchUser, {\n  timeout: 500,\n\n});\n```',
    );
  });

  it('leaves out heading links, copy buttons, the page footer and the site chrome', () => {
    const allText = extracted?.sections.map((section) => section.text).join('\n') ?? '';
    expect(allText).not.toMatch(/Copy|Edit this page|Site nav|Footer links|\u200b/);
  });
});

describe('extractPage section boundaries', () => {
  it('keeps a heading nested in a details block inside its section', () => {
    const html = docsPage(
      heading(2, 'setup', 'Setup') +
        `<details><summary>More</summary>${heading(3, 'hidden', 'Hidden')}<p>Inside</details>`,
    );
    const sections = extractPage(html)?.sections ?? [];
    expect(sections.map((section) => section.anchor)).toEqual(['setup']);
    expect(sections[0]?.text).toContain('Inside');
  });

  it('does not cut at a heading that has no id to link to', () => {
    const html = docsPage(`<p>Intro<h2>Plain heading</h2><p>After`);
    expect(extractPage(html)?.sections).toEqual([{ anchor: '', heading: '', text: 'Intro\nPlain heading\nAfter' }]);
  });
});

describe('extractPage page types', () => {
  it('reads a blog post from its post container', () => {
    const html = page(
      'blog-wrapper blog-post-page plugin-blog',
      `<main><article><header><h1 class=title>Launch week</h1></header>` +
        `<div id=__blog-post-container class=markdown><p>We shipped it.</div></article></main>`,
    );
    expect(extractPage(html)).toEqual({
      title: 'Launch week',
      breadcrumbs: [],
      sections: [{ anchor: '', heading: '', text: 'We shipped it.' }],
    });
  });

  it('reads a Markdown page, taking the title from <title> when the page has no h1', () => {
    const html = page(
      'mdx-wrapper mdx-page plugin-pages',
      `<main><article><p>Standalone.</article></main>`,
      'About | Site',
    );
    expect(extractPage(html)?.title).toBe('About');
    expect(extractPage(html)?.sections[0]?.text).toBe('Standalone.');
  });

  it.each([
    ['a blog list', 'blog-wrapper blog-list-page plugin-blog'],
    ['a tag page', 'blog-wrapper blog-tags-post-list-page plugin-blog'],
    ['a docs category card list', 'docs-wrapper plugin-docs docs-doc-page'],
    ['the landing page', 'plugin-pages plugin-id-default'],
    ['the 404 page', 'plugin-native plugin-id-default'],
  ])('skips %s', (_name, htmlClass) => {
    expect(
      extractPage(page(htmlClass, '<main><div class=generatedIndexPage_x><h1>Cards</h1></div></main>')),
    ).toBeNull();
  });
});

describe('extractPage on a page built by Docusaurus 3.10', () => {
  const html = readFileSync(new URL('./fixtures/create-a-document.html', import.meta.url), 'utf8');
  const extracted = extractPage(html);

  it('reads its title, breadcrumbs and sections', () => {
    expect(extracted?.title).toBe('Create a Document');
    expect(extracted?.breadcrumbs).toEqual(['Tutorial - Basics', 'Create a Document']);
    expect(extracted?.sections.map((section) => section.anchor)).toEqual([
      '',
      'create-your-first-doc',
      'configure-the-sidebar',
    ]);
  });

  it('keeps its code blocks line by line', () => {
    expect(extracted?.sections[2]?.text).toContain("```\nexport default {\n  tutorialSidebar: [\n    'intro',");
  });
});
