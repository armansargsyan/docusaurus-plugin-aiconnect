import { themes as prismThemes } from 'prism-react-renderer';
import type { Config } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const PLUGIN_REPO = 'https://github.com/armansargsyan/docusaurus-plugin-aiconnect';
/** The AI Connect commit the docs were imported from (scripts/import-aiconnect-docs.mjs). */
const UPSTREAM_DOCS = 'https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md';

const config: Config = {
  title: 'AI Connect docs, with Ask AI',
  tagline: "A demo of docusaurus-plugin-aiconnect on AI Connect's own documentation",
  favicon: 'img/favicon.ico',
  future: { v4: true },

  url: 'https://armansargsyan.github.io',
  // GitHub Pages serves the demo under the repository's name: the deploy workflow sets BASE_URL.
  baseUrl: process.env.BASE_URL ?? '/',
  trailingSlash: false,

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  // The docs are AI Connect's README, CommonMark rather than MDX.
  markdown: { format: 'detect', hooks: { onBrokenMarkdownLinks: 'throw' } },

  i18n: { defaultLocale: 'en', locales: ['en'] },

  plugins: [
    [
      'docusaurus-plugin-aiconnect',
      {
        system: 'You answer questions about AI Connect, the SDK documented on this site.',
        title: 'Ask the AI Connect docs',
        suggestions: [
          'How do I add the chat to a React site?',
          'Does my site pay for the answers?',
          'How do I theme the chat?',
        ],
      },
    ],
  ],

  presets: [
    [
      'classic',
      {
        docs: { sidebarPath: './sidebars.ts' },
        blog: false,
        theme: { customCss: './src/css/custom.css' },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    colorMode: { respectPrefersColorScheme: true },
    announcementBar: {
      id: 'unofficial-demo',
      content: `Unofficial demo of <a href="${PLUGIN_REPO}">docusaurus-plugin-aiconnect</a>. The docs are AI Connect's, copied under Apache-2.0; the official ones are at <a href="https://tensorpass.app/docs">tensorpass.app/docs</a>.`,
      isCloseable: false,
    },
    navbar: {
      title: 'AI Connect docs (demo)',
      items: [
        { type: 'docSidebar', sidebarId: 'docs', position: 'left', label: 'Docs' },
        { href: PLUGIN_REPO, label: 'Plugin on GitHub', position: 'right' },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'This demo',
          items: [
            { label: 'docusaurus-plugin-aiconnect', href: PLUGIN_REPO },
            { label: 'AI Connect on GitHub', href: 'https://github.com/tensorpass/aiconnect' },
          ],
        },
      ],
      copyright: `Documentation copyright 2026 TensorPass, from <a href="${UPSTREAM_DOCS}">the AI Connect README</a>, licensed under Apache-2.0. Not affiliated with TensorPass.`,
    },
    prism: { theme: prismThemes.github, darkTheme: prismThemes.dracula },
  } satisfies Preset.ThemeConfig,
};

export default config;
