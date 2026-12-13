# Demo site

AI Connect's own documentation with the plugin's chat, deployed to GitHub Pages.

The pages in `docs/` are generated from the [AI Connect README](https://github.com/tensorpass/aiconnect)
(Apache-2.0, see `NOTICE`). To follow upstream, check out that repository and run:

```sh
node scripts/import-aiconnect-docs.mjs <checkout> <commit sha>
```

Then update the commit in `docusaurus.config.ts`. From the repository root, `npm run example:build` builds the site and
`npm run example:serve` serves it.
