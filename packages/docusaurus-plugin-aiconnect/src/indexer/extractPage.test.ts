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

describe('extractPage content that loses its layout as text', () => {
  it('writes a table as Markdown rows, so each value stays beside its column', () => {
    const html = docsPage(
      '<table><thead><tr><th>Option<th>Default</thead><tbody><tr><td>timeout<td>500<tr><td>a|b<td>3</tbody></table>',
    );
    expect(extractPage(html)?.sections[0]?.text).toBe(
      '| Option | Default |\n| --- | --- |\n| timeout | 500 |\n| a\\|b | 3 |',
    );
  });

  it('fences code that contains fences of its own with a longer fence', () => {
    const html = docsPage(codeBlock(['```js', 'run();', '```']));
    expect(extractPage(html)?.sections[0]?.text).toBe('````\n```js\nrun();\n```\n````');
  });

  it('decodes entities in the text', () => {
    expect(extractPage(docsPage('<p>a &lt;b&gt; &amp; c'))?.sections[0]?.text).toBe('a <b> & c');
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

  it('skips an unlisted page, which Docusaurus marks noindex', () => {
    const html = docsPage('<p>Draft').replace('<title>', '<meta name="robots" content="noindex, nofollow"><title>');
    expect(extractPage(html)).toBeNull();
  });

  it('skips a docs version other than the latest, which carries a version banner', () => {
    const banner = '<div class="theme-doc-version-banner alert">This is documentation for Site 1.x</div>';
    expect(extractPage(docsPage('<p>Old API').replace('<main>', `<main>${banner}`))).toBeNull();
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

describe('pages with unusual markup', () => {
  it.each([`class='docs-wrapper docs-doc-page'`, 'class=docs-doc-page'])('reads <html %s>', (attribute) => {
    const html = `<html lang="en" ${attribute}><body><main><article><div class="theme-doc-markdown"><h1>T</h1><p>Body text.</p></div></article></main></body></html>`;
    expect(extractPage(html)?.title).toBe('T');
  });
});
