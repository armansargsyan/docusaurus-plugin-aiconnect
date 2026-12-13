// Builds the demo's docs from AI Connect's README (Apache-2.0): one page per topic, headings and links rewritten
// for Docusaurus. Run it again to follow upstream:
//
//   node scripts/import-aiconnect-docs.mjs <path to a tensorpass/aiconnect checkout> <its commit sha>
//
// A section the map below neither places nor skips stops the import, so a new upstream topic is never lost.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import GithubSlugger from 'github-slugger';

const UPSTREAM = 'https://github.com/tensorpass/aiconnect';
const PREAMBLE = Symbol('the text before the first section');

/** Pages in sidebar order: their path under docs/, title, and the README sections they hold. */
const PAGES = [
  ['intro', 'Introduction', [PREAMBLE, 'What AI Connect is', 'What AI Connect is for', 'How AI Connect works']],
  ['getting-started/try-it', null, ['Try it in one minute']],
  ['getting-started/add-to-your-site', null, ['Add it to your site']],
  ['getting-started/install', 'Packages and installation', ['Packages', 'Install AI Connect']],
  ['getting-started/react', null, ['Quickstart with React']],
  ['getting-started/web-components', null, ['Web Components quickstart for sites without React']],
  ['guides/web-accounts', null, ['Visitors without AI Wallet: web accounts']],
  ['guides/existing-ai-sdk', null, ['Use the AI SDK you already have']],
  ['guides/wordpress-shopify', null, ['WordPress and Shopify']],
  ['guides/mcp-tools', null, ["Expose your site's tools over MCP"]],
  ['guides/coding-agents', 'Coding agents', ['Skills for coding agents', 'Claude Code plugin']],
  ['interface/modules', null, ['Interface modules']],
  ['interface/theming', null, ['Theming with the `--aic-*` tokens']],
  ['interface/languages', 'Languages and failures', ['Languages and right to left', 'Failures the visitor reads']],
  ['reference/providers', null, ['Supported AI accounts and providers']],
  ['reference/security', 'Security and CSP', ['Security and privacy model', 'Content Security Policy']],
  [
    'reference/protocol',
    'Protocol and comparison',
    ['The wallet protocol', 'AI Connect compared with calling a provider API directly'],
  ],
  ['faq', null, ['Frequently asked questions']],
];
/** Sections about the upstream repository itself, not the SDK. */
const SKIPPED = new Set(['Documentation', 'Contributing', 'Security', 'Licence']);
const CATEGORIES = {
  'getting-started': 'Getting started',
  guides: 'Guides',
  interface: 'Interface',
  reference: 'Reference',
};

const [checkout, sha] = process.argv.slice(2);
if (!checkout || !/^[0-9a-f]{40}$/.test(sha ?? '')) {
  console.error('Usage: node scripts/import-aiconnect-docs.mjs <aiconnect checkout> <40-character commit sha>');
  process.exit(1);
}

/** Splits the README into the preamble and its ## sections, leaving headings inside code alone. */
function sectionsOf(markdown) {
  const sections = new Map([[PREAMBLE, []]]);
  let current = sections.get(PREAMBLE);
  let fence = null;
  for (const line of markdown.split('\n')) {
    const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (marker && (fence === null || (marker[0] === fence[0] && marker.length >= fence.length))) {
      fence = fence === null ? marker : null;
    }
    const heading = fence === null ? /^## (.+)$/.exec(line) : null;
    if (heading) {
      current = [];
      sections.set(heading[1].trim(), current);
    } else {
      current.push(line);
    }
  }
  return sections;
}

/**
 * Every README anchor, mapped to the page it lands on and its id there. The README's anchors are numbered across
 * the whole file, as GitHub does; Docusaurus numbers each page's own, so a repeated heading can change id.
 */
function anchorsOf(sections) {
  const readme = new GithubSlugger();
  const anchors = new Map();
  for (const [page, , titles] of PAGES) {
    const onPage = new GithubSlugger();
    for (const title of titles) {
      if (title !== PREAMBLE) {
        // A page's only section becomes its title, which has no anchor of its own.
        const id = titles.length === 1 ? '' : onPage.slug(title);
        anchors.set(readme.slug(title), { page, id });
      }
      for (const line of sections.get(title) ?? []) {
        const sub = /^#{3,6} (.+)$/.exec(line);
        if (sub) {
          anchors.set(readme.slug(sub[1]), { page, id: onPage.slug(sub[1]) });
        }
      }
    }
  }
  return anchors;
}

