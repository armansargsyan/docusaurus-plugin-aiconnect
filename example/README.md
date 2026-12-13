# Demo site

AI Connect's own documentation with the plugin's chat, deployed to GitHub Pages.

The pages in `docs/` are generated from the [AI Connect README](https://github.com/tensorpass/aiconnect)
(Apache-2.0, see `NOTICE`). To follow upstream, check out that repository and run:

```sh
node scripts/import-aiconnect-docs.mjs <checkout> <commit sha>
```

It replaces the pages it generates and records the commit in `docs-source.json`, which the footer credits. From the repository root, `npm run example:build` builds the site and
`npm run example:serve` serves it.
