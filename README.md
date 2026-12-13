# docusaurus-plugin-aiconnect

[![CI](https://github.com/armansargsyan/docusaurus-plugin-aiconnect/actions/workflows/ci.yml/badge.svg)](https://github.com/armansargsyan/docusaurus-plugin-aiconnect/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/docusaurus-plugin-aiconnect)](https://www.npmjs.com/package/docusaurus-plugin-aiconnect)
[![Licence](https://img.shields.io/badge/licence-Apache--2.0-blue)](https://github.com/armansargsyan/docusaurus-plugin-aiconnect/blob/main/LICENSE)

**Ask AI for any Docusaurus site, answered by each visitor's own AI account through
[AI Connect](https://github.com/tensorpass/aiconnect).** The visitor's ChatGPT, Claude or Gemini plan answers, searching your
docs in their browser and linking the sections it used. Your site pays nothing per answer, holds no API key and runs no
server.

**[Try the live demo](https://armansargsyan.github.io/docusaurus-plugin-aiconnect/)**, on AI Connect's own docs.

![A visitor opens the chat, asks how to theme it, and follows the answer's link to the Theming page](https://raw.githubusercontent.com/armansargsyan/docusaurus-plugin-aiconnect/main/assets/demo.gif)

<sub>The recording uses the end-to-end test's scripted wallet ("Test AI"), so the reply is canned; on the demo your
own AI writes it.</sub>

## Install

```sh
npm install docusaurus-plugin-aiconnect
```

```ts
// docusaurus.config.ts
export default {
  plugins: ['docusaurus-plugin-aiconnect'],
};
```

Run `docusaurus build` and serve the result: the chat appears in the corner of every page. Your visitors connect an AI
account through [AI Wallet](https://tensorpass.app/wallet), the browser extension, or sign in with a web account.

## How it works

1. **At build time** the plugin reads every page Docusaurus rendered, cuts the docs into sections at their headings
   (code blocks and tables kept whole), and writes them to `ask-ai-index.json` beside the site. Blog list pages,
   `noindex` pages and older doc versions are left out.
2. **In the browser** the chat loads on demand, after the page, and shows nothing until the visitor opens it.
3. **When the visitor asks**, their AI gets two tools that run in the page: `search_docs`, a full-text search over the
   index (fetched on the first search), and `get_page`, which reads a whole page. It answers with links to the sections
   it used, which open on your site.

Nothing leaves the visitor's browser except their conversation with their own AI account.

## Options

```ts
// docusaurus.config.ts
plugins: [
  [
    'docusaurus-plugin-aiconnect',
    {
      system: 'You answer questions about Acme, briefly and precisely.',
      suggestions: ['How do I install Acme?', 'How do I deploy?'],
    },
  ],
],
```

Every option is optional. An option the plugin does not know fails the build, so a typo is caught.

| Option          | Default                       | What it does                                                                                       |
| --------------- | ----------------------------- | -------------------------------------------------------------------------------------------------- |
| `system`        | A generic docs-assistant line | What the chat is for. How to search the docs is always added to it.                                |
| `variant`       | `'popup'`                     | `'popup'`: a window over the corner of the page. `'panel'`: a full-height panel along the side.    |
| `colors`        | `'site'`                      | `'site'`: your primary colour and fonts, in light and dark mode. `'aiconnect'`: AI Connect's look. |
| `suggestions`   | `[]`                          | Up to 4 questions offered before the visitor types one.                                            |
| `title`         | The SDK's, translated         | The chat's title.                                                                                  |
| `intro`         | The SDK's, translated         | The line under the title before the first question.                                                |
| `placeholder`   | The SDK's, translated         | The text in the empty question field.                                                              |
| `launcherLabel` | The SDK's, translated         | The label of the button that opens the chat.                                                       |

## Development

```sh
npm install
npm test               # unit tests
npm run lint && npm run typecheck
npm run example:build  # builds the demo site with the plugin
npm run e2e            # the demo in a browser, with a scripted wallet (after example:build)
```

The end-to-end test stands in for AI Wallet through the wallet protocol (`window.aiwallet`), so the whole path runs in
CI: the chat gets the tools, the search runs on the real index, and the answer's link opens the right page.
`npm run record-demo` records the GIF above the same way.

## Known limitations

- The SDK needs React 19, so sites still on React 18 can't use the plugin yet.
- The chat's own labels come in the languages AI Connect ships (English, French, Hebrew, Arabic, Chinese); a site in
  another language gets English labels.
- `title`, `intro`, `placeholder`, `launcherLabel` and `suggestions` take one text for every locale of a
  translated site. Leave them unset to get the SDK's own translated texts.
- The chat is added through the `Root` theme component. If your site already has its own `src/theme/Root`,
  it replaces the plugin's and the chat does not appear.
- The plugin supports a single instance, registered without an `id`.

## Licence

Apache-2.0. Not affiliated with TensorPass; AI Connect is their open source SDK.