function rewriteLinks(text, anchors, page) {
  return text.replace(/\]\(([^)\s]+)\)/g, (link, target) => {
    if (target.startsWith('#')) {
      const anchor = anchors.get(target.slice(1));
      if (!anchor) {
        return link;
      }
      // A link to the .md file: Docusaurus resolves it, checks it at build, and adds the base URL.
      const file = path.posix.relative(path.posix.dirname(page), `${anchor.page}.md`);
      return `](${file.startsWith('.') ? file : `./${file}`}${anchor.id === '' ? '' : `#${anchor.id}`})`;
    }
    if (/^[a-z]+:/i.test(target)) {
      return link;
    }
    return `](${UPSTREAM}/blob/${sha}/${target.replace(/^\.\//, '')})`;
  });
}

function pageBody(titles, sections) {
  if (titles.length === 1) {
    // One section: its title is the page's, and its ### headings move up a level.
    return sections
      .get(titles[0])
      .map((line) => line.replace(/^#(#{2,5}) /, '$1 '))
      .join('\n');
  }
  return titles
    .map((title) => {
      let lines = sections.get(title);
      if (title === PREAMBLE) {
        // The README's own title and its row of badges.
        lines = lines.filter((line) => !/^# /.test(line) && !/^\[!\[/.test(line));
      }
      return title === PREAMBLE ? lines.join('\n') : `## ${title}\n${lines.join('\n')}`;
    })
    .join('\n');
}

const readme = readFileSync(path.join(checkout, 'README.md'), 'utf8');
const sections = sectionsOf(readme);
const placed = new Set(PAGES.flatMap(([, , titles]) => titles));
const unplaced = [...sections.keys()].filter((title) => !placed.has(title) && !SKIPPED.has(title));
const missing = [...placed].filter((title) => !sections.has(title));
if (unplaced.length > 0 || missing.length > 0) {
  console.error(`The README changed. Not placed: ${JSON.stringify(unplaced)}. Gone: ${JSON.stringify(missing)}.`);
  process.exit(1);
}

const docs = path.resolve(import.meta.dirname, '../docs');
// Only what this script writes is replaced: a page added by hand beside it stays.
for (const folder of Object.keys(CATEGORIES)) {
  rmSync(path.join(docs, folder), { recursive: true, force: true });
}
for (const [page] of PAGES.filter(([page]) => !page.includes('/'))) {
  rmSync(path.join(docs, `${page}.md`), { force: true });
}
const anchors = anchorsOf(sections);
const source = `${UPSTREAM}/blob/${sha}/README.md`;
PAGES.forEach(([page, title, titles], position) => {
  const file = path.join(docs, `${page}.md`);
  mkdirSync(path.dirname(file), { recursive: true });
  const body = rewriteLinks(pageBody(titles, sections), anchors, page).trim();
  const frontMatter = [
    '---',
    // Front matter is plain text: a heading's `code` marks would show as backticks.
    `title: ${JSON.stringify((title ?? titles[0]).replaceAll('`', ''))}`,
    `sidebar_position: ${String(position + 1)}`,
    `custom_edit_url: ${JSON.stringify(source)}`,
    '---',
  ].join('\n');
  writeFileSync(file, `${frontMatter}\n\n${body}\n`);
});
Object.entries(CATEGORIES).forEach(([folder, label]) => {
  // A category sits where its first page would.
  const category = { label, position: 1 + PAGES.findIndex(([page]) => page.startsWith(`${folder}/`)) };
  writeFileSync(path.join(docs, folder, '_category_.json'), `${JSON.stringify(category, null, 2)}\n`);
});
// The site's footer credits the same commit.
writeFileSync(
  path.resolve(import.meta.dirname, '../docs-source.json'),
  `${JSON.stringify({ repository: UPSTREAM, commit: sha, readme: source }, null, 2)}\n`,
);
console.log(`Imported ${String(PAGES.length)} pages from ${source}`);
