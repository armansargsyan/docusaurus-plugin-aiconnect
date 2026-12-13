# docusaurus-plugin-aiconnect

## 0.1.1

### Patch Changes

- The README's licence badge links to the licence on GitHub, so it also works on the npm page.

## 0.1.0

### Minor Changes

- First release: Ask AI for Docusaurus, answered by each visitor's own AI account through AI Connect.

  - At build time, indexes every rendered page into sections, with code blocks and tables kept whole; skips noindex pages and older doc versions
  - In the browser, gives the visitor's AI `search_docs` and `get_page` tools over the index, which is fetched on the first search and versioned per build
  - Popup or side-panel chat with a title, intro, placeholder and suggested questions, in the site's colours, fonts and light or dark mode, and in the site's language where AI Connect ships it
